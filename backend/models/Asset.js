
const mongoose = require("mongoose");

const assetSchema = new mongoose.Schema(
  {
    assetType: {
      type: String,
      enum: ["Laptop", "Monitor", "Keyboard", "Mouse", "Phone", "Other"],
      required: true
    },

    assetName: {
      type: String,
      required: true,
      trim: true
    },

    serialNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    brand: String,
    model: String,

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    purchaseDate: Date,

    status: {
      type: String,
      enum: ["Available", "Assigned", "Repair", "Retired"],
      default: "Available"
    },

    notes: String
  },
  { timestamps: true }
);

module.exports = mongoose.model("Asset", assetSchema);
