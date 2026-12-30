import mongoose from "mongoose";
import { randomBytes } from "crypto";

import Payment from "../models/Payment.js";
import Loan from "../models/Loan.js";
import Customer from "../models/Customer.js";
import AuditLog from "../models/AuditLog.js";

import {
  validateAmount,
  validateDate,
  validateObjectId,
  validatePagination,
  validateOptionalString,
} from "../utils/validation.js";

// ======================================
// ADD PAYMENT
// POST /api/payments
// ======================================

export const addPayment = async (req, res) => {
  let updatedLoan = null;
  let createdPayment = null;
  let paymentAmount = 0;

  try {
    const {
      loan,
      amount,
      paymentDate,
      paymentMethod,
      notes,
    } = req.body;

    // Required fields
    if (
      !loan ||
      amount === undefined ||
      !paymentDate ||
      !paymentMethod
    ) {
      return res.status(400).json({
        success: false,
        message: "Loan, amount, payment date and payment method are required",
      });
    }

    // Validate loan ID
    if (!validateObjectId(loan)) {
      return res.status(400).json({
        success: false,
        message: "Invalid loan ID",
      });
    }

    // Validate amount
    paymentAmount = validateAmount(amount);

    if (paymentAmount === null) {
      return res.status(400).json({
        success: false,
        message: "Payment amount must be a valid number greater than or equal to 1",
      });
    }

    // Validate payment date
    const date = validateDate(paymentDate);

    if (!date) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment date",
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

    // Find loan
    const loanData = await Loan.findById(loan).populate("customer");

    if (!loanData || !loanData.customer) {
      return res.status(404).json({
        success: false,
        message: "Loan or customer not found",
      });
    }

    // Worker access control
    if (
      req.user.role === "worker" &&
      String(loanData.customer.assignedWorker) !== String(req.user.id)
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only take payments for your assigned customers",
      });
    }

    // Active loan check
    if (loanData.status !== "active") {
      return res.status(400).json({
        success: false,
        message: "Payments can only be made against active loans",
      });
    }

    // Check outstanding amount
    if (paymentAmount > loanData.outstandingAmount) {
      return res.status(400).json({
        success: false,
        message: `Payment amount exceeds outstanding amount of ${loanData.outstandingAmount}`,
      });
    }

    // Generate payment code
    const paymentCode = `PAY-${randomBytes(4)
      .toString("hex")
      .toUpperCase()}`;

    // Atomically update loan
    updatedLoan = await Loan.findOneAndUpdate(
      {
        _id: loanData._id,
        status: "active",
        outstandingAmount: { $gte: paymentAmount },
      },
      [
        {
          $set: {
            totalPaid: {
              $add: [
                { $ifNull: ["$totalPaid", 0] },
                paymentAmount,
              ],
            },
            outstandingAmount: {
              $subtract: ["$outstandingAmount", paymentAmount],
            },
          },
        },
        {
          $set: {
            status: {
              $cond: [
                { $eq: ["$outstandingAmount", 0] },
                "completed",
                "active",
              ],
            },
          },
        },
      ],
      {
        new: true,
        updatePipeline: true,
      }
    );

    if (!updatedLoan) {
      return res.status(400).json({
        success: false,
        message: "Loan is no longer active or payment exceeds outstanding amount",
      });
    }

    // Create payment
    const payment = await Payment.create({
      paymentCode,
      loan: loanData._id,
      customer: loanData.customer._id,
      amount: paymentAmount,
      paymentDate: date,
      paymentMethod,
      notes: notesResult.value,
      receivedBy: req.user.id,
      status: "completed",
    });

    createdPayment = payment;

    // Audit log
    await AuditLog.create({
      performedBy: req.user.id,
      action: "add_payment",
      entityType: "payment",
      entityId: payment._id,
      description: `Payment of ${paymentAmount} recorded against loan ${loanData.loanCode}`,
      before: {
        totalPaid: loanData.totalPaid,
        outstandingAmount: loanData.outstandingAmount,
        status: loanData.status,
      },
      after: {
        totalPaid: updatedLoan.totalPaid,
        outstandingAmount: updatedLoan.outstandingAmount,
        status: updatedLoan.status,
      },
      ipAddress: req.ip,
    });

    return res.status(201).json({
      success: true,
      message: "Payment recorded successfully",
      payment,
      loan: updatedLoan,
    });
  } catch (error) {
    console.error("Add Payment Error:", error);

    // Existing compensating rollback
    try {
      if (createdPayment) {
        await Payment.findByIdAndDelete(createdPayment._id);
      }

      if (updatedLoan) {
        await Loan.findByIdAndUpdate(
          updatedLoan._id,
          {
            $inc: {
              totalPaid: -paymentAmount,
              outstandingAmount: paymentAmount,
            },
            $set: {
              status: "active",
            },
          }
        );
      }
    } catch (rollbackError) {
      console.error("Payment Rollback Error:", rollbackError);
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Duplicate payment code",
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
      message: "Failed to record payment",
    });
  }
};

// ======================================
// GET PAYMENTS BY LOAN
// GET /api/payments/loan/:loanId
// ======================================

export const getPaymentsByLoan = async (req, res) => {
  try {
    const { loanId } = req.params;

    // Validate loan ID
    if (!validateObjectId(loanId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid loan ID",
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

    // Verify loan and access
    const loan = await Loan.findById(loanId).populate("customer");

    if (!loan || !loan.customer) {
      return res.status(404).json({
        success: false,
        message: "Loan or customer not found",
      });
    }

    // Worker access control
    if (
      req.user.role === "worker" &&
      String(loan.customer.assignedWorker) !== String(req.user.id)
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot access payments for this loan",
      });
    }

    const totalPayments = await Payment.countDocuments({
      loan: loanId,
    });

    const payments = await Payment.find({
      loan: loanId,
    })
      .populate("customer", "name phone customerCode")
      .populate("receivedBy", "name email role")
      .sort({ paymentDate: -1, createdAt: -1 })
      .skip((currentPage - 1) * perPage)
      .limit(perPage);

    return res.status(200).json({
      success: true,
      totalPayments,
      currentPage,
      totalPages: Math.ceil(totalPayments / perPage),
      loan: {
        id: loan._id,
        loanCode: loan.loanCode,
        customer: loan.customer,
        outstandingAmount: loan.outstandingAmount,
        totalPaid: loan.totalPaid,
        status: loan.status,
      },
      payments,
    });
  } catch (error) {
    console.error("Get Payments by Loan Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch payments",
    });
  }
};

// ======================================
// GET SINGLE PAYMENT
// GET /api/payments/:id
// ======================================

export const getPaymentById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validateObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment ID",
      });
    }

    const payment = await Payment.findById(id)
      .populate("loan", "loanCode customer outstandingAmount totalPaid status")
      .populate("customer", "name phone customerCode")
      .populate("receivedBy", "name email role");

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    // Worker access control
    const loan = await Loan.findById(payment.loan._id)
      .populate("customer");

    if (!loan || !loan.customer) {
      return res.status(404).json({
        success: false,
        message: "Related loan or customer not found",
      });
    }

    if (
      req.user.role === "worker" &&
      String(loan.customer.assignedWorker) !== String(req.user.id)
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot access this payment",
      });
    }

    return res.status(200).json({
      success: true,
      payment,
    });
  } catch (error) {
    console.error("Get Payment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch payment",
    });
  }
};