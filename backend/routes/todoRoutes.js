const express = require("express");
const router = express.Router();

const {
  createTodo,
  getMyTodos,
  updateTodo,
  completeTodo,
  deleteTodo,
  promoteTodo
} = require("../controllers/todoController");

const { protect } = require("../middleware/authMiddleware");

// Protect all Todo routes
router.use(protect);

// Create Todo
router.post("/", createTodo);

// Get My Todos
router.get("/my", getMyTodos);

// Update Todo
router.put("/:id", updateTodo);

// Complete Todo
router.put("/:id/complete", completeTodo);

// Delete Todo
router.delete("/:id", deleteTodo);

// Promote Todo to Workspace Task
router.post("/:id/promote", promoteTodo);

module.exports = router;