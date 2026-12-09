
const mongoose = require("mongoose");

const Meeting = require("../models/Meeting");
const LeaveRequest = require("../models/LeaveRequest");
const ProjectMember = require("../models/ProjectMember");
const Task = require("../models/Task");
const Notification = require("../models/Notification");
const User = require("../models/User");
const Project = require("../models/Project");

// --------------------------------------------------
// COMMON VALIDATION
// --------------------------------------------------

const isValidObjectId = (id) =>
  mongoose.Types.ObjectId.isValid(id);

const isValidDate = (date) =>
  date && !Number.isNaN(new Date(date).getTime());

// --------------------------------------------------
// 1. CREATE MEETING
// --------------------------------------------------

exports.createMeeting = async (req, res) => {
  try {
    const {
      title,
      description = "",
      agenda = "",
      participants = [],
      project,
      startTime,
      endTime,
      meetingLink = "",
      recurrence = "None"
    } = req.body;

    if (!title || !title.trim() || !startTime || !endTime) {
      return res.status(400).json({
        message: "Title, start time and end time are required"
      });
    }

    if (!Array.isArray(participants)) {
      return res.status(400).json({
        message: "Participants must be an array"
      });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (
      !isValidDate(startTime) ||
      !isValidDate(endTime) ||
      start <= new Date() ||
      end <= start
    ) {
      return res.status(400).json({
        message: "Please provide valid future meeting dates"
      });
    }

    // Validate participant IDs.
    const allParticipants = [
      ...participants.map(String),
      String(req.user._id)
    ];

    if (!allParticipants.every(isValidObjectId)) {
      return res.status(400).json({
        message: "One or more participant IDs are invalid"
      });
    }

    const uniqueParticipants = [...new Set(allParticipants)];

    // Validate active users.
    const users = await User.find({
      _id: { $in: uniqueParticipants },
      isActive: true
    }).select("_id");

    if (users.length !== uniqueParticipants.length) {
      return res.status(400).json({
        message: "One or more participants are invalid or inactive"
      });
    }

    // Validate project if supplied.
    if (project) {
      if (!isValidObjectId(project)) {
        return res.status(400).json({
          message: "Invalid project ID"
        });
      }

      const existingProject = await Project.findById(project);

      if (!existingProject) {
        return res.status(404).json({
          message: "Project not found"
        });
      }
    }

    // Check approved leave conflicts.
    const leaveConflicts = await LeaveRequest.find({
      employee: { $in: uniqueParticipants },
      status: "Approved",
      startDate: { $lte: end },
      endDate: { $gte: start }
    }).populate("employee", "name email");

    // Check overlapping scheduled meetings.
    const meetingConflicts = await Meeting.find({
      status: "Scheduled",
      participants: { $in: uniqueParticipants },
      startTime: { $lt: end },
      endTime: { $gt: start }
    }).populate("participants", "name email");

    // Create meeting.
    const meeting = await Meeting.create({
      title: title.trim(),
      description,
      agenda,
      participants: uniqueParticipants,
      project: project || null,
      organizer: req.user._id,
      startTime: start,
      endTime: end,
      meetingLink,
      recurrence
    });

    // Notify participants except organizer.
    const notificationRecipients = uniqueParticipants.filter(
      (id) => id !== String(req.user._id)
    );

    if (notificationRecipients.length > 0) {
      await Notification.insertMany(
        notificationRecipients.map((id) => ({
          recipient: id,
          title: "New Meeting Invitation",
          message: `You have been invited to ${title}`,
          type: "System",
          relatedId: meeting._id
        }))
      );
    }

    return res.status(201).json({
      message: "Meeting scheduled successfully",
      meeting,
      warnings: {
        leaveConflicts: leaveConflicts.map((item) => ({
          employee: item.employee,
          startDate: item.startDate,
          endDate: item.endDate
        })),
        meetingConflicts: meetingConflicts.map((item) => ({
          meetingId: item._id,
          title: item.title,
          participants: item.participants
        }))
      }
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};

// --------------------------------------------------
// 2. GET MY MEETINGS
// --------------------------------------------------

exports.getMyMeetings = async (req, res) => {
  try {
    const meetings = await Meeting.find({
      participants: req.user._id,
      status: { $ne: "Cancelled" }
    })
      .populate("organizer", "name email")
      .populate("participants", "name email")
      .populate("project", "name")
      .sort({ startTime: 1 });

    return res.status(200).json(meetings);
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};

// --------------------------------------------------
// 3. UPDATE MINUTES OF MEETING
// --------------------------------------------------

exports.updateMinutes = async (req, res) => {
  try {
    const { minutesOfMeeting } = req.body;
    const { meetingId } = req.params;

    if (!isValidObjectId(meetingId)) {
      return res.status(400).json({
        message: "Invalid meeting ID"
      });
    }

    if (
      typeof minutesOfMeeting !== "string" ||
      !minutesOfMeeting.trim()
    ) {
      return res.status(400).json({
        message: "Meeting minutes are required"
      });
    }

    const meeting = await Meeting.findOneAndUpdate(
      {
        _id: meetingId,
        participants: req.user._id
      },
      {
        $set: {
          minutesOfMeeting: minutesOfMeeting.trim()
        }
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!meeting) {
      return res.status(404).json({
        message: "Meeting not found or access denied"
      });
    }

    return res.status(200).json({
      message: "Meeting minutes saved successfully",
      meeting
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};

// --------------------------------------------------
// 4. ADD ACTION ITEM TO MOM
// --------------------------------------------------

exports.addActionItem = async (req, res) => {
  try {
    const { title, assignedTo, dueDate } = req.body;
    const { meetingId } = req.params;

    if (!isValidObjectId(meetingId)) {
      return res.status(400).json({
        message: "Invalid meeting ID"
      });
    }

    if (!title || !title.trim()) {
      return res.status(400).json({
        message: "Action item title is required"
      });
    }

    if (assignedTo && !isValidObjectId(assignedTo)) {
      return res.status(400).json({
        message: "Invalid assigned employee ID"
      });
    }

    if (dueDate && !isValidDate(dueDate)) {
      return res.status(400).json({
        message: "Invalid due date"
      });
    }

    const meeting = await Meeting.findOne({
      _id: meetingId,
      participants: req.user._id
    });

    if (!meeting) {
      return res.status(404).json({
        message: "Meeting not found or access denied"
      });
    }

    if (assignedTo) {
      const employee = await User.findOne({
        _id: assignedTo,
        isActive: true
      });

      if (!employee) {
        return res.status(400).json({
          message: "Assigned employee is invalid or inactive"
        });
      }
    }

    meeting.actionItems.push({
      title: title.trim(),
      assignedTo: assignedTo || null,
      dueDate: dueDate ? new Date(dueDate) : null
    });

    await meeting.save();

    return res.status(201).json({
      message: "Action item added successfully",
      meeting
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};

// --------------------------------------------------
// 5. CONVERT ACTION ITEM TO TASK
// --------------------------------------------------

exports.convertActionToTask = async (req, res) => {
  try {
    const { projectId } = req.body;
    const { meetingId, actionItemId } = req.params;

    if (
      !isValidObjectId(meetingId) ||
      !isValidObjectId(actionItemId) ||
      !isValidObjectId(projectId)
    ) {
      return res.status(400).json({
        message: "Invalid meeting, action item or project ID"
      });
    }

    const meeting = await Meeting.findOne({
      _id: meetingId,
      participants: req.user._id
    });

    if (!meeting) {
      return res.status(404).json({
        message: "Meeting not found or access denied"
      });
    }

    const item = meeting.actionItems.id(actionItemId);

    if (!item) {
      return res.status(404).json({
        message: "Action item not found"
      });
    }

    if (item.convertedTask) {
      return res.status(400).json({
        message: "This action item is already converted to a task"
      });
    }

    if (!item.dueDate || !isValidDate(item.dueDate)) {
      return res.status(400).json({
        message: "Set a valid due date before converting this action item"
      });
    }

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        message: "Workspace not found"
      });
    }

    const isAdmin = ["admin", "hr_manager"].includes(req.user.role);

    const membership = await ProjectMember.findOne({
      project: projectId,
      user: req.user._id
    });

    if (!isAdmin && !membership?.isWorkspaceCoordinator) {
      return res.status(403).json({
        message: "Only Admin or Workspace Coordinator can create this task"
      });
    }

    const assignees = item.assignedTo
      ? [item.assignedTo]
      : [];

    if (item.assignedTo) {
      const assignedMember = await ProjectMember.findOne({
        project: projectId,
        user: item.assignedTo
      });

      if (!assignedMember) {
        return res.status(400).json({
          message: "Assignee must belong to this workspace"
        });
      }
    }

    const task = await Task.create({
      project: projectId,
      title: item.title,
      description: `Meeting action item from: ${meeting.title}`,
      dueDate: item.dueDate,
      assignees,
      basePriority: "Low"
    });

    item.convertedTask = task._id;

    await meeting.save();

    return res.status(201).json({
      message: "Action item converted to task successfully",
      task,
      meeting
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};
