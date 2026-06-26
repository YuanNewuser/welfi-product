const API_BASE = import.meta.env.VITE_API_BASE || "http://127.0.0.1:8787/api";

const pages = [
  ["dashboard", "Dashboard", "grid"],
  ["distribute", "Distribute", "send"],
  ["marketplace", "Marketplace", "bag"],
  ["wallet", "Wallet", "wallet"],
  ["investment", "Investment", "trend"],
  ["transactions", "Transactions", "receipt"],
  ["contracts", "Smart Contracts", "settings"],
  ["onboarding", "Employee Onboarding", "user"]
];

const state = {
  route: location.hash.replace("#", "") || "dashboard",
  health: null,
  bootstrap: { employees: [], products: [], funds: [], rules: [], transactions: [] },
  selectedAccount: "0.0.531741",
  notice: ""
};

function icon(name) {
  const paths = {
    grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
    send: "M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z",
    bag: "M6 7h12l-1 14H7L6 7zM9 7a3 3 0 0 1 6 0",
    wallet: "M3 7h18v12H3zM16 12h5",
    trend: "M3 17l6-6 4 4 8-8M17 7h4v4",
    receipt: "M5 3h14v18l-3-2-3 2-3-2-3 2-2-1zM8 8h8M8 12h8",
    settings: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 12h2M18 12h2M12 4v2M12 18v2",
    user: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M19 8v6M16 11h6",
    plus: "M12 5v14M5 12h14",
    down: "M12 3v12M7 10l5 5 5-5M5 21h14",
    shield: "M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z",
    bank: "M3 10h18M5 10V7l7-4 7 4v3M6 10v8M10 10v8M14 10v8M18 10v8M4 18h16"
  };
  return `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name] || paths.grid}"/></svg>`;
}

async function api(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { "content-type": "application/json", ...(options.headers || {}) },
    ...options
  });
  const contentType = response.headers.get("content-type") || "";
  const body = contentType.includes("application/json") ? await response.json() : await response.text();
  if (!response.ok) throw new Error(body.message || body.reason || "API request failed");
  return body;
}

async function load() {
  try {
    const [health, bootstrap] = await Promise.all([api("/health"), api("/bootstrap")]);
    state.health = health;
    state.bootstrap = bootstrap;
  } catch (error) {
    state.notice = `API not reachable: ${error.message}`;
  }
  render();
}

function render() {
  document.getElementById("app").innerHTML = `
    <div class="mobile-top">${pages.map(navButton).join("")}</div>
    <div class="app-shell">
      <aside class="sidebar">
        <div class="brand"><div class="logo">${icon("wallet")}</div><div><strong>Welfi</strong><span>Hedera Product</span></div></div>
        <nav class="nav">${pages.map(navButton).join("")}</nav>
        <div class="user"><div class="avatar">M</div><div><strong>Yuan L</strong><span>Admin</span></div></div>
      </aside>
      <main class="content">${state.notice ? `<div class="notice" style="margin-bottom:18px">${icon("shield")}<p>${state.notice}</p></div>` : ""}${page()}</main>
    </div>`;
  bind();
}

function navButton(page) {
  return `<button class="nav-link ${state.route === page[0] ? "active" : ""}" data-route="${page[0]}">${icon(page[2])}<span>${page[1]}</span></button>`;
}

function header(title, subtitle, actions = "") {
  return `<div class="page-head"><div><h1>${title}</h1><p>${subtitle}</p></div><div class="actions">${actions}</div></div>`;
}

function page() {
  const map = { dashboard, distribute, marketplace, wallet, investment, transactions, contracts, onboarding };
  return (map[state.route] || dashboard)();
}

function dashboard() {
  const h = state.health;
  return `${header("Welfi Dashboard", "Real product build: web app, API, HTS, and Smart Contract Service")}
    <div class="grid cols-3">
      ${stat("API", h?.ok ? "Online" : "Offline", API_BASE, "settings")}
      ${stat("HTS Token", h?.tokenConfigured ? "Configured" : "Missing", "WELFARE_TOKEN_ID", "wallet")}
      ${stat("Policy Contract", h?.policyConfigured ? "Configured" : "Missing", "WELFARE_POLICY_CONTRACT", "shield")}
    </div>
    <section class="panel" style="margin-top:28px">
      <h2>Implementation Status</h2>
      <p style="margin-top:10px">The front end calls the backend API. The backend uses the Hedera JavaScript SDK for token creation, token association, token transfers, and balance queries. Smart contract rules are managed through a Solidity contract deployed by Hardhat to Hedera JSON-RPC.</p>
    </section>
    <section class="panel" style="margin-top:18px">${sectionHead("Recent Chain Activity")}${txList()}</section>`;
}

function stat(label, value, sub, ico) {
  return `<div class="stat"><div><p><b>${label}</b></p><strong>${value}</strong><p>${sub}</p></div><div class="tile-icon soft">${icon(ico)}</div></div>`;
}

function distribute() {
  const employeeOptions = state.bootstrap.employees.map((e) => `<option value="${e.accountId}">${e.name} - ${e.accountId}</option>`).join("");
  return `${header("Distribute", "Submit WelfareCoin transfers through Hedera Token Service")}
    <div class="grid cols-2">
      <section class="panel">
        <h2>${icon("send")} New Distribution</h2>
        <form class="form" id="distribution-form" style="margin-top:24px">
          <label>Recipient Hedera Account<select name="recipientAccountId">${employeeOptions}</select></label>
          <label>Amount (WFC)<input name="amount" type="number" min="1" value="100" required></label>
          <label>Purpose<select name="purpose"><option>Employee Welfare</option><option>Christmas Gift</option><option>Bonus</option><option>Pension</option></select></label>
          <label>Message<textarea name="message" placeholder="Happy holidays!"></textarea></label>
          <button class="btn primary full">Validate Contract and Transfer HTS Token</button>
        </form>
      </section>
      <section class="panel">${sectionHead("On-Chain Rules")}${rulesList()}</section>
    </div>`;
}

function marketplace() {
  const images = ["wellness", "electronics", "travel"];
  return `${header("Marketplace", "Purchases are recorded through the backend audit API")}
    <div class="grid market">${state.bootstrap.products.map((p, i) => `
      <article class="product-card">
        <div class="image-wrap"><span class="badge-on-image">${p.category}</span><img src="./assets/${images[i % images.length]}.png" alt="${p.title}"></div>
        <div class="product-body"><div><h3>${p.title}</h3><p>${p.vendor}</p></div><p class="product-meta">Redeem using WelfareCoin after policy and balance checks.</p><div class="price">${p.price} WFC</div><button class="btn primary full" data-buy="${p.id}" data-price="${p.price}">${icon("bag")}Purchase with WFC</button></div>
      </article>`).join("")}</div>`;
}

function wallet() {
  return `${header("Wallet", "Query balances from Hedera via the backend API")}
    <div class="grid wallet">
      <section class="wallet-card"><p><b>Welfi Wallet</b></p><div class="big">HTS</div><p>Hedera account ${state.selectedAccount}</p><div class="wallet-actions"><button class="round-action" data-wallet-query><span class="mini">${icon("down")}</span>Refresh Balance</button></div></section>
      <section class="panel"><h2>Portfolio</h2><form class="form" id="wallet-form" style="margin-top:18px"><label>Hedera Account ID<input name="accountId" value="${state.selectedAccount}"></label><button class="btn primary">Load from Hedera</button></form><pre id="wallet-result" class="panel" style="margin-top:18px;white-space:pre-wrap;background:var(--panel-2)">No balance loaded yet.</pre></section>
    </div>`;
}

function investment() {
  return `${header("Investments", "Investment workflow posts to backend for audit and future contract settlement")}
    <div class="grid cols-3">${state.bootstrap.funds.map((fund) => stat(fund.name, `+${fund.estimatedReturn}%`, `Minimum ${fund.min} WFC`, "trend")).join("")}</div>
    <section class="panel" style="margin-top:24px"><form class="form" id="invest-form"><label>Fund<select name="fundId">${state.bootstrap.funds.map((f) => `<option value="${f.id}">${f.name}</option>`).join("")}</select></label><label>Amount<input name="amount" type="number" value="100"></label><button class="btn primary">Create Investment Order</button></form></section>`;
}

function transactions() {
  return `${header("Activity Report", "Audit trail served by the backend", `<a class="btn primary" href="${API_BASE}/transactions.csv">${icon("down")}Export CSV</a>`)}
    <section class="panel">${sectionHead("All Platform Transactions")}${txList()}</section>`;
}

function contracts() {
  return `${header("Smart Contract Rules", "Rules are read from and deployed to the WelfarePolicy contract", `<button class="btn primary" data-refresh>${icon("down")}Refresh</button>`)}
    <div class="notice" style="margin-bottom:24px">${icon("settings")}<p>Deploy contracts/contracts/WelfarePolicy.sol, set WELFARE_POLICY_CONTRACT, then rules below come from Hedera Smart Contract Service.</p></div>
    <section class="panel">${rulesList()}</section>
    <section class="panel" style="margin-top:18px"><h2>Deploy New Rule</h2><form class="form" id="rule-form" style="margin-top:18px"><label>Name<input name="name" value="Education Benefit Limit"></label><label>Type<input name="ruleType" value="Max Per Employee"></label><label>Max Amount<input name="maxAmount" type="number" value="300"></label><label>Applies To<input name="appliesTo" value="Employee Welfare"></label><label>Description<textarea name="description">Maximum education benefit per transaction.</textarea></label><button class="btn primary">Deploy Rule to Contract</button></form></section>`;
}

function onboarding() {
  return `${header("Employee Onboarding", "Associate employee Hedera account with WelfareCoin HTS token")}
    <section class="panel"><form class="form" id="associate-form"><label>Account ID<input name="accountId" value="${state.selectedAccount}"></label><label>Employee Private Key<input name="accountPrivateKey" type="password" placeholder="Hedera private key for token association"></label><button class="btn primary">Associate WelfareCoin Token</button></form></section>`;
}

function sectionHead(title, right = "") {
  return `<div class="split" style="margin-bottom:18px"><h2>${title}</h2>${right}</div>`;
}

function rulesList() {
  const rules = state.bootstrap.rules;
  if (!rules.length) return `<div class="empty">No contract rules loaded. Deploy the policy contract and refresh.</div>`;
  return rules.map((r) => `<article class="rule"><div class="tile-icon soft">${icon("shield")}</div><div><h3>${r.name}</h3><span class="tag">${r.ruleType}</span> <span class="tag">Max: ${r.maxAmount} WFC</span> <span class="tag">${r.appliesTo}</span><p style="margin-top:8px">${r.description}</p></div><strong>${r.active ? "Active" : "Paused"}</strong></article>`).join("");
}

function txList() {
  const rows = state.bootstrap.transactions;
  if (!rows.length) return `<div class="empty">No transactions recorded by API yet.</div>`;
  return rows.map((t) => `<div class="tx-row"><div class="tile-icon soft">${icon("receipt")}</div><div><h3>${t.title}</h3><p>${t.category} - ${t.createdAt}</p></div><strong>${t.amount} WFC<br><span class="subtle mono">${t.id}</span></strong></div>`).join("");
}

function bind() {
  document.querySelectorAll(".nav-link").forEach((button) => button.addEventListener("click", () => {
    state.route = button.dataset.route;
    location.hash = state.route;
    render();
  }));
  document.querySelector("[data-refresh]")?.addEventListener("click", load);
  document.querySelector("#distribution-form")?.addEventListener("submit", submitDistribution);
  document.querySelector("#wallet-form")?.addEventListener("submit", submitWallet);
  document.querySelector("[data-wallet-query]")?.addEventListener("click", () => document.querySelector("#wallet-form").requestSubmit());
  document.querySelector("#invest-form")?.addEventListener("submit", submitInvestment);
  document.querySelector("#rule-form")?.addEventListener("submit", submitRule);
  document.querySelector("#associate-form")?.addEventListener("submit", submitAssociation);
  document.querySelectorAll("[data-buy]").forEach((button) => button.addEventListener("click", () => submitPurchase(button.dataset.buy, button.dataset.price)));
}

async function submitDistribution(event) {
  event.preventDefault();
  await postForm("/distributions", event.currentTarget, "Distribution submitted to Hedera.");
}

async function submitWallet(event) {
  event.preventDefault();
  const accountId = new FormData(event.currentTarget).get("accountId");
  state.selectedAccount = accountId;
  try {
    const result = await api(`/wallet/${encodeURIComponent(accountId)}`);
    document.querySelector("#wallet-result").textContent = JSON.stringify(result, null, 2);
  } catch (error) {
    document.querySelector("#wallet-result").textContent = error.message;
  }
}

async function submitInvestment(event) {
  event.preventDefault();
  const body = Object.fromEntries(new FormData(event.currentTarget));
  body.accountId = state.selectedAccount;
  await postJson("/investments", body, "Investment order recorded.");
}

async function submitRule(event) {
  event.preventDefault();
  await postForm("/contracts/rules", event.currentTarget, "Rule deployment transaction submitted.");
}

async function submitAssociation(event) {
  event.preventDefault();
  await postForm("/hedera/token/associate", event.currentTarget, "Token association submitted.");
}

async function submitPurchase(productId, amount) {
  await postJson("/marketplace/purchases", { productId, amount: Number(amount), buyerAccountId: state.selectedAccount }, "Purchase recorded.");
}

async function postForm(path, form, success) {
  const body = Object.fromEntries(new FormData(form));
  await postJson(path, body, success);
}

async function postJson(path, body, success) {
  try {
    await api(path, { method: "POST", body: JSON.stringify(body) });
    state.notice = success;
    await load();
  } catch (error) {
    state.notice = error.message;
    render();
  }
}

window.addEventListener("hashchange", () => {
  state.route = location.hash.replace("#", "") || "dashboard";
  render();
});

render();
load();
