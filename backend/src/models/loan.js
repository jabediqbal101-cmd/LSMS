import mongoose from "mongoose";

const loanSchema = new mongoose.Schema(
  {
    loanCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },

    principalAmount: {
      type: Number,
      required: true,
      min: 1,
    },

    totalInterest: {
      type: Number,
      default: 0,
      min: 0,
    },

    totalPaid: {
      type: Number,
      default: 0,
      min: 0,
    },

    outstandingAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    disbursementDate: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: ["active", "completed", "cancelled"],
      default: "active",
    },

    notes: {
      type: String,
      trim: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

loanSchema.index({ customer: 1 });
loanSchema.index({ status: 1 });

const Loan = mongoose.model("Loan", loanSchema);

export default Loan;