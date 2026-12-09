
const Asset = require("../models/Asset");
const EmployeeDocument = require("../models/EmployeeDocument");
const User = require("../models/User");
const path = require("path");
const fs = require("fs");

const uploadDirectory = path.join(
  __dirname,
  "../uploads/employee-documents"
);

// CREATE ASSET
exports.createAsset = async (req, res) => {
  try {
    const asset = await Asset.create(req.body);

    res.status(201).json({
      message: "Asset created successfully",
      asset
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// GET ALL ASSETS
exports.getAssets = async (req, res) => {
  try {
    const assets = await Asset.find()
      .populate("assignedTo", "name employeeId department")
      .sort({ createdAt: -1 });

    res.json(assets);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ASSIGN ASSET
exports.assignAsset = async (req, res) => {
  try {
    const { employeeId } = req.body;

    const employee = await User.findOne({
      _id: employeeId,
      isActive: true
    });

    if (!employee) {
      return res.status(404).json({
        message: "Active employee not found"
      });
    }

    const asset = await Asset.findById(req.params.id);

    if (!asset) {
      return res.status(404).json({
        message: "Asset not found"
      });
    }

    if (asset.status === "Retired" || asset.status === "Repair") {
      return res.status(400).json({
        message: "This asset cannot be assigned"
      });
    }

    if (asset.status === "Assigned") {
      return res.status(409).json({
        message: "Asset is already assigned"
      });
    }

    asset.assignedTo = employee._id;
    asset.status = "Assigned";

    await asset.save();

    res.json({
      message: "Asset assigned successfully",
      asset
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// RETURN ASSET
exports.returnAsset = async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.id);

    if (!asset) {
      return res.status(404).json({
        message: "Asset not found"
      });
    }

    asset.assignedTo = null;
    asset.status = "Available";

    await asset.save();

    res.json({
      message: "Asset returned successfully",
      asset
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPLOAD EMPLOYEE DOCUMENT
exports.uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Select a document to upload"
      });
    }

    const employee = await User.findOne({
      _id: req.body.employeeId,
      isActive: true
    });

    if (!employee) {
      fs.unlink(req.file.path, () => {});
      return res.status(404).json({
        message: "Active employee not found"
      });
    }

    const document = await EmployeeDocument.create({
      employee: employee._id,
      documentType: req.body.documentType,
      originalName: req.file.originalname,
      storedName: req.file.filename,
      mimeType: req.file.mimetype,
      uploadedBy: req.user._id
    });

    res.status(201).json({
      message: "Document uploaded successfully",
      document
    });
  } catch (error) {
    if (req.file) fs.unlink(req.file.path, () => {});
    res.status(500).json({ message: error.message });
  }
};

// GET EMPLOYEE DOCUMENT LIST
exports.getEmployeeDocuments = async (req, res) => {
  try {
    const documents = await EmployeeDocument.find({
      employee: req.params.employeeId
    })
      .populate("employee", "name employeeId")
      .populate("uploadedBy", "name")
      .select("-storedName");

    res.json(documents);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DOWNLOAD DOCUMENT THROUGH AUTHENTICATED ROUTE
exports.downloadDocument = async (req, res) => {
  try {
    const document = await EmployeeDocument.findById(req.params.id);

    if (!document) {
      return res.status(404).json({
        message: "Document not found"
      });
    }

    const filePath = path.join(
      uploadDirectory,
      document.storedName
    );

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        message: "File not found on server"
      });
    }

    res.download(filePath, document.originalName);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
