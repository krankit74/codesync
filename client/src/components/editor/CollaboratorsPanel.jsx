function CollaboratorsPanel() {
  return (
    <div className="p-4">

      <h2 className="text-xs font-semibold text-muted
                     tracking-wider mb-5">
        COLLABORATORS
      </h2>

      <div className="flex items-center gap-3
                      bg-background rounded-lg p-3">

        <div className="w-9 h-9 rounded-full bg-primary
                        text-background flex items-center
                        justify-center font-semibold">
          A
        </div>

        <div>
          <p className="text-sm font-medium">
            Ankit (You)
          </p>

          <p className="text-xs text-muted">
            Local session
          </p>
        </div>

      </div>

      <p className="text-xs text-muted mt-4 leading-relaxed">
        Real-time collaborators will appear here
        after server integration.
      </p>

    </div>
  );
}

export default CollaboratorsPanel;