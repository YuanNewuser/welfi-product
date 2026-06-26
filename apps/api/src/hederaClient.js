import {
  AccountBalanceQuery,
  AccountId,
  Client,
  Hbar,
  PrivateKey,
  TokenAssociateTransaction,
  TokenCreateTransaction,
  TokenId,
  TokenSupplyType,
  TokenType,
  TransferTransaction
} from "@hashgraph/sdk";
import { config, requireEnv } from "./config.js";

export function getHederaClient() {
  requireEnv("operatorId", "operatorKey");
  const client =
    config.hederaNetwork === "mainnet"
      ? Client.forMainnet()
      : config.hederaNetwork === "previewnet"
        ? Client.forPreviewnet()
        : Client.forTestnet();

  client.setOperator(AccountId.fromString(config.operatorId), PrivateKey.fromString(config.operatorKey));
  return client;
}

export async function createWelfareToken() {
  const client = getHederaClient();
  const operatorKey = PrivateKey.fromString(config.operatorKey);

  const tx = await new TokenCreateTransaction()
    .setTokenName("WelfareCoin")
    .setTokenSymbol("WFC")
    .setTokenType(TokenType.FungibleCommon)
    .setSupplyType(TokenSupplyType.Infinite)
    .setTreasuryAccountId(AccountId.fromString(config.operatorId))
    .setAdminKey(operatorKey.publicKey)
    .setSupplyKey(operatorKey.publicKey)
    .setInitialSupply(1_000_000)
    .setDecimals(0)
    .setMaxTransactionFee(new Hbar(30))
    .freezeWith(client)
    .sign(operatorKey);

  const response = await tx.execute(client);
  const receipt = await response.getReceipt(client);
  return {
    tokenId: receipt.tokenId.toString(),
    transactionId: response.transactionId.toString()
  };
}

export async function associateToken(accountId, accountPrivateKey, tokenId = config.welfareTokenId) {
  const client = getHederaClient();
  const key = PrivateKey.fromString(accountPrivateKey);
  const tx = await new TokenAssociateTransaction()
    .setAccountId(AccountId.fromString(accountId))
    .setTokenIds([TokenId.fromString(tokenId)])
    .freezeWith(client)
    .sign(key);

  const response = await tx.execute(client);
  const receipt = await response.getReceipt(client);
  return {
    status: receipt.status.toString(),
    transactionId: response.transactionId.toString()
  };
}

export async function transferWelfareCoin({ fromAccountId, toAccountId, amount, tokenId = config.welfareTokenId }) {
  const client = getHederaClient();
  requireEnv("welfareTokenId");
  const token = TokenId.fromString(tokenId);

  const response = await new TransferTransaction()
    .addTokenTransfer(token, AccountId.fromString(fromAccountId || config.operatorId), -Number(amount))
    .addTokenTransfer(token, AccountId.fromString(toAccountId), Number(amount))
    .setTransactionMemo("Welfi welfare distribution")
    .execute(client);

  const receipt = await response.getReceipt(client);
  return {
    status: receipt.status.toString(),
    transactionId: response.transactionId.toString()
  };
}

export async function getAccountPortfolio(accountId) {
  const client = getHederaClient();
  const balance = await new AccountBalanceQuery()
    .setAccountId(AccountId.fromString(accountId))
    .execute(client);

  return {
    hbars: balance.hbars.toString(),
    tokens: Object.fromEntries(
      balance.tokens
        .toArray()
        .map(([tokenId, value]) => [tokenId.toString(), value.toString()])
    )
  };
}
