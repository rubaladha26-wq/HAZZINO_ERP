const mongoose = require("mongoose");

const standupResponseSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true
    },

    channel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Channel",
      required: true
    },

    reportDate: {
      type: Date,
      required: true
    },

    yesterdayProgress: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000
    },

    todayPlan: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000
    },

    blockers: {
      type: String,
      default: "",
      trim: true,
      maxlength: 2000
    },

    submittedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

// Prevent duplicate daily standup responses
standupResponseSchema.index(
  { employee: 1, project: 1, reportDate: 1 },
  { unique: true }
);

// Get project standup responses by date
standupResponseSchema.index({
  project: 1,
  reportDate: -1
});

// Get employee standup history
standupResponseSchema.index({
  employee: 1,
  reportDate: -1
});

module.exports = mongoose.model(
  "StandupResponse",
  standupResponseSchema
);