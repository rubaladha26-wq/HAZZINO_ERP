const mongoose = require("mongoose");

const softwareLicenseSchema = new mongoose.Schema(
  {
    softwareName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150
    },

    licenseKey: {
      type: String,
      select: false,
      trim: true
    },

    licenseType: {
      type: String,
      enum: ["Individual", "Team", "Enterprise"],
      default: "Individual",
      required: true
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    expiryDate: {
      type: Date,
      default: null
    },

    status: {
      type: String,
      enum: ["Available", "Assigned", "Expired"],
      default: "Available",
      required: true
    }
  },
  { timestamps: true }
);

// Search licenses by software name
softwareLicenseSchema.index({ softwareName: 1 });

// Filter licenses by status
softwareLicenseSchema.index({ status: 1, expiryDate: 1 });

// Find licenses assigned to an employee
softwareLicenseSchema.index({ assignedTo: 1 });

module.exports = mongoose.model(
  "SoftwareLicense",
  softwareLicenseSchema
);