const mongoose = require("mongoose");

const workloadAlertSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    activeTasks: {
      type: Number,
      default: 0,
      min: 0
    },

    estimatedHours: {
      type: Number,
      default: 0,
      min: 0
    },

    capacityHours: {
      type: Number,
      default: 40,
      min: 0
    },

    utilization: {
      type: Number,
      default: 0,
      min: 0
    },

    status: {
      type: String,
      enum: ["Overloaded", "Balanced", "Available"],
      default: "Balanced",
      required: true
    },

    message: {
      type: String,
      default: "",
      trim: true,
      maxlength: 1000
    },

    checkedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

// Employee workload history
workloadAlertSchema.index({
  employee: 1,
  checkedAt: -1
});

// Filter workload by status
workloadAlertSchema.index({
  status: 1,
  checkedAt: -1
});

module.exports = mongoose.model(
  "WorkloadAlert",
  workloadAlertSchema
);