import mongoose from "mongoose";
import AuditLog from "../models/AuditLog.js";
import User from "../models/User.js";

// =====================================
// DATE FILTER HELPER
// =====================================

const getDateFilter = (query) => {
  const { startDate, endDate } = query;

  const filter = {};

  if (startDate) {
    const start = new Date(startDate);

    if (Number.isNaN(start.getTime())) {
      throw new Error("Invalid startDate");
    }

    filter.$gte = start;
  }

  if (endDate) {
    const end = new Date(endDate);

    if (Number.isNaN(end.getTime())) {
      throw new Error("Invalid endDate");
    }

    end.setDate(end.getDate() + 1);
    filter.$lt = end;
  }

  if (startDate && endDate) {
    if (new Date(startDate) > new Date(endDate)) {
      throw new Error("startDate cannot be greater than endDate");
    }
  }

  return Object.keys(filter).length
    ? { createdAt: filter }
    : {};
};

// =====================================
// 1. GET ALL AUDIT LOGS
// =====================================

export const getAllAuditLogs = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      entityType,
      action,
      performedBy,
      startDate,
      endDate,
    } = req.query;

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
      !Number.isInteger(pageNumber) ||
      !Number.isInteger(limitNumber) ||
      pageNumber < 1 ||
      limitNumber < 1 ||
      limitNumber > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination values",
      });
    }

    const filter = {
      ...getDateFilter(req.query),
    };

    if (entityType) {
      const allowedTypes = [
        "user",
        "customer",
        "loan",
        "interest",
        "payment",
        "savings",
      ];

      if (!allowedTypes.includes(entityType)) {
        return res.status(400).json({
          success: false,
          message: "Invalid entityType",
        });
      }

      filter.entityType = entityType;
    }

    if (action) {
      filter.action = {
        $regex: action,
        $options: "i",
      };
    }

    if (performedBy) {
      if (!mongoose.Types.ObjectId.isValid(performedBy)) {
        return res.status(400).json({
          success: false,
          message: "Invalid performedBy ID",
        });
      }

      filter.performedBy = performedBy;
    }

    if (search) {
      filter.$or = [
        { action: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { ipAddress: { $regex: search, $options: "i" } },
      ];
    }

    const skip = (pageNumber - 1) * limitNumber;

    const [logs, totalLogs] = await Promise.all([
      AuditLog.find(filter)
        .populate("performedBy", "name email role")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNumber),

      AuditLog.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      message: "Audit logs retrieved successfully",

      pagination: {
        totalLogs,
        currentPage: pageNumber,
        totalPages: Math.ceil(totalLogs / limitNumber),
        limit: limitNumber,
      },

      logs,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================
// 2. GET AUDIT LOG BY ID
// =====================================

export const getAuditLogById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid audit log ID",
      });
    }

    const log = await AuditLog.findById(id)
      .populate("performedBy", "name email role");

    if (!log) {
      return res.status(404).json({
        success: false,
        message: "Audit log not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Audit log retrieved successfully",
      log,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================
// 3. GET AUDIT LOGS BY USER
// =====================================

export const getUserAuditLogs = async (req, res) => {
  try {
    const { userId } = req.params;

    const {
      page = 1,
      limit = 10,
    } = req.query;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
      !Number.isInteger(pageNumber) ||
      !Number.isInteger(limitNumber) ||
      pageNumber < 1 ||
      limitNumber < 1 ||
      limitNumber > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination values",
      });
    }

    const user = await User.findById(userId).select(
      "name email role status"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const filter = {
      performedBy: userId,
    };

    const skip = (pageNumber - 1) * limitNumber;

    const [logs, totalLogs] = await Promise.all([
      AuditLog.find(filter)
        .populate("performedBy", "name email role")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNumber),

      AuditLog.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      message: "User activity retrieved successfully",

      user,

      pagination: {
        totalLogs,
        currentPage: pageNumber,
        totalPages: Math.ceil(totalLogs / limitNumber),
        limit: limitNumber,
      },

      logs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};