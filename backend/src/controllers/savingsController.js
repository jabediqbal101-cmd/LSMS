import mongoose from "mongoose";
import { randomBytes } from "crypto";

import Saving from "../models/saving.js";
import Customer from "../models/Customer.js";
import AuditLog from "../models/AuditLog.js";

import {
  validateAmount,
  validateDate,
  validateObjectId,
  validatePagination,
  validateSearch,
  validateOptionalString,
} from "../utils/validation.js";

// ======================================
// HELPER: VALIDATE CUSTOMER ACCESS
// ======================================

const validateCustomerAccess = async (customerId, user) => {
  const customer = await Customer.findById(customerId);

  if (!customer) {
    return {
      error: "Customer not found",
      status: 404,
    };
  }

  if (customer.status !== "active") {
    return {
      error: "Customer is inactive",
      status: 400,
    };
  }

  if (
    user.role === "worker" &&
    String(customer.assignedWorker) !== String(user.id)
  ) {
    return {
      error: "You can only manage your assigned customers",
      status: 403,
    };
  }

  return { customer };
};

// ======================================
// HELPER: CREATE SAVINGS TRANSACTION
// ======================================

const createSavingsTransaction = async (req, res, type) => {
  let balanceChanged = false;
  let saving = null;

  let customerId;
  let amount;

  try {
    const {
      customer,
      transactionDate,
      paymentMethod,
      notes,
    } = req.body;

    customerId = customer;

    // Required validation
    if (
      !customer ||
      req.body.amount === undefined ||
      !transactionDate ||
      !paymentMethod
    ) {
      return res.status(400).json({
        success: false,
        message: "Customer, amount, transaction date and payment method are required",
      });
    }

    // Validate customer ID
    if (!validateObjectId(customer)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID",
      });
    }

    // Validate amount
    amount = validateAmount(req.body.amount);

    if (amount === null) {
      return res.status(400).json({
        success: false,
        message: "Amount must be a valid number greater than or equal to 1",
      });
    }

    // Validate date
    const date = validateDate(transactionDate);

    if (!date) {
      return res.status(400).json({
        success: false,
        message: "Invalid transaction date",
      });
    }

    // Validate payment method
    if (
      typeof paymentMethod !== "string" ||
      !["cash", "bank", "mobile_banking"].includes(paymentMethod)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method",
      });
    }

    // Validate notes
    const notesResult = validateOptionalString(notes, {
      max: 500,
    });

    if (!notesResult.valid) {
      return res.status(400).json({
        success: false,
        message: "Notes must be a string with maximum 500 characters",
      });
    }

    // Validate customer and worker access
    const result = await validateCustomerAccess(customer, req.user);

    if (result.error) {
      return res.status(result.status).json({
        success: false,
        message: result.error,
      });
    }

    const customerData = result.customer;

    const previousBalance = customerData.savingsBalance || 0;

    // Atomically update customer balance
    let updatedCustomer;

    if (type === "deposit") {
      updatedCustomer = await Customer.findOneAndUpdate(
        {
          _id: customer,
          status: "active",
        },
        {
          $inc: {
            savingsBalance: amount,
          },
        },
        {
          new: true,
          runValidators: true,
        }
      );
    } else {
      updatedCustomer = await Customer.findOneAndUpdate(
        {
          _id: customer,
          status: "active",
          savingsBalance: {
            $gte: amount,
          },
        },
        {
          $inc: {
            savingsBalance: -amount,
          },
        },
        {
          new: true,
          runValidators: true,
        }
      );
    }

    if (!updatedCustomer) {
      return res.status(400).json({
        success: false,
        message:
          type === "withdrawal"
            ? `Insufficient savings balance. Available: ${previousBalance}`
            : "Failed to update savings balance",
      });
    }

    balanceChanged = true;

    // Create transaction record
    const transactionCode = `SAV-${randomBytes(5)
      .toString("hex")
      .toUpperCase()}`;

    saving = await Saving.create({
      transactionCode,
      customer: customerData._id,
      type,
      amount,
      transactionDate: date,
      paymentMethod,
      notes: notesResult.value,
      processedBy: req.user.id,
      status: "completed",
    });

    // Audit logging (best effort)
    try {
      await AuditLog.create({
        performedBy: req.user.id,
        action:
          type === "deposit"
            ? "deposit_savings"
            : "withdraw_savings",
        entityType: "savings",
        entityId: saving._id,
        description: `${type} of ${amount} for ${customerData.name}`,
        before: {
          savingsBalance: previousBalance,
        },
        after: {
          savingsBalance: updatedCustomer.savingsBalance,
        },
        ipAddress: req.ip,
      });
    } catch (auditError) {
      console.error("Savings Audit Log Error:", auditError);
    }

    return res.status(201).json({
      success: true,
      message:
        type === "deposit"
          ? "Deposit successful"
          : "Withdrawal successful",
      saving,
      customer: {
        id: updatedCustomer._id,
        customerCode: updatedCustomer.customerCode,
        name: updatedCustomer.name,
        savingsBalance: updatedCustomer.savingsBalance,
      },
    });
  } catch (error) {
    console.error("Savings Transaction Error:", error);

    // Compensating rollback
    if (balanceChanged && !saving) {
      try {
        await Customer.findByIdAndUpdate(customerId, {
          $inc: {
            savingsBalance:
              type === "deposit" ? -amount : amount,
          },
        });
      } catch (rollbackError) {
        console.error("Savings Rollback Error:", rollbackError);
      }
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Duplicate transaction code",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to process savings transaction",
    });
  }
};

// ======================================
// ADD INITIAL SAVING
// POST /api/savings
// ======================================

export const addSaving = async (req, res) => {
  return createSavingsTransaction(req, res, "deposit");
};

// ======================================
// DEPOSIT MONEY
// POST /api/savings/deposit
// ======================================

export const deposit = async (req, res) => {
  return createSavingsTransaction(req, res, "deposit");
};

// ======================================
// WITHDRAW MONEY
// POST /api/savings/withdraw
// ======================================

export const withdraw = async (req, res) => {
  return createSavingsTransaction(req, res, "withdrawal");
};

// ======================================
// GET ALL SAVINGS ACCOUNTS
// GET /api/savings
// ======================================

export const getAllSavings = async (req, res) => {
  try {
    const { search } = req.query;

    // Validate pagination
    const pagination = validatePagination(req.query);

    if (!pagination) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination parameters",
      });
    }

    const { page: currentPage, limit: perPage } = pagination;

    // Validate search
    const searchResult = validateSearch(search);

    if (!searchResult.valid) {
      return res.status(400).json({
        success: false,
        message: "Invalid search query",
      });
    }

    const filter = {
      status: "active",
    };

    if (req.user.role === "worker") {
      filter.assignedWorker = req.user.id;
    }

    if (searchResult.value) {
      const regex = new RegExp(
        searchResult.value.replace(
          /[.*+?^${}()|[\]\\]/g,
          "\\$&"
        ),
        "i"
      );

      filter.$or = [
        { name: regex },
        { phone: regex },
        { customerCode: regex },
      ];
    }

    const totalCustomers = await Customer.countDocuments(filter);

    const customers = await Customer.find(filter)
      .select(
        "name phone customerCode savingsBalance status assignedWorker createdAt"
      )
      .populate("assignedWorker", "name email")
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * perPage)
      .limit(perPage);

    return res.status(200).json({
      success: true,
      totalCustomers,
      currentPage,
      totalPages: Math.ceil(totalCustomers / perPage),
      savingsAccounts: customers,
    });
  } catch (error) {
    console.error("Get All Savings Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch savings accounts",
    });
  }
};

// ======================================
// GET SINGLE SAVINGS ACCOUNT
// GET /api/savings/:id
// ======================================

export const getSavingById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validateObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID",
      });
    }

    const filter = {
      _id: id,
      status: "active",
    };

    if (req.user.role === "worker") {
      filter.assignedWorker = req.user.id;
    }

    const customer = await Customer.findOne(filter)
      .select(
        "name phone customerCode address occupation savingsBalance status assignedWorker createdAt updatedAt"
      )
      .populate("assignedWorker", "name email phone");

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer or savings account not found",
      });
    }

    const recentTransactions = await Saving.find({
      customer: customer._id,
    })
      .sort({
        transactionDate: -1,
        createdAt: -1,
      })
      .limit(10)
      .populate("processedBy", "name email")
      .select(
        "transactionCode type amount transactionDate paymentMethod notes status processedBy"
      );

    return res.status(200).json({
      success: true,
      savingsAccount: customer,
      recentTransactions,
    });
  } catch (error) {
    console.error("Get Saving Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch savings account",
    });
  }
};

// ======================================
// GET TRANSACTION HISTORY
// GET /api/savings/customer/:customerId/transactions
// ======================================

export const getTransactionHistory = async (req, res) => {
  try {
    const { customerId } = req.params;
    const { type } = req.query;

    // Validate customer ID
    if (!validateObjectId(customerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID",
      });
    }

    // Validate transaction type
    if (
      type !== undefined &&
      (typeof type !== "string" ||
        !["deposit", "withdrawal"].includes(type))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid transaction type",
      });
    }

    // Validate pagination
    const pagination = validatePagination(req.query, {
      defaultPage: 1,
      defaultLimit: 50,
    });

    if (!pagination) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination parameters",
      });
    }

    const { page: currentPage, limit: perPage } = pagination;

    const customerFilter = {
      _id: customerId,
    };

    if (req.user.role === "worker") {
      customerFilter.assignedWorker = req.user.id;
    }

    const customer = await Customer.findOne(customerFilter).select(
      "name phone customerCode savingsBalance"
    );

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    const transactionFilter = {
      customer: customerId,
    };

    if (type) {
      transactionFilter.type = type;
    }

    const totalTransactions = await Saving.countDocuments(
      transactionFilter
    );

    const transactions = await Saving.find(transactionFilter)
      .populate("processedBy", "name email role")
      .sort({
        transactionDate: -1,
        createdAt: -1,
      })
      .skip((currentPage - 1) * perPage)
      .limit(perPage);

    return res.status(200).json({
      success: true,
      customer: {
        id: customer._id,
        customerCode: customer.customerCode,
        name: customer.name,
        phone: customer.phone,
        savingsBalance: customer.savingsBalance,
      },
      totalTransactions,
      currentPage,
      totalPages: Math.ceil(totalTransactions / perPage),
      transactions,
    });
  } catch (error) {
    console.error("Transaction History Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch transaction history",
    });
  }
};