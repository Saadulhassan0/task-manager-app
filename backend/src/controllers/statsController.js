const Task = require("../models/Task");

const getTaskStats = async (req, res, next) => {
  try {
    const stats = await Task.aggregate([
      { $match: { user: req.user._id } },
      {
        $group: {
          _id: null,
          totalTasks: { $sum: 1 },
          completedTasks: {
            $sum: { $cond: [{ $eq: ["$status", "Completed"] }, 1, 0] }
          },
          pendingTasks: {
            $sum: { $cond: [{ $eq: ["$status", "Pending"] }, 1, 0] }
          },
          inProgressTasks: {
            $sum: { $cond: [{ $eq: ["$status", "In Progress"] }, 1, 0] }
          },
          highPriority: {
            $sum: { $cond: [{ $eq: ["$priority", "High"] }, 1, 0] }
          }
        }
      }
    ]);

    const categoryStats = await Task.aggregate([
      { $match: { user: req.user._id } },
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 }
        }
      }
    ]);

    return res.status(200).json({
      summary: stats[0] || {
        totalTasks: 0,
        completedTasks: 0,
        pendingTasks: 0,
        inProgressTasks: 0,
        highPriority: 0
      },
      categories: categoryStats
    });
  } catch (error) {
    return next(error);
  }
};

const getTaskTrends = async (req, res, next) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const trends = await Task.aggregate([
      {
        $match: {
          user: req.user._id,
          updatedAt: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            month: { $month: "$updatedAt" },
            year: { $year: "$updatedAt" }
          },
          completed: { 
            $sum: { $cond: [{ $eq: ["$status", "Completed"] }, 1, 0] }
          },
          overdue: {
            $sum: { 
              $cond: [
                { $and: [
                  { $ne: ["$status", "Completed"] },
                  { $lt: ["$dueDate", "$updatedAt"] }
                ]}, 1, 0
              ]
            }
          }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    // Format for frontend (e.g., "Jan", "Feb"...)
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const formattedTrends = trends.map(t => ({
      name: monthNames[t._id.month - 1],
      completed: t.completed,
      overdue: t.overdue
    }));

    // Calculate Efficiency (average time to complete in hours)
    const efficiencyData = await Task.aggregate([
      {
        $match: {
          user: req.user._id,
          status: "Completed"
        }
      },
      {
        $project: {
          duration: { $subtract: ["$updatedAt", "$createdAt"] }
        }
      },
      {
        $group: {
          _id: null,
          avgDuration: { $avg: "$duration" }
        }
      }
    ]);

    const avgHours = efficiencyData[0] ? Math.round(efficiencyData[0].avgDuration / (1000 * 60 * 60)) : 0;

    return res.status(200).json({
      trends: formattedTrends,
      efficiency: {
        avgCompletionTimeHours: avgHours
      }
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getTaskStats, getTaskTrends };
