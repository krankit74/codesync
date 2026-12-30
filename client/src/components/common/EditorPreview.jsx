const code = [
  "function App() {",
  "  return (",
  "    <h1>Build together</h1>",
  "  );",
  "}",
  "",
  "export default App;",
];

function EditorPreview() {
  return (
    <div className="bg-surface border border-border
                    rounded-xl overflow-hidden shadow-2xl">

      {/* Window header */}
      <div className="flex items-center gap-2
                      border-b border-border p-4">
        <span className="w-3 h-3 rounded-full bg-red-400" />
        <span className="w-3 h-3 rounded-full bg-yellow-400" />
        <span className="w-3 h-3 rounded-full bg-green-400" />

        <span className="ml-auto text-xs text-muted">
          Workspace preview
        </span>
      </div>

      <div className="flex min-h-64">

        {/* File explorer */}
        <aside className="hidden sm:block w-36 bg-background
                          border-r border-border p-4">
          <p className="text-xs text-muted mb-4">
            EXPLORER
          </p>

          <ul className="space-y-3 text-sm text-muted">
            <li>src/</li>

            <li className="text-primary bg-surface p-2 rounded">
              App.jsx
            </li>

            <li>main.jsx</li>
            <li>index.css</li>
            <li>package.json</li>
          </ul>
        </aside>

        {/* Code area */}
        <div className="flex-1 min-w-0">
          <div className="border-b border-border
                          px-4 py-3 text-sm">
            App.jsx
          </div>

          <div className="p-4 font-mono text-xs sm:text-sm
                          overflow-x-auto">
            {code.map((line, index) => (
              <div
                key={index}
                className="flex gap-4 leading-7 whitespace-pre"
              >
                <span className="text-muted select-none w-4">
                  {index + 1}
                </span>

                <span className="text-green-300">
                  {line}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}

export default EditorPreview;