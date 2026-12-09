const mongoose = require("mongoose");

const clientShareSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    tokenHash: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    expiresAt: {
      type: Date,
      required: true
    },

    isActive: {
      type: Boolean,
      default: true
    },

    label: {
      type: String,
      default: "Client Milestone Link",
      trim: true,
      maxlength: 100
    }
  },
  { timestamps: true }
);

// Automatically delete expired documents
clientShareSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

module.exports = mongoose.model("ClientShare", clientShareSchema);