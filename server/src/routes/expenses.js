const express = require("express");
const { z } = require("zod");
const { createExpense, readExpenses } = require("../db/expenseStore");

const router = express.Router();

const createExpenseSchema = z.object({
  amount: z
    .number({ invalid_type_error: "amount must be a number" })
    .finite()
    .positive()
    .multipleOf(0.01),
  category: z.string().trim().min(1).max(50),
  description: z.string().trim().min(1).max(300),
  date: z
    .string()
    .refine((value) => !Number.isNaN(Date.parse(value)), "date must be valid"),
});

router.post("/", async (req, res, next) => {
  try {
    const parsed = createExpenseSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        error: "Invalid request body",
        details: parsed.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    const expense = await createExpense(parsed.data);
    return res.status(201).json(expense);
  } catch (error) {
    return next(error);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const categoryFilter = typeof req.query.category === "string" ? req.query.category.trim() : "";
    const expenses = await readExpenses();

    const filtered = categoryFilter
      ? expenses.filter((expense) => expense.category.toLowerCase() === categoryFilter.toLowerCase())
      : expenses;

    const sorted = [...filtered].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const total = sorted.reduce((sum, item) => sum + item.amount, 0);

    return res.status(200).json({
      items: sorted,
      total: Number(total.toFixed(2)),
      count: sorted.length,
      sort: "date_desc",
      category: categoryFilter || null,
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
