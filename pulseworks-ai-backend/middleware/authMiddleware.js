const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  try {
    // Read JWT from cookie first
    let token = req.cookies?.token;

    // Optional fallback for Bearer token authentication
    if (!token) {
      const authHeader = req.headers.authorization;

      if (authHeader && authHeader.startsWith("Bearer ")) {
        token = authHeader.split(" ")[1];
      }
    }

    if (!token) {
      const error = new Error("Authentication token is required.");
      error.statusCode = 401;
      throw error;
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      issuer: "pulseworks-api",
      audience: "pulseworks-client",
    });

    const user = await User.findById(decoded.id);

    if (!user) {
      const error = new Error("User account not found.");
      error.statusCode = 401;
      throw error;
    }

    if (!user.isActive) {
      const error = new Error("Your account has been deactivated.");
      error.statusCode = 403;
      throw error;
    }

    req.user = user;

    next();
  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      error.statusCode = 401;
      error.message = "Invalid or expired token.";
    }

    next(error);
  }
};

module.exports = { protect };
