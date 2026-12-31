import "dotenv/config";
import express from "express";
import cors from "cors";
import roomRoutes from "./routes/roomRoutes.js";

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
app.use("/api/rooms", roomRoutes);

// Keep these after all routes
app.use(notFound);
app.use(errorHandler);

// Centralized error handling


export default app;