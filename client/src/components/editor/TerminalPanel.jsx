function TerminalPanel() {
  return (
    <div className="h-full bg-[#0d0f13]">

      <div className="border-b border-border px-4 py-2">
        <span className="text-xs font-medium text-primary">
          TERMINAL
        </span>
      </div>

      <div className="p-4 font-mono text-sm">

        <p className="text-muted">
          Code execution is not connected yet.
        </p>

        <p className="text-primary mt-3">
          $
        </p>

      </div>

    </div>
  );
}

export default TerminalPanel;