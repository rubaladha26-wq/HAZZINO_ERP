const mongoose = require("mongoose");

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },

    level: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced", "Expert"],
      default: "Intermediate"
    },

    yearsOfExperience: {
      type: Number,
      default: 0,
      min: 0,
      max: 60
    }
  },
  { _id: false }
);

const employeeProfileSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },

    phone: {
      type: String,
      default: "",
      trim: true,
      maxlength: 20
    },

    skills: {
      type: [skillSchema],
      default: []
    },

    availability: {
      type: String,
      enum: ["Available", "Busy", "On Leave"],
      default: "Available"
    },

    bio: {
      type: String,
      default: "",
      trim: true,
      maxlength: 1000
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "EmployeeProfile",
  employeeProfileSchema
);