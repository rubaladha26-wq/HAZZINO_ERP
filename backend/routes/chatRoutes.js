const express = require("express");
const router = express.Router();

const {
  createWorkspaceChannel,
  createDirectChat,
  getMyChannels,
  getMessages,
  sendMessage,
  convertMessageToTask,
  createAnnouncementChannel
} = require("../controllers/chatController");

const { protect } = require("../middleware/authMiddleware");

// Protect all chat routes
router.use(protect);

// Workspace channel
router.post("/workspace-channel", createWorkspaceChannel);

// Direct chat
router.post("/direct", createDirectChat);

// Get user's channels
router.get("/channels", getMyChannels);

// Get channel messages
router.get("/channels/:channelId/messages", getMessages);

// Send message
router.post("/channels/:channelId/messages", sendMessage);

// Convert message to task
router.post(
  "/messages/:messageId/convert-to-task",
  convertMessageToTask
);

// Create announcement channel
router.post("/announcements/setup", createAnnouncementChannel);

module.exports = router;