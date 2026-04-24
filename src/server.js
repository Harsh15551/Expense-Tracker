require("dotenv").config();
const app = require("./app");

const PORT = Number(process.env.PORT) || 4000;

app.listen(PORT, () => {
  // Keep startup log concise for local/dev deployments.
  console.log(`Expense API listening on port ${PORT}`);
});
