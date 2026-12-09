const express = require("express");
const router = express.Router();

const {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
  addComment,
  startTimer,
  stopTimer
} = require("../controllers/taskController");

const { protect } = require("../middleware/authMiddleware");

// Protect all task routes
router.use(protect);

// Create and get project tasks
router.post("/project/:projectId", createTask);
router.get("/project/:projectId", getTasks);

// Update and delete task
router.put("/:taskId", updateTask);
router.delete("/:taskId", deleteTask);

// Add task comment
router.post("/:taskId/comments", addComment);

// Task timer
router.post("/:taskId/timer/start", startTimer);
router.post("/:taskId/timer/stop", stopTimer);

module.exports = router;