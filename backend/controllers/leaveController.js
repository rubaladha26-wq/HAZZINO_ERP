const mongoose = require("mongoose");

const LeavePolicy = require("../models/LeavePolicy");
const CompanyHoliday = require("../models/CompanyHoliday");
const LeaveRequest = require("../models/LeaveRequest");
const Notification = require("../models/Notification");
const Task = require("../models/Task");
const ProjectMember = require("../models/ProjectMember");
const User = require("../models/User");

const { calculateLeaveDays } = require("../utils/leaveCalculator");
const sendEmail = require("../utils/sendEmail");

// --------------------------------------------------
// COMMON HELPERS
// --------------------------------------------------

const isValidDate = (value) => {
  return value && !Number.isNaN(new Date(value).getTime());
};

const getStartOfDay = (value) => {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
};

const getEndOfDay = (value) => {
  const date = new Date(value);
  date.setHours(23, 59, 59, 999);
  return date;
};

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const getLeaveDaysForRange = async (startDate, endDate, leaveType) => {
  return Number(
    await calculateLeaveDays(startDate, endDate, leaveType || "Full Day")
  );
};

const getYearlyLeaveDays = async (request, year) => {
  const yearStart = new Date(year, 0, 1);
  const yearEnd = new Date(year, 11, 31, 23, 59, 59, 999);

  const rangeStart =
    new Date(request.startDate) > yearStart
      ? new Date(request.startDate)
      : yearStart;

  const rangeEnd =
    new Date(request.endDate) < yearEnd
      ? new Date(request.endDate)
      : yearEnd;

  if (rangeStart > rangeEnd) return 0;

  return getLeaveDaysForRange(
    rangeStart,
    rangeEnd,
    request.leaveType
  );
};

// --------------------------------------------------
// 1. CREATE OR UPDATE LEAVE POLICY - HR ONLY
// --------------------------------------------------

exports.saveLeavePolicy = async (req, res) => {
  try {
    const {
      category,
      annualQuota,
      carryForwardAllowed = false,
      maxCarryForward = 0
    } = req.body;

    if (!category || typeof category !== "string") {
      return res.status(400).json({
        message: "Leave category is required"
      });
    }

    if (
      annualQuota === undefined ||
      !Number.isFinite(Number(annualQuota)) ||
      Number(annualQuota) < 0
    ) {
      return res.status(400).json({
        message: "Valid annual quota is required"
      });
    }

    if (
      !Number.isFinite(Number(maxCarryForward)) ||
      Number(maxCarryForward) < 0
    ) {
      return res.status(400).json({
        message: "Valid maximum carry forward value is required"
      });
    }

    const policy = await LeavePolicy.findOneAndUpdate(
      { category: category.trim() },
      {
        $set: {
          category: category.trim(),
          annualQuota: Number(annualQuota),
          carryForwardAllowed: Boolean(carryForwardAllowed),
          maxCarryForward: Number(maxCarryForward)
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
      message: "Leave policy saved successfully",
      policy
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};

// --------------------------------------------------
// 2. GET ACTIVE LEAVE POLICIES
// --------------------------------------------------

exports.getLeavePolicies = async (req, res) => {
  try {
    const policies = await LeavePolicy.find({
      isActive: true
    }).sort({ category: 1 });

    return res.status(200).json(policies);
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};

// --------------------------------------------------
// 3. ADD COMPANY HOLIDAY - HR ONLY
// --------------------------------------------------

exports.addHoliday = async (req, res) => {
  try {
    const { name, date, description } = req.body;

    if (!name || !name.trim() || !isValidDate(date)) {
      return res.status(400).json({
        message: "Valid holiday name and date are required"
      });
    }

    const holidayDate = getStartOfDay(date);

    const existingHoliday = await CompanyHoliday.findOne({
      date: {
        $gte: holidayDate,
        $lt: getEndOfDay(date)
      }
    });

    if (existingHoliday) {
      return res.status(400).json({
        message: "A holiday already exists on this date"
      });
    }

    const holiday = await CompanyHoliday.create({
      name: name.trim(),
      date: holidayDate,
      description: description || "",
      createdBy: req.user._id
    });

    return res.status(201).json({
      message: "Company holiday added successfully",
      holiday
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};

// --------------------------------------------------
// 4. GET COMPANY HOLIDAYS
// --------------------------------------------------

exports.getHolidays = async (req, res) => {
  try {
    const holidays = await CompanyHoliday.find().sort({
      date: 1
    });

    return res.status(200).json(holidays);
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};

// --------------------------------------------------
// 5. GET EMPLOYEE LEAVE BALANCE
// --------------------------------------------------

exports.getLeaveBalance = async (req, res) => {
  try {
    const year = Number(req.query.year) || new Date().getFullYear();

    if (!Number.isInteger(year) || year < 2000 || year > 2100) {
      return res.status(400).json({
        message: "Invalid year"
      });
    }

    const policies = await LeavePolicy.find({
      isActive: true
    });

    const yearStart = new Date(year, 0, 1);
    const yearEnd = new Date(year, 11, 31, 23, 59, 59, 999);

    const requests = await LeaveRequest.find({
      employee: req.user._id,
      status: { $in: ["Pending", "Approved"] },
      startDate: { $lte: yearEnd },
      endDate: { $gte: yearStart }
    });

    const balance = await Promise.all(
      policies.map(async (policy) => {
        const categoryRequests = requests.filter(
          (request) => request.category === policy.category
        );

        let used = 0;

        for (const request of categoryRequests) {
          used += await getYearlyLeaveDays(request, year);
        }

        return {
          category: policy.category,
          annualQuota: policy.annualQuota,
          used,
          remaining:
            policy.category === "Unpaid"
              ? null
              : Math.max(0, policy.annualQuota - used),
          carryForwardAllowed: policy.carryForwardAllowed,
          maxCarryForward: policy.maxCarryForward
        };
      })
    );

    return res.status(200).json(balance);
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};

// --------------------------------------------------
// 6. GET TASKS FOR HANDOVER
// --------------------------------------------------

exports.getHandoverTasks = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    if (!isValidDate(startDate) || !isValidDate(endDate)) {
      return res.status(400).json({
        message: "Valid startDate and endDate are required"
      });
    }

    const start = getStartOfDay(startDate);
    const end = getEndOfDay(endDate);

    if (start > end) {
      return res.status(400).json({
        message: "End date must be after start date"
      });
    }

    const tasks = await Task.find({
      assignees: req.user._id,
      status: { $nin: ["Done"] },
      dueDate: {
        $gte: start,
        $lte: end
      }
    })
      .populate("project", "name")
      .select("title status dueDate project assignees");

    return res.status(200).json(tasks);
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};

// --------------------------------------------------
// 7. APPLY FOR LEAVE
// --------------------------------------------------

exports.applyLeave = async (req, res) => {
  try {
    const {
      category,
      startDate,
      endDate,
      leaveType = "Full Day",
      reason,
      handovers = []
    } = req.body;

    if (!category || !startDate || !endDate || !reason?.trim()) {
      return res.status(400).json({
        message: "Category, dates and reason are required"
      });
    }

    if (!isValidDate(startDate) || !isValidDate(endDate)) {
      return res.status(400).json({
        message: "Invalid leave dates"
      });
    }

    if (!["Full Day", "Half Day"].includes(leaveType)) {
      return res.status(400).json({
        message: "Leave type must be Full Day or Half Day"
      });
    }

    const start = getStartOfDay(startDate);
    const end = getEndOfDay(endDate);

    if (start > end) {
      return res.status(400).json({
        message: "End date must be after start date"
      });
    }

    if (
      leaveType === "Half Day" &&
      start.toDateString() !== end.toDateString()
    ) {
      return res.status(400).json({
        message: "Half-day leave must be for a single date"
      });
    }

    if (!Array.isArray(handovers)) {
      return res.status(400).json({
        message: "Handovers must be an array"
      });
    }

    const policy = await LeavePolicy.findOne({
      category,
      isActive: true
    });

    if (!policy) {
      return res.status(400).json({
        message: "Invalid or inactive leave category"
      });
    }

    const totalDays = await getLeaveDaysForRange(
      start,
      end,
      leaveType
    );

    if (!Number.isFinite(totalDays) || totalDays <= 0) {
      return res.status(400).json({
        message: "Selected dates contain no working days"
      });
    }

    // Check overlapping pending or approved leave.
    const overlap = await LeaveRequest.findOne({
      employee: req.user._id,
      status: { $in: ["Pending", "Approved"] },
      startDate: { $lte: end },
      endDate: { $gte: start }
    });

    if (overlap) {
      return res.status(400).json({
        message: "You already have a leave request during these dates"
      });
    }

    // Check yearly leave balance.
    if (category !== "Unpaid") {
      const firstYear = start.getFullYear();
      const lastYear = end.getFullYear();

      for (let year = firstYear; year <= lastYear; year++) {
        const yearStart = new Date(year, 0, 1);
        const yearEnd = new Date(year, 11, 31, 23, 59, 59, 999);

        const existingRequests = await LeaveRequest.find({
          employee: req.user._id,
          category,
          status: { $in: ["Pending", "Approved"] },
          startDate: { $lte: yearEnd },
          endDate: { $gte: yearStart }
        });

        let usedDays = 0;

        for (const request of existingRequests) {
          usedDays += await getYearlyLeaveDays(request, year);
        }

        const requestedDays = await getYearlyLeaveDays(
          {
            startDate: start,
            endDate: end,
            leaveType
          },
          year
        );

        const available = Math.max(
          0,
          Number(policy.annualQuota) - usedDays
        );

        if (requestedDays > available) {
          return res.status(400).json({
            message: `Insufficient leave balance for ${year}`,
            year,
            available,
            requested: requestedDays
          });
        }
      }
    }

    // Find active tasks due during leave.
    const activeTasks = await Task.find({
      assignees: req.user._id,
      status: { $nin: ["Done"] },
      dueDate: {
        $gte: start,
        $lte: end
      }
    });

    // Validate handover task IDs.
    for (const item of handovers) {
      if (
        !item.task ||
        !item.backupEmployee ||
        !isValidObjectId(item.task) ||
        !isValidObjectId(item.backupEmployee)
      ) {
        return res.status(400).json({
          message: "Each handover needs a valid task and backup employee"
        });
      }
    }

    const handoverTaskIds = handovers.map((item) =>
      String(item.task)
    );

    if (new Set(handoverTaskIds).size !== handoverTaskIds.length) {
      return res.status(400).json({
        message: "Duplicate handover tasks are not allowed"
      });
    }

    // Every active task due during leave must have a backup.
    for (const task of activeTasks) {
      const handover = handovers.find(
        (item) => String(item.task) === String(task._id)
      );

      if (!handover) {
        return res.status(400).json({
          message: `Please assign a backup for task: ${task.title}`
        });
      }

      if (String(handover.backupEmployee) === String(req.user._id)) {
        return res.status(400).json({
          message: "You cannot assign yourself as backup"
        });
      }

      const backupUser = await User.findOne({
        _id: handover.backupEmployee,
        isActive: true
      });

      if (!backupUser) {
        return res.status(400).json({
          message: "Backup employee is invalid or inactive"
        });
      }

      const isProjectMember = await ProjectMember.findOne({
        project: task.project,
        user: handover.backupEmployee
      });

      if (!isProjectMember) {
        return res.status(400).json({
          message: `Backup employee must be a member of the task workspace: ${task.title}`
        });
      }
    }

    // Do not accept handovers for unrelated tasks.
    const activeTaskIds = activeTasks.map((task) =>
      String(task._id)
    );

    const invalidHandover = handoverTaskIds.some(
      (taskId) => !activeTaskIds.includes(taskId)
    );

    if (invalidHandover) {
      return res.status(400).json({
        message: "Handover contains a task that is not due during this leave"
      });
    }

    const leave = await LeaveRequest.create({
      employee: req.user._id,
      category,
      startDate: start,
      endDate: end,
      leaveType,
      totalDays,
      reason: reason.trim(),
      handovers: handovers.map((item) => ({
        task: item.task,
        backupEmployee: item.backupEmployee
      }))
    });

    // Notify HR users.
    const hrUsers = await User.find({
      role: "hr_manager",
      isActive: true
    }).select("_id email name");

    if (hrUsers.length > 0) {
      await Notification.insertMany(
        hrUsers.map((hr) => ({
          recipient: hr._id,
          title: "New Leave Request",
          message: `${req.user.name} submitted a ${category} leave request.`,
          type: "Leave",
          relatedId: leave._id
        }))
      );

      // Send emails without failing the leave request.
      for (const hr of hrUsers) {
        if (hr.email) {
          try {
            await sendEmail(
              hr.email,
              "New Leave Request",
              `${req.user.name} submitted a leave request. Please review it in HAZZINO ERP.`
            );
          } catch (emailError) {
            console.error("HR email failed:", emailError.message);
          }
        }
      }
    }

    return res.status(201).json({
      message: "Leave request submitted successfully",
      leave
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};

// --------------------------------------------------
// 8. HR - GET PENDING LEAVES
// --------------------------------------------------

exports.getPendingLeaves = async (req, res) => {
  try {
    const leaves = await LeaveRequest.find({
      status: "Pending"
    })
      .populate("employee", "name email employeeId department")
      .populate("handovers.task", "title dueDate")
      .populate("handovers.backupEmployee", "name employeeId")
      .sort({ createdAt: 1 });

    return res.status(200).json(leaves);
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};

// --------------------------------------------------
// 9. HR - APPROVE OR REJECT LEAVE
// --------------------------------------------------

exports.reviewLeave = async (req, res) => {
  try {
    const { status, remarks = "" } = req.body;
    const { leaveId } = req.params;

    if (!isValidObjectId(leaveId)) {
      return res.status(400).json({
        message: "Invalid leave request ID"
      });
    }

    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({
        message: "Status must be Approved or Rejected"
      });
    }

    const leave = await LeaveRequest.findById(leaveId).populate(
      "employee",
      "name email"
    );

    if (!leave) {
      return res.status(404).json({
        message: "Leave request not found"
      });
    }

    if (leave.status !== "Pending") {
      return res.status(400).json({
        message: "This request has already been reviewed"
      });
    }

    if (status === "Approved") {
      const conflict = await LeaveRequest.findOne({
        _id: { $ne: leave._id },
        employee: leave.employee._id,
        status: "Approved",
        startDate: { $lte: leave.endDate },
        endDate: { $gte: leave.startDate }
      });

      if (conflict) {
        return res.status(400).json({
          message: "Employee already has approved leave during these dates"
        });
      }
    }

    leave.status = status;
    leave.remarks = remarks;
    leave.reviewedBy = req.user._id;
    leave.reviewedAt = new Date();

    await leave.save();

    await Notification.create({
      recipient: leave.employee._id,
      title: `Leave ${status}`,
      message: `Your leave request has been ${status.toLowerCase()}. ${remarks}`,
      type: "Leave",
      relatedId: leave._id
    });

    if (leave.employee.email) {
      try {
        await sendEmail(
          leave.employee.email,
          `Leave Request ${status}`,
          `Your leave request has been ${status.toLowerCase()}. Remarks: ${remarks}`
        );
      } catch (emailError) {
        console.error("Employee email failed:", emailError.message);
      }
    }

    return res.status(200).json({
      message: `Leave ${status.toLowerCase()} successfully`,
      leave
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};

// --------------------------------------------------
// 10. EMPLOYEE - GET MY LEAVES
// --------------------------------------------------

exports.getMyLeaves = async (req, res) => {
  try {
    const leaves = await LeaveRequest.find({
      employee: req.user._id
    }).sort({ createdAt: -1 });

    return res.status(200).json(leaves);
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};

// --------------------------------------------------
// 11. GET APPROVED LEAVE CALENDAR
// --------------------------------------------------

exports.getLeaveCalendar = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const filter = {
      status: "Approved"
    };

    if (startDate || endDate) {
      if (!isValidDate(startDate) || !isValidDate(endDate)) {
        return res.status(400).json({
          message: "Both valid startDate and endDate are required"
        });
      }

      const start = getStartOfDay(startDate);
      const end = getEndOfDay(endDate);

      if (start > end) {
        return res.status(400).json({
          message: "End date must be after start date"
        });
      }

      filter.startDate = { $lte: end };
      filter.endDate = { $gte: start };
    }

    const leaves = await LeaveRequest.find(filter)
      .populate("employee", "name employeeId department")
      .select("employee category startDate endDate leaveType status");

    return res.status(200).json(leaves);
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};

// --------------------------------------------------
// 12. CHECK EMPLOYEE AVAILABILITY
// --------------------------------------------------

exports.checkEmployeeAvailability = async (req, res) => {
  try {
    const { employeeId, date } = req.query;

    if (!employeeId || !date) {
      return res.status(400).json({
        message: "employeeId and date are required"
      });
    }

    if (!isValidObjectId(employeeId)) {
      return res.status(400).json({
        message: "Invalid employee ID"
      });
    }

    if (!isValidDate(date)) {
      return res.status(400).json({
        message: "Invalid date"
      });
    }

    const dayStart = getStartOfDay(date);
    const dayEnd = getEndOfDay(date);

    const leave = await LeaveRequest.findOne({
      employee: employeeId,
      status: "Approved",
      startDate: { $lte: dayEnd },
      endDate: { $gte: dayStart }
    }).populate("employee", "name employeeId");

    return res.status(200).json({
      onLeave: Boolean(leave),
      employee: leave?.employee || null,
      leaveCategory: leave?.category || null
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};

// --------------------------------------------------
// 13. GET MY NOTIFICATIONS
// --------------------------------------------------

exports.getMyNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      recipient: req.user._id
    }).sort({ createdAt: -1 });

    return res.status(200).json(notifications);
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};

// --------------------------------------------------
// 14. MARK NOTIFICATION AS READ
// --------------------------------------------------

exports.markNotificationRead = async (req, res) => {
  try {
    const { notificationId } = req.params;

    if (!isValidObjectId(notificationId)) {
      return res.status(400).json({
        message: "Invalid notification ID"
      });
    }

    const notification = await Notification.findOneAndUpdate(
      {
        _id: notificationId,
        recipient: req.user._id
      },
      {
        $set: { isRead: true }
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!notification) {
      return res.status(404).json({
        message: "Notification not found"
      });
    }

    return res.status(200).json({
      message: "Notification marked as read",
      notification
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};