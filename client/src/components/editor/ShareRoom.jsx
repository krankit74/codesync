import { useRef, useState } from "react";
import Button from "../ui/Button";

function ShareRoom({ roomId }) {
  const dialogRef = useRef(null);
  const [message, setMessage] = useState("");

  const inviteLink =
    `${window.location.origin}/editor/${roomId}`;

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      setMessage("Copied successfully!");
    } catch {
      setMessage("Please copy the text manually.");
    }
  }

  return (
    <>
      <Button
        onClick={() => {
          setMessage("");
          dialogRef.current.showModal();
        }}
      >
        Share Room
      </Button>

      <dialog
        ref={dialogRef}
        aria-labelledby="share-title"
        className="m-auto w-[92%] max-w-md rounded-xl
                   border border-border bg-surface
                   text-foreground p-6 backdrop:bg-black/70"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 id="share-title" className="text-xl font-semibold">
            Share workspace
          </h2>

          <button
            onClick={() => dialogRef.current.close()}
            aria-label="Close share dialog"
          >
            ×
          </button>
        </div>

        <label className="text-sm">Room ID</label>

        <input
          aria-label="Room ID"
          readOnly
          value={roomId}
          className="w-full bg-background border border-border
                     rounded-lg p-3 mt-2 text-sm"
        />

        <Button
          variant="secondary"
          className="w-full mt-3"
          onClick={() => copyText(roomId)}
        >
          Copy Room ID
        </Button>

        <div className="mt-6">
          <label className="text-sm">Invitation link</label>

          <input
            aria-label="Invitation link"
            readOnly
            value={inviteLink}
            className="w-full bg-background border border-border
                       rounded-lg p-3 mt-2 text-sm"
          />

          <Button
            className="w-full mt-3"
            onClick={() => copyText(inviteLink)}
          >
            Copy Invite Link
          </Button>
        </div>

        <p role="status" className="text-primary text-sm mt-4">
          {message}
        </p>
      </dialog>
    </>
  );
}

export default ShareRoom;