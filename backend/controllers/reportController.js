
const mongoose = require("mongoose");

const DailyStatusReport = require("../models/DailyStatusReport");
const Task = require("../models/Task");
const Project = require("../models/Project");
const User = require("../models/User");
const Attendance = require("../models/Attendance");
const Leave = require("../models/Leave");
const TimeEntry = require("../models/TimeEntry");

const startOfDay = (value = new Date()) => {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
};

const endOfDay = (value = new Date()) => {
  const date = startOfDay(value);
  date.setDate(date.getDate() + 1);
  return date;
};

// EMPLOYEE: GET AUTOMATIC DSR DRAFT
exports.getDSRDraft = async (req, res) => {
  try {
    const reportDate = startOfDay(req.query.date || new Date());
    const nextDay = endOfDay(reportDate);

    let report = await DailyStatusReport.findOne({
      employee: req.user._id,
      reportDate
    });

    if (report && report.status === "Submitted") {
      return res.json(report);
    }

    const tasks = await Task.find({
      assignees: req.user._id,
      updatedAt: { $gte: reportDate, $lt: nextDay }
    }).select("title status project");

    const completed = tasks.filter(
      task => task.status === "Done"
    );

    const ongoing = tasks.filter(
      task => task.status !== "Done"
    );

    const completedTasks = completed.map(task => ({
      task: task._id,
      title: task.title
    }));

    const ongoingTasks = ongoing.map(task => ({
      task: task._id,
      title: task.title
    }));

    if (!report) {
      report = await DailyStatusReport.create({
        employee: req.user._id,
        reportDate,
        completedTasks,
        ongoingTasks
      });
    } else {
      report.completedTasks = completedTasks;
      report.ongoingTasks = ongoingTasks;
      await report.save();
    }

    res.json(report);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// EMPLOYEE: SUBMIT DSR
exports.submitDSR = async (req, res) => {
  try {
    const reportDate = startOfDay(req.body.reportDate || new Date());

    let report = await DailyStatusReport.findOne({
      employee: req.user._id,
      reportDate
    });

    if (!report) {
      return res.status(404).json({
        message: "DSR draft not found. Load the draft first."
      });
    }

    if (report.status === "Submitted") {
      return res.status(400).json({
        message: "DSR already submitted for this date"
      });
    }

    report.summary = req.body.summary || "";
    report.blockers = req.body.blockers || "";
    report.plannedNext = req.body.plannedNext || "";

    // Employee can edit the task lists in their own draft,
    // but every selected task must belong to that employee.
    const allowedTaskIds = await Task.find({
      assignees: req.user._id,
      updatedAt: {
        $gte: reportDate,
        $lt: endOfDay(reportDate)
      }
    }).distinct("_id");

    const allowedIds = new Set(allowedTaskIds.map(String));

    const validateTasks = (items = []) =>
      items.filter(item => allowedIds.has(String(item.task)));

    report.completedTasks = validateTasks(
      req.body.completedTasks || report.completedTasks
    );

    report.ongoingTasks = validateTasks(
      req.body.ongoingTasks || report.ongoingTasks
    );

    report.status = "Submitted";
    report.submittedAt = new Date();

    await report.save();

    res.json({
      message: "Daily Status Report submitted successfully",
      report
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// EMPLOYEE: GET MY DSR HISTORY
exports.getMyDSRs = async (req, res) => {
  try {
    const reports = await DailyStatusReport.find({
      employee: req.user._id
    }).sort({ reportDate: -1 });

    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ADMIN / DIRECTOR: PROJECT ANALYTICS
exports.getProjectAnalytics = async (req, res) => {
  try {
    const projects = await Project.find().select("_id name");

    const result = await Promise.all(
      projects.map(async project => {
        const tasks = await Task.find({
          project: project._id
        }).select("_id status dueDate estimatedHours");

        const total = tasks.length;
        const completed = tasks.filter(
          task => task.status === "Done"
        ).length;

        const overdue = tasks.filter(task =>
          task.status !== "Done" &&
          task.dueDate &&
          new Date(task.dueDate) < new Date()
        ).length;

        const taskIds = tasks.map(task => task._id);

        const timeEntries = taskIds.length
          ? await TimeEntry.find({
              task: { $in: taskIds }
            }).select("durationMinutes")
          : [];

        const estimatedHours = tasks.reduce(
          (sum, task) => sum + Number(task.estimatedHours || 0),
          0
        );

        const actualHours = timeEntries.reduce(
          (sum, entry) =>
            sum + Number(entry.durationMinutes || 0) / 60,
          0
        );

        return {
          projectId: project._id,
          projectName: project.name,
          totalTasks: total,
          completedTasks: completed,
          overdueTasks: overdue,
          completionRate: total
            ? Math.round((completed / total) * 100)
            : 0,
          estimatedHours: Number(estimatedHours.toFixed(2)),
          actualHours: Number(actualHours.toFixed(2))
        };
      })
    );

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ADMIN / DIRECTOR: EMPLOYEE WORKLOAD
exports.getWorkloadReport = async (req, res) => {
  try {
    const employees = await User.find({
      isActive: true,
      role: "employee"
    }).select("name employeeId department");

    const result = await Promise.all(
      employees.map(async employee => {
        const tasks = await Task.find({
          assignees: employee._id,
          status: { $ne: "Done" }
        }).select("title status dueDate estimatedHours");

        const overdue = tasks.filter(task =>
          task.dueDate &&
          new Date(task.dueDate) < new Date()
        ).length;

        const estimatedHours = tasks.reduce(
          (sum, task) => sum + Number(task.estimatedHours || 0),
          0
        );

        return {
          employeeId: employee.employeeId,
          employeeName: employee.name,
          department: employee.department,
          activeTasks: tasks.length,
          overdueTasks: overdue,
          estimatedHours
        };
      })
    );

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// HR: MONTHLY ATTENDANCE, LEAVE AND DSR COMPLIANCE
exports.getHRReport = async (req, res) => {
  try {
    const month = Number(req.query.month || new Date().getMonth() + 1);
    const year = Number(req.query.year || new Date().getFullYear());

    if (
      !Number.isInteger(month) || month < 1 || month > 12 ||
      !Number.isInteger(year) || year < 2000 || year > 2100
    ) {
      return res.status(400).json({
        message: "Invalid month or year"
      });
    }

    const from = new Date(year, month - 1, 1);
    const to = new Date(year, month, 1);

    const employees = await User.find({
      isActive: true,
      role: "employee"
    }).select("name employeeId department");

    const result = await Promise.all(
      employees.map(async employee => {
        const attendance = await Attendance.find({
          employee: employee._id,
          date: { $gte: from, $lt: to }
        }).select("status");

        const leaveRecords = await Leave.find({
          employee: employee._id,
          status: "Approved",
          startDate: { $lt: to },
          endDate: { $gte: from }
        }).select("startDate endDate");

        const dsrCount = await DailyStatusReport.countDocuments({
          employee: employee._id,
          reportDate: { $gte: from, $lt: to },
          status: "Submitted"
        });

        const presentDays = attendance.filter(
          item => item.status === "Present"
        ).length;

        const absentDays = attendance.filter(
          item => item.status === "Absent"
        ).length;

        const leaveDays = attendance.filter(
          item => item.status === "On Leave"
        ).length;

        return {
          employeeId: employee.employeeId,
          employeeName: employee.name,
          department: employee.department,
          presentDays,
          absentDays,
          leaveDays,
          approvedLeaveRecords: leaveRecords.length,
          dsrSubmitted: dsrCount
        };
      })
    );

    res.json({
      month,
      year,
      employees: result
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
