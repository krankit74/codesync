# CodeSync — Phase 1 Revision Handbook
**Phase:** Project Setup & React Fundamentals  
**Language:** Hinglish | **Environment:** Linux | **Status:** Complete (as confirmed by Ankit)

## 1. Project overview

CodeSync ek browser-based real-time collaborative code editor hoga. Multiple developers ek workspace mein files edit, code share aur collaboration kar sakenge. UI CodeSandbox se layout inspiration lega, lekin apni distinct branding aur visual design ke saath.

**Ab tak implemented:** Vite + React setup, local collaborator list, modular folders, Git repository, first commit aur GitHub push.
**Abhi pending:** actual login, persistent workspaces, Monaco Editor, WebSockets, concurrent editing, database aur execution. Local collaborator list real network connections nahi banati.

### Planned architecture

```mermaid
flowchart TD
  A[Developer A: React + editor] <--> S[Node.js + Express + real-time service]
  B[Developer B: React + editor] <--> S
  S <--> D[MongoDB: persistent data]
  S --> E[Isolated code execution service]
```

React UI, Vite build tooling, Monaco editing, Socket.IO networking, Yjs conflict-aware shared editing, MongoDB persistence aur Node/Express server ka proposed stack hai. Inmein se frontend setup ke packages hi ab tak installed hain.

## 2. Step 1 — React and Vite

### Important concepts

| Topic | Short explanation | CodeSync relevance |
|---|---|---|
| React | Component-based declarative UI library | File explorer, tabs, editor UI, collaborators |
| Vite | Frontend dev server and build tooling | Fast development and production assets |
| npm | Package manager and script runner | Dependencies install and commands run |
| HMR | Running app mein affected modules update karna | Changes immediately inspect karna |
| Fast Refresh | React development integration; suitable edits par state preserve ho sakti hai | UI development |
| ES Modules | import/export syntax | Modular source code |

React describes UI based on state. Vite development mein requested modules transform/serve karta hai; production mein deployable assets generate karta hai. Browser JSX directly execute nahi karta.

### Commands (initial setup)

```bash
node -v
npm -v
git --version
mkdir codesync
cd codesync
npm create vite@latest client -- --template react
cd client
npm install
npm run dev
```

Existing project mein initializer dobara run nahi karna. Normal daily workflow:

```bash
cd ~/Music/codesync/client
npm run dev
```

Terminal mein shown localhost URL open karo. Port 5173 usual default hai, but actual port vary kar sakta hai. Ctrl+C dev server stop karta hai.

## 3. Step 2 — Generated files and tools

| File / folder | Purpose |
|---|---|
| client/index.html | Initial HTML document, root container and entry module |
| client/src/main.jsx | ReactDOM root create karta hai aur App render request karta hai |
| client/src/App.jsx | Root component; later routes and layouts compose karega |
| client/src/index.css | Global CSS, reset and theme |
| client/src/assets/ | Imported assets; Vite process kar sakta hai |
| client/public/ | Static assets directly serve/copy hote hain |
| client/vite.config.js | Vite plugins, dev server and build configuration |
| client/package.json | Metadata, scripts, dependency requirements |
| client/package-lock.json | Exact resolved dependency tree and integrity info |
| client/node_modules/ | Installed packages, including transitive dependencies |
| Linter config | Static checks; screenshot mein .oxlintrc.json tha, template ke version par config vary karti hai |
| .gitignore | Untracked files ignore karne ke rules |
| README.md | Project overview and run instructions |
| client/dist/ | Production output after build |

### Entry point and rendering

```html
<div id="root"></div>
<script type="module" src="/src/main.jsx"></script>
```

```jsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode><App /></StrictMode>
);
```

Flow: browser parses HTML → Vite serves transformed JS modules → main.jsx finds root → createRoot sets up a React root → render requests App rendering → React commits necessary DOM changes → browser paints UI.

React core library components/hooks provide karti hai; ReactDOM browser DOM integration handle karta hai.

### npm scripts and dependencies

```bash
npm run                 # available scripts
npm list --depth=0      # top-level installed packages
npm explain scheduler   # why scheduler is installed (if present)
npm run lint             # if defined in package.json
npm run build            # production output (dist/)
npm run preview          # preview production build locally
npm ci                   # clean install from compatible lockfile
```

- `dependencies`: app functionality ke packages, e.g. react.
- `devDependencies`: development/build tools, e.g. Vite, linter.
- **Transitive dependencies:** packages required by your dependencies.
- Commit package-lock.json; don't commit node_modules. npm install may update the lockfile; npm ci requires a compatible lockfile, installs cleanly and doesn't rewrite it.
- Example SemVer: 19.2.3 = major.minor.patch. ^19.2.3 permits compatible versions below 20.0.0; ~19.2.3 permits versions below 19.3.0. Lockfile records actual resolved versions.
- Bundling combines modules into output assets; minification reduces size; tree shaking removes statically identifiable unused code; hashing helps cache invalidation.

## 4. Step 3 — React fundamentals

| Concept | Revision takeaway |
|---|---|
| DOM | Browser-side tree/object representation of the document |
| JSX | HTML-like syntax transformed into JavaScript creating React elements |
| React element | Desired UI ka description, actual DOM node nahi |
| Virtual DOM | In-memory UI representation ka conceptual term |
| Declarative UI | UI should look like this for current state; React handles updates |
| Render | Components call karke next UI calculate karna |
| Reconciliation | Element type, position and key se reuse/update/removal determine karna |
| Commit | Required real DOM changes apply karna |
| State | Component memory across renders |
| Props | Parent-to-child inputs; read-only from child's perspective |
| Hooks | React functions such as useState/useEffect; top-level usage |
| Mount / unmount | Component tree mein enter / remove hona |
| StrictMode | Extra development checks for impure logic and missing cleanup |
| Effect | External system ke saath synchronization; cleanup important |
| Derived value | Existing state se calculate karna; duplicate state avoid karo |

**Flow:** event → state setter schedules update → render phase → reconciliation → commit → browser paint. Re-render necessarily DOM mutation nahi hota.

### Working collaborator example

The Step 3 prototype was moved into `client/src/components/Collaborators.jsx`:

```jsx
import { useState } from "react";

export default function Collaborators() {
  const [users, setUsers] = useState([{ id: 1, name: "Ankit" }]);
  const [username, setUsername] = useState("");

  function addUser() {
    const name = username.trim();
    if (!name) return;
    const newUser = { id: crypto.randomUUID(), name };
    setUsers(prev => [...prev, newUser]);
    setUsername("");
  }

  function removeUser(id) {
    if (id === 1) return;
    setUsers(prev => prev.filter(user => user.id !== id));
  }

  return (
    <main className="workspace">
      <h1>CodeSync</h1>
      <h2>Collaborators ({users.length})</h2>
      {users.map(user => (
        <div className="user" key={user.id}>
          <span>{user.name}</span>
          {user.id !== 1 && (
            <button onClick={() => removeUser(user.id)}>Remove</button>
          )}
        </div>
      ))}
      <div className="controls">
        <input value={username}
          onChange={e => setUsername(e.target.value)}
          placeholder="Enter username" />
        <button onClick={addUser}>Add User</button>
      </div>
    </main>
  );
}
```

Why this pattern?
- useState keeps data across renders; setters request updates.
- value + onChange = controlled input.
- map creates list elements; stable key preserves sibling identity when inserted/deleted.
- Spread and filter create new arrays instead of mutating existing state.
- users.length is derived from list, no duplicate count state.
- && is conditional rendering.
- Functional updater uses pending previous state, helpful when several updates arrive.

### State snapshots and batching

```jsx
// Starting at 1, this usually produces 2 for a single handler:
setCount(count + 1);
setCount(count + 1);
// Instead, when next value depends on previous:
setCount(prev => prev + 1);
setCount(prev => prev + 1); // starting at 1, result 3
```

A setter does not immediately mutate the variable in the currently executing render's closure. State updates can be batched.

### Quick experiments

1. F12 → Elements: inspect div#root and generated elements.
2. Temporarily log `console.log("Collaborators rendering")` inside component; type, add and remove a user. StrictMode may cause extra logs in development.
3. Compare changing an ordinary local variable vs a useState value: ordinary variable mutation does not notify React to render.
4. Conditional rendering can mount/unmount a child. Its local state is discarded upon unmount. Effects with cleanup help release sockets/listeners; actual networking will be implemented later.

## 5. Step 4 — Modular structure and Git

```text
codesync/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/Collaborators.jsx
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── hooks/
│   │   ├── context/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── package-lock.json
│   ├── .gitignore
│   └── vite.config.js
├── server/
├── docs/
├── .gitignore
└── README.md
```

| Folder | Responsibility |
|---|---|
| components | Reusable UI (Navbar, collaborator list, file tabs) |
| pages | Whole screens (Home, Dashboard, Editor) |
| layouts | Common screen arrangement |
| hooks | Reusable stateful logic (e.g. useRoom) |
| context | Shared values across component tree |
| services | External API and networking integration |
| utils | Pure reusable helpers |
| server | Future backend |
| docs | Technical learning/revision documentation |

Separation of concerns means har module ka clear responsibility. Component composition means small components se complex screens. Refactoring means structure improve karna without intentionally changing behavior.

```jsx
// client/src/App.jsx
import Collaborators from "./components/Collaborators.jsx";
export default function App() {
  return <Collaborators />;
}
```

### Git workflow

```bash
cd ~/Music/codesync
mkdir -p server docs
mkdir -p client/src/{components,pages,layouts,hooks,context,services,utils}
git init -b main             # only for new repository
touch server/.gitkeep docs/.gitkeep
git status
git add .
git diff --cached --stat     # review before committing
git commit -m "chore: initialize CodeSync project structure"
git log --oneline
git remote add origin https://github.com/krankit74/codesync.git  # only once
git push -u origin main
```

Root and client .gitignore can coexist. Root applies across project.

```gitignore
node_modules/
dist/
.env
.env.*
!.env.example
*.log
.vscode/
.DS_Store
```

Git ignores untracked matching paths, not files already tracked. Never put credentials in source code or push secrets; frontend builds are public to browser users. .gitkeep is a conventional placeholder, not a Git feature. Empty folders aren't tracked until they contain a tracked file.

Day-to-day change workflow:
```bash
git status
git add <changed-files>
git diff --cached
git commit -m "feat: describe the feature"
git push
```

Commit prefixes: feat (feature), fix (bug), refactor (restructure), docs (notes), chore (maintenance), test (tests), style (formatting).

## 6. Actual debugging experience

### Issue A — npm ENOENT: package.json not found

**Observed:** npm run dev executed in ~/Music/codesync; npm attempted /home/user/Music/codesync/package.json, which didn't exist.

**Root cause:** client package.json is in client/, not root.

**Fix:**
```bash
cd ~/Music/codesync/client
npm run dev
# OR from codesync root:
npm --prefix client run dev
```

**Debugging method:** read error path, run pwd and ls -la, verify package.json, run command from intended package directory. No reinstall necessary for this cause.

### Issue B — git src refspec main does not match any

**Observed:** git log --oneline reported current branch main has no commits; remote add succeeded but push failed.

**Root cause:** repository initialized, but no first commit existed, so main had no commit to push.

**Fix:**
```bash
git status
git add .
git diff --cached --stat
git commit -m "chore: initialize CodeSync project structure"
git log --oneline
git push -u origin main
```

If Git reports missing author identity, configure git user.name and user.email then retry commit. If origin already exists, use git remote -v to verify; don't add it again. Do not delete/reinitialize repository to fix this. First commit and GitHub push subsequently succeeded (user confirmed).

## 7. Interview preparation (short English answers)

1. **React vs Vite?** React builds UI; Vite provides development and build tooling.
2. **How is App rendered?** The entry module creates a React root in the HTML container and requests rendering. React calculates the UI and commits necessary DOM changes.
3. **Why JSX?** It provides an expressive syntax for UI descriptions, transformed into JavaScript by tooling.
4. **Virtual DOM?** A conceptual in-memory representation of desired UI used in understanding React's reconciliation.
5. **Does render always update DOM?** No. Rendering calculates UI; mutation happens during commit only when required.
6. **Why useState instead of a local variable?** React preserves state across renders and state setters schedule updates.
7. **Why stable keys?** They identify siblings across renders so component identity survives reordering.
8. **Why immutable updates?** They preserve snapshots and provide new references for change detection.
9. **Why functional setters?** When next state depends on pending previous state, updater functions compute it correctly.
10. **Why StrictMode?** Extra development checks help identify impure rendering and missing effect cleanup.
11. **Why commit the lockfile?** It records the resolved dependency tree for repeatable installations.
12. **Why refactor into components?** Clear responsibility, reuse and maintainability.
13. **Why did npm ENOENT occur?** The command ran outside the directory containing the expected package.json.
14. **Why did the first Git push fail?** Main had no commit yet.
15. **Is CodeSync already real-time?** No. This phase built a local UI prototype. Networking, concurrency and persistence are later milestones.

## 8. 60-second project explanation

"I am building CodeSync, a browser-based collaborative coding workspace. I initialized the React frontend using Vite and organized the repository into client, server and documentation folders. I built a local collaborator-list prototype using React state, controlled inputs, immutable updates and stable keys. I then refactored it into a separate component and version-controlled the project with Git. In the next phase I will build the editor interface, integrate Monaco, and later connect the backend, real-time transport and conflict-aware shared editing."

## 9. Phase 1 completion

- [x] React + Vite initialized
- [x] Generated project files understood
- [x] Local collaborator list and React fundamentals
- [x] Modular frontend folders and Git setup
- [x] First commit and GitHub push (confirmed)
- [x] Revision notes prepared

Next: Phase 2 — Frontend: styling setup, design system and landing page, dashboard, workspace, editor integration, then frontend revision notes. These notes describe our learning implementation and user-confirmed milestones rather than an independent inspection of the GitHub repository. Keep this file in codesync/docs/ for future revision.
