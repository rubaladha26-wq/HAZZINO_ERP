
const mongoose = require("mongoose");
const ProjectMember = require("../models/ProjectMember");

// WORKSPACE COORDINATOR ACCESS
const coordinatorMiddleware = async (req, res, next) => {
  try {
    // Check authentication
    if (!req.user) {
      return res.status(401).json({
        message: "Authentication required"
      });
    }

    const projectId = req.params.projectId;

    // Validate project ID
    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        message: "Invalid project ID"
      });
    }

    // Admin and HR have global access
    if (["admin", "hr_manager"].includes(req.user.role)) {
      return next();
    }

    // Check coordinator membership
    const membership = await ProjectMember.findOne({
      project: projectId,
      user: req.user._id,
      isWorkspaceCoordinator: true
    });

    if (!membership) {
      return res.status(403).json({
        message: "Only workspace coordinators can access this resource"
      });
    }

    req.projectMembership = membership;

    return next();

  } catch (error) {
    console.error("Coordinator middleware error:", error);

    return res.status(500).json({
      message: "Failed to verify coordinator permission"
    });
  }
};

module.exports = {
  coordinatorMiddleware
};
