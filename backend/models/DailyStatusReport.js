const mongoose = require("mongoose");

const taskEntrySchema = new mongoose.Schema(
  {
    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
      default: null
    },
    title: {
      type: String,
      trim: true,
      default: ""
    }
  },
  { _id: false }
);

const dailyStatusReportSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    reportDate: {
      type: Date,
      required: true
    },

    completedTasks: {
      type: [taskEntrySchema],
      default: []
    },

    ongoingTasks: {
      type: [taskEntrySchema],
      default: []
    },

    summary: {
      type: String,
      default: "",
      trim: true
    },

    blockers: {
      type: String,
      default: "",
      trim: true
    },

    plannedNext: {
      type: String,
      default: "",
      trim: true
    },

    status: {
      type: String,
      enum: ["Draft", "Submitted"],
      default: "Draft"
    },

    submittedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

// One report per employee per day
dailyStatusReportSchema.index(
  { employee: 1, reportDate: 1 },
  { unique: true }
);

module.exports = mongoose.model(
  "DailyStatusReport",
  dailyStatusReportSchema
);