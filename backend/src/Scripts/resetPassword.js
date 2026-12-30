import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import connectDB from "../config/db.js";
import User from "../models/User.js";
const resetAdminPassword = async () => {
  try {
    await connectDB();

    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
      throw new Error("Admin credentials missing");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const admin = await User.findOneAndUpdate(
      {
        email: email.trim().toLowerCase(),
        role: "admin",
      },
      {
        $set: {
          password: hashedPassword,
          status: "active",
        },
      },
      { new: true }
    );

    if (!admin) {
      throw new Error("Admin account not found");
    }

    console.log("Admin password reset successfully!");
    console.log("Admin Email:", admin.email);

  } catch (error) {
    console.error("Password reset failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

resetAdminPassword();