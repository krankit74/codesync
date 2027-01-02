import { Server } from "socket.io";
import { registerRoomHandlers } from "./roomHandlers.js";
export function initializeSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_ORIGIN
        || "http://localhost:5173",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", socket => {
    console.log("Client connected:", socket.id);

    io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  registerRoomHandlers(socket);

  // Existing server:welcome event

  // Existing client:ping event

  // Existing disconnect event
});

    socket.emit("server:welcome", {
      message: "Connected to CodeSync server",
    });


    socket.on("client:ping", (ack) => {
      console.log("Ping received from:", socket.id);

      if (typeof ack !== "function") return;

      ack({
        success: true,
        message: "Pong from CodeSync server",
        serverTime: new Date().toISOString(),
      });
    });

    socket.on("disconnect", reason => {
      console.log(
        "Client disconnected:",
        socket.id,
        reason
      );
    });
  });

  return io;
}