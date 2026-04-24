const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const request = require("supertest");
const app = require("../src/app");

const dataFilePath = path.join(process.cwd(), "data", "expenses.json");
let originalData = null;

async function ensureDataFile() {
  await fs.mkdir(path.dirname(dataFilePath), { recursive: true });

  try {
    await fs.access(dataFilePath);
  } catch {
    await fs.writeFile(dataFilePath, "[]", "utf8");
  }
}

test.before(async () => {
  await ensureDataFile();
  originalData = await fs.readFile(dataFilePath, "utf8");
});

test.after(async () => {
  if (originalData !== null) {
    await fs.writeFile(dataFilePath, originalData, "utf8");
  }
});

test("rejects negative amount when creating expense", async () => {
  const response = await request(app).post("/api/expenses").send({
    amount: -10,
    category: "Food",
    description: "Invalid amount",
    date: "2026-04-24",
  });

  assert.equal(response.status, 400);
  assert.equal(response.body.error, "Invalid request body");
});

test("returns newest-first list with correct total", async () => {
  await fs.writeFile(dataFilePath, "[]", "utf8");

  await request(app).post("/api/expenses").send({
    amount: 99.5,
    category: "Food",
    description: "Lunch",
    date: "2026-04-20",
  });

  await request(app).post("/api/expenses").send({
    amount: 200,
    category: "Travel",
    description: "Cab",
    date: "2026-04-24",
  });

  const response = await request(app).get("/api/expenses");

  assert.equal(response.status, 200);
  assert.equal(response.body.items.length, 2);
  assert.equal(response.body.items[0].date, "2026-04-24");
  assert.equal(response.body.items[1].date, "2026-04-20");
  assert.equal(response.body.total, 299.5);
});
