function EditorTabs({
  files,
  activeFile,
  onSelect,
  onClose,
}) {
  return (
    <div className="flex min-h-11 bg-surface
                    border-b border-border overflow-x-auto">

      {files.map(file => (
        <div
          key={file.id}
          className={`flex items-center gap-3 px-4
                      border-r border-border shrink-0
            ${
              activeFile === file.id
                ? "bg-background text-primary"
                : "text-muted"
            }`}
        >
          <button
            onClick={() => onSelect(file.id)}
            className="text-sm py-3"
          >
            {file.name}
          </button>

          <button
            onClick={() => onClose(file.id)}
            title="Close tab"
            className="text-muted hover:text-red-400"
          >
            ×
          </button>
        </div>
      ))}

    </div>
  );
}

export default EditorTabs;