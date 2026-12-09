require("dotenv").config();

const bcrypt = require("bcryptjs");
const connectDB = require("./config/db");
const User = require("./models/User");

const createAdmin = async () => {
  try {
    await connectDB();

    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
      throw new Error(
        "ADMIN_EMAIL and ADMIN_PASSWORD are required in .env"
      );
    }

    if (adminPassword.length < 12) {
      throw new Error(
        "Admin password must contain at least 12 characters"
      );
    }

    const existingAdmin = await User.findOne({
      $or: [
        { role: "admin" },
        { email: adminEmail.toLowerCase() }
      ]
    });

    if (existingAdmin) {
      console.log("Admin account already exists");
      return;
    }

    const hashedPassword = await bcrypt.hash(
      adminPassword,
      12
    );

    await User.create({
      name: "System Admin",
      email: adminEmail.toLowerCase(),
      password: hashedPassword,
      role: "admin",
      department: "Management",
      designation: "Director"
    });

    console.log("Admin account created successfully");

  } catch (error) {
    console.error("Admin creation error:", error.message);
    process.exitCode = 1;

  } finally {
    const mongoose = require("mongoose");

    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
  }
};

createAdmin();