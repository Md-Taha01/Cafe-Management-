const bcrypt = require("bcryptjs");
require("dotenv").config();

const connectDB = require("./config/db");
const User = require("./models/User");

const seedUsers = async () => {
  try {
    await connectDB();

    // ==========================================
    // ADMIN
    // ==========================================

    const adminExists = await User.findOne({
      username: "admin",
    });

    if (!adminExists) {
      const adminPassword = await bcrypt.hash(
        "Admin@123",
        10
      );

      await User.create({
        name: "Owls Admin",
        username: "admin",
        password: adminPassword,
        role: "admin",
      });

      console.log("Admin user created 🦉");
    } else {
      console.log("Admin user already exists");
    }

    // ==========================================
    // CHEF
    // ==========================================

    const chefExists = await User.findOne({
      username: "chef",
    });

    if (!chefExists) {
      const chefPassword = await bcrypt.hash(
        "Chef@123",
        10
      );

      await User.create({
        name: "Owls Chef",
        username: "chef",
        password: chefPassword,
        role: "chef",
      });

      console.log("Chef user created 👨‍🍳");
    } else {
      console.log("Chef user already exists");
    }

    console.log("User seeding completed.");

    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exit(1);
  }
};

seedUsers();