require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");

// ROUTES
const authRoutes = require("./routes/authroutes");
const userRoutes = require("./routes/userRoutes");
const projectRoutes = require("./routes/projectRoutes");
const taskRoutes = require("./routes/taskRoutes");
const leaveRoutes = require("./routes/leaveRoutes");
const todoRoutes = require("./routes/todoRoutes");
const noteRoutes = require("./routes/noteRoutes");
const reportRoutes = require("./routes/reportRoutes");
const standupRoutes = require("./routes/standupRoutes");
const workloadRoutes = require("./routes/workloadRoutes");
const clientShareRoutes = require("./routes/clientShareRoutes");
const assetRoutes = require("./routes/assetRoutes");
const directoryRoutes = require("./routes/directoryRoutes");

// SERVICES
const startReminderService = require("./utils/reminderService");
const startOperationalJobs = require("./utils/operationalJobs");

const app = express();

// MIDDLEWARE
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// HEALTH CHECK
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "HAZZINO ERP Backend Running Successfully"
  });
});

// API ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/leaves", leaveRoutes);
app.use("/api/todos", todoRoutes);
app.use("/api/notes", noteRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/standups", standupRoutes);
app.use("/api/workloads", workloadRoutes);
app.use("/api/client-shares", clientShareRoutes);
app.use("/api/assets", assetRoutes);
app.use("/api/directories", directoryRoutes);

// 404 HANDLER
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found"
  });
});

// SERVER START
const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);

      // Start scheduled jobs only after DB connection
      startReminderService();
      startOperationalJobs();
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();