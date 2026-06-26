require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

const HEDERA_RPC_URL = process.env.HEDERA_RPC_URL || "https://testnet.hashio.io/api";
const HEDERA_EVM_PRIVATE_KEY = process.env.HEDERA_EVM_PRIVATE_KEY || "";

module.exports = {
  solidity: {
    version: "0.8.24",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      }
    }
  },
  paths: {
    sources: "contracts/contracts",
    tests: "contracts/test",
    cache: "contracts/cache",
    artifacts: "contracts/artifacts"
  },
  networks: {
    hardhat: {},
    hederaTestnet: {
      url: HEDERA_RPC_URL,
      chainId: 296,
      accounts: HEDERA_EVM_PRIVATE_KEY ? [HEDERA_EVM_PRIVATE_KEY] : []
    },
    hederaMainnet: {
      url: process.env.HEDERA_MAINNET_RPC_URL || "https://mainnet.hashio.io/api",
      chainId: 295,
      accounts: HEDERA_EVM_PRIVATE_KEY ? [HEDERA_EVM_PRIVATE_KEY] : []
    }
  }
};
