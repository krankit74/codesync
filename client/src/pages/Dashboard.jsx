import { useState } from "react";
import { useNavigate, Link } from "react-router";

import Button from "../components/ui/Button";
import {
  getRecentRooms,
  saveRoom,
  isValidRoomId,
} from "../utils/roomStorage";

const inputStyle =
  "w-full bg-background border border-border rounded-lg p-3 " +
  "text-sm outline-none focus:border-primary";

function Dashboard() {
  const navigate = useNavigate();

  const [projectName, setProjectName] = useState("");
  const [roomId, setRoomId] = useState("");
  const [error, setError] = useState("");

  const [recentRooms] = useState(getRecentRooms);

  function createRoom(e) {
    e.preventDefault();

    const newRoom = {
      id: crypto.randomUUID(),
      name: projectName.trim() || "Untitled Workspace",
    };

    saveRoom(newRoom);

    navigate(`/editor/${newRoom.id}`);
  }

  function joinRoom(e) {
    e.preventDefault();

    const id = roomId.trim().toLowerCase();

    if (!isValidRoomId(id)) {
      setError("Please enter a valid room ID.");
      return;
    }

    const existingRoom = recentRooms.find(
      room => room.id === id
    );

    saveRoom(
      existingRoom || {
        id,
        name: "Joined Workspace",
      }
    );

    navigate(`/editor/${id}`);
  }

  return (
    <main className="max-w-6xl mx-auto px-6 py-12">

      <h1 className="text-4xl font-bold">
        Your workspaces
      </h1>

      <p className="text-muted mt-3">
        Create a workspace or join an existing coding room.
      </p>

      <div className="grid md:grid-cols-2 gap-6 mt-10">

        {/* Create room */}
        <form
          onSubmit={createRoom}
          className="bg-surface border border-border
                     rounded-xl p-6 space-y-4"
        >
          <h2 className="text-xl font-semibold">
            Create a room
          </h2>

          <p className="text-muted text-sm">
            Start a new coding workspace.
          </p>

          <label htmlFor="projectName" className="text-sm">
            Project name
          </label>

          <input
            id="projectName"
            type="text"
            placeholder="My React Project"
            value={projectName}
            maxLength={80}
            onChange={e => setProjectName(e.target.value)}
            className={inputStyle}
          />

          <Button type="submit" className="w-full">
            Create Room
          </Button>
        </form>

        {/* Join room */}
        <form
          onSubmit={joinRoom}
          className="bg-surface border border-border
                     rounded-xl p-6 space-y-4"
        >
          <h2 className="text-xl font-semibold">
            Join a room
          </h2>

          <p className="text-muted text-sm">
            Open a workspace using its room ID.
          </p>

          <label htmlFor="roomId" className="text-sm">
            Room ID
          </label>

          <input
            id="roomId"
            type="text"
            placeholder="Enter room ID"
            value={roomId}
            onChange={e => {
              setRoomId(e.target.value);
              setError("");
            }}
            className={inputStyle}
          />

          {error && (
            <p role="alert" className="text-red-400 text-sm">
              {error}
            </p>
          )}

          <Button
            type="submit"
            variant="secondary"
            className="w-full"
          >
            Join Room
          </Button>
        </form>

      </div>

      {/* Recent workspaces */}
      <section className="mt-12">
        <h2 className="text-2xl font-semibold mb-6">
          Recent workspaces
        </h2>

        {recentRooms.length === 0 ? (
          <div className="border border-dashed border-border
                          rounded-xl p-10 text-center text-muted">
            No workspaces yet. Create your first room.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">

            {recentRooms.map(room => (
              <Link
                key={room.id}
                to={`/editor/${room.id}`}
                className="block bg-surface border border-border
                           rounded-xl p-5 hover:border-primary/50
                           transition-colors"
              >
                <h3 className="font-semibold truncate">
                  {room.name}
                </h3>

                <p className="text-muted text-xs font-mono mt-3">
                  {room.id.slice(0, 8)}...
                </p>

                <p className="text-primary text-sm mt-4">
                  Open workspace →
                </p>
              </Link>
            ))}

          </div>
        )}
      </section>

    </main>
  );
}

export default Dashboard;