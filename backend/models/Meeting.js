const mongoose = require("mongoose");

const actionItemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    dueDate: {
      type: Date,
      default: null
    },

    convertedTask: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
      default: null
    }
  }
);

const meetingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200
    },

    description: {
      type: String,
      default: "",
      trim: true
    },

    agenda: {
      type: String,
      default: "",
      trim: true
    },

    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    participants: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User"
        }
      ],
      default: []
    },

    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      default: null
    },

    startTime: {
      type: Date,
      required: true
    },

    endTime: {
      type: Date,
      required: true,
      validate: {
        validator: function (value) {
          return !this.startTime || value > this.startTime;
        },
        message: "Meeting end time must be after start time"
      }
    },

    meetingLink: {
      type: String,
      default: "",
      trim: true,
      validate: {
        validator: function (value) {
          if (!value) return true;

          try {
            const url = new URL(value);
            return ["http:", "https:"].includes(url.protocol);
          } catch {
            return false;
          }
        },
        message: "Invalid meeting URL"
      }
    },

    recurrence: {
      type: String,
      enum: ["None", "Daily", "Weekly", "Monthly"],
      default: "None"
    },

    status: {
      type: String,
      enum: ["Scheduled", "Completed", "Cancelled"],
      default: "Scheduled"
    },

    minutesOfMeeting: {
      type: String,
      default: "",
      trim: true
    },

    actionItems: {
      type: [actionItemSchema],
      default: []
    }
  },
  { timestamps: true }
);

// Participant meeting lookup
meetingSchema.index({ participants: 1, startTime: 1 });

// Organizer meeting lookup
meetingSchema.index({ organizer: 1, startTime: 1 });

// Project meeting lookup
meetingSchema.index({ project: 1, startTime: 1 });

module.exports = mongoose.model("Meeting", meetingSchema);