console.log("[START] PulseWorks server.js execution started");

// --------------------------------------
// LOAD ENVIRONMENT VARIABLES
// --------------------------------------

require("dotenv").config({
  path:
    process.env.NODE_ENV === "production"
      ? ".env.production"
      : ".env.development",
});

console.log("[OK] Environment variables loaded");

// --------------------------------------
// IMPORT PACKAGES
// --------------------------------------

const http = require("http");

// --------------------------------------
// IMPORT EXPRESS APPLICATION
// --------------------------------------

const app = require("./app");

// --------------------------------------
// IMPORT CONFIGURATION
// --------------------------------------

const connectDB = require("./config/dbConfig");
const initializeSocket = require("./config/socketConfig");

// Winston Logger
const logger = require("./config/logger");

// --------------------------------------
// SERVER CONFIGURATION
// --------------------------------------

const PORT = process.env.PORT || 3000;

// --------------------------------------
// CREATE HTTP SERVER
// --------------------------------------

const server = http.createServer(app);

// --------------------------------------
// START SERVER
// --------------------------------------

const startServer = async () => {
  try {
    console.log("[START] Starting PulseWorks server...");

    // Step 1: Validate environment variables

    const requiredEnvVariables = [
      "JWT_SECRET",
      "MONGO_URI",
      "CLOUDINARY_CLOUD_NAME",
      "CLOUDINARY_API_KEY",
      "CLOUDINARY_API_SECRET",
    ];

    const missingVariables = requiredEnvVariables.filter(
      (variable) => !process.env[variable],
    );

    if (missingVariables.length > 0) {
      throw new Error(
        `Missing environment variables: ${missingVariables.join(", ")}`,
      );
    }

    console.log("[OK] Environment variables validated");

    // Step 2: Connect to MongoDB

    console.log("[START] Connecting to MongoDB...");

    await connectDB();

    console.log("[OK] MongoDB connected successfully");

    // Step 3: Initialize Socket.IO

    const io = initializeSocket(server);

    // Make Socket.IO available in controllers
    app.set("io", io);

    console.log("[OK] Socket.IO initialized");

    // Step 4: Start HTTP server

    await new Promise((resolve, reject) => {
      server.once("error", reject);

      server.listen(PORT, () => {
        server.removeListener("error", reject);
        resolve();
      });
    });

    console.log(`[SUCCESS] PulseWorks running at http://localhost:${PORT}`);

    logger.info("PulseWorks server started successfully", {
      port: PORT,
      event: "SERVER_STARTED",
    });

    logger.info("Socket.IO server is ready", {
      event: "SOCKET_SERVER_READY",
    });
  } catch (error) {
    console.error("[ERROR] Server startup failed:", error.message);

    logger.error("Server startup failed", {
      message: error.message,
      stack: error.stack,
    });

    process.exitCode = 1;
  }
};

// --------------------------------------
// HANDLE UNEXPECTED ERRORS
// --------------------------------------

process.on("unhandledRejection", (reason) => {
  logger.error("Unhandled promise rejection", {
    message: reason?.message || String(reason),
    stack: reason?.stack,
  });
});

process.on("uncaughtException", (error) => {
  logger.error("Uncaught exception", {
    message: error.message,
    stack: error.stack,
  });

  console.error("[FATAL]", error);

  process.exit(1);
});

// --------------------------------------
// EXECUTE STARTUP FUNCTION
// --------------------------------------

console.log("[START] Calling startServer()");

startServer();
