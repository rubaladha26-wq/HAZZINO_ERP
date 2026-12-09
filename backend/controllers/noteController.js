
const mongoose = require("mongoose");

const Note = require("../models/Note");
const ProjectMember = require("../models/ProjectMember");

// COMMON VALIDATION
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const isAdmin = (user) =>
  ["admin", "hr_manager"].includes(user.role);

// CREATE PRIVATE NOTE
exports.createNote = async (req, res) => {
  try {
    const { title, content = "", format = "markdown" } = req.body;

    if (!title || typeof title !== "string" || !title.trim()) {
      return res.status(400).json({
        message: "Title is required"
      });
    }

    if (typeof content !== "string" || typeof format !== "string") {
      return res.status(400).json({
        message: "Invalid note content or format"
      });
    }

    const note = await Note.create({
      creator: req.user._id,
      title: title.trim(),
      content,
      format,
      visibility: "Private"
    });

    return res.status(201).json({
      message: "Private note created successfully",
      note
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};

// GET MY NOTES
exports.getMyNotes = async (req, res) => {
  try {
    const notes = await Note.find({
      creator: req.user._id
    }).sort({ updatedAt: -1 });

    return res.status(200).json(notes);
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};

// UPDATE MY NOTE
exports.updateNote = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, format } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Invalid note ID"
      });
    }

    const note = await Note.findOne({
      _id: id,
      creator: req.user._id
    });

    if (!note) {
      return res.status(404).json({
        message: "Note not found or access denied"
      });
    }

    if (
      title === undefined &&
      content === undefined &&
      format === undefined
    ) {
      return res.status(400).json({
        message: "At least one field is required to update"
      });
    }

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
          message: "Title cannot be empty"
        });
      }

      note.title = title.trim();
    }

    if (content !== undefined) {
      if (typeof content !== "string") {
        return res.status(400).json({
          message: "Content must be a string"
        });
      }

      note.content = content;
    }

    if (format !== undefined) {
      if (typeof format !== "string" || !format.trim()) {
        return res.status(400).json({
          message: "Valid format is required"
        });
      }

      note.format = format;
    }

    await note.save();

    return res.status(200).json({
      message: "Note updated successfully",
      note
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};

// PUBLISH NOTE TO WORKSPACE WIKI
exports.publishNote = async (req, res) => {
  try {
    const { id } = req.params;
    const { projectId } = req.body;

    if (!isValidId(id) || !isValidId(projectId)) {
      return res.status(400).json({
        message: "Valid note ID and project ID are required"
      });
    }

    const note = await Note.findOne({
      _id: id,
      creator: req.user._id
    });

    if (!note) {
      return res.status(404).json({
        message: "Note not found or access denied"
      });
    }

    if (!isAdmin(req.user)) {
      const membership = await ProjectMember.findOne({
        project: projectId,
        user: req.user._id
      });

      if (!membership) {
        return res.status(403).json({
          message: "You are not a member of this workspace"
        });
      }
    }

    note.visibility = "Workspace";
    note.workspace = projectId;
    note.publishedAt = new Date();

    await note.save();

    return res.status(200).json({
      message: "Note published to Workspace Wiki successfully",
      note
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};

// GET WORKSPACE WIKI
exports.getWorkspaceWiki = async (req, res) => {
  try {
    const { projectId } = req.params;

    if (!isValidId(projectId)) {
      return res.status(400).json({
        message: "Invalid workspace ID"
      });
    }

    if (!isAdmin(req.user)) {
      const membership = await ProjectMember.findOne({
        project: projectId,
        user: req.user._id
      });

      if (!membership) {
        return res.status(403).json({
          message: "You cannot access this workspace wiki"
        });
      }
    }

    const notes = await Note.find({
      workspace: projectId,
      visibility: "Workspace"
    })
      .populate("creator", "name employeeId")
      .sort({ updatedAt: -1 });

    return res.status(200).json(notes);
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};

// DELETE MY NOTE
exports.deleteNote = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Invalid note ID"
      });
    }

    const note = await Note.findOneAndDelete({
      _id: id,
      creator: req.user._id
    });

    if (!note) {
      return res.status(404).json({
        message: "Note not found or access denied"
      });
    }

    return res.status(200).json({
      message: "Note deleted successfully"
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};
