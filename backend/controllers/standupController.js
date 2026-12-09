const mongoose = require("mongoose");

const StandupResponse = require("../models/StandupResponse");
const ProjectMember = require("../models/ProjectMember");
const Channel = require("../models/Channel");
const Message = require("../models/Message");

const dayStart = (value = new Date()) => {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
};

const isValidDate = (value) => {
  return !Number.isNaN(new Date(value).getTime());
};

// EMPLOYEE: SUBMIT STANDUP
exports.submitStandup = async (req, res) => {
  try {
    const {
      projectId,
      yesterdayProgress,
      todayPlan,
      blockers = ""
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        message: "Invalid project ID"
      });
    }

    if (
      typeof yesterdayProgress !== "string" ||
      !yesterdayProgress.trim() ||
      typeof todayPlan !== "string" ||
      !todayPlan.trim() ||
      typeof blockers !== "string"
    ) {
      return res.status(400).json({
        message: "Project, yesterday progress and today's plan are required"
      });
    }

    const membership = await ProjectMember.findOne({
      project: projectId,
      user: req.user._id
    });

    if (!membership) {
      return res.status(403).json({
        message: "You are not a member of this project"
      });
    }

    const channel = await Channel.findOne({
      project: projectId,
      type: "workspace"
    });

    if (!channel) {
      return res.status(404).json({
        message: "Workspace channel not found"
      });
    }

    const reportDate = dayStart();

    const response = await StandupResponse.findOneAndUpdate(
      {
        employee: req.user._id,
        project: projectId,
        reportDate
      },
      {
        $set: {
          channel: channel._id,
          yesterdayProgress: yesterdayProgress.trim(),
          todayPlan: todayPlan.trim(),
          blockers: blockers.trim()
        },
        $setOnInsert: {
          employee: req.user._id,
          project: projectId,
          reportDate
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    return res.status(200).json({
      message: "Standup submitted successfully",
      response
    });

  } catch (error) {
    console.error("Submit Standup Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Standup already submitted"
      });
    }

    return res.status(500).json({
      message: "Failed to submit standup"
    });
  }
};

// EMPLOYEE: VIEW MY STANDUP HISTORY
exports.getMyStandups = async (req, res) => {
  try {
    const responses = await StandupResponse.find({
      employee: req.user._id
    })
      .populate("project", "name")
      .sort({ reportDate: -1 });

    return res.status(200).json({
      count: responses.length,
      responses
    });

  } catch (error) {
    console.error("Get Standups Error:", error);

    return res.status(500).json({
      message: "Failed to fetch standup history"
    });
  }
};

// ADMIN / HR: PROJECT STANDUP SUMMARY
exports.getProjectStandupSummary = async (req, res) => {
  try {
    const { projectId, date } = req.query;

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        message: "Invalid project ID"
      });
    }

    const privileged = ["admin", "hr_manager"].includes(req.user.role);

    if (!privileged) {
      return res.status(403).json({
        message: "Only Admin or HR can view project standup summary"
      });
    }

    if (date && !isValidDate(date)) {
      return res.status(400).json({
        message: "Invalid report date"
      });
    }

    const reportDate = dayStart(date || new Date());

    const responses = await StandupResponse.find({
      project: projectId,
      reportDate
    })
      .populate("employee", "name employeeId department")
      .sort({ submittedAt: 1 });

    return res.status(200).json({
      projectId,
      reportDate,
      submittedCount: responses.length,
      responses
    });

  } catch (error) {
    console.error("Project Standup Summary Error:", error);

    return res.status(500).json({
      message: "Failed to fetch project standup summary"
    });
  }
};

// BOT: POST MORNING PROMPT
exports.postStandupPrompt = async (projectId) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      throw new Error("Invalid project ID");
    }

    const channel = await Channel.findOne({
      project: projectId,
      type: "workspace"
    });

    if (!channel) {
      return null;
    }

    const today = dayStart();

    // Avoid duplicate prompt for the same channel and day.
    const existingPrompt = await Message.findOne({
      channel: channel._id,
      messageType: "standup_prompt",
      createdAt: {
        $gte: today,
        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
      }
    });

    if (existingPrompt) {
      return existingPrompt;
    }

    const message = await Message.create({
      channel: channel._id,
      sender: null,
      message:
        "🌅 Daily Standup\n\n" +
        "1. What did you complete yesterday?\n" +
        "2. What will you work on today?\n" +
        "3. Are there any blockers?",
      messageType: "standup_prompt"
    });

    return message;

  } catch (error) {
    console.error("Standup Prompt Error:", error);
    throw error;
  }
};