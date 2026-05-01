const express = require("express");
const { body } = require("express-validator");
const { register, login, getProfile, sendOTPToEmail, forgotPassword, resetPassword } = require("../controllers/authController");
const validate = require("../middlewares/validate");
const protect = require("../middlewares/auth");

const router = express.Router();

router.post("/send-otp", [
  body("email").isEmail().withMessage("Valid email is required")
], validate, sendOTPToEmail);

router.post("/forgot-password", [
  body("email").isEmail().withMessage("Valid email is required")
], validate, forgotPassword);

router.post("/reset-password", [
  body("email").isEmail().withMessage("Valid email is required"),
  body("otp").notEmpty().withMessage("Reset code is required"),
  body("newPassword").isLength({ min: 6 }).withMessage("New password must be at least 6 characters")
], validate, resetPassword);

router.post(
  "/register",
  [
    body("name").isString().trim().notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters")
  ],
  validate,
  register
);

router.post(
  "/login",
  [
    body("email").isEmail().withMessage("Valid email is required"),
    body("password").notEmpty().withMessage("Password is required")
  ],
  validate,
  login
);

router.get("/me", protect, getProfile);

module.exports = router;
