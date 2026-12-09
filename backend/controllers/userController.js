
const User = require("../models/User");
const AuditLog = require("../models/AuditLog");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const sendEmail = require("../utils/sendEmail");

// CREATE USER
exports.createUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      department,
      designation,
      employeeId,
      phone
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters"
      });
    }

    const exists = await User.findOne({
      email: email.toLowerCase()
    });

    if (exists) {
      return res.status(400).json({
        message: "Email already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || "employee",
      department,
      designation,
      employeeId,
      phone
    });

    await AuditLog.create({
      performedBy: req.user._id,
      action: "USER_CREATED",
      targetUser: user._id,
      details: `Created account for ${user.name}`,
      ipAddress: req.ip
    });

    res.status(201).json({
      message: "User created successfully",
      user
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// GET ALL USERS
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    res.json({
      count: users.length,
      users
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// GET SINGLE USER
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.json(user);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// UPDATE USER
exports.updateUser = async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "email",
      "role",
      "department",
      "designation",
      "employeeId",
      "phone"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.email) {
      updates.email = updates.email.toLowerCase();
    }

    if (
      updates.role &&
      !["admin", "hr_manager", "employee"].includes(updates.role)
    ) {
      return res.status(400).json({
        message: "Invalid role"
      });
    }

    if (updates.email) {
      const duplicate = await User.findOne({
        email: updates.email,
        _id: { $ne: req.params.id }
      });

      if (duplicate) {
        return res.status(400).json({
          message: "Email already exists"
        });
      }
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true
      }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    await AuditLog.create({
      performedBy: req.user._id,
      action: "USER_UPDATED",
      targetUser: user._id,
      details: `Updated account for ${user.name}`,
      ipAddress: req.ip
    });

    res.json({
      message: "User updated successfully",
      user
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// DEACTIVATE USER
exports.deactivateUser = async (req, res) => {
  try {
    if (String(req.user._id) === req.params.id) {
      return res.status(400).json({
        message: "You cannot deactivate your own account"
      });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    user.isActive = false;
    user.tokenVersion += 1;

    await user.save();

    await AuditLog.create({
      performedBy: req.user._id,
      action: "USER_DEACTIVATED",
      targetUser: user._id,
      details: `Deactivated account for ${user.name}`,
      ipAddress: req.ip
    });

    res.json({
      message: "User deactivated successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// VIEW OWN PROFILE
exports.getMyProfile = async (req, res) => {
  res.json({
    user: req.user
  });
};

// VIEW AUDIT LOGS - ADMIN ONLY
exports.getAuditLogs = async (req, res) => {
  try {
    const logs = await AuditLog.find()
      .populate("performedBy", "name email role")
      .populate("targetUser", "name email")
      .sort({ createdAt: -1 });

    res.json(logs);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};
