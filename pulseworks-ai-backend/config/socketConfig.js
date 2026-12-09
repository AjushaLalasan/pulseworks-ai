const { Server } = require("socket.io");
const socketAuth = require("../middleware/socketAuth");

const initializeSocket = (server) => {
  // Get frontend URL from environment variables
  const allowedOrigin = process.env.CLIENT_URL || "http://localhost:5173";

  const io = new Server(server, {
    cors: {
      origin: allowedOrigin,
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  // JWT authentication
  io.use(socketAuth);

  // Connection handling
  io.on("connection", (socket) => {
    console.log(
      "Authenticated user connected:",
      socket.user.name,
      socket.user.role,
    );

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.user.name);
    });
  });

  return io;
};

module.exports = initializeSocket;
