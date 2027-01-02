import { createServer } from "node:http";
import app from "./app.js";
import { initializeSocket } from "./sockets/socketServer.js";

const PORT = process.env.PORT || 5000;

const httpServer = createServer(app);

initializeSocket(httpServer);

httpServer.listen(PORT, "127.0.0.1", () => {
  console.log(
    `CodeSync server running at http://127.0.0.1:${PORT}`
  );
});