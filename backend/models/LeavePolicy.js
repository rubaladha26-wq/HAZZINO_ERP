const mongoose = require("mongoose");

const leavePolicySchema = new mongoose.Schema(
  {
    category: {
      type: String,
      enum: ["Casual", "Sick", "Earned", "Comp-Off", "Unpaid"],
      required: true,
      unique: true,
      trim: true
    },

    annualQuota: {
      type: Number,
      required: true,
      min: 0
    },

    carryForwardAllowed: {
      type: Boolean,
      default: false
    },

    maxCarryForward: {
      type: Number,
      default: 0,
      min: 0,
      validate: {
        validator: function (value) {
          return this.carryForwardAllowed || value === 0;
        },
        message: "Max carry forward must be 0 when carry forward is disabled"
      }
    },

    requiresApproval: {
      type: Boolean,
      default: true
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("LeavePolicy", leavePolicySchema);