const nodemailer = require("nodemailer");

// Configure the transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS, // Use an App Password for Gmail
  },
});

const sendLoginNotification = async (userEmail, userName) => {
  try {
    const mailOptions = {
      from: `"TaskPro Support" <${process.env.EMAIL_USER}>`,
      to: userEmail,
      subject: "Security Alert: New Login to TaskPro",
      html: `
        <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
          <h2 style="color: #2563eb;">New Login Detected</h2>
          <p>Hi <strong>${userName}</strong>,</p>
          <p>This is a security notification to let you know that your TaskPro account was just accessed.</p>
          <p style="background: #f8fafc; padding: 10px; border-radius: 5px;">
            <strong>Time:</strong> ${new Date().toLocaleString()}<br>
            <strong>Service:</strong> TaskPro Web App
          </p>
          <p>If this was you, you can ignore this email. If you don't recognize this activity, please change your password immediately.</p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="font-size: 12px; color: #64748b;">This is an automated security message. Please do not reply to this email.</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`Login notification sent to ${userEmail}`);
  } catch (error) {
    console.error("Failed to send login notification:", error);
  }
};

const sendOTP = async (userEmail, otpCode) => {
  try {
    const mailOptions = {
      from: `"TaskPro Support" <${process.env.EMAIL_USER}>`,
      to: userEmail,
      subject: "TaskPro: Your Verification Code",
      html: `
        <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px; text-align: center;">
          <h2 style="color: #2563eb;">Verify Your Email</h2>
          <p>Thank you for choosing TaskPro. Use the following code to complete your registration:</p>
          <div style="font-size: 32px; font-weight: 800; color: #2563eb; letter-spacing: 5px; margin: 20px 0;">
            ${otpCode}
          </div>
          <p style="color: #64748b; font-size: 14px;">This code will expire in 5 minutes.</p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="font-size: 12px; color: #64748b;">If you didn't request this, please ignore this email.</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`OTP sent to ${userEmail}`);
  } catch (error) {
    console.error("Failed to send OTP:", error);
  }
};

const sendTaskReminder = async (userEmail, userName, taskTitle, dueDate) => {
  try {
    const mailOptions = {
      from: `"TaskPro Reminders" <${process.env.EMAIL_USER}>`,
      to: userEmail,
      subject: `Reminder: Your task "${taskTitle}" is due tomorrow!`,
      html: `
        <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
          <h2 style="color: #2563eb;">Task Reminder</h2>
          <p>Hi <strong>${userName}</strong>,</p>
          <p>This is a friendly reminder that your task is due in <strong>1 day</strong>.</p>
          <div style="background: #f8fafc; padding: 15px; border-radius: 8px; border-left: 4px solid #2563eb; margin: 20px 0;">
            <p style="margin: 0; font-weight: 600;">${taskTitle}</p>
            <p style="margin: 5px 0 0; color: #64748b; font-size: 14px;">Due Date: ${new Date(dueDate).toLocaleDateString()}</p>
          </div>
          <p>Please log in to TaskPro to complete your task.</p>
          <a href="http://localhost:3000" style="display: inline-block; background: #2563eb; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin-top: 10px;">Go to TaskPro</a>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="font-size: 12px; color: #64748b;">You are receiving this because you have a task due soon.</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`Task reminder sent to ${userEmail} for task: ${taskTitle}`);
  } catch (error) {
    console.error("Failed to send task reminder:", error);
  }
};

module.exports = {
  sendLoginNotification,
  sendOTP,
  sendTaskReminder
};
