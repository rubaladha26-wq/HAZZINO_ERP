const express = require("express");
const router = express.Router();

const {
  createClientLink,
  getPublicMilestones,
  revokeClientLink
} = require("../controllers/clientShareController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

// PUBLIC ROUTE
router.get("/public/:token", getPublicMilestones);

// ADMIN ONLY - Create client link
router.post(
  "/",
  protect,
  authorize("admin"),
  createClientLink
);

// ADMIN ONLY - Revoke client link
router.delete(
  "/:id",
  protect,
  authorize("admin"),
  revokeClientLink
);

module.exports = router;