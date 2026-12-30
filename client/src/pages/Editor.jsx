import { useState } from "react";
import { useParams, Link } from "react-router";
import Button from "../components/ui/Button";

import {
  getRecentRooms,
  isValidRoomId,
} from "../utils/roomStorage";

function Editor() {
  const { roomId } = useParams();
  const [message, setMessage] = useState("");

  const room = getRecentRooms().find(
    item => item.id === roomId
  );

  async function copyRoomId() {
    try {
      await navigator.clipboard.writeText(roomId);
      setMessage("Room ID copied!");
    } catch {
      setMessage("Please copy the room ID manually.");
    }
  }

  if (!roomId || !isValidRoomId(roomId)) {
    return (
      <main className="p-10">
        <h1 className="text-xl">Invalid room ID</h1>

        <Link to="/dashboard" className="text-primary">
          Return to dashboard
        </Link>
      </main>
    );
  }

  return (
    <main className="max-w-4xl mx-auto px-6 py-12">

      <Link
        to="/dashboard"
        className="text-muted hover:text-primary"
      >
        ← Back to dashboard
      </Link>

      <h1 className="text-3xl font-bold mt-6">
        {room?.name || "Workspace"}
      </h1>

      <div className="bg-surface border border-border
                      rounded-xl p-6 mt-6">

        <p className="text-muted text-sm">Room ID</p>

        <p className="font-mono text-primary
                      break-all mt-3 mb-5">
          {roomId}
        </p>

        <Button onClick={copyRoomId}>
          Copy Room ID
        </Button>

        {message && (
          <p role="status" className="text-muted text-sm mt-3">
            {message}
          </p>
        )}

      </div>

      <div className="border border-dashed border-border
                      rounded-xl p-12 text-center
                      text-muted mt-6">
        Editor workspace coming in the next step.
      </div>

    </main>
  );
}

export default Editor;