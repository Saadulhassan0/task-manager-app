const socketIo = require("socket.io");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

let io;
const users = new Map(); // userId -> socketId

const initSocket = (server) => {
  io = socketIo(server, {
    cors: {
      origin: "*", // In production, replace with your frontend URL
      methods: ["GET", "POST"]
    }
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) return next(new Error("Authentication error"));

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select("-password");
      
      if (!user) return next(new Error("User not found"));
      
      socket.user = user;
      next();
    } catch (err) {
      next(new Error("Authentication error"));
    }
  });

  io.on("connection", (socket) => {
    console.log(`User connected: ${socket.user.name} (${socket.id})`);
    users.set(socket.user._id.toString(), socket.id);

    socket.on("disconnect", () => {
      console.log(`User disconnected: ${socket.user.name}`);
      users.delete(socket.user._id.toString());
    });
  });

  return io;
};

const getIo = () => {
  if (!io) throw new Error("Socket.io not initialized");
  return io;
};

const sendNotification = (userId, data) => {
  const socketId = users.get(userId.toString());
  if (socketId && io) {
    io.to(socketId).emit("notification", data);
  }
};

const broadcastToUsers = (userIds, event, data) => {
  if (!io) return;
  userIds.forEach(id => {
    const socketId = users.get(id.toString());
    if (socketId) {
      io.to(socketId).emit(event, data);
    }
  });
};

module.exports = { initSocket, getIo, sendNotification, broadcastToUsers };
