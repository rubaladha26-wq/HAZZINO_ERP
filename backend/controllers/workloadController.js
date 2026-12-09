
const Task = require("../models/Task");
const User = require("../models/User");
const WorkloadAlert = require("../models/WorkloadAlert");

const CAPACITY_HOURS = 40;
const OVERLOAD_LIMIT = 100;
const AVAILABLE_LIMIT = 50;

// ADMIN / HR: CALCULATE EMPLOYEE WORKLOAD
exports.calculateWorkload = async (req, res) => {
  try {
    const employees = await User.find({
      isActive: true,
      role: "employee"
    }).select("name employeeId department");

    const results = [];

    for (const employee of employees) {
      const tasks = await Task.find({
        assignees: employee._id,
        status: { $nin: ["Done", "Completed"] }
      }).select("estimatedHours");

      const estimatedHours = tasks.reduce((total, task) => {
        const hours = Number(task.estimatedHours || 0);

        return total + (
          Number.isFinite(hours) && hours > 0 ? hours : 0
        );
      }, 0);

      const utilization = Math.round(
        (estimatedHours / CAPACITY_HOURS) * 100
      );

      let status = "Balanced";
      let message = "Employee workload is balanced";

      if (utilization >= OVERLOAD_LIMIT) {
        status = "Overloaded";
        message = "Employee workload exceeds available capacity";
      } else if (utilization < AVAILABLE_LIMIT) {
        status = "Available";
        message = "Employee has capacity for new assignments";
      }

      // Update latest alert instead of creating duplicates
      const alert = await WorkloadAlert.findOneAndUpdate(
        { employee: employee._id },
        {
          $set: {
            activeTasks: tasks.length,
            estimatedHours,
            capacityHours: CAPACITY_HOURS,
            utilization,
            status,
            message,
            checkedAt: new Date()
          }
        },
        {
          new: true,
          upsert: true,
          runValidators: true,
          setDefaultsOnInsert: true
        }
      );

      results.push({
        employee,
        activeTasks: tasks.length,
        estimatedHours,
        capacityHours: CAPACITY_HOURS,
        utilization,
        status,
        message,
        alertId: alert._id
      });
    }

    res.json({
      count: results.length,
      results
    });

  } catch (error) {
    console.error("Calculate workload error:", error);

    res.status(500).json({
      message: "Failed to calculate employee workload"
    });
  }
};

// ADMIN / HR: GET LATEST WORKLOAD
exports.getWorkload = async (req, res) => {
  try {
    const latest = await WorkloadAlert.aggregate([
      {
        $sort: { checkedAt: -1, _id: -1 }
      },
      {
        $group: {
          _id: "$employee",
          latest: { $first: "$$ROOT" }
        }
      },
      {
        $replaceRoot: { newRoot: "$latest" }
      },
      {
        $sort: { utilization: -1 }
      }
    ]);

    await WorkloadAlert.populate(latest, {
      path: "employee",
      select: "name employeeId department"
    });

    res.json({
      count: latest.length,
      workloads: latest
    });

  } catch (error) {
    console.error("Get workload error:", error);

    res.status(500).json({
      message: "Failed to fetch workload"
    });
  }
};
