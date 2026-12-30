import { useState } from "react";
import { useParams, Link } from "react-router";

import EditorLayout from "../layouts/EditorLayout";
import FileExplorer from "../components/editor/FileExplorer";
import EditorTabs from "../components/editor/EditorTabs";
import CollaboratorsPanel from "../components/editor/CollaboratorsPanel";
import TerminalPanel from "../components/editor/TerminalPanel";
import Button from "../components/ui/Button";

import {
  getRecentRooms,
  isValidRoomId,
} from "../utils/roomStorage";

const files = [
  {
    id: "app",
    name: "App.jsx",
    language: "javascript",
    content: `function App() {
  return (
    <h1>Hello CodeSync!</h1>
  );
}

export default App;`,
  },
  {
    id: "css",
    name: "index.css",
    language: "css",
    content: `body {
  margin: 0;
  background: #111318;
  color: white;
}`,
  },
  {
    id: "main",
    name: "main.jsx",
    language: "javascript",
    content: `import { createRoot } from "react-dom/client";
import App from "./App";

createRoot(document.getElementById("root"))
  .render(<App />);`,
  },
];

function Editor() {
  const { roomId } = useParams();

  const [activeFile, setActiveFile] = useState("app");
  const [message, setMessage] = useState("");

  const room = getRecentRooms().find(
    item => item.id === roomId
  );

  const currentFile = files.find(
    file => file.id === activeFile
  );

  async function copyRoomId() {
    try {
      await navigator.clipboard.writeText(roomId);
      setMessage("Copied!");
    } catch {
      setMessage("Unable to copy");
    }
  }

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

  const header = (
    <header className="flex flex-wrap items-center
                       justify-between gap-3 px-5 py-3
                       border-b border-border bg-surface">

      <div className="flex items-center gap-4 min-w-0">
        <Link to="/dashboard" className="font-bold text-primary">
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
          files={files}
          activeFile={activeFile}
          onSelect={setActiveFile}
        />
      }

      tabs={
        <EditorTabs
          files={files}
          activeFile={activeFile}
          onSelect={setActiveFile}
        />
      }

      editor={
        <div className="p-5 font-mono text-sm">
          {currentFile.content.split("\n").map((line, index) => (
            <div
              key={index}
              className="flex gap-5 leading-7 whitespace-pre"
            >
              <span className="text-muted select-none w-6
                               shrink-0 text-right">
                {index + 1}
              </span>

              <span className="text-emerald-300">
                {line}
              </span>
            </div>
          ))}
        </div>
      }

      terminal={<TerminalPanel />}

      collaborators={<CollaboratorsPanel />}

    />
  );
}

export default Editor;