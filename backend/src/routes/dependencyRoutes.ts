import { Router } from "express";

import {
  createDependency,
  deleteDependency,
  getAllDependencies,
} from "../controllers/dependencyController.js";

const router = Router();

/**
 * Dependency Routes
 */
router.post("/", createDependency);
router.get("/", getAllDependencies);
router.delete("/:id", deleteDependency);

export default router;