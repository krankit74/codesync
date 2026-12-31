import * as roomService from "../services/roomService.js";

export function createRoom(req, res) {
  const room = roomService.createRoom(req.roomName);

  res.status(201).json({
    success: true,
    message: "Room created successfully",
    data: room,
  });
}

export function getRoom(req, res) {
  const room = roomService.getRoomById(req.roomId);

  res.status(200).json({
    success: true,
    data: room,
  });
}

export function joinRoom(req, res) {
  const room = roomService.joinRoom(req.roomId);

  res.status(200).json({
    success: true,
    message: "Room found successfully",
    data: room,
  });
}