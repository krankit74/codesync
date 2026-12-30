# CodeSync — Phase 2 Frontend Revision Handbook

**Language:** Hinglish | **Platform:** Linux | **Project:** CodeSync  
**Status:** Steps 1–8 user-confirmed complete; final Step 9 tests pending local verification.

Revision goal: sirf definition yaad nahi karni, har concept ko apne implementation aur data flow ke through explain karna hai. Notes hamari learning conversation par based hain, independently inspected repository par nahi.

## 1. Phase overview

| Step | Implementation | Important concepts |
|---|---|---|
| 1 | Tailwind CSS | Utility classes, Vite integration |
| 2 | Design system, Button, Navbar | Tokens, props, component reuse |
| 3 | Landing page and routing | SPA, Link, NavLink, useNavigate |
| 4 | Dashboard and rooms | Forms, UUID, localStorage, useParams |
| 5 | IDE layout | Grid, Flexbox, layout routes, lifting state |
| 6 | Monaco Editor | Models, language detection, controlled editor, workers |
| 7 | Dynamic files and tabs | Custom hooks, recursion, CRUD, effects |
| 8 | Sharing, collaborators, terminal | useRef, Clipboard API, data-driven UI |
| 9 | Testing and cleanup | Lint, production build, regression tests |

**Implemented:** Landing page, dashboard, local room creation/opening, Monaco editing, file/folder CRUD, open/close tabs, room-wise local persistence, share dialog, local collaborator placeholder, virtual terminal.

**Not implemented yet:** Actual server-side room verification, multi-device synchronization, authenticated access, connected-user presence, concurrent edit conflict handling, MongoDB and real code execution. UUID identifies a room but is not an authentication credential.

## 2. Architecture and folder structure

```text
client/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── common/
│   │   │   ├── Navbar.jsx
│   │   │   └── EditorPreview.jsx
│   │   ├── ui/Button.jsx
│   │   ├── editor/
│   │   │   ├── FileExplorer.jsx
│   │   │   ├── EditorTabs.jsx
│   │   │   ├── CodeEditor.jsx
│   │   │   ├── CollaboratorsPanel.jsx
│   │   │   ├── TerminalPanel.jsx
│   │   │   └── ShareRoom.jsx
│   │   └── Collaborators.jsx (earlier prototype, if retained)
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Dashboard.jsx
│   │   └── Editor.jsx
│   ├── layouts/EditorLayout.jsx
│   ├── hooks/useWorkspace.js
│   ├── utils/
│   │   ├── roomStorage.js
│   │   ├── fileLanguage.js
│   │   └── monacoSetup.js (unused after CDN workaround)
│   ├── services/ (future networking)
│   ├── context/ (future shared state)
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── package.json
├── package-lock.json
└── vite.config.js
```

```mermaid
flowchart TD
  M[main.jsx: BrowserRouter] --> A[App.jsx: Routes]
  A --> L[MainLayout: Navbar + Outlet]
  L --> H[Home: EditorPreview]
  L --> D[Dashboard]
  A --> E[Editor: useParams]
  E --> R[RoomWorkspace: key equals roomId]
  R --> W[useWorkspace]
  W <--> S[(Room-wise localStorage)]
  R --> EL[EditorLayout]
  EL --> F[FileExplorer]
  EL --> T[EditorTabs]
  EL --> C[CodeEditor: Monaco]
  EL --> P[CollaboratorsPanel]
  EL --> TP[TerminalPanel]
  EL --> SR[ShareRoom]
```

**Separation of concerns:** pages compose screens; layouts arrange components; components render UI; hooks encapsulate state and behavior; utilities provide helper functions. This enables later backend integration with comparatively localized changes.

## 3. Step 1 — Tailwind CSS

Tailwind utility-first framework hai; small utility classes combine karke UI style karte hain.

```bash
cd ~/Music/codesync/client
npm install tailwindcss @tailwindcss/vite
```

Vite config: existing React plugin preserve karke import tailwindcss from "@tailwindcss/vite" and add tailwindcss() to plugins. index.css starts with @import "tailwindcss";. This is the Tailwind v4 Vite workflow, not the older v3 init command.

Build tooling detects utility classes in source and generates CSS. Browser normal CSS apply karta hai.

| Utility | Purpose |
|---|---|
| flex / grid | Layout |
| items-center / justify-between | Alignment |
| p-4 / gap-4 / mt-6 | Spacing |
| rounded-lg | Radius |
| hover:bg-surface | Hover styling |
| lg:grid-cols-2 | Two columns from large breakpoint |
| min-w-0 / min-h-0 | Allow shrinking within flex/grid |
| overflow-auto | Scrolling if needed |

## 4. Step 2 — Design system

```css
@import "tailwindcss";

@theme {
  --color-background: #111318;
  --color-surface: #191c22;
  --color-border: #2c3038;
  --color-primary: #bef264;
  --color-foreground: #f4f4f5;
  --color-muted: #a1a1aa;
}
```

Theme tokens give semantic utility names such as bg-background, bg-surface, border-border, text-primary. Ek color change karne se consistent theme updates possible. CodeSandbox-inspired layout, distinct CodeSync identity.

**Reusable Button:** children accepts button content; variant chooses primary/secondary styling; className allows custom styling; ...props forwards attributes such as disabled, onClick and type. Use explicit type="submit" for form submission and type="button" for ordinary buttons inside forms.

Component composition means small components combine to create a bigger UI. Responsive layout uses base classes for small screens and breakpoint classes for wider screens.

## 5. Step 3 — Landing page and routing

```bash
npm install react-router
```

BrowserRouter wraps App in main.jsx. A SPA changes client-side routes without needing a new full HTML document on each client navigation.

```jsx
<Routes>
  <Route element={<MainLayout />}>
    <Route path="/" element={<Home />} />
    <Route path="/dashboard" element={<Dashboard />} />
  </Route>
  <Route path="/editor/:roomId" element={<Editor />} />
  <Route path="*" element={<p>Page not found</p>} />
</Routes>
```

MainLayout contains Navbar and Outlet. Editor has separate full-screen layout.

| API | Purpose |
|---|---|
| BrowserRouter | Routing context, browser history |
| Routes / Route | URL-to-component mapping |
| Link | Client-side hyperlink |
| NavLink | Active-route state |
| useNavigate | Programmatic navigation after actions |
| useParams | Dynamic URL parameters |
| Outlet | Place to render matched child routes |

Landing page composes hero, Button, static EditorPreview and feature cards. Hero stacks on mobile and uses two columns on large screens. EditorPreview is a static UI, not Monaco.

**Flow:** Get Started click → navigate("/dashboard") → route match → dashboard renders.

**Deployment:** BrowserRouter deep links need hosting fallback to index.html (for frontend routes, not API/assets).

## 6. Step 4 — Dashboard and room management

Controlled form inputs use state:

```jsx
const [projectName, setProjectName] = useState("");
<input value={projectName} onChange={e => setProjectName(e.target.value)} />
```

Form onSubmit uses e.preventDefault() to prevent default document navigation.

```js
const newRoom = {
  id: crypto.randomUUID(),
  name: projectName.trim() || "Untitled Workspace",
};
saveRoom(newRoom);
navigate("/editor/" + newRoom.id);
```

Create flow: project name → random UUID → local room metadata → dynamic route.
Join flow: trim input → UUID-format validation → save recent metadata → same route. Format validation is not server-side existence/access verification.

roomStorage.js responsibilities:
- isValidRoomId checks UUID shape using regex.
- getRecentRooms reads and parses stored metadata.
- saveRoom deduplicates ID and saves updated list.
- Storage key: codesync-rooms.

JSON.stringify converts objects to JSON text; JSON.parse converts stored text back to JS data.

Lazy initialization: useState(getRecentRooms) calls initializer during state initialization rather than every ordinary render. StrictMode can run initializers extra times in development.

## 7. Step 5 — Editor layout and state

EditorLayout accepts JSX props header, explorer, tabs, editor, terminal, collaborators. Desktop grid: 220px left sidebar, flexible editor, 240px right sidebar; flex layout for header, content and terminal. min-h-0, min-w-0 and overflow rules prevent panels from growing unexpectedly.

Initially the editor used a sample files array and read-only code display.

**Lifting state up:** activeFile maintained in parent so FileExplorer, EditorTabs and CodeEditor are synchronized.

```text
FileExplorer click
  -> parent callback
  -> activeFile update
  -> parent re-render
  -> updated props
  -> explorer highlight, tabs and content update together
```

This is Single Source of Truth. Don't duplicate the same state in child components. Callback props pass user events from child to owner of the state.

## 8. Step 6 — Monaco Editor integration

```bash
npm install @monaco-editor/react monaco-editor
```

monaco-editor is the editor engine used by VS Code; @monaco-editor/react is a wrapper providing React props and lifecycle integration. Monaco supplies code editing, highlighting, line numbers, undo, selection and supported language services.

**Current successful setup:** default CDN loader via @monaco-editor/react. Manual monacoSetup import removed, setup file emptied. Local worker integration was NOT fixed; CDN workaround confirmed by user. Internet and access to external CDN required.

CodeEditor uses controlled props:

```jsx
<MonacoEditor
  theme="vs-dark"
  height="100%"
  path={"file:///codesync/" + roomId + "/" + file.id + "/" + encodeURIComponent(file.name)}
  language={getFileLanguage(file.name)}
  value={file.content}
  onChange={value => onContentChange(file.id, value ?? "")}
  saveViewState={true}
  options={editorOptions}
/>
```

**Model:** Monaco represents each text document with a model and identifies it by URI. Separate paths help maintain separate file content, undo history and view state. Room ID and file ID prevent collisions even with duplicate filenames across folders. Current model paths prioritize identity, not full project-relative import resolution. Rename can create another model and reset undo history; production improvements include model cleanup and consistent virtual paths.

**Language detection:** fileLanguage.js maps extensions: js/jsx → javascript, ts/tsx → typescript, css → css, html → html, json → json, py → python, cpp → cpp, java → java, md → markdown; fallback plaintext. This detects extensions, not content. Highlighting does not imply complete autocomplete or execution for every language.

**Web Workers:** background JavaScript execution allows some language analysis outside main UI thread. The attempted Vite setup used worker imports for editor, JSON, CSS, HTML and JavaScript/TypeScript.

```mermaid
flowchart TD
  A[Developer types] --> B[Monaco onChange]
  B --> C[updateFile with fileId and content]
  C --> D[Immutable workspace state update]
  D --> E[New value prop to Monaco]
  D --> F[Auto-save useEffect]
  F --> G[(localStorage)]
```

## 9. Step 7 — Dynamic file system and custom hook

### Data structure

```js
[
  { id: "src", name: "src", type: "folder", parentId: null },
  {
    id: "app",
    name: "App.jsx",
    type: "file",
    parentId: "src",
    content: "// Code"
  }
]
```

Flat list represents tree through parentId. Root nodes have parentId null; each child points to a parent folder. Stable ID remains same even on rename. File content stored in node.

```text
root
└── src
    ├── App.jsx
    ├── index.css
    └── components
        └── Navbar.jsx
```

### useWorkspace hook

Encapsulates workspace logic and exposes nodes, activeFile, currentFile, openTabs, openFile, closeTab, updateFile, createNode, renameNode and deleteNode.

State shape:
```js
{ nodes: [...], tabIds: ["app"], activeFile: "app" }
```

Derived state:
```js
const currentFile = nodes.find(node => node.id === activeFile);
const openTabs = tabIds.map(id => nodes.find(node => node.id === id)).filter(Boolean);
```

| Operation | Implementation |
|---|---|
| Create file | Generate UUID, save parentId/empty content, open tab |
| Create folder | Add folder node under selected parent |
| Rename | Validate filename and duplicate siblings, update name |
| Delete | Collect descendant IDs with recursion and Set, remove nodes and open tabs |
| Open tab | Add ID only if absent, set activeFile |
| Close tab | Remove tab ID, preserve file/content, choose another active tab |
| Edit | Immutable update of matching node content |

```js
setWorkspace(prev => ({
  ...prev,
  nodes: prev.nodes.map(node =>
    node.id === id ? { ...node, content } : node
  ),
}));
```

Name validation prevents empty names, dot/dotdot and slashes, and duplicate sibling names (case-insensitive in this prototype). Same filename in different folders allowed. Native prompt and confirm are temporary fast implementation choices.

### Recursion

FileTree filters children by parentId, then renders FileTree again for each expanded folder with that folder's ID. Base case = no children. Deletion similarly collects descendants before filtering nodes. This prevents orphaned files or tabs. For larger trees, index nodes by parentId and validate data against cycles.

### Persistence and room isolation

```js
useEffect(() => {
  try {
    localStorage.setItem(
      "codesync-files-" + roomId,
      JSON.stringify(nodes)
    );
  } catch (error) {
    console.error("Unable to save workspace:", error);
  }
}, [nodes, roomId]);
```

loadNodes reads saved nodes at initialization; each room has separate key. Tabs reset on reload. localStorage is synchronous, browser/origin-specific and limited; clearing storage removes saved code. Current save failure logs to console only; large workspaces need batching/debounce, visible save status and server persistence.

```jsx
<RoomWorkspace key={roomId} roomId={roomId} />
```

Changing room key remounts component and initializes correct room state. useEffect synchronizes external storage; do not use effects unnecessarily for values derived from state during render.

## 10. Step 8 — Share room, collaborators and terminal

### ShareRoom

Native dialog and clipboard logic moved out of Editor.jsx.

```jsx
const dialogRef = useRef(null);
// user click:
dialogRef.current.showModal();
// close:
dialogRef.current.close();
```

useRef stable mutable reference hai; ref.current change doesn't independently schedule render. UI feedback uses state, since it must display updates.

```js
const inviteLink = window.location.origin + "/editor/" + roomId;
await navigator.clipboard.writeText(inviteLink);
```

Clipboard asynchronous hai: await and try/catch used for success/failure. Read-only inputs allow manual copy if unavailable. Clipboard and randomUUID generally require secure contexts, and localhost works for local development.

Sharing only opens route currently. Localhost URL cannot open host machine's app on a different computer; deployment and backend synchronization are needed.

### CollaboratorsPanel

Data-driven members prop currently [{id: "local-user", name: "Ankit", isSelf: true}]. map renders list with stable keys; members.length derived from array. Placeholder isn't actual network presence. Later server will supply real connected users.

### TerminalPanel

Controlled command input, history state, active terminal/output tab. onSubmit prevents default form navigation. switch handles whitelist of virtual commands.

| Command | What actually happens |
|---|---|
| help | List available commands |
| ls | List root entries from workspace nodes |
| pwd | Print virtual /workspace |
| clear | Clear terminal history |

Output tab accepts future output entries {type, text}, where stderr can be styled red. It currently displays no execution output. This is not an operating-system shell. Do not use eval or execute arbitrary code inside the main server; future execution requires isolated, resource-limited service.

## 11. Actual debugging experiences

### A. Tailwind styles missing (Step 1)

Symptom: React and background loaded, but utility styling appeared absent. Possible causes: plugin registration, CSS import, wrong component class usage. Exact root cause was not confirmed.

Debug: npm list tailwindcss @tailwindcss/vite; check vite.config.js, index.css import and main.jsx CSS import; test simple text-5xl text-lime-400 heading in centered flex container. If works, inspect actual component. User confirmed successful setup.

### B. Monaco local worker import error (Step 6)

Observed: Vite import analysis failed to resolve monaco-editor/esm/vs/editor/editor.worker?worker from src/utils/monacoSetup.js. Adding .js extension also failed. Underlying package path/version issue was not independently verified.

Working workaround: replaced monacoSetup.js with export {}; removed import "../../utils/monacoSetup" from CodeEditor.jsx; retained default wrapper loader. User confirmed Monaco working.

For permanent local setup later:
```bash
npm list monaco-editor @monaco-editor/react vite
find node_modules/monaco-editor -name "*worker*.js" | head -40
```
Inspect package versions/paths before changing dependencies. CDN is current working path, not a permanent local-worker fix.

### C. Duplicate Vite process (Step 6)

Observed: Found another Vite dev process at localhost:5173 (PID 20034 at screenshot time). Earlier dev server running, second startup blocked.

Use existing localhost URL or stop original dev server with Ctrl+C. If needed, verify current PID before terminating:
```bash
ps -p 20034 -o pid,cmd
# If it is still your intended Vite process:
kill 20034
npm run dev
```
PID historical, not fixed. Don't kill unverified processes or bypass the lock simply to hide the error.

### D. ShareRoom integration (Step 8)

Standalone JSX expression <ShareRoom roomId={roomId} /> outside rendered tree didn't display. Previous Copy Room ID button still referenced commented-out copyRoomId function, which could throw ReferenceError.

Fix: include ShareRoom in header JSX passed to EditorLayout, remove obsolete button/copyRoomId/message state and unused Button/useState imports. Dialog handles its own state and behavior.

**Debugging process:** read first meaningful error + file/line → distinguish build vs runtime → inspect exact import/value → minimal fix → verify → record confirmed root cause separately from guesses.

## 12. Step 9 — Final tests and cleanup

From client:
```bash
npm run
npm run lint  # if defined
npm run build
npm run preview
```

| Test | Expected |
|---|---|
| Landing and navigation | Responsive, links and browser history work |
| Create Room | New UUID, editor route, recent entry |
| Join invalid ID | Validation warning |
| Join valid ID | Local route opens, not verified server session |
| Monaco editing | Editing, supported autocomplete and highlighting |
| File CRUD | Create, rename, delete; duplicate siblings rejected |
| Nested folders | Recursive display; deleting folder removes descendants |
| Tabs | No duplicate tabs; close preserves code |
| Refresh | Files persist if browser storage succeeds |
| Multiple rooms | Independent saved data |
| Share dialog | Open, close, copy ID/link; manual copy if blocked |
| Terminal | help, ls, pwd, clear and unsupported command feedback |
| Output | Honest empty state until backend execution |
| DevTools | No unexpected runtime errors |
| Build/lint | Successful or understood output; preview works |

Remove unused imports and old commented code; remove empty monacoSetup file only after verifying no references. Keep working Monaco CDN integration unchanged. Review staged changes; commit lockfiles, not node_modules, dist or secrets.

```bash
cd ~/Music/codesync
git status
git add docs/02-frontend.md
git diff --cached --stat
git commit -m "docs: add frontend revision handbook"
git push
```

## 13. Interview preparation (English answers)

1. **What is a design system?** A collection of shared visual tokens and reusable component patterns used to create consistent interfaces.
2. **Why Tailwind?** Utility classes and centralized theme tokens speed up styling and responsive development.
3. **What is an SPA?** An application that updates views on the client rather than requesting a full HTML document for each client navigation.
4. **What is a dynamic route?** A URL containing a parameter, such as /editor/:roomId.
5. **Link vs useNavigate?** Link provides declarative navigation, while useNavigate performs navigation programmatically.
6. **What does Outlet do?** It renders the matched child route within a parent layout.
7. **Controlled input?** Its value is driven by React state and changes through an event handler.
8. **Why use UUID?** It generates practically unique room identifiers without a shared sequential counter; it is not access control.
9. **Lifting state up?** Moving shared state to a common parent to synchronize multiple child components.
10. **What is Monaco's model?** An editable text document and its language, identified by a URI.
11. **Why separate model paths?** To preserve separate documents, undo data and view state.
12. **Web Workers?** Background JavaScript threads that handle work without blocking main UI processing as much.
13. **Why custom hooks?** They encapsulate reusable stateful behavior and keep rendering components focused.
14. **How does the file explorer work?** A flat list links nodes via parentId and recursively renders nested branches.
15. **Why a Set for deletion?** It tracks collected descendant IDs efficiently before filtering deleted nodes.
16. **Close tab vs delete file?** Close removes the view from open tabs; delete removes the document and content.
17. **Why useEffect for saving?** Persistence synchronizes React state with an external storage system.
18. **Why is localStorage insufficient for collaboration?** It is scoped to a browser/origin, synchronous and not shared across devices.
19. **What does changing React key do?** Changes component identity and may reset state through remounting.
20. **When useRef rather than state?** For persistent mutable values that don't need to trigger rendering, such as DOM references.
21. **Why immutable updates?** They preserve snapshots and enable predictable change detection.
22. **Is current room sharing real-time?** No. It copies an identifier in a URL; server-side membership and synchronization are pending.
23. **Is terminal a real shell?** No, it runs a limited set of virtual commands against client workspace data.
24. **How did you fix Monaco errors?** Local worker imports didn't resolve; explicit extensions didn't solve it, so I used the wrapper's default CDN loader and verified the editor.
25. **How will concurrent editing work?** Real-time transport will deliver events, and conflict-aware data structures such as Yjs will manage document convergence; transport alone does not solve conflicts.

## 14. Project explanation in 90 seconds

"I am building CodeSync, a browser-based collaborative coding workspace. The frontend uses React, Vite and Tailwind with a modular structure. React Router maps landing, dashboard and dynamic room routes. I integrated Monaco for editable code and file-specific models. Files and folders are represented as a flat list using stable IDs and parent references, with a recursive explorer. A custom useWorkspace hook centralizes file CRUD, tab state and room-specific browser persistence. The main editor composes reusable layout and collaboration components, including a native invitation dialog and a virtual terminal. The current version is a local IDE prototype. Next I will build a Node/Express backend and then add real-time transport, conflict-aware shared editing, database persistence and authentication."

## 15. Next phase

Phase 3: Node.js/Express setup, HTTP/REST endpoints, middleware, validation, error handling, room management and frontend API integration. Later: Socket.IO, Yjs, MongoDB, authentication, isolated code execution and deployment.

Helpful official references:
- https://tailwindcss.com/docs/installation/using-vite
- https://reactrouter.com/start/declarative/installation
- https://github.com/suren-atoyan/monaco-react
- https://github.com/microsoft/monaco-editor
