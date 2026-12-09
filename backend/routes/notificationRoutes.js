const express = require("express");
const router = express.Router();

const {
  getMyNotifications,
  markNotificationRead
} = require("../controllers/notificationController");

const { protect } = require("../middleware/authMiddleware");

// Protect all notification routes
router.use(protect);

// Get My Notifications
router.get("/", getMyNotifications);

// Mark Notification as Read
router.put(
  "/:notificationId/read",
  markNotificationRead
);

module.exports = router;