const mongoose = require("mongoose");

const handoverSchema = new mongoose.Schema(
  {
    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
      required: true
    },

    backupEmployee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { _id: false }
);

const leaveRequestSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    category: {
      type: String,
      enum: ["Casual", "Sick", "Earned", "Comp-Off", "Unpaid"],
      required: true
    },

    startDate: {
      type: Date,
      required: true
    },

    endDate: {
      type: Date,
      required: true,
      validate: {
        validator: function (value) {
          return !this.startDate || value >= this.startDate;
        },
        message: "End date cannot be before start date"
      }
    },

    leaveType: {
      type: String,
      enum: ["Full Day", "First Half", "Second Half"],
      default: "Full Day"
    },

    totalDays: {
      type: Number,
      required: true,
      min: 0.5
    },

    reason: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000
    },

    handovers: {
      type: [handoverSchema],
      default: []
    },

    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected", "Cancelled"],
      default: "Pending"
    },

    remarks: {
      type: String,
      default: "",
      trim: true,
      maxlength: 1000
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    reviewedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

// Employee leave request lookup
leaveRequestSchema.index({
  employee: 1,
  startDate: 1,
  endDate: 1
});

module.exports = mongoose.model(
  "LeaveRequest",
  leaveRequestSchema
);