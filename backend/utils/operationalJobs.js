const cron = require("node-cron");

const Project = require("../models/Project");
const { createDailyStandupPrompts } = require("../services/standupService");
const { recalculateAllWorkloads } = require("../services/workloadService");

const startOperationalJobs = () => {

  // Daily standup prompt - Monday to Friday at 9:00 AM
  cron.schedule(
    "0 9 * * 1-5",
    async () => {
      try {
        const projects = await Project.find({
          status: { $ne: "Completed" }
        }).select("_id");

        for (const project of projects) {
          await createDailyStandupPrompts(project._id);
        }

        console.log("Daily standup prompts processed");

      } catch (error) {
        console.error("Standup job error:", error.message);
      }
    },
    {
      timezone: "Asia/Kolkata"
    }
  );

  // Workload calculation - Monday to Friday at 9:15 AM
  cron.schedule(
    "15 9 * * 1-5",
    async () => {
      try {
        await recalculateAllWorkloads();

        console.log("Workload radar updated");

      } catch (error) {
        console.error("Workload job error:", error.message);
      }
    },
    {
      timezone: "Asia/Kolkata"
    }
  );

  console.log("Operational scheduled jobs started");
};

module.exports = startOperationalJobs;