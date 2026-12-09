const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema(
  {
    // User who performed the action
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Snapshot of actor's name
    actorName: {
      type: String,
      required: true,
      trim: true,
    },

    // Type of activity
    action: {
      type: String,
      required: true,
      enum: [
        "USER_CREATED",
        "USER_UPDATED",
        "USER_DELETED",
        "USER_ACTIVATED",
        "USER_DEACTIVATED",
      ],
    },

    // Human-readable activity message
    description: {
      type: String,
      required: true,
      trim: true,
    },

    // Target user's ID (may refer to a deleted user)
    targetUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // Store target details as snapshots
    targetUserName: {
      type: String,
      default: "",
    },

    targetUserEmail: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Activity", activitySchema);
