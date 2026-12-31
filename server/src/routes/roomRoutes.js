import { Router } from "express";

import {
  createRoom,
  getRoom,
  joinRoom,
} from "../controllers/roomController.js";

import {
  validateCreateRoom,
  validateRoomId,
} from "../middleware/roomValidation.js";

const router = Router();

router.post("/", validateCreateRoom, createRoom);

router.get("/:roomId", validateRoomId, getRoom);

router.post("/:roomId/join", validateRoomId, joinRoom);

export default router;