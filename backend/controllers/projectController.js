
const mongoose = require("mongoose");

const Project = require("../models/Project");
const ProjectMember = require("../models/ProjectMember");

const isValidId = (id) =>
  mongoose.Types.ObjectId.isValid(id);

const isAdmin = (user) =>
  ["admin", "hr_manager"].includes(user.role);

const isValidDate = (date) =>
  date && !Number.isNaN(new Date(date).getTime());

// CREATE PROJECT / WORKSPACE
exports.createProject = async (req, res) => {
  try {
    const {
      name,
      description = "",
      startDate,
      endDate
    } = req.body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        message: "Project name is required"
      });
    }

    if (typeof description !== "string") {
      return res.status(400).json({
        message: "Description must be a string"
      });
    }

    if (startDate && !isValidDate(startDate)) {
      return res.status(400).json({
        message: "Invalid start date"
      });
    }

    if (endDate && !isValidDate(endDate)) {
      return res.status(400).json({
        message: "Invalid end date"
      });
    }

    if (startDate && endDate) {
      if (new Date(endDate) < new Date(startDate)) {
        return res.status(400).json({
          message: "End date must be after start date"
        });
      }
    }

    const project = await Project.create({
      name: name.trim(),
      description,
      startDate: startDate || null,
      endDate: endDate || null,
      createdBy: req.user._id
    });

    return res.status(201).json({
      message: "Workspace created successfully",
      project
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};

// GET ALL ACCESSIBLE PROJECTS
exports.getProjects = async (req, res) => {
  try {
    let projects;

    if (isAdmin(req.user)) {
      projects = await Project.find()
        .populate("createdBy", "name email")
        .sort({ createdAt: -1 });
    } else {
      const memberships = await ProjectMember.find({
        user: req.user._id
      }).select("project");

      const projectIds = memberships.map(
        (item) => item.project
      );

      projects = await Project.find({
        _id: { $in: projectIds }
      })
        .populate("createdBy", "name email")
        .sort({ createdAt: -1 });
    }

    return res.status(200).json({
      count: projects.length,
      projects
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};

// GET PROJECT BY ID
exports.getProjectById = async (req, res) => {
  try {
    const { projectId } = req.params;

    if (!isValidId(projectId)) {
      return res.status(400).json({
        message: "Invalid workspace ID"
      });
    }

    const project = await Project.findById(projectId)
      .populate("createdBy", "name email");

    if (!project) {
      return res.status(404).json({
        message: "Workspace not found"
      });
    }

    if (!isAdmin(req.user)) {
      const membership = await ProjectMember.findOne({
        project: project._id,
        user: req.user._id
      });

      if (!membership) {
        return res.status(403).json({
          message: "Access denied"
        });
      }
    }

    return res.status(200).json(project);
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};
