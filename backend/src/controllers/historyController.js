const ActivityLog = require("../models/ActivityLog");

const getTaskHistory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const history = await ActivityLog.find({ task: id })
      .populate("user", "name")
      .sort({ createdAt: -1 });
    return res.status(200).json(history);
  } catch (error) {
    return next(error);
  }
};

module.exports = { getTaskHistory };
