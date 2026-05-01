const express = require("express");
const cors = require("cors");
const taskRoutes = require("./routes/taskRoutes");
const authRoutes = require("./routes/authRoutes");
const commentRoutes = require("./routes/commentRoutes");
const errorHandler = require("./middlewares/errorHandler");
const app = express();
app.use(cors());
app.use(express.json());
app.get("/health", (req, res) => {
  res.status(200).json({ message: "API is running" });
});
app.use("/auth", authRoutes);
app.use("/tasks", taskRoutes);
app.use("/comments", commentRoutes);
app.use(errorHandler);
module.exports = app;