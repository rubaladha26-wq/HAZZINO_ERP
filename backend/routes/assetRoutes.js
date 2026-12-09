const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const crypto = require("crypto");
const fs = require("fs");

const {
  createAsset,
  getAssets,
  assignAsset,
  returnAsset,
  uploadDocument,
  getEmployeeDocuments,
  downloadDocument
} = require("../controllers/assetController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

// Upload directory
const uploadDir = path.join(
  __dirname,
  "../uploads/employee-documents"
);

fs.mkdirSync(uploadDir, { recursive: true });

// Allowed MIME types
const allowedTypes = [
  "application/pdf",
  "image/jpeg",
  "image/png"
];

// File storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    cb(null, `${crypto.randomUUID()}${extension}`);
  }
});

// Multer configuration
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1
  },

  fileFilter: (req, file, cb) => {
    if (!allowedTypes.includes(file.mimetype)) {
      return cb(
        new Error("Only PDF, JPG and PNG files are allowed")
      );
    }

    cb(null, true);
  }
});

// Authentication
router.use(protect);

// HR Manager and Admin access
router.use(authorize("hr_manager", "admin"));

// Asset routes
router.post("/", createAsset);

router.get("/", getAssets);

router.put("/:id/assign", assignAsset);

router.put("/:id/return", returnAsset);

// Employee document upload
router.post(
  "/documents/upload",
  upload.single("document"),
  uploadDocument
);

// Get employee documents
router.get(
  "/documents/employee/:employeeId",
  getEmployeeDocuments
);

// Download employee document
router.get(
  "/documents/:id/download",
  downloadDocument
);

module.exports = router;