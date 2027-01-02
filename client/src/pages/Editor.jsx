import { useParams, Link } from "react-router";
import useSocket from "../hooks/useSocket";
import EditorLayout from "../layouts/EditorLayout";
import FileExplorer from "../components/editor/FileExplorer";
import EditorTabs from "../components/editor/EditorTabs";
import CodeEditor from "../components/editor/CodeEditor";
import TerminalPanel from "../components/editor/TerminalPanel";
import CollaboratorsPanel from "../components/editor/CollaboratorsPanel";
import ShareRoom from "../components/editor/ShareRoom";
import SocketDiagnostics from "../components/editor/SocketDiagnostics";

import useWorkspace from "../hooks/useWorkspace";

import { useState, useEffect } from "react";
import { getRoom } from "../services/roomApi";

import {
  saveRoom,
  isValidRoomId,
} from "../utils/roomStorage";

function RoomWorkspace({ roomId, room }) {
  const workspace = useWorkspace(roomId);
const { socket, status, roomStatus } = useSocket(roomId);
  // const room = getRecentRooms().find(
  //   item => item.id === roomId
  // );

  const header = (
    <header className="flex flex-wrap items-center
                       justify-between gap-3 px-5 py-3
                       border-b border-border bg-surface">

      <div className="flex items-center gap-4 min-w-0">
        <Link
          to="/dashboard"
          className="font-bold text-primary"
        >
          CodeSync
        </Link>

        <span className="text-muted truncate">
          / {room?.name || "Workspace"}
        </span>
      </div>

      <div className="flex items-center gap-4">
  <span
    className={`text-xs ${
      status === "connected"
        ? "text-green-400"
        : "text-red-400"
    }`}
  >
    ● Socket: {status}
  </span>

  <span
  role="status"
  className={`text-xs ${
    roomStatus === "joined"
      ? "text-green-400"
      : "text-yellow-400"
  }`}
>
  ● Room: {roomStatus}
</span>

<SocketDiagnostics
  socket={socket}
  status={status}
/>

  <ShareRoom roomId={roomId} />
</div>

    </header>
  );

  return (
    <EditorLayout
      header={header}

      explorer={
        <FileExplorer
          nodes={workspace.nodes}
          activeFile={workspace.activeFile}
          onSelect={workspace.openFile}
          onCreate={workspace.createNode}
          onRename={workspace.renameNode}
          onDelete={workspace.deleteNode}
        />
      }

      tabs={
        <EditorTabs
          files={workspace.openTabs}
          activeFile={workspace.activeFile}
          onSelect={workspace.openFile}
          onClose={workspace.closeTab}
        />
      }

      editor={
        workspace.currentFile ? (
          <CodeEditor
            roomId={roomId}
            file={workspace.currentFile}
            onContentChange={workspace.updateFile}
          />
        ) : (
          <div className="absolute inset-0 flex items-center
                          justify-center text-muted">
            Select a file to start editing.
          </div>
        )
      }

      terminal={
        <TerminalPanel nodes={workspace.nodes} />
      }

      collaborators={
        <CollaboratorsPanel
          members={[
            {
              id: "local-user",
              name: "Ankit",
              isSelf: true,
            },
          ]}
        />
      }
    />
  );
}

function VerifiedRoom({ roomId }) {
  const [result, setResult] = useState({
    status: "loading",
  });

  useEffect(() => {
    const controller = new AbortController();

    getRoom(roomId, controller.signal)
      .then(room => {
        if (controller.signal.aborted) return;

        try {
          saveRoom(room);
        } catch (error) {
          console.warn("Unable to save recent room", error);
        }

        setResult({
          status: "success",
          room,
        });
      })
      .catch(error => {
        if (controller.signal.aborted) return;

        setResult({
          status: "error",
          message: error.message,
        });
      });

    return () => controller.abort();
  }, [roomId]);

  if (result.status === "loading") {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-muted">Loading workspace...</p>
      </main>
    );
  }

  if (result.status === "error") {
    return (
      <main className="min-h-screen flex flex-col
                       items-center justify-center gap-4">

        <h1 className="text-2xl text-red-400">
          {result.message}
        </h1>

        <Link to="/dashboard" className="text-primary">
          Back to dashboard
        </Link>

      </main>
    );
  }

  return (
    <RoomWorkspace
      roomId={roomId}
      room={result.room}
    />
  );
}

function Editor() {
  const { roomId } = useParams();

  if (!roomId || !isValidRoomId(roomId)) {
    return (
      <main className="p-10">
        <h1>Invalid room ID</h1>

        <Link to="/dashboard" className="text-primary">
          Back to dashboard
        </Link>
      </main>
    );
  }

  const id = roomId.toLowerCase();

  return <VerifiedRoom key={id} roomId={id} />;
}

export default Editor;