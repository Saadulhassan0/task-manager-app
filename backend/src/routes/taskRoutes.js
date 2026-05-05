const express = require("express");
const { body, param } = require("express-validator");
const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  shareTask,
  getSharedTasks,
  bulkUpdateTasks,
  bulkDeleteTasks,
  reorderTasks,
  uploadAttachment,
  deleteAttachment
} = require("../controllers/taskController");
const { getTaskHistory } = require("../controllers/historyController");
const { getTaskStats, getTaskTrends } = require("../controllers/statsController");
const { exportTasksCSV } = require("../controllers/exportController");
const { upload } = require("../config/cloudinaryConfig");
const validate = require("../middlewares/validate");
const protect = require("../middlewares/auth");

const router = express.Router();
router.use(protect);
router.get("/stats", getTaskStats);
router.get("/stats/trends", getTaskTrends);
router.get("/export/csv", exportTasksCSV);
router.get("/shared", getSharedTasks);
router.patch("/bulk-update", bulkUpdateTasks);
router.patch("/reorder", reorderTasks);
router.post("/bulk-delete", bulkDeleteTasks);
router.put("/:id/share", shareTask);

router.post("/:id/attachments", upload.single("file"), uploadAttachment);
router.delete("/:id/attachments/:attachmentId", deleteAttachment);

const statusValues = ["Pending", "In Progress", "Completed"];
const taskBodyValidation = [
  body("title").isString().trim().notEmpty().withMessage("Title is required"),
  body("description")
    .optional()
    .isString()
    .trim()
    .withMessage("Description must be a string"),
  body("status")
    .optional()
    .isIn(statusValues)
    .withMessage("Status must be Pending, In Progress, or Completed"),
  body("priority")
    .optional()
    .isIn(["Low", "Medium", "High"])
    .withMessage("Priority must be Low, Medium, or High"),
  body("category")
    .optional()
    .isString()
    .trim()
    .withMessage("Category must be a string"),
  body("tags")
    .optional()
    .isArray()
    .withMessage("Tags must be an array of strings"),
  body("tags.*")
    .optional()
    .isString()
    .trim()
    .withMessage("Tag must be a string"),
  body("dueDate")
    .isISO8601()
    .withMessage("dueDate must be a valid date")
    .custom((value) => {
      const selectedDate = new Date(value);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (selectedDate < today) {
        throw new Error("Due date cannot be in the past");
      }
      return true;
    })
];
const taskIdValidation = [
  param("id").isMongoId().withMessage("Invalid task id")
];
router.post("/", taskBodyValidation, validate, createTask);
router.get("/", getTasks);
router.get("/:id", taskIdValidation, validate, getTaskById);
router.get("/:id/history", taskIdValidation, validate, getTaskHistory);
router.put("/:id", [...taskIdValidation, ...taskBodyValidation], validate, updateTask);
router.delete("/:id", taskIdValidation, validate, deleteTask);
module.exports = router;