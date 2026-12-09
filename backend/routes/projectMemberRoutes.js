const express = require("express");
const router = express.Router();

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

const {
  assignCoordinator,
  removeCoordinator
} = require("../controllers/projectMemberController");

// Protect all routes
router.use(protect);

// Admin and HR Manager can assign coordinator
router.post(
  "/coordinator",
  authorize("admin", "hr_manager"),
  assignCoordinator
);

// Admin and HR Manager can remove coordinator
router.delete(
  "/coordinator/:projectId/:userId",
  authorize("admin", "hr_manager"),
  removeCoordinator
);

module.exports = router;