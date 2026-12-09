const bcrypt = require("bcryptjs");
const { Readable } = require("stream");

const User = require("../models/User");
const cloudinary = require("../config/cloudinaryConfig");
const generateToken = require("../utils/generateToken");
const logger = require("../config/logger");

// ==========================================
// SET JWT IN HTTPONLY COOKIE
// ==========================================

const setTokenCookie = (res, token) => {
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 24 * 60 * 60 * 1000,
  });
};

// ==========================================
// UPLOAD PROFILE IMAGE TO CLOUDINARY
// ==========================================

const uploadToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "pulseworks-profiles",
        resource_type: "image",
        transformation: [
          {
            width: 500,
            height: 500,
            crop: "limit",
          },
        ],
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve(result);
      },
    );

    Readable.from([buffer]).pipe(stream);
  });
};

// ==========================================
// DELETE PROFILE IMAGE FROM CLOUDINARY
// ==========================================

const deleteCloudinaryImage = async (publicId) => {
  if (!publicId) return;

  return cloudinary.uploader.destroy(publicId, {
    resource_type: "image",
    invalidate: true,
  });
};

// ==========================================
// REGISTER
// POST /api/auth/register
// ==========================================

exports.register = async (req, res, next) => {
  let uploadedImage;

  try {
    const { name, email, password } = req.body;

    // Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // Check existing user
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      const error = new Error("Email already registered");
      error.statusCode = 409;
      throw error;
    }

    // Check profile image
    if (!req.file) {
      const error = new Error("Profile image is required");
      error.statusCode = 400;
      throw error;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Upload profile image
    uploadedImage = await uploadToCloudinary(req.file.buffer);

    // Create user
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      profileImage: uploadedImage.secure_url,
      profileImagePublicId: uploadedImage.public_id,
    });

    // Generate JWT
    const token = generateToken(user._id, user.role);

    // Store JWT in cookie
    setTokenCookie(res, token);

    // Winston logging
    logger.info("USER_REGISTERED", {
      module: "AUTH",
      userId: user._id.toString(),
      email: user.email,
    });

    res.status(201).json({
      success: true,
      message: "Registration successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profileImage: user.profileImage,
        role: user.role,
      },
    });
  } catch (error) {
    // Clean up uploaded image if registration fails
    if (uploadedImage) {
      try {
        await deleteCloudinaryImage(uploadedImage.public_id);

        logger.info("CLOUDINARY_IMAGE_CLEANUP_SUCCESS", {
          module: "AUTH",
          publicId: uploadedImage.public_id,
        });
      } catch (cleanupError) {
        logger.error("Cloudinary cleanup failed", {
          module: "AUTH",
          publicId: uploadedImage.public_id,
          error: cleanupError.message,
        });
      }
    }

    if (error.code === 11000) {
      error.statusCode = 409;
      error.message = "Email already registered";
    }

    logger.error("User registration failed", {
      module: "AUTH",
      error: error.message,
      email: req.body?.email,
    });

    next(error);
  }
};

// ==========================================
// LOGIN
// POST /api/auth/login
// ==========================================

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const normalizedEmail = email.trim().toLowerCase();

    // Find user and retrieve password
    const user = await User.findOne({
      email: normalizedEmail,
    }).select("+password");

    if (!user) {
      logger.warn("LOGIN_FAILED", {
        module: "AUTH",
        email: normalizedEmail,
        reason: "User not found",
      });

      const error = new Error("Invalid email or password");
      error.statusCode = 401;
      throw error;
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      logger.warn("LOGIN_FAILED", {
        module: "AUTH",
        userId: user._id.toString(),
        email: user.email,
        reason: "Invalid password",
      });

      const error = new Error("Invalid email or password");
      error.statusCode = 401;
      throw error;
    }

    // Check account status
    if (!user.isActive) {
      logger.warn("LOGIN_FAILED", {
        module: "AUTH",
        userId: user._id.toString(),
        email: user.email,
        reason: "Account inactive",
      });

      const error = new Error("Account is deactivated");
      error.statusCode = 403;
      throw error;
    }

    // Generate JWT
    const token = generateToken(user._id, user.role);

    // Store JWT in cookie
    setTokenCookie(res, token);

    // Winston logging
    logger.info("USER_LOGIN_SUCCESS", {
      module: "AUTH",
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    res.status(200).json({
      success: true,
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profileImage: user.profileImage,
        role: user.role,
      },
    });
  } catch (error) {
    if (error.statusCode !== 401 && error.statusCode !== 403) {
      logger.error("Login operation failed", {
        module: "AUTH",
        error: error.message,
      });
    }

    next(error);
  }
};

// ==========================================
// GET LOGGED-IN USER
// GET /api/auth/me
// ==========================================

exports.getMe = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        profileImage: req.user.profileImage,
        role: req.user.role,
      },
    });
  } catch (error) {
    logger.error("Get current user failed", {
      module: "AUTH",
      error: error.message,
    });

    next(error);
  }
};

// ==========================================
// LOGOUT
// POST /api/auth/logout
// ==========================================

exports.logout = async (req, res, next) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });

    logger.info("USER_LOGOUT", {
      module: "AUTH",
      userId: req.user?._id?.toString() || "Unknown",
      email: req.user?.email || "Unknown",
    });

    res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    logger.error("Logout failed", {
      module: "AUTH",
      error: error.message,
    });

    next(error);
  }
};
