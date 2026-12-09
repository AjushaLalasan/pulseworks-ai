const multer = require("multer");
const logger = require("../config/logger");

const errorMiddleware = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";

  // Multer errors
  if (err instanceof multer.MulterError) {
    statusCode = 400;

    if (err.code === "LIMIT_FILE_SIZE") {
      message = "Profile image cannot exceed 2 MB";
    } else if (err.code === "LIMIT_FILE_COUNT") {
      message = "Only one profile image is allowed";
    } else {
      message = "File upload validation failed";
    }
  }

  // MongoDB errors
  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid ID";
  }

  // MongoDB duplicate key error
  if (err.code === 11000) {
    statusCode = 409;
    message = "Email already registered";
  }

  // Winston centralized error logging
  const logData = {
    method: req.method,
    url: req.originalUrl,
    statusCode,
    message,
    userId: req.user?._id?.toString() || "Guest",
    stack: err.stack,
  };

  if (statusCode >= 500) {
    logger.error("Application error", logData);
  } else {
    logger.warn("Request error", logData);
  }

  // Send error response
  if (res.headersSent) {
    return next(err);
  }

  res.status(statusCode).json({
    success: false,
    message: statusCode >= 500 ? "Internal Server Error" : message,
  });
};

module.exports = errorMiddleware;
