
import express from "express";

import {
  getLoanReport,
  getPaymentReport,
  getSavingsReport,
  getWorkerReport,
} from "../controllers/reportsController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

// All report APIs are Admin only
router.use(protect, authorize("admin"));

// Loan Report
router.get("/loans", getLoanReport);

// Payment Report
router.get("/payments", getPaymentReport);

// Savings Report
router.get("/savings", getSavingsReport);

// Worker Report
router.get("/workers", getWorkerReport);

export default router;
