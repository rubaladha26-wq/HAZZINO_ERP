const mongoose = require("mongoose");

// Attachment Schema
const attachmentSchema = new mongoose.Schema(
  {
    fileName: {
      type: String,
      required: true,
      trim: true
    },
    fileUrl: {
      type: String,
      required: true,
      trim: true
    }
  },
  { _id: false }
);

// Subtask Schema
const subtaskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200
    },
    completed: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

// Time Entry Schema
const timeEntrySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    startedAt: {
      type: Date,
      default: null
    },
    stoppedAt: {
      type: Date,
      default: null
    },
    durationMinutes: {
      type: Number,
      default: 0,
      min: 0
    }
  }
);

// Comment Schema
const commentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000
    },
    mentions: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }],
    createdAt: {
      type: Date,
      default: Date.now
    }
  }
);

// Main Task Schema
const taskSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200
    },

    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 5000
    },

    status: {
      type: String,
      enum: ["Backlog", "To Do", "In Progress", "Review/QA", "Done"],
      default: "Backlog",
      required: true
    },

    basePriority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Low",
      required: true
    },

    assignees: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }],

    dueDate: {
      type: Date,
      required: true
    },

    estimatedHours: {
      type: Number,
      default: 0,
      min: 0
    },

    attachments: {
      type: [attachmentSchema],
      default: []
    },

    subtasks: {
      type: [subtaskSchema],
      default: []
    },

    dependencies: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task"
    }],

    timeEntries: {
      type: [timeEntrySchema],
      default: []
    },

    comments: {
      type: [commentSchema],
      default: []
    }
  },
  { timestamps: true }
);

// Indexes
taskSchema.index({ project: 1, status: 1, dueDate: 1 });

taskSchema.index({ assignees: 1, dueDate: 1 });

taskSchema.index({ project: 1, basePriority: 1 });

module.exports = mongoose.model("Task", taskSchema);