import express from "express";

import {
  getWorkerDashboardOverview,
} from "../controllers/workerDashboardController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

// Only authenticated workers can access
router.use(protect, authorize("worker"));

router.get("/overview", getWorkerDashboardOverview);

export default router;