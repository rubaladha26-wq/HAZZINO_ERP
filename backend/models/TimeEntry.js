const mongoose = require("mongoose");

const timeEntrySchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
      required: true
    },

    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true
    },

    startTime: {
      type: Date,
      required: true
    },

    endTime: {
      type: Date,
      default: null,
      validate: {
        validator: function (value) {
          return !value || !this.startTime || value > this.startTime;
        },
        message: "End time must be greater than start time"
      }
    },

    durationMinutes: {
      type: Number,
      default: 0,
      min: 0
    },

    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 2000
    }
  },
  { timestamps: true }
);

// Employee time tracking history
timeEntrySchema.index({
  employee: 1,
  startTime: -1
});

// Task time tracking
timeEntrySchema.index({
  task: 1,
  startTime: -1
});

// Project time tracking
timeEntrySchema.index({
  project: 1,
  startTime: -1
});

module.exports = mongoose.model("TimeEntry", timeEntrySchema);