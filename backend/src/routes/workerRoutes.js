import express from "express";

import {
  createWorker,
  getAllWorkers,
  getWorkerById,
  updateWorkerStatus,
  getWorkerPerformance,
} from "../controllers/workerController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

// All routes require Admin authentication
router.use(protect, authorize("admin"));

router.post("/", createWorker);

router.get("/", getAllWorkers);

router.get("/:id", getWorkerById);

router.patch("/:id/status", updateWorkerStatus);

router.get("/:id/performance", getWorkerPerformance);

export default router;