console.log("[START] PulseWorks app.js loading");

// Load environment variables
require("dotenv").config();

// --------------------------------------
// IMPORT PACKAGES
// --------------------------------------

const express = require("express");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");

// --------------------------------------
// IMPORT CONFIGURATION
// --------------------------------------

const corsConfig = require("./config/corsConfig");

// --------------------------------------
// IMPORT ROUTES
// --------------------------------------

const authRoutes = require("./routes/authRoutes");
const adminUserRoutes = require("./routes/adminUserRoutes");
const activityRoutes = require("./routes/activityRoutes");

// --------------------------------------
// IMPORT MIDDLEWARE
// --------------------------------------

const notFoundMiddleware = require("./middleware/notFoundMiddleware");
const errorMiddleware = require("./middleware/errorMiddleware");
const requestLogger = require("./middleware/requestLogger");

// --------------------------------------
// CREATE EXPRESS APPLICATION
// --------------------------------------

const app = express();

// --------------------------------------
// EXPRESS MIDDLEWARES
// --------------------------------------

app.use(helmet());

app.use(corsConfig);

app.use(express.json({ limit: "10kb" }));

app.use(cookieParser());

// Winston HTTP request logging
app.use(requestLogger);

// --------------------------------------
// HEALTH CHECK
// --------------------------------------

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "PulseWorks API is running",
  });
});

// --------------------------------------
// API ROUTES
// --------------------------------------

app.use("/api/auth", authRoutes);

app.use("/api/admin/users", adminUserRoutes);

app.use("/api/activity", activityRoutes);

// --------------------------------------
// ERROR HANDLING
// --------------------------------------

app.use(notFoundMiddleware);

app.use(errorMiddleware);

console.log("[OK] Express application configured");

module.exports = app;
