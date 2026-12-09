const express = require("express");
const router = express.Router();

const {
  submitStandup,
  getMyStandups,
  getProjectStandupSummary
} = require("../controllers/standupController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

// Protect all standup routes
router.use(protect);

// Submit daily standup
router.post("/", submitStandup);

// Get my standups
router.get("/my", getMyStandups);

// Admin and HR Manager - Project standup summary
router.get(
  "/summary",
  authorize("admin", "hr_manager"),
  getProjectStandupSummary
);

module.exports = router;