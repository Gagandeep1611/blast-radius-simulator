import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import errorHandler from "./middleware/errorHandler.js";
import serviceRoutes from "./routes/serviceRoutes.js";
import dependencyRoutes from "./routes/dependencyRoutes.js";
import simulationRoutes from "./routes/simulationRoutes.js";

dotenv.config();

const app = express();

connectDB();

app.use(express.json());

app.get("/", (_, res) => {
  res.send("Server Running");
});

// Routes
app.use("/api/services", serviceRoutes);
app.use("/api/dependencies", dependencyRoutes);
app.use("/api/simulations", simulationRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});