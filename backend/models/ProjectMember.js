const mongoose = require("mongoose");

const projectMemberSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    isWorkspaceCoordinator: {
      type: Boolean,
      default: false
    },

    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate project members
projectMemberSchema.index(
  { project: 1, user: 1 },
  { unique: true }
);

// Find projects assigned to a user
projectMemberSchema.index({ user: 1, createdAt: -1 });

// Find coordinators in a project
projectMemberSchema.index({
  project: 1,
  isWorkspaceCoordinator: 1
});

module.exports = mongoose.model(
  "ProjectMember",
  projectMemberSchema
);