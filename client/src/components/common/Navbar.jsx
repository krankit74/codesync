import { Link, NavLink } from "react-router";

function Navbar() {
  return (
    <header className="border-b border-border bg-background">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 h-16
                      flex items-center justify-between">

        <Link to="/" className="flex items-center gap-2">
          <div className="bg-primary text-background
                          w-9 h-9 rounded-lg flex items-center
                          justify-center font-mono font-bold">
            {"</>"}
          </div>

          <span className="text-xl font-bold">
            CodeSync
          </span>
        </Link>

        <div className="flex items-center gap-4 sm:gap-6">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `hidden sm:block text-sm ${
                isActive ? "text-primary" : "text-muted"
              }`
            }
          >
            Home
          </NavLink>

          <Link
            to="/dashboard"
            className="bg-primary text-background px-4 py-2
                       rounded-lg text-sm font-medium
                       hover:brightness-90"
          >
            Open Workspace
          </Link>
        </div>

      </nav>
    </header>
  );
}

export default Navbar;