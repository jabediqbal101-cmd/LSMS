import express from "express";

import {
  createCustomer,
  getAllCustomers,
  getCustomerById,
  updateCustomer,
   updateCustomerStatus
} from "../controllers/customerController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

// All customer routes require authentication
router.use(protect);

// Admin and Worker can create customers
router.post(
  "/",
  authorize("admin", "worker"),
  createCustomer
);

// Admin and Worker can view permitted customers
router.get(
  "/",
  authorize("admin", "worker"),
  getAllCustomers
);

router.get(
  "/:id",
  authorize("admin", "worker"),
  getCustomerById
);

router.patch(
  "/:id",
  authorize("admin", "worker"),
  updateCustomer
);

// Update Customer Status (Admin only)
router.patch(
  "/:id/status",
  authorize("admin"),
  updateCustomerStatus
);

export default router;