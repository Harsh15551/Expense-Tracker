const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const expensesRouter = require("./routes/expenses");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "100kb" }));
app.use(morgan("dev"));

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/expenses", expensesRouter);
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
