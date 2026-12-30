import express from "express";

import {
  createLoan,
  getAllLoans,
  getLoanById,
  cancelLoan,
  addInterest
} from "../controllers/loanController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(protect);

// Create Loan
router.post(
  "/",
  authorize("admin", "worker"),
  createLoan
);

// Get All Loans
router.get(
  "/",
  authorize("admin", "worker"),
  getAllLoans
);

// Get Single Loan
router.get(
  "/:id",
  authorize("admin", "worker"),
  getLoanById
);

// Cancel Loan - Admin Only
router.patch(
  "/:id/cancel",
  authorize("admin"),
  cancelLoan
);

router.post(
  "/:id/interest",
  authorize("admin", "worker"),
  addInterest
);

export default router;