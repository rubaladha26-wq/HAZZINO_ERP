const express = require("express");
const router = express.Router();

const {
  getDSRDraft,
  submitDSR,
  getMyDSRs,
  getProjectAnalytics,
  getWorkloadReport,
  getHRReport
} = require("../controllers/reportController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

// Protect all report routes
router.use(protect);

// Employee DSR
router.get("/dsr/draft", getDSRDraft);
router.post("/dsr/submit", submitDSR);
router.get("/dsr/my", getMyDSRs);

// Admin analytics
router.get(
  "/projects",
  authorize("admin"),
  getProjectAnalytics
);

router.get(
  "/workload",
  authorize("admin"),
  getWorkloadReport
);

// HR reports
router.get(
  "/hr",
  authorize("hr_manager"),
  getHRReport
);

module.exports = router;