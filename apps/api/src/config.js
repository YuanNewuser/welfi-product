import "dotenv/config";

export const config = {
  port: Number(process.env.PORT || 8787),
  host: process.env.HOST || "127.0.0.1",
  webOrigin: process.env.WEB_ORIGIN || "http://127.0.0.1:5173",
  hederaNetwork: process.env.HEDERA_NETWORK || "testnet",
  operatorId: process.env.HEDERA_OPERATOR_ID || "",
  operatorKey: process.env.HEDERA_OPERATOR_KEY || "",
  welfareTokenId: process.env.WELFARE_TOKEN_ID || "",
  rpcUrl: process.env.HEDERA_RPC_URL || "https://testnet.hashio.io/api",
  evmPrivateKey: process.env.HEDERA_EVM_PRIVATE_KEY || "",
  policyContract: process.env.WELFARE_POLICY_CONTRACT || ""
};

export function requireEnv(...keys) {
  const missing = keys.filter((key) => !config[key]);
  if (missing.length) {
    const vars = missing.map((key) => key.toUpperCase()).join(", ");
    throw new Error(`Missing required environment values: ${vars}`);
  }
}
