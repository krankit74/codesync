function EditorLayout({
    header,
    explorer,
    tabs,
    editor,
    terminal,
    collaborators,
}) {
    return (
        <div className="min-h-dvh lg:h-dvh flex flex-col
                    bg-background lg:overflow-hidden">

            {/* Workspace header */}
            {header}

            {/* Main workspace */}
            <div className="flex-1 min-h-0 grid
                      lg:grid-cols-[220px_minmax(0,1fr)_240px]">

                {/* Left sidebar */}
                <aside className="bg-surface border-r border-border
                          overflow-y-auto">
                    {explorer}
                </aside>

                {/* Main editor */}
                <section className="flex flex-col min-w-0 min-h-0">

                    {tabs}

                    <div className="relative flex-1 min-h-[320px]
                lg:min-h-0 min-w-0 overflow-hidden">
                        {editor}
                    </div>

                    <div className="h-44 shrink-0 border-t
                          border-border overflow-auto">
                        {terminal}
                    </div>

                </section>

                {/* Right sidebar */}
                <aside className="bg-surface border-l
                          border-border overflow-y-auto">
                    {collaborators}
                </aside>

            </div>

            {/* Status bar */}
            <footer className="flex justify-between items-center
                         border-t border-border px-4 py-1.5
                         text-xs text-muted">
                <span>Local workspace</span>
                <span>UTF-8</span>
            </footer>

        </div>
    );
}

export default EditorLayout;