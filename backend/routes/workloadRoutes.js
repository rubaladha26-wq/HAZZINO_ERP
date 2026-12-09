const express = require("express");
const router = express.Router();

const {
  calculateWorkload,
  getWorkload
} = require("../controllers/workloadController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

// Login required
router.use(protect);

// Admin and HR Manager only
router.use(authorize("admin", "hr_manager"));

// Calculate employee workload
router.post("/calculate", calculateWorkload);

// Get workload report
router.get("/", getWorkload);

module.exports = router;