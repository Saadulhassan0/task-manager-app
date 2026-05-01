const express = require("express");
const { body, param } = require("express-validator");
const { addComment, getTaskComments, deleteComment } = require("../controllers/commentController");
const validate = require("../middlewares/validate");
const protect = require("../middlewares/auth");

const router = express.Router();
router.use(protect);

router.get("/task/:taskId", [
  param("taskId").isMongoId().withMessage("Invalid task id")
], validate, getTaskComments);

router.post("/task/:taskId", [
  param("taskId").isMongoId().withMessage("Invalid task id"),
  body("content").isString().trim().notEmpty().withMessage("Content is required")
], validate, addComment);

router.delete("/:id", [
  param("id").isMongoId().withMessage("Invalid comment id")
], validate, deleteComment);

module.exports = router;
