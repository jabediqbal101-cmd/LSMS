import express from "express";

import {
  getAllAuditLogs,
  getAuditLogById,
  getUserAuditLogs,
} from "../controllers/auditController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(protect, authorize("admin"));

// Get all audit logs
router.get("/", getAllAuditLogs);

// Get activity by user
router.get("/user/:userId", getUserAuditLogs);

// Get single audit log
router.get("/:id", getAuditLogById);

export default router;