
const mongoose = require("mongoose");

const ProjectMember = require("../models/ProjectMember");
const User = require("../models/User");
const Project = require("../models/Project");
const AuditLog = require("../models/AuditLog");

// COMMON HELPERS
const isValidId = (id) =>
  mongoose.Types.ObjectId.isValid(id);

// ASSIGN WORKSPACE COORDINATOR
exports.assignCoordinator = async (req, res) => {
  try {
    const { projectId, userId } = req.body;

    if (!projectId || !userId) {
      return res.status(400).json({
        message: "Project ID and employee ID are required"
      });
    }

    if (!isValidId(projectId) || !isValidId(userId)) {
      return res.status(400).json({
        message: "Invalid project ID or employee ID"
      });
    }

    // CHECK PROJECT
    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        message: "Workspace not found"
      });
    }

    // CHECK EMPLOYEE
    const user = await User.findOne({
      _id: userId,
      isActive: true
    });

    if (!user) {
      return res.status(404).json({
        message: "Active employee not found"
      });
    }

    if (user.role !== "employee") {
      return res.status(400).json({
        message: "Only an employee can be a workspace coordinator"
      });
    }

    // CHECK EXISTING MEMBERSHIP
    const membership = await ProjectMember.findOneAndUpdate(
      {
        project: projectId,
        user: userId
      },
      {
        $set: {
          isWorkspaceCoordinator: true,
          assignedBy: req.user._id
        },
        $setOnInsert: {
          project: projectId,
          user: userId
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    // AUDIT LOG
    await AuditLog.create({
      performedBy: req.user._id,
      action: "WORKSPACE_COORDINATOR_ASSIGNED",
      targetUser: userId,
      details: `Coordinator assigned for project ${projectId}`,
      ipAddress: req.ip
    });

    return res.status(200).json({
      success: true,
      message: "Workspace Coordinator assigned successfully",
      membership
    });

  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};

// REMOVE WORKSPACE COORDINATOR
exports.removeCoordinator = async (req, res) => {
  try {
    const { projectId, userId } = req.params;

    if (!isValidId(projectId) || !isValidId(userId)) {
      return res.status(400).json({
        message: "Invalid project ID or employee ID"
      });
    }

    const membership = await ProjectMember.findOneAndUpdate(
      {
        project: projectId,
        user: userId,
        isWorkspaceCoordinator: true
      },
      {
        $set: {
          isWorkspaceCoordinator: false
        },
        $unset: {
          assignedBy: 1
        }
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!membership) {
      return res.status(404).json({
        message: "Coordinator membership not found"
      });
    }

    await AuditLog.create({
      performedBy: req.user._id,
      action: "WORKSPACE_COORDINATOR_REMOVED",
      targetUser: userId,
      details: `Coordinator removed from project ${projectId}`,
      ipAddress: req.ip
    });

    return res.status(200).json({
      success: true,
      message: "Workspace Coordinator removed successfully",
      membership
    });

  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};
