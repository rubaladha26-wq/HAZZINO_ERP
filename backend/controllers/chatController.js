
const mongoose = require("mongoose");

const User = require("../models/User");
const Channel = require("../models/Channel");
const Message = require("../models/Message");
const Project = require("../models/Project");
const ProjectMember = require("../models/ProjectMember");
const Task = require("../models/Task");

const { isChannelMember } = require("../utils/chatHelpers");

// Helper: Validate MongoDB ID
const isValidId = (id) =>
  mongoose.Types.ObjectId.isValid(id);

// Helper: Check channel membership
const hasChannelAccess = (channel, userId) => {
  return channel.members.some(
    (member) => String(member._id || member) === String(userId)
  );
};


// 1. CREATE WORKSPACE CHANNEL
exports.createWorkspaceChannel = async (req, res) => {
  try {
    const { projectId } = req.body;

    if (!isValidId(projectId)) {
      return res.status(400).json({
        message: "Invalid project ID"
      });
    }

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        message: "Workspace not found"
      });
    }

    const isAdmin = ["admin", "hr_manager"].includes(
      req.user.role
    );

    const coordinator = await ProjectMember.findOne({
      project: projectId,
      user: req.user._id,
      isWorkspaceCoordinator: true
    });

    if (!isAdmin && !coordinator) {
      return res.status(403).json({
        message: "Only Admin or Workspace Coordinator can create channel"
      });
    }

    const members = await ProjectMember.find({
      project: projectId
    }).distinct("user");

    const memberIds = [
      ...new Set([
        ...members.map((id) => String(id)),
        String(req.user._id)
      ])
    ];

    const channel = await Channel.findOneAndUpdate(
      {
        project: projectId,
        type: "workspace"
      },
      {
        $set: {
          name: `${project.name} Group`,
          members: memberIds
        },
        $setOnInsert: {
          project: projectId,
          type: "workspace",
          createdBy: req.user._id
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
      message: "Workspace channel ready",
      channel
    });

  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};


// 2. CREATE OR GET DIRECT CHAT
exports.createDirectChat = async (req, res) => {
  try {
    const { userId } = req.body;

    if (!isValidId(userId)) {
      return res.status(400).json({
        message: "Invalid employee ID"
      });
    }

    if (String(userId) === String(req.user._id)) {
      return res.status(400).json({
        message: "You cannot chat with yourself"
      });
    }

    const otherUser = await User.findOne({
      _id: userId,
      isActive: true
    });

    if (!otherUser) {
      return res.status(404).json({
        message: "Active employee not found"
      });
    }

    const ids = [
      String(req.user._id),
      String(userId)
    ].sort();

    const conversationKey = ids.join("_");

    let channel;

    try {
      channel = await Channel.findOneAndUpdate(
        {
          conversationKey
        },
        {
          $setOnInsert: {
            name: "Direct Message",
            type: "direct",
            members: ids,
            conversationKey,
            createdBy: req.user._id
          }
        },
        {
          new: true,
          upsert: true,
          runValidators: true,
          setDefaultsOnInsert: true
        }
      );
    } catch (error) {
      if (error.code !== 11000) {
        throw error;
      }

      channel = await Channel.findOne({
        conversationKey
      });
    }

    return res.json(channel);

  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};


// 3. GET MY CHANNELS
exports.getMyChannels = async (req, res) => {
  try {
    const channels = await Channel.find({
      members: req.user._id
    })
      .populate("members", "name email profileImage")
      .populate("project", "name")
      .sort({ updatedAt: -1 });

    return res.json(channels);

  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};


// 4. GET CHANNEL MESSAGES
exports.getMessages = async (req, res) => {
  try {
    const { channelId } = req.params;

    if (!isValidId(channelId)) {
      return res.status(400).json({
        message: "Invalid channel ID"
      });
    }

    const allowed = await isChannelMember(
      channelId,
      req.user._id
    );

    if (!allowed) {
      return res.status(403).json({
        message: "You are not a channel member"
      });
    }

    const messages = await Message.find({
      channel: channelId
    })
      .populate("sender", "name profileImage")
      .populate("mentions", "name")
      .sort({ createdAt: 1 });

    return res.json(messages);

  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};


// 5. SEND MESSAGE
exports.sendMessage = async (req, res) => {
  try {
    const { channelId } = req.params;

    const {
      message,
      messageType = "text",
      codeLanguage = "",
      attachments = [],
      mentions = []
    } = req.body;

    if (!isValidId(channelId)) {
      return res.status(400).json({
        message: "Invalid channel ID"
      });
    }

    const channel = await Channel.findById(channelId);

    if (!channel) {
      return res.status(404).json({
        message: "Channel not found"
      });
    }

    if (!hasChannelAccess(channel, req.user._id)) {
      return res.status(403).json({
        message: "Channel access denied"
      });
    }

    if (
      channel.type === "announcement" &&
      !["admin", "hr_manager"].includes(req.user.role)
    ) {
      return res.status(403).json({
        message: "Only Admin and HR can post announcements"
      });
    }

    if (!Array.isArray(attachments) || !Array.isArray(mentions)) {
      return res.status(400).json({
        message: "Attachments and mentions must be arrays"
      });
    }

    if (
      typeof message !== "string" ||
      (
        !message.trim() &&
        attachments.length === 0
      )
    ) {
      return res.status(400).json({
        message: "Message or attachment is required"
      });
    }

    if (
      mentions.some((id) => !isValidId(id))
    ) {
      return res.status(400).json({
        message: "Invalid mention ID"
      });
    }

    const validMentions = mentions.filter((id) =>
      channel.members.some(
        (member) => String(member) === String(id)
      )
    );

    const newMessage = await Message.create({
      channel: channel._id,
      sender: req.user._id,
      message: message || "",
      messageType,
      codeLanguage,
      attachments,
      mentions: [...new Set(validMentions.map(String))]
    });

    const populatedMessage = await Message.findById(
      newMessage._id
    )
      .populate("sender", "name profileImage")
      .populate("mentions", "name");

    const io = req.app.get("io");

    if (io) {
      io.to(String(channel._id)).emit(
        "receive_message",
        populatedMessage
      );
    }

    return res.status(201).json({
      success: true,
      message: "Message sent successfully",
      data: populatedMessage
    });

  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};


// 6. CONVERT MESSAGE TO TASK
exports.convertMessageToTask = async (req, res) => {
  try {
    const { messageId } = req.params;

    const {
      title,
      dueDate,
      assignees = [],
      estimatedHours = 0
    } = req.body;

    if (!isValidId(messageId)) {
      return res.status(400).json({
        message: "Invalid message ID"
      });
    }

    if (!Array.isArray(assignees)) {
      return res.status(400).json({
        message: "Assignees must be an array"
      });
    }

    if (
      assignees.some((id) => !isValidId(id))
    ) {
      return res.status(400).json({
        message: "Invalid assignee ID"
      });
    }

    if (
      !Number.isFinite(Number(estimatedHours)) ||
      Number(estimatedHours) < 0
    ) {
      return res.status(400).json({
        message: "Invalid estimated hours"
      });
    }

    const message = await Message.findById(
      messageId
    ).populate("channel");

    if (!message) {
      return res.status(404).json({
        message: "Message not found"
      });
    }

    if (message.isConvertedToTask) {
      return res.status(400).json({
        message: "Message already converted to task"
      });
    }

    const channel = message.channel;

    if (
      !channel ||
      channel.type !== "workspace" ||
      !channel.project
    ) {
      return res.status(400).json({
        message: "Only workspace messages can become tasks"
      });
    }

    const isMember = await isChannelMember(
      channel._id,
      req.user._id
    );

    if (!isMember) {
      return res.status(403).json({
        message: "Access denied"
      });
    }

    const isAdmin = ["admin", "hr_manager"].includes(
      req.user.role
    );

    const isCoordinator = await ProjectMember.findOne({
      project: channel.project,
      user: req.user._id,
      isWorkspaceCoordinator: true
    });

    if (!isAdmin && !isCoordinator) {
      return res.status(403).json({
        message: "Only Admin, HR or Workspace Coordinator can create tasks from messages"
      });
    }

    const projectMembers = await ProjectMember.find({
      project: channel.project
    }).distinct("user");

    const validAssignees = [
      ...new Set(projectMembers.map(String))
    ];

    const invalidAssignee = assignees.some(
      (id) => !validAssignees.includes(String(id))
    );

    if (invalidAssignee) {
      return res.status(400).json({
        message: "All assignees must belong to this project"
      });
    }

    if (
      dueDate &&
      Number.isNaN(Date.parse(dueDate))
    ) {
      return res.status(400).json({
        message: "Invalid due date"
      });
    }

    const task = await Task.create({
      project: channel.project,
      title: title?.trim() || message.message.slice(0, 100),
      description: message.message,
      dueDate: dueDate || undefined,
      assignees,
      estimatedHours: Number(estimatedHours),
      basePriority: "Low"
    });

    message.isConvertedToTask = true;
    message.convertedTask = task._id;

    await message.save();

    return res.status(201).json({
      success: true,
      message: "Chat message converted to task",
      task
    });

  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};


// 7. CREATE COMPANY ANNOUNCEMENT CHANNEL
exports.createAnnouncementChannel = async (req, res) => {
  try {
    if (
      !["admin", "hr_manager"].includes(req.user.role)
    ) {
      return res.status(403).json({
        message: "Only Admin or HR can create announcements"
      });
    }

    const users = await User.find({
      isActive: true
    }).select("_id");

    const memberIds = users.map(
      (user) => user._id
    );

    let channel = await Channel.findOne({
      type: "announcement"
    });

    if (!channel) {
      channel = await Channel.create({
        name: "Company Announcements",
        type: "announcement",
        members: memberIds,
        createdBy: req.user._id
      });
    } else {
      channel.name = "Company Announcements";
      channel.members = memberIds;
      await channel.save();
    }

    return res.status(200).json({
      success: true,
      message: "Announcement channel ready",
      channel
    });

  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};
