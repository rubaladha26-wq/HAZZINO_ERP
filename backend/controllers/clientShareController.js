
const crypto = require("crypto");

const mongoose = require("mongoose");

const ClientShare = require("../models/ClientShare");
const Project = require("../models/Project");
const Task = require("../models/Task");

const hashToken = (token) =>
  crypto.createHash("sha256")
    .update(token)
    .digest("hex");


// ADMIN: GENERATE CLIENT LINK
exports.createClientLink = async (req, res) => {
  try {
    const { projectId, expiryDays = 7, label } = req.body;

    // Validate project ID
    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        message: "Invalid project ID"
      });
    }

    // Admin authorization
    if (!["admin"].includes(req.user.role)) {
      return res.status(403).json({
        message: "Only Admin can generate client links"
      });
    }

    // Validate expiry
    const days = Number(expiryDays);

    if (!Number.isInteger(days) || days < 1 || days > 90) {
      return res.status(400).json({
        message: "Link expiry must be between 1 and 90 days"
      });
    }

    // Check project
    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        message: "Project not found"
      });
    }

    if (!process.env.FRONTEND_URL) {
      return res.status(500).json({
        message: "FRONTEND_URL is not configured"
      });
    }

    // Generate secure random token
    const token = crypto.randomBytes(32).toString("hex");

    const share = await ClientShare.create({
      project: projectId,
      createdBy: req.user._id,
      tokenHash: hashToken(token),
      expiresAt: new Date(
        Date.now() + days * 24 * 60 * 60 * 1000
      ),
      label: label?.trim() || "Client Milestone Link",
      isActive: true
    });

    const frontendUrl = process.env.FRONTEND_URL.replace(/\/$/, "");

    const clientUrl =
      `${frontendUrl}/client/milestones/${token}`;

    return res.status(201).json({
      success: true,
      message: "Client link created successfully",
      clientUrl,
      expiresAt: share.expiresAt,
      shareId: share._id
    });

  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};


// PUBLIC: READ-ONLY PROJECT MILESTONES
exports.getPublicMilestones = async (req, res) => {
  try {
    const { token } = req.params;

    // Validate token
    if (
      typeof token !== "string" ||
      !/^[a-f0-9]{64}$/i.test(token)
    ) {
      return res.status(404).json({
        message: "Invalid or expired link"
      });
    }

    // Find valid share
    const share = await ClientShare.findOne({
      tokenHash: hashToken(token),
      isActive: true,
      expiresAt: {
        $gt: new Date()
      }
    }).populate("project", "name");

    if (!share || !share.project) {
      return res.status(404).json({
        message: "Invalid or expired link"
      });
    }

    // Fetch only milestone information
    const tasks = await Task.find({
      project: share.project._id,
      isMilestone: true
    })
      .select("title description status dueDate")
      .sort({ dueDate: 1 })
      .lean();

    res.set("Cache-Control", "no-store, no-cache, must-revalidate");
    res.set("Pragma", "no-cache");
    res.set("X-Content-Type-Options", "nosniff");

    return res.json({
      success: true,
      projectName: share.project.name,
      milestones: tasks.map((task) => ({
        title: task.title,
        description: task.description,
        status: task.status,
        dueDate: task.dueDate
      }))
    });

  } catch (error) {
    return res.status(500).json({
      message: "Unable to load milestones"
    });
  }
};


// ADMIN: REVOKE CLIENT LINK
exports.revokeClientLink = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only Admin can revoke client links"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid share ID"
      });
    }

    const share = await ClientShare.findOneAndUpdate(
      {
        _id: req.params.id,
        isActive: true
      },
      {
        $set: {
          isActive: false
        }
      },
      {
        new: true
      }
    );

    if (!share) {
      return res.status(404).json({
        message: "Active client link not found"
      });
    }

    return res.json({
      success: true,
      message: "Client link revoked successfully"
    });

  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};
