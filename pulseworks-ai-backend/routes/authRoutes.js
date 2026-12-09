const express = require("express");
const rateLimit = require("express-rate-limit");

const router = express.Router();

const upload = require("../middleware/uploadMiddleware");

const validateImage = require("../middleware/imageValidationMiddleware");

const { protect } = require("../middleware/authMiddleware");

const {
  registerSchema,
  loginSchema,
  validateBody,
} = require("../middleware/validationMiddleware");

const authController = require("../controllers/authController");

// Rate limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

// Register
router.post(
  "/register",
  authLimiter,
  upload.single("profileImage"),
  validateImage,
  validateBody(registerSchema),
  authController.register,
);

// Login
router.post(
  "/login",
  authLimiter,
  validateBody(loginSchema),
  authController.login,
);

// Current logged-in user
router.get("/me", protect, authController.getMe);
router.post("/logout", authController.logout);

module.exports = router;
