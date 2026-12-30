function EditorTabs({ files, activeFile, onSelect }) {
  return (
    <div className="flex bg-surface border-b
                    border-border overflow-x-auto">

      {files.map(file => (
        <button
          key={file.id}
          onClick={() => onSelect(file.id)}
          className={`px-5 py-3 text-sm whitespace-nowrap
                      border-r border-border
                      ${
                        activeFile === file.id
                          ? "bg-background text-primary border-t-2 border-t-primary"
                          : "text-muted hover:text-foreground"
                      }`}
        >
          {file.name}
        </button>
      ))}

    </div>
  );
}

export default EditorTabs;