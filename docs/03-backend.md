# CodeSync — Phase 3 Backend Revision Handbook

**Language:** Hinglish | **Environment:** Linux | **Project:** CodeSync  
**Status:** Backend setup, architecture, room APIs and frontend integration user-confirmed complete. Final tests to be run locally. Notes are based on our implementation conversation, not an independent inspection of the GitHub repository.

## 1. Phase overview

| Step | Implementation | Key concepts |
|---|---|---|
| 1 | Node.js + Express setup | HTTP server, npm scripts, environment variables, CORS |
| 2 | Modular backend | Routes, controllers, services, middleware, error handling |
| 3 | Room REST APIs | UUID, Map, validation, HTTP status codes |
| 4 | React–Express integration | Fetch API, service layer, loading, errors, cancellation |
| 5 | Testing and cleanup | API smoke tests, automated tests, regression checks |

**Implemented:** REST API health endpoint, server-generated room IDs, create/get/join room endpoints, request validation, centralized errors, frontend API calls and room existence verification.

**Pending:** Persistent server storage, authentication/authorization, room membership, real-time transport/presence, collaborative document conflict handling, secure code execution. Current join API merely checks whether the room exists.

## 2. Client-server architecture

```mermaid
flowchart TD
  U[React Dashboard / Editor] --> F[roomApi.js]
  F --> A[api.js: Fetch]
  A -->|HTTP request| E[Express app]
  E --> M[Global middleware]
  M --> R[Room routes]
  R --> V[Validation]
  V --> C[Controller]
  C --> S[Service]
  S <--> D[(In-memory Map)]
  C -->|HTTP JSON response| A
  V -->|next error| X[Centralized error handler]
  S -->|AppError| X
  X -->|Error JSON| A
```

Frontend Vite dev server usually localhost:5173. Backend listens at 127.0.0.1:5000. Different port means different origin, even if same computer. HTTP client sends method, path, headers and optional body. Server returns status code, headers and body. This request-response model is appropriate for room CRUD; persistent real-time messaging will use Socket.IO later.

## 3. Step 1 — Backend initialization

```bash
cd ~/Music/codesync/server
npm init -y
npm install express cors dotenv
npm pkg set type=module
npm pkg set scripts.dev="node --watch src/index.js"
npm pkg set scripts.start="node src/index.js"
npm run dev
```

Run initialization only for new backend; existing backend already has package.json.

| Package / concept | Role |
|---|---|
| Node.js | Server-side JavaScript runtime |
| Express | HTTP app, routing and middleware |
| cors | Configure CORS response headers for browser clients |
| dotenv | Load .env values into process.env |
| ES modules | import/export; local Node ESM imports include .js extension |
| node --watch | Restart app when watched source files change |
| package-lock.json | Repeatable dependency resolution |

server/.env and .env.example:
```env
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
```

Actual secrets belong only in untracked .env; .env.example has placeholders/non-secret configuration. Root .gitignore ignores .env, node_modules and dist. Commit lockfile.

app.js configures Express app using CORS, express.json({limit: "256kb"}), routes and errors. index.js starts listener with app.listen(PORT, "127.0.0.1", callback). Keeping app separate allows tests to start it on an ephemeral port and later Socket.IO can attach to the same HTTP server. Initial server binds loopback, so other devices cannot connect directly.

Health endpoint GET /api/health checks process liveness, not database readiness.

## 4. Step 2 — Modular architecture

```text
server/
├── src/
│   ├── config/
│   ├── controllers/
│   │   ├── healthController.js
│   │   └── roomController.js
│   ├── middleware/
│   │   ├── errorHandler.js
│   │   ├── notFound.js
│   │   └── roomValidation.js
│   ├── routes/
│   │   ├── healthRoutes.js
│   │   └── roomRoutes.js
│   ├── services/
│   │   ├── healthService.js
│   │   └── roomService.js
│   ├── utils/AppError.js
│   ├── app.js
│   └── index.js
├── .env
├── .env.example
├── package.json
└── package-lock.json
```

| Layer | Responsibility |
|---|---|
| Route | Define HTTP method/path and chain handlers |
| Middleware | Preprocessing, validation, authorization, errors |
| Controller | Handle HTTP inputs and return HTTP response |
| Service | Business logic, independent of Express req/res |
| Utils | Shared helpers/classes |
| Config | App, database and networking configuration |

Express Router mounts groups of endpoints:
```js
app.use("/api/health", healthRoutes);
app.use("/api/rooms", roomRoutes);
app.use(notFound);
app.use(errorHandler);
```

Middleware order matters. CORS and JSON parsing before routes; notFound after routes; errorHandler last. Normal flow calls next(), or terminates with res.json. Error flow next(err) skips normal middleware and reaches the configured error middleware. Synchronous exceptions thrown by a route handler also reach Express error processing. Be explicit about async error handling depending on Express version in later steps.

### AppError and centralized handling

```js
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.name = "AppError";
  }
}
export default AppError;
```

Example service: throw new AppError("Room not found", 404).

Error middleware must have four arguments (err, req, res, next). Delegate if res.headersSent. Validate status code within 400–599; default to 500. Return safe messages for trusted AppError, malformed JSON and body-too-large errors. Log unexpected server errors, don't expose stacks/private data to clients.

```json
{"success":false,"message":"Room not found"}
```

Unknown route middleware calls next(new AppError("Route not found", 404)). A known URL with missing room and an unmatched URL can both return 404, but messages differ.

## 5. Step 3 — Room REST API

| Method | Endpoint | Expected success |
|---|---|---|
| GET | /api/health | 200 |
| POST | /api/rooms | 201 Created |
| GET | /api/rooms/:roomId | 200 |
| POST | /api/rooms/:roomId/join | 200 |

Create request JSON: {"name":"React Project"}.

Response example:
```json
{
  "success": true,
  "message": "Room created successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "React Project",
    "createdAt": "2026-12-31T06:30:00.000Z"
  }
}
```

ID and timestamp are examples, not actual case data.

### Room service

```js
import { randomUUID } from "node:crypto";
import AppError from "../utils/AppError.js";

const rooms = new Map();

export function createRoom(name) {
  const room = { id: randomUUID(), name, createdAt: new Date().toISOString() };
  rooms.set(room.id, room);
  return room;
}

export function getRoomById(roomId) {
  const room = rooms.get(roomId);
  if (!room) throw new AppError("Room not found", 404);
  return room;
}

export function joinRoom(roomId) {
  return getRoomById(roomId);
}
```

Map key = room ID, value = object. Map is suitable for temporary in-process storage and direct lookup by UUID. randomUUID makes IDs practically unique. It does not authenticate or authorize a user. Server owns room creation; frontend no longer decides room ID.

Important: Map is volatile. Server restart, including watch-mode source restart, removes records. Multiple server processes would have separate Maps. Persistent/shared storage needed before deployment.

### Validation

- Create: request body must be object rather than array; name optional string, max 80 trimmed characters; blank -> Untitled Workspace.
- Room ID: validate UUID-shaped string with regex; normalize to lowercase.
- Middleware sets validated req.roomName and req.roomId.
- Client-side checks improve UX but server-side checks required because direct requests can bypass frontend.
- Valid UUID format does NOT imply room exists. Service checks Map.
- Join currently verifies existence only; no user membership, socket connection or access check yet.

```js
router.post("/", validateCreateRoom, createRoom);
router.get("/:roomId", validateRoomId, getRoom);
router.post("/:roomId/join", validateRoomId, joinRoom);
```

Controller calls service and returns res.status(...).json(...). Method, path and body are distinct HTTP inputs: req.params.roomId comes from URL segment; req.body from parsed JSON. Routes composed with app.use("/api/rooms", roomRoutes).

### HTTP status codes

| Code | Meaning | CodeSync situation |
|---|---|---|
| 200 | OK | Health, get room, join check |
| 201 | Created | Room created |
| 400 | Bad Request | Invalid ID/name or malformed JSON |
| 401 | Unauthorized | Future missing/invalid authentication |
| 403 | Forbidden | Future permission denied |
| 404 | Not Found | Missing room or unmatched route |
| 409 | Conflict | Future conflicting resource |
| 413 | Payload Too Large | JSON body exceeds configured limit |
| 500 | Internal Server Error | Unexpected failure |

## 6. Step 4 — Connect React frontend

client/.env and .env.example:
```env
VITE_API_BASE_URL=http://127.0.0.1:5000/api
```

Access via import.meta.env.VITE_API_BASE_URL. Restart Vite after env file changes. VITE_ variables are available to browser bundles; never place secrets there.

Client structure additions:
```text
client/src/
├── services/
│   ├── api.js
│   └── roomApi.js
├── pages/
│   ├── Dashboard.jsx
│   └── Editor.jsx
└── utils/roomStorage.js
```

### Reusable API service

apiRequest(path, options) constructs URL from base, calls fetch, sends Accept and when body exists JSON Content-Type, parses response.json(), checks response.ok and success, returns result.data or throws error. It distinguishes network failure from server error and passes AbortError through.

Fetch does not generally reject a Promise simply because response status is 400 or 404. Always inspect response.ok/status and handle parse errors. JSON.stringify serializes request body, not a direct JavaScript object.

roomApi exports createRoom(name), getRoom(roomId, signal), joinRoom(roomId). encodeURIComponent protects path interpolation.

### Dashboard async flow

```js
async function createRoom(e) {
  e.preventDefault();
  if (pending) return;
  setPending("create");
  setError("");
  try {
    const room = await roomApi.createRoom(projectName);
    navigate("/editor/" + room.id);
  } catch (error) {
    setError(error.message);
  } finally {
    setPending(null);
  }
}
```

pending disables submit buttons and shows Creating/Joining. catch displays user-facing error; finally clears loading. Backend response decides navigation ID.

### Editor: verify room on every entry

Direct invites/recent links must not bypass room existence check. Editor validates room ID format, normalizes to lowercase and renders VerifiedRoom keyed by ID.

VerifiedRoom useEffect sends GET request. On success it remembers room metadata in localStorage via saveRoom, then renders RoomWorkspace. On error shows message and back-to-dashboard link. While waiting shows Loading workspace.

```js
useEffect(() => {
  const controller = new AbortController();
  getRoom(roomId, controller.signal)
    .then(room => {
      if (controller.signal.aborted) return;
      // save recent metadata (errors handled separately)
      setResult({ status: "success", room });
    })
    .catch(error => {
      if (controller.signal.aborted) return;
      setResult({ status: "error", message: error.message });
    });
  return () => controller.abort();
}, [roomId]);
```

Cleanup cancels stale fetch when component unmounts or dependencies change. It doesn't guarantee server-side work is undone. key={id} resets per-room verification and workspace state; useWorkspace persists source files using browser storage (not server yet).

### CORS and request flow

CORS is a browser-enforced cross-origin reading policy, not an authentication method. CLIENT_ORIGIN must exactly match frontend origin including scheme, hostname and port. localhost and 127.0.0.1 are different hostnames. JSON POST may trigger OPTIONS preflight. curl doesn't enforce browser CORS; successful curl alone doesn't guarantee frontend requests can access responses.

```text
Create Room form
 -> POST /api/rooms
 -> validation -> controller -> service -> Map
 -> 201 JSON with room ID
 -> navigate /editor/:roomId
 -> GET /api/rooms/:roomId
 -> 200 JSON
 -> remember room and render editor
```

## 7. Actual debugging experiences

### A. Canceled GET in browser Network tab

Observed screenshot after Create Room: POST /api/rooms 201, first GET for ID canceled, next GET 200; editor displayed successfully.

Likely cause: React StrictMode development-only effect setup/cleanup/setup check plus AbortController cleanup cancels first verification fetch. Second request succeeds. This is not evidence of failed room creation. Do not disable StrictMode simply to hide development checks. Check console for any separate error.

### B. Recent workspaces visible but Room not found

Observed: dashboard displayed recent rooms, opening them returned 404 and "Room not found".

Reason: two independent storage systems:
- Browser localStorage key codesync-rooms retains recent room metadata across restarts.
- Backend Map contains only live records for current server process.
- Browser room source code stored in separate codesync-files-ROOM_ID keys.

Earlier frontend-created rooms were not migrated to backend; a backend restart also erases its temporary rooms. Likely restart during development explained this case; user successfully retested after creating new room.

Fix for development: create fresh room and open/join without restarting backend; verify same server process. Long-term fix: MongoDB-backed room records and migration/reconciliation of recent entries. Do not clear localStorage blindly, since it may contain useful source code. Cached metadata is not proof a room exists.

### C. Common troubleshooting checklist

| Symptom | Check |
|---|---|
| Unable to connect | Backend process running, correct port, API base URL |
| CORS error | Exact CLIENT_ORIGIN, restart backend, inspect Network/preflight |
| 400 invalid JSON | Content-Type application/json and valid serialized body |
| 404 room not found | ID correct, room created with current backend process |
| 404 route not found | Mounted path and method |
| EADDRINUSE | Existing server process on port; verify before stopping |
| 500 | Backend logs; safe client message |
| Repeated/canceled GET | StrictMode, effect cleanup, dependency changes |

Debugging rule: inspect actual HTTP status and response body; distinguish network failure, validation failure, missing resource and unexpected server error. Fix root cause, not merely hide UI error.

## 8. Step 5 — Testing and cleanup

Run backend from server and frontend from client in separate terminals. Keep server alive while testing in-memory room lifecycle.

Manual API smoke tests:
```bash
curl -i http://127.0.0.1:5000/api/health
curl -i -X POST http://127.0.0.1:5000/api/rooms \
  -H "Content-Type: application/json" -d '{"name":"Test Room"}'
# Copy actual returned ID:
ROOM_ID="PASTE_ACTUAL_ID"
curl -i "http://127.0.0.1:5000/api/rooms/$ROOM_ID"
curl -i -X POST "http://127.0.0.1:5000/api/rooms/$ROOM_ID/join"
curl -i http://127.0.0.1:5000/api/rooms/invalid-id
curl -i http://127.0.0.1:5000/api/rooms/00000000-0000-4000-8000-000000000000
curl -i -X POST http://127.0.0.1:5000/api/rooms \
  -H "Content-Type: application/json" -d '{"name":123}'
curl -i -X POST http://127.0.0.1:5000/api/rooms \
  -H "Content-Type: application/json" -d '{"name":}'
curl -i http://127.0.0.1:5000/api/unknown
```

| Test | Expected |
|---|---|
| Health | 200, status ok |
| Create | 201, backend UUID and name |
| GET existing | 200, matching ID/data |
| Join existing | 200, existence verified |
| Invalid ID | 400 |
| Unknown valid-shaped ID | 404 |
| Invalid name / malformed JSON | 400 |
| Unknown endpoint | 404 |
| Frontend create/join | Successful navigation and editor verification |
| Offline backend | User-facing network error |
| Restart backend | Old rooms cease to exist (known limitation) |
| Frontend persistence | Source code restored for same still-valid room |

Optional automated API testing: use built-in node:test and node:assert/strict, start imported app on loopback ephemeral port using app.listen(0, "127.0.0.1"), await listening, then fetch test requests; close server in after hook. Test create/get/join in same process, plus error cases. Add npm script test=node --test. Independent test process has its own Map and doesn't require starting dev server. Keep test assertions on status and response shape instead of exact random IDs/timestamps.

Cleanup: remove unused imports and obsolete comments; confirm no secrets, node_modules or dist staged; verify npm run build from client and run configured lint scripts if available. Run tests before Git commit.

```bash
cd ~/Music/codesync
git status
git add docs/03-backend.md
git diff --cached --stat
git commit -m "docs: add backend revision handbook"
git push
```

## 9. Interview preparation — English answers

1. **What is a REST API?** An HTTP interface organized around resources and methods, returning representations with appropriate status codes.
2. **Why Node and Express?** Node runs JavaScript server-side; Express provides request routing and middleware composition.
3. **What is middleware?** A function participating in the request-response pipeline that can process, reject, or forward requests.
4. **Why middleware order?** Express evaluates registered layers in sequence; parsing and validation must precede dependent handlers, and catch-all handlers follow routes.
5. **Controller vs service?** Controller handles HTTP semantics; service encapsulates business logic independent of the transport.
6. **Why separate app.js and index.js?** It enables importing the configured app without automatically binding a port, simplifying testing and integration.
7. **What is centralized error handling?** A single error middleware converts errors into consistent, safe HTTP responses.
8. **Why AppError?** It attaches intentional HTTP status codes and user-safe messages to application errors.
9. **400 vs 404?** 400 indicates invalid input; 404 indicates a resource or route was not found.
10. **Why 201 for creation?** It indicates a new resource was successfully created.
11. **Why use a Map?** It provides key-based lookup and simple in-memory storage for a prototype.
12. **Why are rooms lost after restart?** Map data lives inside server process memory and isn't persisted.
13. **Why server-side validation?** Clients can be modified or bypassed; the server must validate untrusted input.
14. **Is UUID authentication?** No; it is a resource identifier, not proof of identity or authorization.
15. **What is CORS?** A browser cross-origin response-access mechanism controlled through server headers; not an authentication or firewall mechanism.
16. **Does fetch throw on 404?** Generally no. Check response.ok/status and explicitly handle HTTP errors.
17. **What is AbortController?** It provides a signal to cancel asynchronous operations such as fetch.
18. **Why use a reusable API service?** Centralizes URL configuration, request formatting and errors so UI stays focused.
19. **Why frontend validates direct editor route with GET?** A URL may contain an old, fabricated or unknown ID; server existence verification is needed before rendering the workspace.
20. **Why does recent workspace show 404?** Local cached metadata can outlive temporary server-side room records.
21. **Does Join API create a live socket session?** No. Currently it only verifies room existence.
22. **How will you support multi-device editing?** Introduce persistent room storage, real-time sockets for events/presence, and a conflict-aware shared document layer.
23. **Why not run arbitrary code on the Express process?** Untrusted code needs isolation, permissions and resource limits; use a dedicated execution subsystem.
24. **How do you test a backend?** Verify health, request lifecycle, invalid inputs, not-found responses, and frontend integration, using reproducible automated and manual tests.

## 10. 60-second backend explanation

"I built the CodeSync backend with Node.js and Express using layered architecture. Routes define endpoints, validation middleware checks incoming data, controllers manage HTTP responses, and services encapsulate room business logic. The backend generates UUIDs and stores temporary room metadata in a Map. Centralized error middleware returns consistent status codes and safe JSON messages. I connected React via a reusable Fetch API layer with environment-based URLs, loading states and error handling. The editor verifies the room on entry with cancellable requests. This phase implements room REST APIs, not real-time collaboration yet. Next I will attach Socket.IO to the same HTTP server for full-duplex events and room presence, then implement conflict-aware editing and persistent storage."

## 11. Next phase — WebSockets and Socket.IO

1. Attach Socket.IO server to existing HTTP server and connect client.
2. Learn emit/on and acknowledgments.
3. Join/leave Socket.IO rooms only after server validation.
4. Broadcast connected collaborators and handle disconnect/reconnect.
5. Prepare real-time revision notes.

Socket.IO is not the same protocol as raw WebSocket. It provides event-based messaging and may use HTTP long-polling or WebSocket as transport. Real-time transport alone does not solve concurrent edit conflicts or persist state.
