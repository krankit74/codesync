function FileExplorer({ files, activeFile, onSelect }) {
  return (
    <div className="p-3">

      <h2 className="text-xs font-semibold
                     text-muted tracking-wider mb-5">
        EXPLORER
      </h2>

      <p className="text-sm font-medium mb-3">
        ▾ src
      </p>

      <div className="space-y-1">

        {files.map(file => (
          <button
            key={file.id}
            onClick={() => onSelect(file.id)}
            className={`w-full flex items-center gap-3
                        text-sm text-left px-3 py-2 rounded
                        ${
                          activeFile === file.id
                            ? "bg-border text-primary"
                            : "text-muted hover:bg-border"
                        }`}
          >
            <span
              className={
                file.language === "css"
                  ? "text-blue-400"
                  : "text-yellow-400"
              }
            >
              {file.language === "css" ? "#" : "JS"}
            </span>

            {file.name}
          </button>
        ))}

      </div>

    </div>
  );
}

export default FileExplorer;