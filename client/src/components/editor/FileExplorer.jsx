import { useState } from "react";

function FileTree({
  nodes,
  parentId,
  activeFile,
  selectedFolder,
  onSelectFolder,
  onSelect,
  onRename,
  onDelete,
}) {
  const [collapsed, setCollapsed] = useState([]);

  const children = nodes.filter(
    node => node.parentId === parentId
  );

  function toggleFolder(id) {
    setCollapsed(prev =>
      prev.includes(id)
        ? prev.filter(item => item !== id)
        : [...prev, id]
    );
  }

  return (
    <div className="space-y-1">
      {children.map(node => {
        const isFolder = node.type === "folder";

        const selected = isFolder
          ? selectedFolder === node.id
          : activeFile === node.id;

        return (
          <div key={node.id}>

            <div
              className={`flex items-center gap-1 rounded px-1
                ${selected ? "bg-border text-primary" : "text-muted"}`}
            >
              {isFolder && (
                <button
                  onClick={() => toggleFolder(node.id)}
                  className="px-1"
                  aria-label={`Toggle ${node.name}`}
                >
                  {collapsed.includes(node.id) ? "▸" : "▾"}
                </button>
              )}

              <button
                onClick={() =>
                  isFolder
                    ? onSelectFolder(node.id)
                    : onSelect(node.id)
                }
                className="flex-1 min-w-0 truncate
                           text-left text-sm py-2"
                title={node.name}
              >
                {isFolder ? "📁" : "▫"} {node.name}
              </button>

              <button
                onClick={() => onRename(node.id)}
                title="Rename"
                className="text-xs hover:text-primary"
              >
                ✎
              </button>

              <button
                onClick={() => onDelete(node.id)}
                title="Delete"
                className="text-xs hover:text-red-400 px-1"
              >
                ×
              </button>
            </div>

            {isFolder && !collapsed.includes(node.id) && (
              <div className="ml-3 pl-2 border-l border-border">

                <FileTree
                  nodes={nodes}
                  parentId={node.id}
                  activeFile={activeFile}
                  selectedFolder={selectedFolder}
                  onSelectFolder={onSelectFolder}
                  onSelect={onSelect}
                  onRename={onRename}
                  onDelete={onDelete}
                />

              </div>
            )}

          </div>
        );
      })}
    </div>
  );
}

function FileExplorer({
  nodes,
  activeFile,
  onSelect,
  onCreate,
  onRename,
  onDelete,
}) {
  const [selectedFolder, setSelectedFolder] = useState(null);

  const parent = nodes.some(
    node => node.id === selectedFolder && node.type === "folder"
  )
    ? selectedFolder
    : null;

  return (
    <div className="p-3">

      <h2 className="text-xs font-semibold
                     text-muted tracking-wider mb-4">
        EXPLORER
      </h2>

      <div className="flex gap-2 mb-4 text-xs">

        <button
          onClick={() => onCreate("file", parent)}
          className="bg-background border border-border
                     rounded px-2 py-1 hover:text-primary"
        >
          + File
        </button>

        <button
          onClick={() => onCreate("folder", parent)}
          className="bg-background border border-border
                     rounded px-2 py-1 hover:text-primary"
        >
          + Folder
        </button>

      </div>

      <button
        onClick={() => setSelectedFolder(null)}
        className="mb-3 text-sm text-primary"
      >
        Workspace (root)
      </button>

      <p className="text-xs text-muted mb-3">
        Create in: {
          nodes.find(node => node.id === parent)?.name || "root"
        }
      </p>

      <FileTree
        nodes={nodes}
        parentId={null}
        activeFile={activeFile}
        selectedFolder={parent}
        onSelectFolder={setSelectedFolder}
        onSelect={onSelect}
        onRename={onRename}
        onDelete={onDelete}
      />

    </div>
  );
}

export default FileExplorer;