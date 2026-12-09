
const PersonalTodo = require("../models/PersonalTodo");
const Task = require("../models/Task");
const ProjectMember = require("../models/ProjectMember");

// CREATE PERSONAL TODO
exports.createTodo = async (req, res) => {
  try {
    const { title, description, dueDate, reminderAt } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Title is required" });
    }

    if (
      reminderAt &&
      dueDate &&
      new Date(reminderAt) > new Date(dueDate)
    ) {
      return res.status(400).json({
        message: "Reminder cannot be after the due date"
      });
    }

    const todo = await PersonalTodo.create({
      creator: req.user._id,
      title,
      description,
      dueDate: dueDate || null,
      reminderAt: reminderAt || null
    });

    res.status(201).json({
      message: "Personal To-Do created successfully",
      todo
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET MY PRIVATE TODOS
exports.getMyTodos = async (req, res) => {
  try {
    const todos = await PersonalTodo.find({
      creator: req.user._id
    }).sort({ dueDate: 1, createdAt: -1 });

    res.json(todos);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE TODO
exports.updateTodo = async (req, res) => {
  try {
    const todo = await PersonalTodo.findOne({
      _id: req.params.id,
      creator: req.user._id
    });

    if (!todo) {
      return res.status(404).json({ message: "To-Do not found" });
    }

    const allowedFields = [
      "title",
      "description",
      "dueDate",
      "reminderAt"
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        todo[field] = req.body[field];
      }
    });

    if (
      todo.reminderAt &&
      todo.dueDate &&
      todo.reminderAt > todo.dueDate
    ) {
      return res.status(400).json({
        message: "Reminder cannot be after the due date"
      });
    }

    todo.reminderSent = false;
    await todo.save();

    res.json({ message: "To-Do updated", todo });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// COMPLETE TODO
exports.completeTodo = async (req, res) => {
  try {
    const todo = await PersonalTodo.findOneAndUpdate(
      {
        _id: req.params.id,
        creator: req.user._id
      },
      { status: "Completed" },
      { new: true }
    );

    if (!todo) {
      return res.status(404).json({ message: "To-Do not found" });
    }

    res.json({ message: "To-Do completed", todo });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE TODO
exports.deleteTodo = async (req, res) => {
  try {
    const todo = await PersonalTodo.findOneAndDelete({
      _id: req.params.id,
      creator: req.user._id
    });

    if (!todo) {
      return res.status(404).json({ message: "To-Do not found" });
    }

    res.json({ message: "To-Do deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PROMOTE PERSONAL TODO TO WORKSPACE TASK
exports.promoteTodo = async (req, res) => {
  try {
    const { projectId, dueDate, assignees } = req.body;

    const todo = await PersonalTodo.findOne({
      _id: req.params.id,
      creator: req.user._id
    });

    if (!todo) {
      return res.status(404).json({ message: "To-Do not found" });
    }

    if (todo.promotedToTask) {
      return res.status(400).json({
        message: "This To-Do has already been promoted"
      });
    }

    const membership = await ProjectMember.findOne({
      project: projectId,
      user: req.user._id
    });

    const isPrivileged = ["admin", "hr_manager"].includes(req.user.role);

    if (!membership && !isPrivileged) {
      return res.status(403).json({
        message: "You are not a member of this workspace"
      });
    }

    const selectedAssignees = Array.isArray(assignees) && assignees.length
      ? assignees
      : [req.user._id];

    // Every assignee must belong to this workspace.
    const validMembers = await ProjectMember.countDocuments({
      project: projectId,
      user: { $in: selectedAssignees }
    });

    if (validMembers !== new Set(selectedAssignees.map(String)).size) {
      return res.status(400).json({
        message: "One or more assignees are not workspace members"
      });
    }

    // Confirm these fields match your existing Task model.
    const task = await Task.create({
      project: projectId,
      title: todo.title,
      description: todo.description,
      dueDate: dueDate || todo.dueDate,
      assignees: selectedAssignees,
      status: "To Do",
      basePriority: "Medium"
    });

    todo.promotedToTask = true;
    todo.workspaceTask = task._id;
    await todo.save();

    res.status(201).json({
      message: "Personal To-Do promoted to workspace task",
      task,
      todo
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
