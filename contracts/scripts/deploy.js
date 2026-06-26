const hre = require("hardhat");

async function main() {
  const WelfarePolicy = await hre.ethers.getContractFactory("WelfarePolicy");
  const policy = await WelfarePolicy.deploy();
  await policy.waitForDeployment();
  const address = await policy.getAddress();

  console.log(`WelfarePolicy deployed to ${address}`);
  console.log("Set WELFARE_POLICY_CONTRACT to this address in .env");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
