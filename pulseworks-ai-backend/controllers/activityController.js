const Activity = require("../models/Activity");

// Get recent workspace activities
exports.getActivities = async (req, res, next) => {
  try {
    const activities = await Activity.find()
      .sort({ createdAt: -1 })
      .limit(20)
      .populate("user", "name email");

    res.status(200).json({
      success: true,
      count: activities.length,
      activities,
    });
  } catch (error) {
    next(error);
  }
};
