# Welfi Product Implementation

This product includes: front end, back end, Hedera Token Service integration, and Hedera Smart Contract Service code.

## Structure

- `apps/web` - browser front end for dashboard, wallet, distribution, marketplace, investments, contracts, and reports.
- `apps/api` - Node/Express API that talks to Hedera SDK and the deployed smart contract.
- `contracts` - Solidity policy contract and Hardhat deployment setup for Hedera JSON-RPC.

## Run Locally

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:5173`.

Use Node.js 20 or newer. The current Hedera and Hardhat dependency trees require modern Node runtime APIs.

## Hedera Setup

1. Create a Hedera testnet account and fund it with test HBAR.
2. Put the account ID and private key in `.env`.
3. Deploy the smart contract:

```bash
npm run contracts:compile
npm run contracts:deploy
```

4. Copy the deployed contract address into `WELFARE_POLICY_CONTRACT`.
5. Create the HTS WelfareCoin token:

```bash
curl -X POST http://127.0.0.1:8787/api/hedera/token/create
```

6. Copy the returned `tokenId` into `WELFARE_TOKEN_ID`.

## Product Flow

- Issuer/admin deploys smart contract rules.
- Issuer/admin creates WelfareCoin using Hedera Token Service.
- Employees onboard and associate their Hedera account with the token.
- Company distributes WelfareCoin through the API.
- Backend validates the amount against policy contract rules before submitting HTS transfer transactions.
- Employees redeem WFC in marketplace or invest it through the investment workflow.
- Transactions are available for CSV/PDF-style audit export.

This implementation uses testnet-ready real integration points, but it is not audited and should not be used on mainnet without security review, custody design, and compliance review.
