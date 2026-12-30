import mongoose from "mongoose";
import { randomBytes } from "crypto";

import Customer from "../models/Customer.js";
import User from "../models/User.js";
import createAuditLog from "../utils/createAuditLog.js";

import {
  validateRequiredString,
  validateOptionalString,
  validateObjectId,
  validatePagination,
  validateSearch,
} from "../utils/validation.js";

// Escape special regex characters
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// ======================================
// CREATE CUSTOMER
// POST /api/customers
// ======================================

export const createCustomer = async (req, res) => {
  try {
    const {
      name,
      phone,
      email,
      nid,
      address,
      occupation,
      assignedWorker,
    } = req.body;

    // Validate required fields
    const validName = validateRequiredString(name, {
      min: 2,
      max: 100,
    });

    const validPhone = validateRequiredString(phone, {
      min: 1,
      max: 20,
    });

    const validAddress = validateRequiredString(address, {
      min: 1,
      max: 300,
    });

    if (!validName || !validPhone || !validAddress) {
      return res.status(400).json({
        success: false,
        message: "Valid name, phone and address are required",
      });
    }

    // Validate optional fields
    const emailResult = validateOptionalString(email, {
      max: 100,
    });

    const nidResult = validateOptionalString(nid, {
      max: 30,
    });

    const occupationResult = validateOptionalString(occupation, {
      max: 100,
    });

    if (
      !emailResult.valid ||
      !nidResult.valid ||
      !occupationResult.valid
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid email, NID or occupation format",
      });
    }

    const normalizedEmail = emailResult.value?.toLowerCase();
    const normalizedNid = nidResult.value;

    // Generate customer code
    const customerCode = `CUS-${randomBytes(4)
      .toString("hex")
      .toUpperCase()}`;

    let workerId = null;

    // Worker creates customer → automatically assigned to that worker
    if (req.user.role === "worker") {
      workerId = req.user.id;
    }

    // Admin may optionally select a worker
    if (req.user.role === "admin" && assignedWorker) {
      if (!validateObjectId(assignedWorker)) {
        return res.status(400).json({
          success: false,
          message: "Invalid worker ID",
        });
      }

      const worker = await User.findOne({
        _id: assignedWorker,
        role: "worker",
        status: "active",
      });

      if (!worker) {
        return res.status(404).json({
          success: false,
          message: "Active worker not found",
        });
      }

      workerId = worker._id;
    }

    // Check duplicate NID
    if (normalizedNid) {
      const existingCustomer = await Customer.findOne({
        nid: normalizedNid,
      });

      if (existingCustomer) {
        return res.status(409).json({
          success: false,
          message: "Customer with this NID already exists",
        });
      }
    }

    // Create customer
    const customer = await Customer.create({
      customerCode,
      name: validName,
      phone: validPhone,
      email: normalizedEmail,
      nid: normalizedNid,
      address: validAddress,
      occupation: occupationResult.value,
      assignedWorker: workerId,
      createdBy: req.user.id,
    });

    // Audit log
    await createAuditLog({
      performedBy: req.user.id,
      action: "create_customer",
      entityType: "customer",
      entityId: customer._id,
      description: `Customer ${customer.name} created`,
      after: customer.toObject(),
      ipAddress: req.ip,
    });

    return res.status(201).json({
      success: true,
      message: "Customer created successfully",
      customer,
    });
  } catch (error) {
    console.error("Create Customer Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Duplicate customer information",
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
      message: "Failed to create customer",
    });
  }
};

// ======================================
// GET ALL CUSTOMERS
// GET /api/customers
// ======================================

export const getAllCustomers = async (req, res) => {
  try {
    const { search, status } = req.query;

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

    const filter = {};

    // Worker can only see assigned customers
    if (req.user.role === "worker") {
      filter.assignedWorker = req.user.id;
    }

    // Search by name, phone or customer code
    if (searchResult.value) {
      const searchRegex = new RegExp(
        escapeRegex(searchResult.value),
        "i"
      );

      filter.$or = [
        { name: searchRegex },
        { phone: searchRegex },
        { customerCode: searchRegex },
      ];
    }

    // Validate status
    if (
      status !== undefined &&
      (typeof status !== "string" ||
        !["active", "inactive"].includes(status))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer status",
      });
    }

    if (status) {
      filter.status = status;
    }

    const totalCustomers = await Customer.countDocuments(filter);

    const customers = await Customer.find(filter)
      .populate("assignedWorker", "name email")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * perPage)
      .limit(perPage);

    return res.status(200).json({
      success: true,
      totalCustomers,
      currentPage,
      totalPages: Math.ceil(totalCustomers / perPage),
      customers,
    });
  } catch (error) {
    console.error("Get All Customers Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch customers",
    });
  }
};

// ======================================
// GET SINGLE CUSTOMER
// GET /api/customers/:id
// ======================================

export const getCustomerById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validateObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID",
      });
    }

    const filter = { _id: id };

    // Worker can only access assigned customers
    if (req.user.role === "worker") {
      filter.assignedWorker = req.user.id;
    }

    const customer = await Customer.findOne(filter)
      .populate("assignedWorker", "name email phone")
      .populate("createdBy", "name email");

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    return res.status(200).json({
      success: true,
      customer,
    });
  } catch (error) {
    console.error("Get Customer Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch customer",
    });
  }
};

// ======================================
// UPDATE CUSTOMER
// PATCH /api/customers/:id
// ======================================

export const updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validateObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID",
      });
    }

    const allowedFields = [
      "name",
      "phone",
      "email",
      "nid",
      "address",
      "occupation",
    ];

    const limits = {
      name: 100,
      phone: 20,
      email: 100,
      nid: 30,
      address: 300,
      occupation: 100,
    };

    const updates = {};
    const unsetFields = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        const value = req.body[field];

        if (typeof value !== "string") {
          return res.status(400).json({
            success: false,
            message: `${field} must be a string`,
          });
        }

        const normalizedValue = value.trim();

        if (normalizedValue.length > limits[field]) {
          return res.status(400).json({
            success: false,
            message: `${field} exceeds maximum allowed length`,
          });
        }

        if (
          ["name", "phone", "address"].includes(field) &&
          !normalizedValue
        ) {
          return res.status(400).json({
            success: false,
            message: `${field} cannot be empty`,
          });
        }

        if (field === "name" && normalizedValue.length < 2) {
          return res.status(400).json({
            success: false,
            message: "Name must contain at least 2 characters",
          });
        }

        if (field === "nid" && !normalizedValue) {
          unsetFields.nid = 1;
          continue;
        }

        if (field === "email" && !normalizedValue) {
          unsetFields.email = 1;
          continue;
        }

        updates[field] =
          field === "email"
            ? normalizedValue.toLowerCase()
            : normalizedValue;
      }
    }

    if (
      Object.keys(updates).length === 0 &&
      Object.keys(unsetFields).length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
    }

    const updateOperation = {};

    if (Object.keys(updates).length > 0) {
      updateOperation.$set = updates;
    }

    if (Object.keys(unsetFields).length > 0) {
      updateOperation.$unset = unsetFields;
    }

    const filter = { _id: id };

    // Worker can only update assigned customers
    if (req.user.role === "worker") {
      filter.assignedWorker = req.user.id;
    }

    const existingCustomer = await Customer.findOne(filter);

    if (!existingCustomer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    const before = existingCustomer.toObject();

    const customer = await Customer.findOneAndUpdate(
      filter,
      updateOperation,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    // Audit log
    await createAuditLog({
      performedBy: req.user.id,
      action: "update_customer",
      entityType: "customer",
      entityId: customer._id,
      description: `Customer ${customer.name} updated`,
      before,
      after: customer.toObject(),
      ipAddress: req.ip,
    });

    return res.status(200).json({
      success: true,
      message: "Customer updated successfully",
      customer,
    });
  } catch (error) {
    console.error("Update Customer Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "NID or another unique field already exists",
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
      message: "Failed to update customer",
    });
  }
};

// ======================================
// UPDATE CUSTOMER STATUS
// PATCH /api/customers/:id/status
// ADMIN ONLY
// ======================================

export const updateCustomerStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!validateObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID",
      });
    }

    if (
      typeof status !== "string" ||
      !["active", "inactive"].includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Status must be active or inactive",
      });
    }

    const existingCustomer = await Customer.findById(id);

    if (!existingCustomer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    const oldStatus = existingCustomer.status;

    const customer = await Customer.findByIdAndUpdate(
      id,
      { $set: { status } },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    // Audit log
    await createAuditLog({
      performedBy: req.user.id,
      action: "update_customer_status",
      entityType: "customer",
      entityId: customer._id,
      description: `Customer status changed from ${oldStatus} to ${customer.status}`,
      before: {
        status: oldStatus,
      },
      after: {
        status: customer.status,
      },
      ipAddress: req.ip,
    });

    return res.status(200).json({
      success: true,
      message: `Customer ${status} successfully`,
      customer,
    });
  } catch (error) {
    console.error("Update Customer Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update customer status",
    });
  }
};