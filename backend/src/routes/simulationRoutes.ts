import { Router } from "express";
import {
  runSimulation,
  getAllSimulations,
  getSimulationById,
} from "../controllers/simulationController.js";

const router = Router();

router.post("/", runSimulation);

router.get("/", getAllSimulations);

router.get("/:id", getSimulationById);

export default router;