import { getHealthStatus } from "../services/healthService.js";

export function checkHealth(req, res) {
  const data = getHealthStatus();

  res.status(200).json({
    success: true,
    message: "CodeSync backend is running",
    data,
  });
}