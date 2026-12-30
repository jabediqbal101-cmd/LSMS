import mongoose from "mongoose";

const savingSchema = new mongoose.Schema(
  {
    transactionCode: {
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

    type: {
      type: String,
      enum: ["deposit", "withdrawal"],
      required: true,
    },

    amount: {
      type: Number,
      required: true,
      min: 1,
    },

    transactionDate: {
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
      maxlength: 500,
    },

    processedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    status: {
      type: String,
      enum: ["completed", "cancelled"],
      default: "completed",
    },
  },
  {
    timestamps: true,
  }
);

savingSchema.index({ customer: 1, transactionDate: -1 });
savingSchema.index({ processedBy: 1 });
savingSchema.index({ type: 1 });

const Saving =
  mongoose.models.Saving ||
  mongoose.model("Saving", savingSchema);


export default Saving;