const cors = require("cors");

const allowedOrigin = process.env.CLIENT_URL || "http://localhost:5173";

const corsConfig = cors({
  origin: allowedOrigin,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
});

module.exports = corsConfig;
