import "dotenv/config";

import express from "express";
import cors from "cors";
import helmet from "helmet";

import authRoutes from "./routes/authRoutes.js";
import workerRoutes from "./routes/workerRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";
import loanRoutes from "./routes/loanroutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import savingRoutes from "./routes/savingRoutes.js";
import dashboardRoutes from "./routes/dashboardRoute.js";
import reportsRoutes from "./routes/reportsRoutes.js";
import auditLogRoutes from "./routes/auditlogRoutes.js";

import notFoundMiddleware from "./middleware/notFoundMiddleware.js";
import errorMiddleware from "./middleware/errorMiddleware.js";
import workerDashboardRoutes from "./routes/workerDashboardRoutes.js";

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);

app.use(express.json({ limit: "10kb" }));

// Health Check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "LSMS Backend is running",
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/workers", workerRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/loans", loanRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/savings", savingRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/reports", reportsRoutes);
app.use("/api/audit-logs", auditLogRoutes);
app.use("/api/worker-dashboard", workerDashboardRoutes);

// Error Handling (must be last)
app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;