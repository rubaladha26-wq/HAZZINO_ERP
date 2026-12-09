const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    employeeId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 150,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },

    password: {
      type: String,
      required: true,
      select: false
    },

    department: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },

    designation: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },

    joinDate: {
      type: Date,
      required: true
    },

    role: {
      type: String,
      enum: ["admin", "hr_manager", "employee"],
      default: "employee",
      required: true
    },

    mustChangePassword: {
      type: Boolean,
      default: true
    },

    isActive: {
      type: Boolean,
      default: true
    },

    tokenVersion: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  {
    timestamps: true
  }
);

// Search employees by department and role
userSchema.index({ department: 1, role: 1 });

// Find active employees
userSchema.index({ isActive: 1 });

module.exports = mongoose.model("User", userSchema);