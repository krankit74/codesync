function CollaboratorsPanel({ members = [] }) {
  return (
    <div className="p-4">

      <div className="flex items-center justify-between mb-5">
        <h2 className="text-xs font-semibold text-muted
                       tracking-wider">
          COLLABORATORS
        </h2>

        <span className="text-xs text-primary">
          {members.length}
        </span>
      </div>

      <div className="space-y-3">
        {members.map(member => (
          <div
            key={member.id}
            className="flex items-center gap-3
                       bg-background rounded-lg p-3"
          >
            <div className="w-9 h-9 shrink-0 rounded-full
                            bg-primary text-background
                            flex items-center justify-center
                            font-semibold">
              {member.name.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0">
              <p className="text-sm font-medium truncate">
                {member.name} {member.isSelf && "(You)"}
              </p>

              <p className="text-xs text-muted">
                {member.isSelf ? "Local session" : "Participant"}
              </p>
            </div>
          </div>
        ))}
      </div>

      <p className="text-xs text-muted mt-5">
        Live presence will be available after server integration.
      </p>

    </div>
  );
}

export default CollaboratorsPanel;