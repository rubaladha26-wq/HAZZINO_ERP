const mongoose = require("mongoose");

const channelSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },

    type: {
      type: String,
      enum: ["workspace", "announcement", "direct"],
      required: true
    },

    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      default: null
    },

    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    ],

    conversationKey: {
      type: String,
      default: null,
      trim: true
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

// One workspace channel per project
channelSchema.index(
  { project: 1, type: 1 },
  {
    unique: true,
    partialFilterExpression: {
      type: "workspace"
    }
  }
);

// One direct conversation per conversation key
channelSchema.index(
  { conversationKey: 1 },
  {
    unique: true,
    partialFilterExpression: {
      type: "direct"
    }
  }
);

// Faster member channel lookup
channelSchema.index({ members: 1, updatedAt: -1 });

module.exports = mongoose.model("Channel", channelSchema);