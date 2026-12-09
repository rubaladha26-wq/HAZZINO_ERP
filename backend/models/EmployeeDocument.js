const mongoose = require("mongoose");

const employeeDocumentSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    documentType: {
      type: String,
      enum: [
        "Offer Letter",
        "NDA",
        "Employment Agreement",
        "ID Proof",
        "Other"
      ],
      required: true
    },

    originalName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 255
    },

    storedName: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    mimeType: {
      type: String,
      required: true,
      trim: true
    },

    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

// Employee document lookup
employeeDocumentSchema.index({ employee: 1, createdAt: -1 });

module.exports = mongoose.model(
  "EmployeeDocument",
  employeeDocumentSchema
);