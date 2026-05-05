const Task = require("../models/Task");
const User = require("../models/User");
const logActivity = require("../utils/logger");
const { sendNotification, broadcastToUsers } = require("../utils/socket");
const { cloudinary } = require("../config/cloudinaryConfig");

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

const getSharedTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find({ sharedWith: req.user._id })
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    return res.status(200).json(tasks);
  } catch (error) {
    return next(error);
  }
};

const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      $or: [{ user: req.user._id }, { sharedWith: req.user._id }]
    }).populate("user", "name email");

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
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    // Only owner can edit
    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only the owner can edit this task" });
    }

    Object.assign(task, req.body);
    const updatedTask = await task.save();

    // Notify shared users about the update
    if (updatedTask.sharedWith && updatedTask.sharedWith.length > 0) {
      broadcastToUsers(updatedTask.sharedWith, "notification", {
        type: "TASK_UPDATED",
        message: `Task "${updatedTask.title}" was updated by ${req.user.name}`,
        taskId: updatedTask._id
      });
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
      return res.status(404).json({ message: "Task not found or you're not the owner" });
    }
    await logActivity("Task Deleted", deletedTask._id, req.user._id, `Deleted task: ${deletedTask.title}`);
    return res.status(200).json({ message: "Task deleted successfully" });
  } catch (error) {
    return next(error);
  }
};

const shareTask = async (req, res, next) => {
  try {
    const { email } = req.body;
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only the owner can share this task" });
    }

    const userToShareWith = await User.findOne({ email });
    if (!userToShareWith) {
      return res.status(404).json({ message: "User not found" });
    }

    if (userToShareWith._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: "You cannot share a task with yourself" });
    }

    if (task.sharedWith.includes(userToShareWith._id)) {
      return res.status(400).json({ message: "Task already shared with this user" });
    }

    task.sharedWith.push(userToShareWith._id);
    await task.save();

    await logActivity("Task Shared", task._id, req.user._id, `Shared task with ${email}`);

    // Real-time notification
    sendNotification(userToShareWith._id, {
      type: "TASK_SHARED",
      message: `${req.user.name} shared a task with you: ${task.title}`,
      taskId: task._id
    });

    return res.status(200).json({ message: "Task shared successfully", task });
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

const uploadAttachment = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    
    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only the owner can add attachments" });
    }

    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const newAttachment = {
      url: req.file.path,
      name: req.file.originalname,
      publicId: req.file.filename
    };

    task.attachments.push(newAttachment);
    await task.save();

    await logActivity("Attachment Added", task._id, req.user._id, `Added attachment: ${newAttachment.name}`);
    
    return res.status(200).json(task);
  } catch (error) {
    return next(error);
  }
};

const deleteAttachment = async (req, res, next) => {
  try {
    const { id, attachmentId } = req.params;
    const task = await Task.findById(id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only the owner can delete attachments" });
    }

    const attachment = task.attachments.id(attachmentId);
    if (!attachment) return res.status(404).json({ message: "Attachment not found" });

    // Delete from Cloudinary
    if (attachment.publicId) {
      await cloudinary.uploader.destroy(attachment.publicId);
    }

    attachment.remove();
    await task.save();

    await logActivity("Attachment Deleted", task._id, req.user._id, `Deleted attachment: ${attachment.name}`);
    
    return res.status(200).json(task);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createTask,
  getTasks,
  getSharedTasks,
  getTaskById,
  updateTask,
  deleteTask,
  shareTask,
  bulkUpdateTasks,
  bulkDeleteTasks,
  reorderTasks,
  uploadAttachment,
  deleteAttachment
};

