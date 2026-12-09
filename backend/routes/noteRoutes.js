const express = require("express");
const router = express.Router();

const {
  createNote,
  getMyNotes,
  updateNote,
  publishNote,
  getWorkspaceWiki,
  deleteNote
} = require("../controllers/noteController");

const { protect } = require("../middleware/authMiddleware");

// Protect all note routes
router.use(protect);

// Create note
router.post("/", createNote);

// Get my notes
router.get("/my", getMyNotes);

// Update note
router.put("/:id", updateNote);

// Publish note
router.post("/:id/publish", publishNote);

// Get workspace wiki
router.get("/wiki/:projectId", getWorkspaceWiki);

// Delete note
router.delete("/:id", deleteNote);

module.exports = router;