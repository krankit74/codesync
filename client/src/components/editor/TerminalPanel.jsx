import { useState } from "react";

function TerminalPanel({ nodes = [], output = [] }) {
  const [activeTab, setActiveTab] = useState("terminal");
  const [command, setCommand] = useState("");

  const [history, setHistory] = useState([
    "CodeSync virtual terminal",
    "Type 'help' for available commands.",
  ]);

  function executeCommand(e) {
    e.preventDefault();

    const cmd = command.trim();

    if (!cmd) return;

    if (cmd === "clear") {
      setHistory([]);
      setCommand("");
      return;
    }

    let result;

    switch (cmd) {
      case "help":
        result = "Available commands: help, ls, pwd, clear";
        break;

      case "ls":
        result = nodes
          .filter(node => node.parentId === null)
          .map(node =>
            node.type === "folder" ? `${node.name}/` : node.name
          )
          .join("  ") || "Workspace is empty.";
        break;

      case "pwd":
        result = "/workspace";
        break;

      default:
        result = `Command not supported: ${cmd}`;
    }

    setHistory(prev => [
      ...prev,
      `$ ${cmd}`,
      result,
    ]);

    setCommand("");
  }

  return (
    <div className="h-full flex flex-col bg-[#0d0f13]">

      <div className="flex items-center gap-5 px-4 py-2
                      border-b border-border">

        {["terminal", "output"].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`uppercase text-xs font-medium
              ${activeTab === tab
                ? "text-primary"
                : "text-muted"}`}
          >
            {tab}
          </button>
        ))}

        {activeTab === "terminal" && (
          <button
            onClick={() => setHistory([])}
            className="ml-auto text-xs text-muted
                       hover:text-foreground"
          >
            Clear
          </button>
        )}

      </div>

      {activeTab === "terminal" ? (
        <div className="flex-1 min-h-0 overflow-y-auto
                        p-3 font-mono text-sm">

          {history.map((line, index) => (
            <p
              key={index}
              className={
                line.startsWith("$")
                  ? "text-primary"
                  : "text-muted"
              }
            >
              {line}
            </p>
          ))}

          <form
            onSubmit={executeCommand}
            className="flex gap-2 items-center mt-2"
          >
            <span className="text-primary">$</span>

            <input
              value={command}
              onChange={e => setCommand(e.target.value)}
              aria-label="Terminal command"
              spellCheck={false}
              autoComplete="off"
              className="flex-1 min-w-0 bg-transparent
                         text-foreground outline-none"
            />
          </form>

        </div>
      ) : (
        <div className="flex-1 overflow-y-auto
                        p-3 font-mono text-sm">

          {output.length === 0 ? (
            <p className="text-muted">
              No execution output. Code execution is not connected yet.
            </p>
          ) : (
            output.map((line, index) => (
              <p
                key={index}
                className={
                  line.type === "stderr"
                    ? "text-red-400"
                    : "text-foreground"
                }
              >
                {line.text}
              </p>
            ))
          )}

        </div>
      )}

    </div>
  );
}

export default TerminalPanel;