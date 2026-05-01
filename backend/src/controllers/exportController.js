const Task = require("../models/Task");

const exportTasksCSV = async (req, res, next) => {
  try {
    const tasks = await Task.find({ user: req.user._id }).sort({ createdAt: -1 });
    
    let csv = "Title,Status,Priority,Category,Due Date,Created At\n";
    
    tasks.forEach(task => {
      const row = [
        `"${task.title.replace(/"/g, '""')}"`,
        task.status,
        task.priority,
        `"${task.category.replace(/"/g, '""')}"`,
        task.dueDate.toISOString().split('T')[0],
        task.createdAt.toISOString().split('T')[0]
      ];
      csv += row.join(",") + "\n";
    });

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=tasks.csv");
    return res.status(200).send(csv);
  } catch (error) {
    return next(error);
  }
};

module.exports = { exportTasksCSV };
