const STORAGE_KEY = "codesync-rooms";

export function isValidRoomId(id) {
  const pattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  return pattern.test(id);
}

export function getRecentRooms() {
  try {
    const data = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function saveRoom(room) {
  const rooms = getRecentRooms();

  const updatedRooms = [
    room,
    ...rooms.filter(item => item.id !== room.id),
  ];

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(updatedRooms)
  );
}