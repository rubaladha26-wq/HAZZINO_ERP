const express = require("express");
const router = express.Router();

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

const {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deactivateUser,
  getMyProfile,
  getAuditLogs
} = require("../controllers/userController");

// All routes require login
router.use(protect);

// Employee - Own profile
router.get("/me", getMyProfile);

// Admin and HR Manager - Create user
router.post(
  "/",
  authorize("admin", "hr_manager"),
  createUser
);

// Admin and HR Manager - Get all users
router.get(
  "/",
  authorize("admin", "hr_manager"),
  getUsers
);

// Admin only - Audit logs
router.get(
  "/audit-logs",
  authorize("admin"),
  getAuditLogs
);

// Admin and HR Manager - Get user by ID
router.get(
  "/:id",
  authorize("admin", "hr_manager"),
  getUserById
);

// Admin and HR Manager - Update user
router.put(
  "/:id",
  authorize("admin", "hr_manager"),
  updateUser
);

// Admin and HR Manager - Deactivate user
router.patch(
  "/:id/deactivate",
  authorize("admin", "hr_manager"),
  deactivateUser
);

module.exports = router;