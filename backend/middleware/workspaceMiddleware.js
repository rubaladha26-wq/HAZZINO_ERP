
const mongoose = require("mongoose");
const ProjectMember = require("../models/ProjectMember");

const canManageWorkspace = async (req, res, next) => {
  try {
    const projectId = req.params.projectId;

    // Check authentication
    if (!req.user) {
      return res.status(401).json({
        message: "Authentication required"
      });
    }

    // Validate project ID
    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        message: "Invalid project ID"
      });
    }

    // Admin and HR have global access
    if (
      ["admin", "hr_manager"].includes(req.user.role)
    ) {
      return next();
    }

    // Check workspace coordinator permission
    const membership = await ProjectMember.findOne({
      project: projectId,
      user: req.user._id,
      isWorkspaceCoordinator: true
    });

    if (!membership) {
      return res.status(403).json({
        message: "You are not a coordinator of this workspace"
      });
    }

    return next();

  } catch (error) {
    console.error("Workspace permission error:", error);

    return res.status(500).json({
      message: "Failed to verify workspace permissions"
    });
  }
};

module.exports = {
  canManageWorkspace
};
