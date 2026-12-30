import mongoose from "mongoose";
import { randomBytes } from "crypto";

import Loan from "../models/Loan.js";
import Customer from "../models/Customer.js";
import Interest from "../models/Interest.js";

import createAuditLog from "../utils/createAuditLog.js";

import {
  validateOptionalString,
  validateAmount,
  validateDate,
  validateObjectId,
  validatePagination,
  validateSearch,
} from "../utils/validation.js";

// ======================================
// CREATE LOAN
// POST /api/loans
// ======================================

export const createLoan = async (req, res) => {
  try {
    const {
      customer,
      principalAmount,
      disbursementDate,
      notes,
    } = req.body;

    // Required fields
    if (
      !customer ||
      principalAmount === undefined ||
      !disbursementDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Customer, principal amount and disbursement date are required",
      });
    }

    // Validate customer ID
    if (!validateObjectId(customer)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID",
      });
    }

    // Validate principal amount
    const amount = validateAmount(principalAmount);

    if (amount === null) {
      return res.status(400).json({
        success: false,
        message: "Principal amount must be a valid number greater than or equal to 1",
      });
    }

    // Validate date
    const date = validateDate(disbursementDate);

    if (!date) {
      return res.status(400).json({
        success: false,
        message: "Invalid disbursement date",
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

    // Find customer
    const customerData = await Customer.findById(customer);

    if (!customerData || customerData.status !== "active") {
      return res.status(404).json({
        success: false,
        message: "Active customer not found",
      });
    }

    // Worker assignment validation
    if (
      req.user.role === "worker" &&
      String(customerData.assignedWorker) !== String(req.user.id)
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only create loans for your assigned customers",
      });
    }

    // Generate loan code
    const loanCode = `LOAN-${randomBytes(4)
      .toString("hex")
      .toUpperCase()}`;

    // Create loan
    const loan = await Loan.create({
      loanCode,
      customer: customerData._id,
      principalAmount: amount,
      totalInterest: 0,
      totalPaid: 0,
      outstandingAmount: amount,
      disbursementDate: date,
      status: "active",
      notes: notesResult.value,
      createdBy: req.user.id,
    });

    // Audit log
    await createAuditLog({
      performedBy: req.user.id,
      action: "create_loan",
      entityType: "loan",
      entityId: loan._id,
      description: `Loan ${loan.loanCode} created for customer ${customerData.name}`,
      after: loan.toObject(),
      ipAddress: req.ip,
    });

    return res.status(201).json({
      success: true,
      message: "Loan created successfully",
      loan,
    });
  } catch (error) {
    console.error("Create Loan Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Duplicate loan code",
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
      message: "Failed to create loan",
    });
  }
};

// ======================================
// GET ALL LOANS
// GET /api/loans
// ======================================

export const getAllLoans = async (req, res) => {
  try {
    const { search, status } = req.query;

    // Pagination validation
    const pagination = validatePagination(req.query);

    if (!pagination) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination parameters",
      });
    }

    const { page: currentPage, limit: perPage } = pagination;

    // Search validation
    const searchResult = validateSearch(search);

    if (!searchResult.valid) {
      return res.status(400).json({
        success: false,
        message: "Invalid search query",
      });
    }

    const filter = {};

    // Worker can only see assigned customers' loans
    if (req.user.role === "worker") {
      const assignedCustomers = await Customer.find({
        assignedWorker: req.user.id,
      }).select("_id");

      filter.customer = {
        $in: assignedCustomers.map((customer) => customer._id),
      };
    }

    // Status validation
    if (
      status !== undefined &&
      (typeof status !== "string" ||
        !["active", "completed", "cancelled"].includes(status))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid loan status",
      });
    }

    if (status) {
      filter.status = status;
    }

    // Search by loan code
    if (searchResult.value) {
      filter.loanCode = {
        $regex: searchResult.value.replace(
          /[.*+?^${}()|[\]\\]/g,
          "\\$&"
        ),
        $options: "i",
      };
    }

    const totalLoans = await Loan.countDocuments(filter);

    const loans = await Loan.find(filter)
      .populate("customer", "name phone customerCode")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * perPage)
      .limit(perPage);

    return res.status(200).json({
      success: true,
      totalLoans,
      currentPage,
      totalPages: Math.ceil(totalLoans / perPage),
      loans,
    });
  } catch (error) {
    console.error("Get All Loans Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch loans",
    });
  }
};

// ======================================
// GET SINGLE LOAN
// GET /api/loans/:id
// ======================================

export const getLoanById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validateObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid loan ID",
      });
    }

    const loan = await Loan.findById(id)
      .populate("customer", "name phone customerCode assignedWorker")
      .populate("createdBy", "name email");

    if (!loan) {
      return res.status(404).json({
        success: false,
        message: "Loan not found",
      });
    }

    // Worker access control
    if (
      req.user.role === "worker" &&
      String(loan.customer.assignedWorker) !== String(req.user.id)
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot access this loan",
      });
    }

    return res.status(200).json({
      success: true,
      loan,
    });
  } catch (error) {
    console.error("Get Loan Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch loan",
    });
  }
};

// ======================================
// CANCEL LOAN
// PATCH /api/loans/:id/cancel
// ADMIN ONLY
// ======================================

export const cancelLoan = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validateObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid loan ID",
      });
    }

    const loan = await Loan.findById(id);

    if (!loan) {
      return res.status(404).json({
        success: false,
        message: "Loan not found",
      });
    }

    if (loan.status !== "active") {
      return res.status(400).json({
        success: false,
        message: "Only active loans can be cancelled",
      });
    }

    if (loan.totalPaid > 0) {
      return res.status(400).json({
        success: false,
        message: "Cannot cancel a loan with existing payments",
      });
    }

    const before = loan.toObject();

    loan.status = "cancelled";

    await loan.save();

    // Audit log
    await createAuditLog({
      performedBy: req.user.id,
      action: "cancel_loan",
      entityType: "loan",
      entityId: loan._id,
      description: `Loan ${loan.loanCode} cancelled`,
      before,
      after: loan.toObject(),
      ipAddress: req.ip,
    });

    return res.status(200).json({
      success: true,
      message: "Loan cancelled successfully",
      loan,
    });
  } catch (error) {
    console.error("Cancel Loan Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to cancel loan",
    });
  }
};

// ======================================
// ADD INTEREST
// POST /api/loans/:id/interest
// ======================================

export const addInterest = async (req, res) => {
  let interest;

  try {
    const { amount, date, description } = req.body;
    const { id } = req.params;

    // Validate loan ID
    if (!validateObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid loan ID",
      });
    }

    // Validate amount
    const interestAmount = validateAmount(amount);

    if (interestAmount === null) {
      return res.status(400).json({
        success: false,
        message: "Interest amount must be a valid number greater than or equal to 1",
      });
    }

    // Validate date
    const interestDate = validateDate(date);

    if (!interestDate) {
      return res.status(400).json({
        success: false,
        message: "Valid interest date is required",
      });
    }

    // Validate description
    const descriptionResult = validateOptionalString(description, {
      max: 500,
    });

    if (!descriptionResult.valid) {
      return res.status(400).json({
        success: false,
        message: "Description must be a string with maximum 500 characters",
      });
    }

    const loan = await Loan.findById(id).populate("customer");

    if (!loan || !loan.customer) {
      return res.status(404).json({
        success: false,
        message: "Loan or customer not found",
      });
    }

    if (loan.status !== "active") {
      return res.status(400).json({
        success: false,
        message: "Interest can only be added to active loans",
      });
    }

    // Worker access control
    if (
      req.user.role === "worker" &&
      String(loan.customer.assignedWorker) !== String(req.user.id)
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot access this loan",
      });
    }

    // Create interest record
    interest = await Interest.create({
      loan: loan._id,
      amount: interestAmount,
      date: interestDate,
      description: descriptionResult.value || "",
      addedBy: req.user.id,
    });

    // Update loan totals only if still active
    const updatedLoan = await Loan.findOneAndUpdate(
      {
        _id: loan._id,
        status: "active",
      },
      {
        $inc: {
          totalInterest: interestAmount,
          outstandingAmount: interestAmount,
        },
      },
      { new: true }
    );

    if (!updatedLoan) {
      await Interest.findByIdAndDelete(interest._id);

      return res.status(400).json({
        success: false,
        message: "Loan is no longer active",
      });
    }

    // Audit log
    await createAuditLog({
      performedBy: req.user.id,
      action: "add_interest",
      entityType: "interest",
      entityId: interest._id,
      description: `Interest of ${interestAmount} added to loan ${loan.loanCode}`,
      after: {
        interest: interest.toObject(),
        loan: {
          id: updatedLoan._id,
          totalInterest: updatedLoan.totalInterest,
          outstandingAmount: updatedLoan.outstandingAmount,
        },
      },
      ipAddress: req.ip,
    });

    return res.status(201).json({
      success: true,
      message: "Interest added successfully",
      interest,
      loan: updatedLoan,
    });
  } catch (error) {
    if (interest) {
      await Interest.findByIdAndDelete(interest._id).catch(() => {});
    }

    console.error("Add Interest Error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to add interest",
    });
  }
};