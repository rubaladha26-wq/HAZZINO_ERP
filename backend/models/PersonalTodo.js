const mongoose = require("mongoose");

const personalTodoSchema = new mongoose.Schema(
  {
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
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
      maxlength: 2000
    },

    dueDate: {
      type: Date,
      default: null
    },

    reminderAt: {
      type: Date,
      default: null
    },

    reminderSent: {
      type: Boolean,
      default: false
    },

    status: {
      type: String,
      enum: ["Pending", "Completed"],
      default: "Pending"
    },

    promotedToTask: {
      type: Boolean,
      default: false
    },

    workspaceTask: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
      default: null
    }
  },
  { timestamps: true }
);

// Get todos by creator and due date
personalTodoSchema.index({ creator: 1, dueDate: 1 });

// Find pending reminders
personalTodoSchema.index({
  status: 1,
  reminderSent: 1,
  reminderAt: 1
});

module.exports = mongoose.model("PersonalTodo", personalTodoSchema);