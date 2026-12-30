import { useState } from "react";
import { useParams, Link } from "react-router";

import EditorLayout from "../layouts/EditorLayout";
import FileExplorer from "../components/editor/FileExplorer";
import EditorTabs from "../components/editor/EditorTabs";
import CodeEditor from "../components/editor/CodeEditor";
import TerminalPanel from "../components/editor/TerminalPanel";
import CollaboratorsPanel from "../components/editor/CollaboratorsPanel";
import Button from "../components/ui/Button";

import useWorkspace from "../hooks/useWorkspace";

import {
  getRecentRooms,
  isValidRoomId,
} from "../utils/roomStorage";

function RoomWorkspace({ roomId }) {
  const [message, setMessage] = useState("");

  const workspace = useWorkspace(roomId);

  const room = getRecentRooms().find(
    item => item.id === roomId
  );

  async function copyRoomId() {
    try {
      await navigator.clipboard.writeText(roomId);
      setMessage("Copied!");
    } catch {
      setMessage("Unable to copy");
    }
  }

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

      <div className="flex items-center gap-3">
        <span role="status" className="text-xs text-primary">
          {message}
        </span>

        <Button onClick={copyRoomId}>
          Copy Room ID
        </Button>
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

      terminal={<TerminalPanel />}

      collaborators={<CollaboratorsPanel />}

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

  return (
    <RoomWorkspace key={roomId} roomId={roomId} />
  );
}

export default Editor;