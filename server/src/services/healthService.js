export function getHealthStatus() {
  return {
    status: "ok",
    uptimeSeconds: Math.floor(process.uptime()),
  };
}