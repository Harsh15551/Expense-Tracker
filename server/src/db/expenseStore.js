const fs = require("fs/promises");
const path = require("path");
const { randomUUID } = require("crypto");

const dataDir = path.resolve(process.cwd(), "data");
const dataFilePath = path.join(dataDir, "expenses.json");

async function ensureStore() {
  await fs.mkdir(dataDir, { recursive: true });

  try {
    await fs.access(dataFilePath);
  } catch {
    await fs.writeFile(dataFilePath, "[]", "utf-8");
  }
}

async function readExpenses() {
  await ensureStore();
  const raw = await fs.readFile(dataFilePath, "utf-8");

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeExpenses(expenses) {
  await fs.writeFile(dataFilePath, JSON.stringify(expenses, null, 2), "utf-8");
}

async function createExpense(payload) {
  const expenses = await readExpenses();
  const nowIso = new Date().toISOString();

  const expense = {
    id: randomUUID(),
    amount: payload.amount,
    category: payload.category,
    description: payload.description,
    date: payload.date,
    created_at: nowIso,
  };

  expenses.push(expense);
  await writeExpenses(expenses);
  return expense;
}

module.exports = {
  readExpenses,
  createExpense,
};
