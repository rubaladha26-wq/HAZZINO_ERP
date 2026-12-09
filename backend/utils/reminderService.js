const cron = require("node-cron");
const PersonalTodo = require("../models/PersonalTodo");

const startReminderService = () => {
  cron.schedule(
    "* * * * *",
    async () => {
      try {
        const now = new Date();

        const reminders = await PersonalTodo.find({
          status: "Pending",
          reminderSent: false,
          reminderAt: {
            $ne: null,
            $lte: now
          }
        });

        for (const todo of reminders) {
          try {
            // TODO: Create or send actual notification here.
            console.log(
              `Reminder for user ${todo.creator}: ${todo.title}`
            );

            todo.reminderSent = true;
            await todo.save();

          } catch (error) {
            console.error(
              `Reminder failed for todo ${todo._id}:`,
              error.message
            );
          }
        }

      } catch (error) {
        console.error(
          "Reminder service error:",
          error.message
        );
      }
    },
    {
      timezone: "Asia/Kolkata"
    }
  );

  console.log("Personal To-Do reminder service started");
};

module.exports = startReminderService;