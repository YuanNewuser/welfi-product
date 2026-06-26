const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("WelfarePolicy", function () {
  it("accepts an employee welfare distribution at the configured limit", async function () {
    const Policy = await ethers.getContractFactory("WelfarePolicy");
    const policy = await Policy.deploy();
    await policy.waitForDeployment();

    const [accepted] = await policy.validateDistributionView(500, "Employee Welfare");
    expect(accepted).to.equal(true);
  });

  it("rejects an employee welfare distribution above the configured limit", async function () {
    const Policy = await ethers.getContractFactory("WelfarePolicy");
    const policy = await Policy.deploy();
    await policy.waitForDeployment();

    const [accepted, reason] = await policy.validateDistributionView(501, "Employee Welfare");
    expect(accepted).to.equal(false);
    expect(reason).to.equal("Max Employee Welfare Distribution");
  });
});
