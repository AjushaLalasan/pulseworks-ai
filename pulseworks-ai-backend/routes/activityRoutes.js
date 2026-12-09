const express = require("express");

const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const { getActivities } = require("../controllers/activityController");

// Get recent activities (authenticated users only)
router.get("/", protect, getActivities);

module.exports = router;
