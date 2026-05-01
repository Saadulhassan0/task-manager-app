const mongoose = require("mongoose");

const otpSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
  },
  code: {
    type: String,
    required: true,
  },
  expiresAt: {
    type: Date,
    required: true,
    index: { expires: '5m' } // Automatically delete after 5 minutes
  }
}, { timestamps: true });

module.exports = mongoose.model("OTP", otpSchema);
