import { randomUUID } from "node:crypto";
import AppError from "../utils/AppError.js";

const rooms = new Map();

export function createRoom(name) {
  const room = {
    id: randomUUID(),
    name,
    createdAt: new Date().toISOString(),
  };

  rooms.set(room.id, room);

  return room;
}

export function getRoomById(roomId) {
  const room = rooms.get(roomId);

  if (!room) {
    throw new AppError("Room not found", 404);
  }

  return room;
}

export function joinRoom(roomId) {
  return getRoomById(roomId);
}