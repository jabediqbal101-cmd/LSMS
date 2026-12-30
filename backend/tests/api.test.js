import request from "supertest";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { beforeEach, describe, expect, test } from "@jest/globals";

import app from "../src/app.js";
import User from "../src/models/User.js";

let admin;
let worker;

let adminToken;
let workerToken;

// ==============================
// CREATE TEST USERS
// ==============================

const createUser = async (role) => {
  const password = await bcrypt.hash("Password123", 10);

  return User.create({
    name: role === "admin" ? "Test Admin" : "Test Worker",
    email: `${role}@test.com`,
    password,
    role,
    status: "active",
  });
};

// ==============================
// GENERATE JWT
// ==============================

const generateToken = (user) => {
  return jwt.sign(
    {
      userId: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "1d",
    }
  );
};

// ==============================
// CREATE TEST CUSTOMER
// ==============================

const createTestCustomer = async (token = workerToken) => {
  const response = await request(app)
    .post("/api/customers")
    .set("Authorization", `Bearer ${token}`)
    .send({
      name: "Test Customer",
      phone: "01712345678",
      email: "customer@test.com",
      address: "Dhaka, Bangladesh",
      occupation: "Business",
    });

  return response;
};

// ==============================
// CREATE TEST LOAN
// ==============================

const createTestLoan = async (customerId) => {
  return request(app)
    .post("/api/loans")
    .set("Authorization", `Bearer ${workerToken}`)
    .send({
      customer: customerId,
      principalAmount: 10000,
      disbursementDate: "2026-12-27",
      notes: "Automated test loan",
    });
};

// ==============================
// BEFORE EACH TEST
// ==============================

beforeEach(async () => {
  admin = await createUser("admin");
  worker = await createUser("worker");

  adminToken = generateToken(admin);
  workerToken = generateToken(worker);
});

// =====================================================
// AUTHENTICATION TESTS
// =====================================================

describe("Authentication API", () => {
  test("Login should return JWT token", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "admin@test.com",
        password: "Password123",
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.token).toBeDefined();
  });

  test("Login should reject incorrect password", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "admin@test.com",
        password: "WrongPassword",
      });

    expect(response.status).toBe(401);
  });

  test("Login should reject missing credentials", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "admin@test.com",
      });

    expect(response.status).toBe(400);
  });

  test("Protected route should reject missing token", async () => {
    const response = await request(app).get("/api/auth/me");

    expect(response.status).toBe(401);
  });

  test("Protected route should accept valid token", async () => {
    const response = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });
});

// =====================================================
// CUSTOMER API TESTS
// =====================================================

describe("Customer API", () => {
  test("Worker should create customer", async () => {
    const response = await createTestCustomer();

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.customer.name).toBe("Test Customer");
    expect(response.body.customer.customerCode).toBeDefined();
  });

  test("Customer creation should reject missing required fields", async () => {
    const response = await request(app)
      .post("/api/customers")
      .set("Authorization", `Bearer ${workerToken}`)
      .send({
        name: "Test Customer",
      });

    expect(response.status).toBe(400);
  });

  test("Customer API should reject unauthorized requests", async () => {
    const response = await request(app).get("/api/customers");

    expect(response.status).toBe(401);
  });

  test("Should get all customers", async () => {
    await createTestCustomer();

    const response = await request(app)
      .get("/api/customers")
      .set("Authorization", `Bearer ${workerToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.customers.length).toBe(1);
  });

  test("Should get customer by ID", async () => {
    const created = await createTestCustomer();

    const customerId = created.body.customer._id;

    const response = await request(app)
      .get(`/api/customers/${customerId}`)
      .set("Authorization", `Bearer ${workerToken}`);

    expect(response.status).toBe(200);
    expect(response.body.customer._id).toBe(customerId);
  });

  test("Should reject invalid customer ID", async () => {
    const response = await request(app)
      .get("/api/customers/invalid-id")
      .set("Authorization", `Bearer ${workerToken}`);

    expect(response.status).toBe(400);
  });

  test("Should update customer information", async () => {
    const created = await createTestCustomer();

    const customerId = created.body.customer._id;

    const response = await request(app)
      .patch(`/api/customers/${customerId}`)
      .set("Authorization", `Bearer ${workerToken}`)
      .send({
        name: "Updated Customer",
        occupation: "Engineer",
      });

    expect(response.status).toBe(200);
    expect(response.body.customer.name).toBe("Updated Customer");
  });

  test("Only admin should update customer status", async () => {
    const created = await createTestCustomer();

    const customerId = created.body.customer._id;

    const response = await request(app)
      .patch(`/api/customers/${customerId}/status`)
      .set("Authorization", `Bearer ${workerToken}`)
      .send({
        status: "inactive",
      });

    expect(response.status).toBe(403);
  });

  test("Admin should update customer status", async () => {
    const created = await createTestCustomer();

    const customerId = created.body.customer._id;

    const response = await request(app)
      .patch(`/api/customers/${customerId}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        status: "inactive",
      });

    expect(response.status).toBe(200);
    expect(response.body.customer.status).toBe("inactive");
  });
});

// =====================================================
// LOAN API TESTS
// =====================================================

describe("Loan API", () => {
  test("Worker should create loan for assigned customer", async () => {
    const customerResponse = await createTestCustomer();

    const customerId = customerResponse.body.customer._id;

    const response = await createTestLoan(customerId);

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.loan.principalAmount).toBe(10000);
    expect(response.body.loan.status).toBe("active");
  });

  test("Loan creation should reject invalid amount", async () => {
    const customerResponse = await createTestCustomer();

    const customerId = customerResponse.body.customer._id;

    const response = await request(app)
      .post("/api/loans")
      .set("Authorization", `Bearer ${workerToken}`)
      .send({
        customer: customerId,
        principalAmount: -500,
        disbursementDate: "2026-12-27",
      });

    expect(response.status).toBe(400);
  });

  test("Should get all loans", async () => {
    const customerResponse = await createTestCustomer();

    await createTestLoan(customerResponse.body.customer._id);

    const response = await request(app)
      .get("/api/loans")
      .set("Authorization", `Bearer ${workerToken}`);

    expect(response.status).toBe(200);
    expect(response.body.loans.length).toBe(1);
  });

  test("Should get loan by ID", async () => {
    const customerResponse = await createTestCustomer();

    const loanResponse = await createTestLoan(
      customerResponse.body.customer._id
    );

    const loanId = loanResponse.body.loan._id;

    const response = await request(app)
      .get(`/api/loans/${loanId}`)
      .set("Authorization", `Bearer ${workerToken}`);

    expect(response.status).toBe(200);
    expect(response.body.loan._id).toBe(loanId);
  });

  test("Only admin should cancel loan", async () => {
    const customerResponse = await createTestCustomer();

    const loanResponse = await createTestLoan(
      customerResponse.body.customer._id
    );

    const loanId = loanResponse.body.loan._id;

    const response = await request(app)
      .patch(`/api/loans/${loanId}/cancel`)
      .set("Authorization", `Bearer ${workerToken}`);

    expect(response.status).toBe(403);
  });

  test("Admin should cancel active loan", async () => {
    const customerResponse = await createTestCustomer();

    const loanResponse = await createTestLoan(
      customerResponse.body.customer._id
    );

    const loanId = loanResponse.body.loan._id;

    const response = await request(app)
      .patch(`/api/loans/${loanId}/cancel`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.loan.status).toBe("cancelled");
  });
});

// =====================================================
// INTEREST API TESTS
// =====================================================

describe("Interest API", () => {
  test("Worker should add interest to active loan", async () => {
    const customerResponse = await createTestCustomer();

    const loanResponse = await createTestLoan(
      customerResponse.body.customer._id
    );

    const loanId = loanResponse.body.loan._id;

    const response = await request(app)
      .post(`/api/loans/${loanId}/interest`)
      .set("Authorization", `Bearer ${workerToken}`)
      .send({
        amount: 1000,
        date: "2026-12-27",
        description: "Monthly interest",
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.interest.amount).toBe(1000);
    expect(response.body.loan.totalInterest).toBe(1000);
    expect(response.body.loan.outstandingAmount).toBe(11000);
  });

  test("Interest API should reject invalid amount", async () => {
    const customerResponse = await createTestCustomer();

    const loanResponse = await createTestLoan(
      customerResponse.body.customer._id
    );

    const response = await request(app)
      .post(`/api/loans/${loanResponse.body.loan._id}/interest`)
      .set("Authorization", `Bearer ${workerToken}`)
      .send({
        amount: -100,
        date: "2026-12-27",
      });

    expect(response.status).toBe(400);
  });
});

// =====================================================
// PAYMENT API TESTS
// =====================================================

describe("Payment API", () => {
  test("Worker should record payment successfully", async () => {
    const customerResponse = await createTestCustomer();

    const loanResponse = await createTestLoan(
      customerResponse.body.customer._id
    );

    const loanId = loanResponse.body.loan._id;

    const response = await request(app)
      .post("/api/payments")
      .set("Authorization", `Bearer ${workerToken}`)
      .send({
        loan: loanId,
        amount: 2000,
        paymentDate: "2026-12-27",
        paymentMethod: "cash",
        notes: "Test payment",
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.payment.amount).toBe(2000);
    expect(response.body.loan.totalPaid).toBe(2000);
    expect(response.body.loan.outstandingAmount).toBe(8000);
  });

  test("Payment should reject amount greater than outstanding balance", async () => {
    const customerResponse = await createTestCustomer();

    const loanResponse = await createTestLoan(
      customerResponse.body.customer._id
    );

    const response = await request(app)
      .post("/api/payments")
      .set("Authorization", `Bearer ${workerToken}`)
      .send({
        loan: loanResponse.body.loan._id,
        amount: 15000,
        paymentDate: "2026-12-27",
        paymentMethod: "cash",
      });

    expect(response.status).toBe(400);
  });

  test("Full payment should complete the loan", async () => {
    const customerResponse = await createTestCustomer();

    const loanResponse = await createTestLoan(
      customerResponse.body.customer._id
    );

    const response = await request(app)
      .post("/api/payments")
      .set("Authorization", `Bearer ${workerToken}`)
      .send({
        loan: loanResponse.body.loan._id,
        amount: 10000,
        paymentDate: "2026-12-27",
        paymentMethod: "bank",
      });

    expect(response.status).toBe(201);
    expect(response.body.loan.outstandingAmount).toBe(0);
    expect(response.body.loan.status).toBe("completed");
  });

  test("Should get payments by loan ID", async () => {
    const customerResponse = await createTestCustomer();

    const loanResponse = await createTestLoan(
      customerResponse.body.customer._id
    );

    const loanId = loanResponse.body.loan._id;

    await request(app)
      .post("/api/payments")
      .set("Authorization", `Bearer ${workerToken}`)
      .send({
        loan: loanId,
        amount: 1000,
        paymentDate: "2026-12-27",
        paymentMethod: "cash",
      });

    const response = await request(app)
      .get(`/api/payments/loan/${loanId}`)
      .set("Authorization", `Bearer ${workerToken}`);

    expect(response.status).toBe(200);
    expect(response.body.totalPayments).toBe(1);
    expect(response.body.payments.length).toBe(1);
  });

  test("Payment should reject invalid payment method", async () => {
    const customerResponse = await createTestCustomer();

    const loanResponse = await createTestLoan(
      customerResponse.body.customer._id
    );

    const response = await request(app)
      .post("/api/payments")
      .set("Authorization", `Bearer ${workerToken}`)
      .send({
        loan: loanResponse.body.loan._id,
        amount: 1000,
        paymentDate: "2026-12-27",
        paymentMethod: "bitcoin",
      });

    expect(response.status).toBe(400);
  });
});