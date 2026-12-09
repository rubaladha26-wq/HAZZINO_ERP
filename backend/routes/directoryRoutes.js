const express = require("express");
const router = express.Router();

const {
  searchEmployees,
  updateMyProfile,
  updateAvailability
} = require("../controllers/directoryController");

const { protect } = require("../middleware/authMiddleware");

// Protect all directory routes
router.use(protect);

// Search employees
router.get("/", searchEmployees);

// Update own profile
router.put("/my-profile", updateMyProfile);

// Update own availability
router.put("/my-availability", updateAvailability);

module.exports = router;