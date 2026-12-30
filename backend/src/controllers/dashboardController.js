import Customer from "../models/Customer.js";
import User from "../models/User.js";
import Loan from "../models/Loan.js";
import Payment from "../models/Payment.js";
import Saving from "../models/saving.js";

export const getDashboardOverview = async (req, res) => {
  try {
    const [
      totalCustomers,
      activeCustomers,
      inactiveCustomers,
      totalWorkers,
      activeWorkers,
      inactiveWorkers,
      loanStats,
      paymentStats,
      savingsStats,
      savingsBalanceStats,
      recentTransactions,
    ] = await Promise.all([

      // Customer statistics
      Customer.countDocuments(),
      Customer.countDocuments({ status: "active" }),
      Customer.countDocuments({ status: "inactive" }),

      // Worker statistics
      User.countDocuments({ role: "worker" }),
      User.countDocuments({ role: "worker", status: "active" }),
      User.countDocuments({ role: "worker", status: "inactive" }),

      // Loan statistics
      Loan.aggregate([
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

            totalInterest: {
              $sum: {
                $cond: [
                  { $ne: ["$status", "cancelled"] },
                  "$totalInterest",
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
          },
        },
      ]),

      // Payment statistics
      Payment.aggregate([
        { $match: { status: "completed" } },
        {
          $group: {
            _id: null,
            totalPayments: { $sum: 1 },
            totalCollected: { $sum: "$amount" },
          },
        },
      ]),

      // Savings statistics
      Saving.aggregate([
        { $match: { status: "completed" } },
        {
          $group: {
            _id: "$type",
            totalTransactions: { $sum: 1 },
            totalAmount: { $sum: "$amount" },
          },
        },
      ]),

      // Current savings balance
      Customer.aggregate([
        {
          $group: {
            _id: null,
            currentSavingsBalance: {
              $sum: "$savingsBalance",
            },
          },
        },
      ]),

      // Recent transactions
      Payment.find({ status: "completed" })
        .sort({ paymentDate: -1, createdAt: -1 })
        .limit(5)
        .populate("customer", "name")
        .lean(),
    ]);

    const loans = loanStats[0] || {
      totalLoans: 0,
      activeLoans: 0,
      completedLoans: 0,
      cancelledLoans: 0,
      totalDisbursed: 0,
      totalInterest: 0,
      totalOutstanding: 0,
    };

    const payments = paymentStats[0] || {
      totalPayments: 0,
      totalCollected: 0,
    };

    const deposits = savingsStats.find(
      (item) => item._id === "deposit"
    );

    const withdrawals = savingsStats.find(
      (item) => item._id === "withdrawal"
    );

    const currentSavingsBalance =
      savingsBalanceStats[0]?.currentSavingsBalance || 0;

    return res.status(200).json({
      success: true,
      message: "Dashboard overview fetched successfully",

      customers: {
        total: totalCustomers,
        active: activeCustomers,
        inactive: inactiveCustomers,
      },

      workers: {
        total: totalWorkers,
        active: activeWorkers,
        inactive: inactiveWorkers,
      },

      loans: {
        total: loans.totalLoans,
        active: loans.activeLoans,
        completed: loans.completedLoans,
        cancelled: loans.cancelledLoans,
        totalDisbursed: loans.totalDisbursed,
        totalInterest: loans.totalInterest,
        totalOutstanding: loans.totalOutstanding,
      },

      payments: {
        totalPayments: payments.totalPayments,
        totalCollected: payments.totalCollected,
      },

      savings: {
        totalDeposits: deposits?.totalTransactions || 0,
        depositAmount: deposits?.totalAmount || 0,
        totalWithdrawals: withdrawals?.totalTransactions || 0,
        withdrawalAmount: withdrawals?.totalAmount || 0,
        currentBalance: currentSavingsBalance,
      },

      recentTransactions: recentTransactions.map((payment) => ({
        id: payment._id,
        customer: payment.customer?.name || "Unknown Customer",
        transaction: "Loan Payment",
        amount: payment.amount,
        date: payment.paymentDate,
        status: payment.status,
        paymentMethod: payment.paymentMethod,
      })),
    });

  } catch (error) {
    console.error("Dashboard Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard overview",
    });
  }
};