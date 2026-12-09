const mongoose = require("mongoose");

const noteSchema = new mongoose.Schema(
  {
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200
    },

    content: {
      type: String,
      default: "",
      trim: true,
      maxlength: 50000
    },

    format: {
      type: String,
      enum: ["markdown", "text"],
      default: "markdown"
    },

    visibility: {
      type: String,
      enum: ["Private", "Workspace"],
      default: "Private"
    },

    workspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      default: null,
      validate: {
        validator: function (value) {
          return this.visibility !== "Workspace" || value != null;
        },
        message: "Workspace is required for workspace-visible notes"
      }
    },

    publishedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

// Creator notes lookup
noteSchema.index({ creator: 1, updatedAt: -1 });

// Workspace notes lookup
noteSchema.index({ workspace: 1, visibility: 1 });

module.exports = mongoose.model("Note", noteSchema);