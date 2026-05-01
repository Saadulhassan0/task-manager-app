require("dotenv").config();
const app = require("./app");
const connectDb = require("./config/db");
const PORT = process.env.PORT || 5000;
const startReminderJob = require("./utils/reminderService");

const startServer = async () => {
  await connectDb();
  startReminderJob();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};
startServer();
