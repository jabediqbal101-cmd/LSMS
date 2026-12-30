import Customer from "../models/Customer.js";
import Payment from "../models/Payment.js";
import Saving from "../models/saving.js";

export const getWorkerDashboardOverview = async (req, res) => {
  try {
    const workerId = req.user.id;

    // Today's date range
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    // Fetch dashboard data
    const [
      assignedCustomers,
      todayPayments,
      todaySavings,
      recentPayments,
      recentSavings,
    ] = await Promise.all([

      // Assigned customers
      Customer.countDocuments({
        assignedWorker: workerId,
        status: "active",
      }),

      // Today's completed loan payments
      Payment.find({
        receivedBy: workerId,
        status: "completed",
        paymentDate: {
          $gte: startOfDay,
          $lte: endOfDay,
        },
      }).lean(),

      // Today's completed savings transactions
      Saving.find({
        processedBy: workerId,
        status: "completed",
        type: "deposit",
        transactionDate: {
          $gte: startOfDay,
          $lte: endOfDay,
        },
      }).lean(),

      // Recent payments
      Payment.find({
        receivedBy: workerId,
        status: "completed",
      })
        .populate("customer", "name")
        .sort({ paymentDate: -1 })
        .limit(5)
        .lean(),

      // Recent savings
      Saving.find({
        processedBy: workerId,
        status: "completed",
      })
        .populate("customer", "name")
        .sort({ transactionDate: -1 })
        .limit(5)
        .lean(),
    ]);

    // Calculate totals
    const todayCollection = todayPayments.reduce(
      (total, payment) => total + payment.amount,
      0
    );

    const todaySavingsDeposit = todaySavings.reduce(
      (total, saving) => total + saving.amount,
      0
    );

    // Combine recent transactions
    const recentTransactions = [
      ...recentPayments.map((payment) => ({
        id: payment.paymentCode,
        customer: payment.customer?.name || "Unknown Customer",
        type: "Loan Payment",
        amount: payment.amount,
        date: payment.paymentDate,
        method: payment.paymentMethod,
      })),

      ...recentSavings.map((saving) => ({
        id: saving.transactionCode,
        customer: saving.customer?.name || "Unknown Customer",
        type:
          saving.type === "deposit"
            ? "Savings Deposit"
            : "Savings Withdrawal",
        amount: saving.amount,
        date: saving.transactionDate,
        method: saving.paymentMethod,
      })),
    ];

    recentTransactions.sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    );

    return res.status(200).json({
      success: true,
      message: "Worker dashboard fetched successfully",

      statistics: {
        assignedCustomers,
        todayCollection,
        todaySavingsDeposit,
        totalTransactions:
          todayPayments.length + todaySavings.length,
      },

      recentTransactions: recentTransactions.slice(0, 10),
    });

  } catch (error) {
    console.error("Worker Dashboard Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch worker dashboard",
    });
  }
};