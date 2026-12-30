import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import Customer from "../models/Customer.js";
import Loan from "../models/Loan.js";
import Payment from "../models/Payment.js";
import Saving from "../models/saving.js";
import User from "../models/User.js";

import createAuditLog from "../utils/createAuditLog.js";

// ========================================
// 1. Create Worker
// ========================================

export const createWorker = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const worker = await User.create({
      name,
      email: normalizedEmail,
      phone,
      password: hashedPassword,
      role: "worker",
      status: "active",
    });

    // Audit Log: Worker Creation
    await createAuditLog({
      performedBy: req.user.id,
      action: "create_worker",
      entityType: "user",
      entityId: worker._id,
      description: `Worker ${worker.name} created`,
      after: {
        id: worker._id,
        name: worker.name,
        email: worker.email,
        phone: worker.phone,
        role: worker.role,
        status: worker.status,
      },
      ipAddress: req.ip,
    });

    return res.status(201).json({
      success: true,
      message: "Worker created successfully",
      worker: {
        id: worker._id,
        name: worker.name,
        email: worker.email,
        phone: worker.phone,
        role: worker.role,
        status: worker.status,
      },
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    console.error("Create Worker Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create worker",
    });
  }
};


// ========================================
// 2. Get All Workers
// ========================================

export const getAllWorkers = async (req, res) => {
  try {
    const workers = await User.find({
      role: "worker",
    })
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: workers.length,
      workers,
    });

  } catch (error) {
    console.error("Get All Workers Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch workers",
    });
  }
};


// ========================================
// 3. Get Single Worker
// ========================================

export const getWorkerById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid worker ID",
      });
    }

    const worker = await User.findOne({
      _id: id,
      role: "worker",
    }).select("-password");

    if (!worker) {
      return res.status(404).json({
        success: false,
        message: "Worker not found",
      });
    }

    return res.status(200).json({
      success: true,
      worker,
    });

  } catch (error) {
    console.error("Get Worker Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch worker",
    });
  }
};


// ========================================
// 4. Update Worker Status
// ========================================

export const updateWorkerStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid worker ID",
      });
    }

    if (!["active", "inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be active or inactive",
      });
    }

    // Find existing worker to capture previous data
    const existingWorker = await User.findOne({
      _id: id,
      role: "worker",
    }).select("-password");

    if (!existingWorker) {
      return res.status(404).json({
        success: false,
        message: "Worker not found",
      });
    }

    const before = {
      id: existingWorker._id,
      name: existingWorker.name,
      email: existingWorker.email,
      role: existingWorker.role,
      status: existingWorker.status,
    };

    const worker = await User.findOneAndUpdate(
      {
        _id: id,
        role: "worker",
      },
      {
        $set: { status },
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");

    if (!worker) {
      return res.status(404).json({
        success: false,
        message: "Worker not found",
      });
    }

    // Audit Log: Worker Status Update
    await createAuditLog({
      performedBy: req.user.id,
      action: "update_worker_status",
      entityType: "user",
      entityId: worker._id,
      description: `Worker ${worker.name} status changed from ${before.status} to ${worker.status}`,
      before,
      after: {
        id: worker._id,
        name: worker.name,
        email: worker.email,
        role: worker.role,
        status: worker.status,
      },
      ipAddress: req.ip,
    });

    return res.status(200).json({
      success: true,
      message: `Worker ${status} successfully`,
      worker,
    });

  } catch (error) {
    console.error("Update Worker Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update worker status",
    });
  }
};


// ========================================
// 5. Get Worker Performance
// ========================================

export const getWorkerPerformance = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate Worker ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid worker ID",
      });
    }

    // Check Worker exists
    const worker = await User.findOne({
      _id: id,
      role: "worker",
    }).select("name email phone status");

    if (!worker) {
      return res.status(404).json({
        success: false,
        message: "Worker not found",
      });
    }

    const workerId = new mongoose.Types.ObjectId(id);

    // 1. Customer Statistics
    const [createdCustomers, assignedCustomers] = await Promise.all([
      Customer.countDocuments({
        createdBy: workerId,
      }),

      Customer.countDocuments({
        assignedWorker: workerId,
      }),
    ]);

    // 2. Loan Statistics
    const loanStats = await Loan.aggregate([
      {
        $match: {
          createdBy: workerId,
          status: { $ne: "cancelled" },
        },
      },
      {
        $group: {
          _id: null,
          totalLoans: { $sum: 1 },
          totalDisbursedAmount: {
            $sum: "$principalAmount",
          },
          totalOutstanding: {
            $sum: "$outstandingAmount",
          },
        },
      },
    ]);

    // 3. Payment Statistics
    const paymentStats = await Payment.aggregate([
      {
        $match: {
          receivedBy: workerId,
          status: "completed",
        },
      },
      {
        $group: {
          _id: null,
          totalPayments: { $sum: 1 },
          totalCollected: { $sum: "$amount" },
        },
      },
    ]);

    // 4. Savings Statistics
    const savingsStats = await Saving.aggregate([
      {
        $match: {
          processedBy: workerId,
          status: "completed",
        },
      },
      {
        $group: {
          _id: "$type",
          totalTransactions: {
            $sum: 1,
          },
          totalAmount: {
            $sum: "$amount",
          },
        },
      },
    ]);

    // Separate deposits and withdrawals
    const deposits = savingsStats.find(
      (item) => item._id === "deposit"
    );

    const withdrawals = savingsStats.find(
      (item) => item._id === "withdrawal"
    );

    return res.status(200).json({
      success: true,

      worker: {
        id: worker._id,
        name: worker.name,
        email: worker.email,
        phone: worker.phone,
        status: worker.status,
      },

      performance: {
        customers: {
          totalCreated: createdCustomers,
          totalAssigned: assignedCustomers,
        },

        loans: {
          totalLoans: loanStats[0]?.totalLoans || 0,
          totalDisbursed:
            loanStats[0]?.totalDisbursedAmount || 0,
          totalOutstanding:
            loanStats[0]?.totalOutstanding || 0,
        },

        payments: {
          totalPayments:
            paymentStats[0]?.totalPayments || 0,
          totalCollected:
            paymentStats[0]?.totalCollected || 0,
        },

        savings: {
          totalDeposits: deposits?.totalTransactions || 0,
          depositAmount: deposits?.totalAmount || 0,

          totalWithdrawals:
            withdrawals?.totalTransactions || 0,
          withdrawalAmount:
            withdrawals?.totalAmount || 0,
        },
      },
    });

  } catch (error) {
    console.error("Worker Performance Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch worker performance",
      error: error.message,
    });
  }
};

