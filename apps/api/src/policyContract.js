import { ethers } from "ethers";
import { config, requireEnv } from "./config.js";

export const policyAbi = [
  "function validateDistributionView(uint256 amount,string purpose) view returns (bool,string)",
  "function addRule(string name,string ruleType,uint256 maxAmount,string appliesTo,string description)",
  "function setRuleActive(uint256 index,bool active)",
  "function getRuleCount() view returns (uint256)",
  "function rules(uint256) view returns (string name,string ruleType,uint256 maxAmount,string appliesTo,string description,bool active)"
];

export function getPolicyContract(readonly = false) {
  requireEnv("rpcUrl", "policyContract");
  const provider = new ethers.JsonRpcProvider(config.rpcUrl);
  if (readonly) return new ethers.Contract(config.policyContract, policyAbi, provider);
  requireEnv("evmPrivateKey");
  const wallet = new ethers.Wallet(config.evmPrivateKey, provider);
  return new ethers.Contract(config.policyContract, policyAbi, wallet);
}

export async function validateDistributionOnChain(amount, purpose) {
  if (!config.policyContract) {
    return { ok: true, reason: "Policy contract not configured; skipped in local mode." };
  }
  const contract = getPolicyContract(true);
  const [ok, reason] = await contract.validateDistributionView(BigInt(amount), purpose);
  return { ok, reason };
}

export async function listRulesFromChain() {
  if (!config.policyContract) return [];
  const contract = getPolicyContract(true);
  const count = Number(await contract.getRuleCount());
  const rows = [];
  for (let i = 0; i < count; i += 1) {
    const row = await contract.rules(i);
    rows.push({
      index: i,
      name: row.name,
      ruleType: row.ruleType,
      maxAmount: row.maxAmount.toString(),
      appliesTo: row.appliesTo,
      description: row.description,
      active: row.active
    });
  }
  return rows;
}

export async function addRuleOnChain(rule) {
  const contract = getPolicyContract(false);
  const tx = await contract.addRule(rule.name, rule.ruleType, BigInt(rule.maxAmount), rule.appliesTo, rule.description);
  const receipt = await tx.wait();
  return { hash: tx.hash, blockNumber: receipt.blockNumber };
}
