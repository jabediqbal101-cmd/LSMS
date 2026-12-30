import express from "express";

import {
  addSaving,
  deposit,
  withdraw,
  getAllSavings,
  getSavingById,
  getTransactionHistory,
} from "../controllers/savingsController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

// All routes require authentication
router.use(protect);

// Create initial savings
router.post(
  "/",
  authorize("admin", "worker"),
  addSaving
);

// Deposit
router.post(
  "/deposit",
  authorize("admin", "worker"),
  deposit
);

// Withdraw
router.post(
  "/withdraw",
  authorize("admin", "worker"),
  withdraw
);

// Transaction history
router.get(
  "/customer/:customerId/transactions",
  authorize("admin", "worker"),
  getTransactionHistory
);

// Get all savings accounts
router.get(
  "/",
  authorize("admin", "worker"),
  getAllSavings
);

// Get single savings account
router.get(
  "/:id",
  authorize("admin", "worker"),
  getSavingById
);

export default router;