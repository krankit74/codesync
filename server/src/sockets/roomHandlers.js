import { getRoomById } from "../services/roomService.js";

export function registerRoomHandlers(socket) {
  function leaveCurrentRoom() {
    const roomId = socket.data.roomId;

    if (!roomId) return;

    const channel = `room:${roomId}`;

    socket.leave(channel);
    delete socket.data.roomId;

    socket.to(channel).emit("room:notice", {
      type: "left",
      roomId,
      socketId: socket.id,
    });

    console.log(`${socket.id} left room ${roomId}`);
  }

  socket.on("room:join", (requestedRoomId, ack) => {
    if (typeof ack !== "function") return;

    if (typeof requestedRoomId !== "string") {
      return ack({
        success: false,
        message: "Invalid room ID",
      });
    }

    const roomId = requestedRoomId.trim().toLowerCase();

    try {
      getRoomById(roomId);
    } catch {
      return ack({
        success: false,
        message: "Room not found",
      });
    }

    // Prevent duplicate room joins
    if (socket.data.roomId === roomId) {
      return ack({ success: true, roomId });
    }

    // Leave previous workspace
    leaveCurrentRoom();

    const channel = `room:${roomId}`;

    socket.join(channel);
    socket.data.roomId = roomId;

    socket.to(channel).emit("room:notice", {
      type: "joined",
      roomId,
      socketId: socket.id,
    });

    console.log(`${socket.id} joined room ${roomId}`);

    ack({
      success: true,
      roomId,
    });
  });

  socket.on("room:leave", leaveCurrentRoom);

  socket.on("disconnecting", leaveCurrentRoom);
}