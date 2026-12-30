
import mongoose from "mongoose";

import Loan from "../models/Loan.js";
import Payment from "../models/Payment.js";
import Saving from "../models/saving.js";
import User from "../models/User.js";
import Customer from "../models/Customer.js";

// =====================================
// DATE FILTER HELPER
// =====================================

const getDateFilter = (query, fieldName) => {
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
    ? { [fieldName]: filter }
    : {};
};

// =====================================
// 1. LOAN REPORT
// =====================================

export const getLoanReport = async (req, res) => {
  try {
    const dateFilter = getDateFilter(
      req.query,
      "disbursementDate"
    );

    const loans = await Loan.find({
      ...dateFilter,
    })
      .populate("customer", "name phone customerCode")
      .populate("createdBy", "name email")
      .sort({ disbursementDate: -1 });

    const summary = await Loan.aggregate([
      {
        $match: {
          ...dateFilter,
        },
      },
      {
        $group: {
          _id: null,

          totalLoans: { $sum: 1 },

          activeLoans: {
            $sum: {
              $cond: [{ $eq: ["$status", "active"] }, 1, 0],
            },
          },

          completedLoans: {
            $sum: {
              $cond: [{ $eq: ["$status", "completed"] }, 1, 0],
            },
          },

          cancelledLoans: {
            $sum: {
              $cond: [{ $eq: ["$status", "cancelled"] }, 1, 0],
            },
          },

          totalDisbursed: {
            $sum: {
              $cond: [
                { $ne: ["$status", "cancelled"] },
                "$principalAmount",
                0,
              ],
            },
          },

          totalOutstanding: {
            $sum: {
              $cond: [
                { $ne: ["$status", "cancelled"] },
                "$outstandingAmount",
                0,
              ],
            },
          },

          totalPaid: {
            $sum: "$totalPaid",
          },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      message: "Loan report generated successfully",

      summary: summary[0] || {
        totalLoans: 0,
        activeLoans: 0,
        completedLoans: 0,
        cancelledLoans: 0,
        totalDisbursed: 0,
        totalOutstanding: 0,
        totalPaid: 0,
      },

      loans,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================
// 2. PAYMENT REPORT
// =====================================

export const getPaymentReport = async (req, res) => {
  try {
    const dateFilter = getDateFilter(
      req.query,
      "paymentDate"
    );

    const match = {
      ...dateFilter,
      status: "completed",
    };

    const summary = await Payment.aggregate([
      { $match: match },

      {
        $group: {
          _id: null,

          totalPayments: { $sum: 1 },

          totalCollection: { $sum: "$amount" },
        },
      },
    ]);

    const methodWiseCollection = await Payment.aggregate([
      { $match: match },

      {
        $group: {
          _id: "$paymentMethod",

          totalPayments: { $sum: 1 },

          totalAmount: { $sum: "$amount" },
        },
      },
    ]);

    const dailyCollection = await Payment.aggregate([
      { $match: match },

      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$paymentDate",
              timezone: "Asia/Dhaka",
            },
          },

          totalPayments: { $sum: 1 },

          totalAmount: { $sum: "$amount" },
        },
      },

      { $sort: { _id: 1 } },
    ]);

    const payments = await Payment.find(match)
      .populate("customer", "name phone customerCode")
      .populate("loan", "loanCode principalAmount")
      .populate("receivedBy", "name email")
      .sort({ paymentDate: -1 });

    res.status(200).json({
      success: true,
      message: "Payment report generated successfully",

      summary: summary[0] || {
        totalPayments: 0,
        totalCollection: 0,
      },

      methodWiseCollection,

      dailyCollection,

      payments,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================
// 3. SAVINGS REPORT
// =====================================

export const getSavingsReport = async (req, res) => {
  try {
    const dateFilter = getDateFilter(
      req.query,
      "transactionDate"
    );

    const match = {
      ...dateFilter,
      status: "completed",
    };

    const summary = await Saving.aggregate([
      { $match: match },

      {
        $group: {
          _id: "$type",

          totalTransactions: { $sum: 1 },

          totalAmount: { $sum: "$amount" },
        },
      },
    ]);

    const dailyTransactions = await Saving.aggregate([
      { $match: match },

      {
        $group: {
          _id: {
            date: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$transactionDate",
                timezone: "Asia/Dhaka",
              },
            },

            type: "$type",
          },

          totalTransactions: { $sum: 1 },

          totalAmount: { $sum: "$amount" },
        },
      },

      { $sort: { "_id.date": 1 } },
    ]);

    const currentBalance = await Customer.aggregate([
      {
        $group: {
          _id: null,

          totalSavingsBalance: {
            $sum: "$savingsBalance",
          },
        },
      },
    ]);

    const transactions = await Saving.find(match)
      .populate("customer", "name phone customerCode")
      .populate("processedBy", "name email")
      .sort({ transactionDate: -1 });

    res.status(200).json({
      success: true,
      message: "Savings report generated successfully",

      summary,

      dailyTransactions,

      currentBalance: currentBalance[0]?.totalSavingsBalance || 0,

      transactions,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================
// 4. WORKER REPORT
// =====================================

export const getWorkerReport = async (req, res) => {
  try {
    const paymentDateFilter = getDateFilter(
      req.query,
      "paymentDate"
    );

    const savingDateFilter = getDateFilter(
      req.query,
      "transactionDate"
    );

    const [workers, paymentReports, savingsReports] =
      await Promise.all([
        User.find({ role: "worker" })
          .select("name email status"),

        Payment.aggregate([
          {
            $match: {
              ...paymentDateFilter,
              status: "completed",
            },
          },

          {
            $group: {
              _id: "$receivedBy",

              totalPayments: { $sum: 1 },

              totalCollection: { $sum: "$amount" },
            },
          },
        ]),

        Saving.aggregate([
          {
            $match: {
              ...savingDateFilter,
              status: "completed",
            },
          },

          {
            $group: {
              _id: "$processedBy",

              totalTransactions: { $sum: 1 },

              totalDeposit: {
                $sum: {
                  $cond: [
                    { $eq: ["$type", "deposit"] },
                    "$amount",
                    0,
                  ],
                },
              },

              totalWithdrawal: {
                $sum: {
                  $cond: [
                    { $eq: ["$type", "withdrawal"] },
                    "$amount",
                    0,
                  ],
                },
              },
            },
          },
        ]),
      ]);

    const report = workers.map((worker) => {
      const payment = paymentReports.find(
        (item) => item._id.toString() === worker._id.toString()
      );

      const saving = savingsReports.find(
        (item) => item._id.toString() === worker._id.toString()
      );

      return {
        worker: {
          id: worker._id,
          name: worker.name,
          email: worker.email,
          status: worker.status,
        },

        loanCollection: {
          totalPayments: payment?.totalPayments || 0,
          totalAmount: payment?.totalCollection || 0,
        },

        savingsCollection: {
          totalTransactions: saving?.totalTransactions || 0,
          totalDeposit: saving?.totalDeposit || 0,
          totalWithdrawal: saving?.totalWithdrawal || 0,
        },
      };
    });

    res.status(200).json({
      success: true,
      message: "Worker report generated successfully",

      totalWorkers: workers.length,

      report,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
