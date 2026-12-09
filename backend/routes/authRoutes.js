const express = require("express");
const router = express.Router();

const {
  login,
  changePassword
} = require("../controllers/authController");

const {
  protect
} = require("../middleware/authMiddleware");

// User Login
router.post("/login", login);

// Change Password (Login required)
router.put(
  "/change-password",
  protect,
  changePassword
);

module.exports = router;