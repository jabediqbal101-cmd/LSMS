import mongoose from "mongoose";

const idempotencySchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    requestHash: {
      type: String,
      required: true,
    },

    response: {
      type: mongoose.Schema.Types.Mixed,
    },

    status: {
      type: String,
      enum: ["processing", "completed"],
      default: "processing",
    },

    expiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

idempotencySchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

const Idempotency = mongoose.model(
  "Idempotency",
  idempotencySchema
);

export default Idempotency;