import { apiRequest } from "./api.js";

export function createRoom(name) {
  return apiRequest("/rooms", {
    method: "POST",
    body: JSON.stringify({ name }),
  });
}

export function getRoom(roomId, signal) {
  return apiRequest(
    `/rooms/${encodeURIComponent(roomId)}`,
    { signal }
  );
}

export function joinRoom(roomId) {
  return apiRequest(
    `/rooms/${encodeURIComponent(roomId)}/join`,
    { method: "POST" }
  );
}