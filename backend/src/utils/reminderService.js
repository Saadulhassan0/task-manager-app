const cron = require("node-cron");
const Task = require("../models/Task");
const User = require("../models/User");
const { sendTaskReminder } = require("./emailService");

const startReminderJob = () => {
  // Run every day at 9:00 AM
  cron.schedule("0 9 * * *", async () => {
    console.log("Running daily task reminder job...");
    try {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);

      const endOfTomorrow = new Date(tomorrow);
      endOfTomorrow.setHours(23, 59, 59, 999);

      // Find tasks due tomorrow that are not completed
      const tasksDueTomorrow = await Task.find({
        dueDate: {
          $gte: tomorrow,
          $lte: endOfTomorrow
        },
        status: { $ne: "Completed" }
      }).populate("user");

      console.log(`Found ${tasksDueTomorrow.length} tasks due tomorrow.`);

      for (const task of tasksDueTomorrow) {
        if (task.user && task.user.email) {
          await sendTaskReminder(
            task.user.email,
            task.user.name,
            task.title,
            task.dueDate
          );
        }
      }
    } catch (error) {
      console.error("Error in reminder job:", error);
    }
  });

  console.log("Task reminder job scheduled (Daily at 9:00 AM)");
};

module.exports = startReminderJob;
