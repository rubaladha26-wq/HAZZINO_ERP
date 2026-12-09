const express = require("express");
const router = express.Router();

const {
  createMeeting,
  getMyMeetings,
  updateMinutes,
  addActionItem,
  convertActionToTask
} = require("../controllers/meetingController");

const { protect } = require("../middleware/authMiddleware");

// Protect all meeting routes
router.use(protect);

// Create meeting
router.post("/", createMeeting);

// Get my meetings
router.get("/my-meetings", getMyMeetings);

// Update meeting minutes
router.put("/:meetingId/minutes", updateMinutes);

// Add action item
router.post("/:meetingId/action-items", addActionItem);

// Convert action item to task
router.post(
  "/:meetingId/action-items/:actionItemId/convert",
  convertActionToTask
);

module.exports = router;