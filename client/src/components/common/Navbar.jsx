import Button from "../ui/Button";

function Navbar() {
  function openDemo() {
    document
      .getElementById("collaborators")
      ?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <header className="border-b border-border bg-background">
      <nav className="max-w-7xl mx-auto px-6 h-16
                      flex items-center justify-between">

        <a href="/" className="flex items-center gap-2">
          <div className="bg-primary text-background
                          w-9 h-9 rounded-lg
                          flex items-center justify-center
                          font-mono font-bold">
            {"</>"}
          </div>

          <span className="text-xl font-bold">
            CodeSync
          </span>
        </a>

        <div className="flex items-center gap-6">
          <a
            href="#collaborators"
            className="hidden sm:block text-sm text-muted
                       hover:text-foreground"
          >
            Collaborators
          </a>

          <Button onClick={openDemo}>
            Try Demo
          </Button>
        </div>

      </nav>
    </header>
  );
}

export default Navbar;