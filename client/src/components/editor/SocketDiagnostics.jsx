import { useState } from "react";
import Button from "../ui/Button";

function SocketDiagnostics({ socket, status }) {
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  function testConnection() {
    if (!socket.connected) {
      setResult("Server disconnected");
      return;
    }

    setLoading(true);
    setResult("");

    const startTime = performance.now();

    socket.timeout(3000).emit(
      "client:ping",
      (error, response) => {
        setLoading(false);

        if (error) {
          setResult("Request timed out");
          return;
        }

        const latency = Math.round(
          performance.now() - startTime
        );

        setResult(`Pong! ${latency} ms`);

        console.log("Server response:", response);
      }
    );
  }

  return (
    <div className="flex items-center gap-3">
      <span
        role="status"
        className="text-xs text-muted"
      >
        {result}
      </span>

      <Button
        type="button"
        onClick={testConnection}
        disabled={loading || status !== "connected"}
      >
        {loading ? "Testing..." : "Test Connection"}
      </Button>
    </div>
  );
}

export default SocketDiagnostics;