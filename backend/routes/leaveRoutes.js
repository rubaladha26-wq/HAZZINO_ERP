const express = require("express");
const router = express.Router();

const {
  saveLeavePolicy,
  getLeavePolicies,
  addHoliday,
  getHolidays,
  getLeaveBalance,
  getHandoverTasks,
  applyLeave,
  getPendingLeaves,
  reviewLeave,
  getMyLeaves,
  getLeaveCalendar,
  checkEmployeeAvailability
} = require("../controllers/leaveController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

// Protect all leave routes
router.use(protect);

// HR Manager - Leave policy
router.post(
  "/policies",
  authorize("hr_manager"),
  saveLeavePolicy
);

router.get("/policies", getLeavePolicies);

// HR Manager - Holidays
router.post(
  "/holidays",
  authorize("hr_manager"),
  addHoliday
);

router.get("/holidays", getHolidays);

// Employee - Leave operations
router.get("/balance", getLeaveBalance);
router.get("/handover-tasks", getHandoverTasks);
router.post("/apply", applyLeave);
router.get("/my-requests", getMyLeaves);

// HR Manager - Leave approval
router.get(
  "/pending",
  authorize("hr_manager"),
  getPendingLeaves
);

router.put(
  "/:leaveId/review",
  authorize("hr_manager"),
  reviewLeave
);

// Calendar and availability
router.get("/calendar", getLeaveCalendar);
router.get("/availability", checkEmployeeAvailability);

module.exports = router;