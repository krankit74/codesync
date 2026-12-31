import "dotenv/config";
import express from "express";
import cors from "cors";

import healthRoutes from "./routes/healthRoutes.js";
import notFound from "./middleware/notFound.js";
import errorHandler from "./middleware/errorHandler.js";

const app = express();

// Global middleware
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN
      || "http://localhost:5173",
  })
);

app.use(express.json({ limit: "256kb" }));

// Routes
app.use("/api/health", healthRoutes);

// Handle unknown routes
app.use(notFound);

// Centralized error handling
app.use(errorHandler);

export default app;