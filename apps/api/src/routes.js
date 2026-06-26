import { Router } from "express";
import { z } from "zod";
import { config } from "./config.js";
import {
  associateToken,
  createWelfareToken,
  getAccountPortfolio,
  transferWelfareCoin
} from "./hederaClient.js";
import { addRuleOnChain, listRulesFromChain, validateDistributionOnChain } from "./policyContract.js";
import { recordTransaction, store } from "./store.js";

export const router = Router();

const distributionSchema = z.object({
  recipientAccountId: z.string().min(3),
  amount: z.coerce.number().int().positive(),
  purpose: z.string().min(1),
  message: z.string().optional()
});

router.get("/health", (_req, res) => {
  res.json({
    ok: true,
    hederaNetwork: config.hederaNetwork,
    tokenConfigured: Boolean(config.welfareTokenId),
    policyConfigured: Boolean(config.policyContract)
  });
});

router.get("/bootstrap", async (_req, res, next) => {
  try {
    res.json({
      employees: store.employees,
      products: store.products,
      funds: store.funds,
      transactions: store.transactions,
      rules: await listRulesFromChain()
    });
  } catch (error) {
    next(error);
  }
});

router.post("/hedera/token/create", async (_req, res, next) => {
  try {
    const result = await createWelfareToken();
    recordTransaction({
      category: "HTS",
      title: "Created WelfareCoin token",
      amount: 0,
      id: result.transactionId,
      status: "SUCCESS"
    });
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
});

router.post("/hedera/token/associate", async (req, res, next) => {
  try {
    const schema = z.object({
      accountId: z.string().min(3),
      accountPrivateKey: z.string().min(10)
    });
    const body = schema.parse(req.body);
    res.json(await associateToken(body.accountId, body.accountPrivateKey));
  } catch (error) {
    next(error);
  }
});

router.get("/wallet/:accountId", async (req, res, next) => {
  try {
    res.json(await getAccountPortfolio(req.params.accountId));
  } catch (error) {
    next(error);
  }
});

router.post("/distributions", async (req, res, next) => {
  try {
    const body = distributionSchema.parse(req.body);
    const policy = await validateDistributionOnChain(body.amount, body.purpose);
    if (!policy.ok) {
      return res.status(422).json({ ok: false, reason: policy.reason });
    }

    const result = await transferWelfareCoin({
      toAccountId: body.recipientAccountId,
      amount: body.amount
    });
    const tx = recordTransaction({
      id: result.transactionId,
      category: "Distribution",
      title: `${body.purpose} distribution`,
      amount: body.amount,
      status: result.status,
      metadata: body
    });
    res.status(201).json({ ok: true, policy, hedera: result, transaction: tx });
  } catch (error) {
    next(error);
  }
});

router.post("/marketplace/purchases", async (req, res, next) => {
  try {
    const schema = z.object({
      productId: z.string(),
      buyerAccountId: z.string(),
      amount: z.coerce.number().positive()
    });
    const body = schema.parse(req.body);
    const product = store.products.find((item) => item.id === body.productId);
    if (!product) return res.status(404).json({ message: "Product not found" });

    const tx = recordTransaction({
      category: "Purchase",
      title: `Purchase: ${product.title}`,
      amount: -product.price,
      status: "RESERVED",
      metadata: body
    });
    res.status(201).json({ ok: true, transaction: tx });
  } catch (error) {
    next(error);
  }
});

router.post("/investments", async (req, res, next) => {
  try {
    const schema = z.object({
      fundId: z.string(),
      accountId: z.string(),
      amount: z.coerce.number().positive()
    });
    const body = schema.parse(req.body);
    const fund = store.funds.find((item) => item.id === body.fundId);
    if (!fund) return res.status(404).json({ message: "Fund not found" });
    if (body.amount < fund.min) return res.status(422).json({ message: `Minimum investment is ${fund.min} WFC` });

    const tx = recordTransaction({
      category: "Investment",
      title: `Investment in ${fund.name}`,
      amount: -body.amount,
      status: "POLICY_ACCEPTED",
      metadata: body
    });
    res.status(201).json({ ok: true, transaction: tx });
  } catch (error) {
    next(error);
  }
});

router.get("/contracts/rules", async (_req, res, next) => {
  try {
    res.json(await listRulesFromChain());
  } catch (error) {
    next(error);
  }
});

router.post("/contracts/rules", async (req, res, next) => {
  try {
    const schema = z.object({
      name: z.string().min(1),
      ruleType: z.string().min(1),
      maxAmount: z.coerce.number().int().positive(),
      appliesTo: z.string().min(1),
      description: z.string().optional().default("")
    });
    const rule = schema.parse(req.body);
    const result = await addRuleOnChain(rule);
    recordTransaction({
      id: result.hash,
      category: "Smart Contract",
      title: `Deployed rule: ${rule.name}`,
      amount: 0,
      status: "SUCCESS"
    });
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
});

router.get("/transactions", (_req, res) => {
  res.json(store.transactions);
});

router.get("/transactions.csv", (_req, res) => {
  const header = "id,createdAt,category,title,amount,status\n";
  const rows = store.transactions.map((tx) =>
    [tx.id, tx.createdAt, tx.category, tx.title, tx.amount, tx.status]
      .map((value) => `"${String(value ?? "").replaceAll('"', '""')}"`)
      .join(",")
  );
  res.header("content-type", "text/csv").send(header + rows.join("\n"));
});
