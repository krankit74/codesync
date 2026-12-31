import { useState } from "react";
import { useNavigate, Link } from "react-router";

import Button from "../components/ui/Button";
import { getRecentRooms } from "../utils/roomStorage";
import * as roomApi from "../services/roomApi";

const inputStyle =
  "w-full bg-background border border-border rounded-lg p-3 text-sm outline-none focus:border-primary";

function Dashboard() {
  const navigate = useNavigate();

  const [projectName, setProjectName] = useState("");
  const [roomId, setRoomId] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(null);

  const [recentRooms] = useState(getRecentRooms);

  async function createRoom(e) {
    e.preventDefault();

    if (pending) return;

    setPending("create");
    setError("");

    try {
      const room = await roomApi.createRoom(projectName);

      navigate(`/editor/${room.id}`);
    } catch (error) {
      setError(error.message);
    } finally {
      setPending(null);
    }
  }

  async function joinRoom(e) {
    e.preventDefault();

    if (pending) return;

    setPending("join");
    setError("");

    try {
      const room = await roomApi.joinRoom(roomId.trim());

      navigate(`/editor/${room.id}`);
    } catch (error) {
      setError(error.message);
    } finally {
      setPending(null);
    }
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

        <form
          onSubmit={createRoom}
          className="bg-surface border border-border
                     rounded-xl p-6 space-y-4"
        >
          <h2 className="text-xl font-semibold">
            Create a room
          </h2>

          <label htmlFor="projectName" className="text-sm">
            Project name
          </label>

          <input
            id="projectName"
            placeholder="My React Project"
            value={projectName}
            maxLength={80}
            onChange={e => setProjectName(e.target.value)}
            className={inputStyle}
          />

          <Button
            type="submit"
            disabled={pending !== null}
            className="w-full"
          >
            {pending === "create"
              ? "Creating..."
              : "Create Room"}
          </Button>
        </form>

        <form
          onSubmit={joinRoom}
          className="bg-surface border border-border
                     rounded-xl p-6 space-y-4"
        >
          <h2 className="text-xl font-semibold">
            Join a room
          </h2>

          <label htmlFor="roomId" className="text-sm">
            Room ID
          </label>

          <input
            id="roomId"
            placeholder="Enter room ID"
            value={roomId}
            required
            onChange={e => setRoomId(e.target.value)}
            className={inputStyle}
          />

          <Button
            type="submit"
            variant="secondary"
            disabled={pending !== null}
            className="w-full"
          >
            {pending === "join"
              ? "Joining..."
              : "Join Room"}
          </Button>
        </form>

      </div>

      {error && (
        <p
          role="alert"
          className="bg-red-500/10 border border-red-500/30
                     text-red-400 rounded-lg p-4 mt-6"
        >
          {error}
        </p>
      )}

      <section className="mt-12">
        <h2 className="text-2xl font-semibold mb-6">
          Recent workspaces
        </h2>

        {recentRooms.length === 0 ? (
          <p className="text-muted">
            No recent workspaces.
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">

            {recentRooms.map(room => (
              <Link
                key={room.id}
                to={`/editor/${room.id}`}
                className="block bg-surface border border-border
                           rounded-xl p-5 hover:border-primary/50"
              >
                <h3 className="font-semibold truncate">
                  {room.name}
                </h3>

                <p className="text-muted text-xs mt-3">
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