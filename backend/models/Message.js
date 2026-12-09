const mongoose = require("mongoose");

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
    },

    mimeType: {
      type: String,
      required: true,
      trim: true
    }
  },
  { _id: false }
);

const messageSchema = new mongoose.Schema(
  {
    channel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Channel",
      required: true
    },

    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    message: {
      type: String,
      default: "",
      trim: true,
      maxlength: 10000
    },

    messageType: {
      type: String,
      enum: ["text", "file", "code"],
      default: "text"
    },

    attachments: {
      type: [attachmentSchema],
      default: []
    },

    codeLanguage: {
      type: String,
      default: "",
      trim: true
    },

    mentions: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }],

    isConvertedToTask: {
      type: Boolean,
      default: false
    },

    convertedTask: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
      default: null
    },

    readBy: {
      type: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }],
      default: []
    }
  },
  { timestamps: true }
);

// Channel message lookup
messageSchema.index({ channel: 1, createdAt: -1 });

// Read receipt lookup
messageSchema.index({ channel: 1, readBy: 1 });

module.exports = mongoose.model("Message", messageSchema);