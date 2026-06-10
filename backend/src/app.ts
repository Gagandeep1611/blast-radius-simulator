import cors from "cors";
import dotenv from "dotenv";
import express from "express";

import connectDB from "./config/db.js";

import errorHandler from "./middleware/errorHandler.js";

import dependencyRoutes from "./routes/dependencyRoutes.js";
import serviceRoutes from "./routes/serviceRoutes.js";
import simulationRoutes from "./routes/simulationRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

/**
 * Database Connection
 */
connectDB();

/**
 * Global Middleware
 */
app.use(cors());
app.use(express.json());

/**
 * Health Check Route
 */
app.get("/", (_, res) => {
  res.send("Server Running");
});

/**
 * API Routes
 */
app.use(
  "/api/services",
  serviceRoutes
);

app.use(
  "/api/dependencies",
  dependencyRoutes
);

app.use(
  "/api/simulations",
  simulationRoutes
);

/**
 * Fallback Route Handler
 */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

/**
 * Global Error Handler
 */
app.use(errorHandler);

/**
 * Start Server
 */
app.listen(PORT, () => {
  console.log(
    `Server running on port ${PORT}`
  );
});