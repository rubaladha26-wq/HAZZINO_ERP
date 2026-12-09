const express = require("express");
const router = express.Router();

const {
  createProject,
  getProjects,
  getProjectById
} = require("../controllers/projectController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

// Protect all project routes
router.use(protect);

// Create project - Admin and HR Manager only
router.post(
  "/",
  authorize("admin", "hr_manager"),
  createProject
);

// Get all accessible projects
router.get("/", getProjects);

// Get project by ID
router.get("/:projectId", getProjectById);

module.exports = router;