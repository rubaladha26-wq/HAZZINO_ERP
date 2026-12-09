const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150
    },

    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 3000
    },

    status: {
      type: String,
      enum: ["Planning", "Active", "On Hold", "Completed"],
      default: "Planning",
      required: true
    },

    startDate: {
      type: Date,
      default: Date.now,
      required: true
    },

    endDate: {
      type: Date,
      default: null,
      validate: {
        validator: function (value) {
          return !value || !this.startDate || value >= this.startDate;
        },
        message: "End date must be greater than or equal to start date"
      }
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

// Search projects by status and latest update
projectSchema.index({ status: 1, updatedAt: -1 });

// Search projects created by a user
projectSchema.index({ createdBy: 1, createdAt: -1 });

module.exports = mongoose.model("Project", projectSchema);