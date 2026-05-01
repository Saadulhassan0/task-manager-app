const Task = require("../models/Task");
const logActivity = require("../utils/logger");

const createTask = async (req, res, next) => {
  try {
    const task = await Task.create({ ...req.body, user: req.user._id });
    await logActivity("Task Created", task._id, req.user._id, `Created task: ${task.title}`);
    return res.status(201).json(task);
  } catch (error) {
    return next(error);
  }
};
const getTasks = async (req, res, next) => {
  try {
    const { search, status, priority, category, tags, sortBy } = req.query;
    const query = { user: req.user._id };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } }
      ];
    }

    if (status && status !== "All") {
      query.status = status;
    }

    if (priority && priority !== "All") {
      query.priority = priority;
    }

    if (category && category !== "All") {
      query.category = category;
    }

    if (tags) {
      query.tags = { $in: tags.split(",") };
    }

    let sort = { order: 1, createdAt: -1 };
    if (sortBy) {
      const [field, order] = sortBy.split(":");
      sort = { [field]: order === "desc" ? -1 : 1 };
    }

    const tasks = await Task.find(query).sort(sort);
    return res.status(200).json(tasks);
  } catch (error) {
    return next(error);
  }
};
const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }
    return res.status(200).json(task);
  } catch (error) {
    return next(error);
  }
};
const updateTask = async (req, res, next) => {
  try {
    const updatedTask = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      {
        new: true,
        runValidators: true
      }
    );
    if (!updatedTask) {
      return res.status(404).json({ message: "Task not found" });
    }

    // Handle recurring tasks
    if (updatedTask.status === "Completed" && updatedTask.recurring !== "None") {
      const nextDueDate = new Date(updatedTask.dueDate);
      if (updatedTask.recurring === "Daily") nextDueDate.setDate(nextDueDate.getDate() + 1);
      else if (updatedTask.recurring === "Weekly") nextDueDate.setDate(nextDueDate.getDate() + 7);
      else if (updatedTask.recurring === "Monthly") nextDueDate.setMonth(nextDueDate.getMonth() + 1);

      await Task.create({
        title: updatedTask.title,
        description: updatedTask.description,
        category: updatedTask.category,
        priority: updatedTask.priority,
        tags: updatedTask.tags,
        user: updatedTask.user,
        recurring: updatedTask.recurring,
        dueDate: nextDueDate
      });
      await logActivity("Recurring Task Created", updatedTask._id, req.user._id, `Created next instance of recurring task: ${updatedTask.title}`);
    }

    await logActivity("Task Updated", updatedTask._id, req.user._id, `Updated task fields: ${Object.keys(req.body).join(", ")}`);
    return res.status(200).json(updatedTask);
  } catch (error) {
    return next(error);
  }
};
const deleteTask = async (req, res, next) => {
  try {
    const deletedTask = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!deletedTask) {
      return res.status(404).json({ message: "Task not found" });
    }
    await logActivity("Task Deleted", deletedTask._id, req.user._id, `Deleted task: ${deletedTask.title}`);
    return res.status(200).json({ message: "Task deleted successfully" });
  } catch (error) {
    return next(error);
  }
};
const bulkUpdateTasks = async (req, res, next) => {
  try {
    const { ids, updates } = req.body;
    await Task.updateMany(
      { _id: { $in: ids }, user: req.user._id },
      { $set: updates }
    );
    await logActivity("Bulk Tasks Updated", null, req.user._id, `Updated ${ids.length} tasks`);
    return res.status(200).json({ message: "Tasks updated successfully" });
  } catch (error) {
    return next(error);
  }
};

const bulkDeleteTasks = async (req, res, next) => {
  try {
    const { ids } = req.body;
    await Task.deleteMany({ _id: { $in: ids }, user: req.user._id });
    await logActivity("Bulk Tasks Deleted", null, req.user._id, `Deleted ${ids.length} tasks`);
    return res.status(200).json({ message: "Tasks deleted successfully" });
  } catch (error) {
    return next(error);
  }
};

const reorderTasks = async (req, res, next) => {
  try {
    const { orders } = req.body; // Array of { id, order }
    const bulkOps = orders.map((item) => ({
      updateOne: {
        filter: { _id: item.id, user: req.user._id },
        update: { $set: { order: item.order } }
      }
    }));
    await Task.bulkWrite(bulkOps);
    return res.status(200).json({ message: "Order updated" });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  bulkUpdateTasks,
  bulkDeleteTasks,
  reorderTasks
};
