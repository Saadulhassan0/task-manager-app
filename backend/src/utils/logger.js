const ActivityLog = require("../models/ActivityLog");

const logActivity = async (action, taskId, userId, details = "") => {
  try {
    await ActivityLog.create({
      action,
      task: taskId,
      user: userId,
      details
    });
  } catch (error) {
    console.error("Failed to log activity:", error);
  }
};

module.exports = logActivity;
