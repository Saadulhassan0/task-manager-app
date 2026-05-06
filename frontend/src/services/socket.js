import { io } from "socket.io-client";

let socket;

export const initSocket = (token) => {
  if (socket) return socket;

  socket = io(import.meta.env.VITE_API_BASE_URL || "http://localhost:5001", {
    auth: {
      token
    }
  });

  socket.on("connect", () => {
    console.log("Connected to notification server");
  });

  socket.on("connect_error", (err) => {
    console.error("Socket connection error:", err.message);
  });

  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
