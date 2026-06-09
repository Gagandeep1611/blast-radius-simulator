import { Router } from "express";
import {
  createDependency,
  getAllDependencies,
  deleteDependency,
} from "../controllers/dependencyController.js";

const router = Router();

router.post("/", createDependency);
router.get("/", getAllDependencies);
router.delete("/:id", deleteDependency);

export default router;