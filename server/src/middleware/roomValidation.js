import AppError from "../utils/AppError.js";

export function validateCreateRoom(req, res, next) {
  const body = req.body ?? {};

  if (typeof body !== "object" || Array.isArray(body)) {
    return next(new AppError("Invalid request body", 400));
  }

  const name = body.name === undefined ? "" : body.name;

  if (typeof name !== "string" || name.trim().length > 80) {
    return next(
      new AppError("Room name must be a string of up to 80 characters", 400)
    );
  }

  req.roomName = name.trim() || "Untitled Workspace";

  next();
}

export function validateRoomId(req, res, next) {
  const { roomId } = req.params;

  const pattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!pattern.test(roomId)) {
    return next(new AppError("Invalid room ID", 400));
  }

  req.roomId = roomId.toLowerCase();

  next();
}