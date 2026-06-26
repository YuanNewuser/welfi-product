export const store = {
  employees: [
    { id: "mok", name: "MOKEEKOM", email: "mokeekom@company.com", accountId: "0.0.531741" },
    { id: "anna", name: "Anna Keller", email: "anna.keller@company.com", accountId: "0.0.531742" },
    { id: "marco", name: "Marco B.", email: "marco.b@company.com", accountId: "0.0.531743" }
  ],
  products: [
    { id: "spa", title: "Spa & Wellness Day", vendor: "Thermalbad Zurich", price: 150, category: "Wellness" },
    { id: "watch", title: "Smart Watch", vendor: "Tech Shop", price: 300, category: "Electronics" },
    { id: "trip", title: "Swiss Alps Weekend Trip", vendor: "Swiss Travel Co.", price: 350, category: "Travel" }
  ],
  funds: [
    { id: "smi", name: "Swiss Market Index Fund", min: 100, estimatedReturn: 7.2 },
    { id: "growth", name: "European Growth Fund", min: 250, estimatedReturn: 11.4 },
    { id: "crypto", name: "Crypto Basket Fund", min: 500, estimatedReturn: 34.2 }
  ],
  transactions: []
};

export function recordTransaction(row) {
  const tx = {
    id: row.id || `local-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    createdAt: new Date().toISOString(),
    status: row.status || "SUBMITTED",
    ...row
  };
  store.transactions.unshift(tx);
  return tx;
}
