
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const mongoose = require("mongoose");
const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const connectDB = require("./config/db");

const menuRoutes = require("./routes/menuRoutes");
const orderRoutes = require("./routes/orderRoutes");
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const eventBookingRoutes = require("./routes/eventBookingRoutes");
const feedbackRoutes = require("./routes/feedbackRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Uploaded images
app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);

// Database connection
connectDB();

// Root route
app.get("/", (req, res) => {
  res.json({
    message: "Owls Cafe API is running 🦉",
  });
});

// API routes
app.use("/api/menu", menuRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/events", eventBookingRoutes);
app.use("/api/feedback", feedbackRoutes);

// Export Express app for Vercel
module.exports = app;
