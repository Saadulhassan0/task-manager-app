require("dotenv").config();
const http = require("http");
const { initSocket } = require("./utils/socket");
const app = require("./app");
const connectDb = require("./config/db");
const PORT = process.env.PORT || 5000;
const startReminderJob = require("./utils/reminderService");

const server = http.createServer(app);
const io = initSocket(server);

// Store io in app for access in controllers if needed
app.set("io", io);

const startServer = async () => {
  await connectDb();
  startReminderJob();
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};
startServer();
