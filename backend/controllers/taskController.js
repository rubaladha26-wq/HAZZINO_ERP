
const mongoose = require("mongoose");
const Task = require("../models/Task");
const Project = require("../models/Project");
const ProjectMember = require("../models/ProjectMember");
const {
  getTaskPriority,
  getPriorityOrder,
  getDeadlineLabel
} = require("../utils/taskPriority");

const canAccessProject = async (projectId, user) => {
  if (["admin", "hr_manager"].includes(user.role)) return true;

  return !!(await ProjectMember.findOne({
    project: projectId,
    user: user._id
  }));
};

exports.createTask = async (req, res) => {
  try {
    const {
      title,
      description,
      dueDate,
      basePriority,
      assignees,
      estimatedHours
    } = req.body;

    const { projectId } = req.params;

    if (!title || !dueDate) {
      return res.status(400).json({
        message: "Title and due date are required"
      });
    }

    if (!mongoose.isValidObjectId(projectId)) {
      return res.status(400).json({ message: "Invalid project ID" });
    }

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({ message: "Workspace not found" });
    }

    const allowed = await canAccessProject(projectId, req.user);

    if (!allowed) {
      return res.status(403).json({ message: "Access denied" });
    }

    const task = await Task.create({
      project: projectId,
      title,
      description,
      dueDate,
      basePriority,
      assignees: assignees || [],
      estimatedHours
    });

    res.status(201).json({
      message: "Task created successfully",
      task
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getTasks = async (req, res) => {
  try {
    const { projectId } = req.params;

    const allowed = await canAccessProject(projectId, req.user);

    if (!allowed) {
      return res.status(403).json({ message: "Access denied" });
    }

    const filter = { project: projectId };

    // Employees see tasks assigned to them.
    if (req.user.role === "employee") {
      filter.assignees = req.user._id;
    }

    const tasks = await Task.find(filter)
      .populate("assignees", "name employeeId")
      .populate("dependencies", "title status dueDate")
      .populate("comments.user", "name")
      .lean();

    const result = tasks.map((task) => ({
      ...task,
      priority: getTaskPriority(task),
      deadlineLabel: getDeadlineLabel(task.dueDate)
    }));

    result.sort((a, b) =>
      getPriorityOrder(a.priority) - getPriorityOrder(b.priority)
    );

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const allowed = await canAccessProject(task.project, req.user);

    if (!allowed) {
      return res.status(403).json({ message: "Access denied" });
    }

    const editableFields = [
      "title",
      "description",
      "status",
      "basePriority",
      "assignees",
      "dueDate",
      "estimatedHours",
      "subtasks",
      "dependencies",
      "attachments"
    ];

    // Employees may update only their assigned task status.
    if (req.user.role === "employee") {
      const assigned = task.assignees.some(
        (id) => id.toString() === req.user._id.toString()
      );

      if (!assigned) {
        return res.status(403).json({ message: "Task not assigned to you" });
      }

      if (Object.keys(req.body).some((key) => key !== "status")) {
        return res.status(403).json({
          message: "Employees can only update task status"
        });
      }
    }

    editableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        task[field] = req.body[field];
      }
    });

    await task.save();

    res.json({
      message: "Task updated successfully",
      task,
      priority: getTaskPriority(task)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (!["admin", "hr_manager"].includes(req.user.role)) {
      const membership = await ProjectMember.findOne({
        project: task.project,
        user: req.user._id,
        isWorkspaceCoordinator: true
      });

      if (!membership) {
        return res.status(403).json({ message: "Access denied" });
      }
    }

    await task.deleteOne();

    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.addComment = async (req, res) => {
  try {
    const { message, mentions = [] } = req.body;
    const task = await Task.findById(req.params.taskId);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const allowed = await canAccessProject(task.project, req.user);

    if (!allowed) {
      return res.status(403).json({ message: "Access denied" });
    }

    if (!message || !message.trim()) {
      return res.status(400).json({ message: "Comment is required" });
    }

    task.comments.push({
      user: req.user._id,
      message: message.trim(),
      mentions
    });

    await task.save();

    res.status(201).json({
      message: "Comment added",
      comments: task.comments
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.startTimer = async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const allowed = await canAccessProject(task.project, req.user);

    if (!allowed) {
      return res.status(403).json({ message: "Access denied" });
    }

    const assigned = task.assignees.some(
      (id) => id.toString() === req.user._id.toString()
    );

    if (!assigned && req.user.role === "employee") {
      return res.status(403).json({ message: "Task not assigned to you" });
    }

    const running = task.timeEntries.some(
      (entry) =>
        entry.user.toString() === req.user._id.toString() &&
        entry.startedAt &&
        !entry.stoppedAt
    );

    if (running) {
      return res.status(400).json({ message: "Timer is already running" });
    }

    task.timeEntries.push({
      user: req.user._id,
      startedAt: new Date()
    });

    await task.save();

    res.json({ message: "Timer started", task });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.stopTimer = async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const entry = [...task.timeEntries].reverse().find(
      (item) =>
        item.user.toString() === req.user._id.toString() &&
        item.startedAt &&
        !item.stoppedAt
    );

    if (!entry) {
      return res.status(400).json({ message: "No running timer found" });
    }

    entry.stoppedAt = new Date();
    entry.durationMinutes = Math.max(
      0,
      Math.round((entry.stoppedAt - entry.startedAt) / 60000)
    );

    await task.save();

    res.json({
      message: "Timer stopped",
      durationMinutes: entry.durationMinutes
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
