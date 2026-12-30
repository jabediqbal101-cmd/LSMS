import express from "express";

import {
  addPayment,
  getPaymentsByLoan,
  getPaymentById,
} from "../controllers/paymentController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(protect);

// Add Payment
router.post(
  "/",
  authorize("admin", "worker"),
  addPayment
);

// Get Payment History for a Loan
router.get(
  "/loan/:loanId",
  authorize("admin", "worker"),
  getPaymentsByLoan
);

// Get Single Payment
router.get(
  "/:id",
  authorize("admin", "worker"),
  getPaymentById
);

export default router;