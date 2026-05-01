const Comment = require("../models/Comment");
const Task = require("../models/Task");

const addComment = async (req, res, next) => {
  try {
    const { taskId } = req.params;
    const { content } = req.body;

    const task = await Task.findOne({ _id: taskId, user: req.user._id });
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const comment = await Comment.create({
      content,
      task: taskId,
      user: req.user._id
    });

    const populatedComment = await Comment.findById(comment._id).populate("user", "name profilePicture");

    return res.status(201).json(populatedComment);
  } catch (error) {
    return next(error);
  }
};

const getTaskComments = async (req, res, next) => {
  try {
    const { taskId } = req.params;

    const task = await Task.findOne({ _id: taskId, user: req.user._id });
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const comments = await Comment.find({ task: taskId })
      .populate("user", "name profilePicture")
      .sort({ createdAt: 1 });

    return res.status(200).json(comments);
  } catch (error) {
    return next(error);
  }
};

const deleteComment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const comment = await Comment.findOneAndDelete({ _id: id, user: req.user._id });
    
    if (!comment) {
      return res.status(404).json({ message: "Comment not found or unauthorized" });
    }

    return res.status(200).json({ message: "Comment deleted successfully" });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  addComment,
  getTaskComments,
  deleteComment
};
