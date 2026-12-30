import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    paymentCode: {
      type: String,
      required: true,
      unique: true,
    },

    loan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Loan",
      required: true,
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },

    amount: {
      type: Number,
      required: true,
      min: 1,
    },

    paymentDate: {
      type: Date,
      required: true,
    },

    paymentMethod: {
      type: String,
      enum: ["cash", "bank", "mobile_banking"],
      required: true,
    },

    notes: {
      type: String,
      trim: true,
    },

    receivedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    status: {
      type: String,
      enum: ["completed", "reversed"],
      default: "completed",
    },
  },
  {
    timestamps: true,
  }
);

paymentSchema.index({ loan: 1, paymentDate: -1 });
paymentSchema.index({ customer: 1 });

const Payment = mongoose.model("Payment", paymentSchema);

export default Payment;