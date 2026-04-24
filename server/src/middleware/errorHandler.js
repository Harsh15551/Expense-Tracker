function notFoundHandler(_req, res) {
  return res.status(404).json({ error: "Route not found" });
}

function errorHandler(err, _req, res, _next) {
  const statusCode = Number(err.statusCode) || 500;
  const message = err.message || "Internal server error";

  if (statusCode >= 500) {
    console.error(err);
  }

  return res.status(statusCode).json({ error: message });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
