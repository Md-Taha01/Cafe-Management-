const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const mongoose = require("mongoose");
const express = require("express");
const cors = require("cors");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");
require("dotenv").config();

const connectDB = require("./config/db");

const menuRoutes = require("./routes/menuRoutes");
const orderRoutes = require("./routes/orderRoutes");
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const eventBookingRoutes = require("./routes/eventBookingRoutes");

// Feedback routes
const feedbackRoutes = require("./routes/feedbackRoutes");

const app = express();

// -----------------------------
// MIDDLEWARE
// -----------------------------

app.use(cors());
app.use(express.json());

// -----------------------------
// SERVE UPLOADED IMAGES
// -----------------------------

app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);

// -----------------------------
// DATABASE
// -----------------------------

connectDB();

// -----------------------------
// ROOT ROUTE
// -----------------------------

app.get("/", (req, res) => {
  res.json({
    message: "Owls Cafe API is running 🦉",
  });
});

// -----------------------------
// API ROUTES
// -----------------------------

app.use("/api/menu", menuRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/events", eventBookingRoutes);
app.use("/api/feedback", feedbackRoutes);

// ==========================================
// SOCKET.IO + HTTP SERVER
// ==========================================

const httpServer = http.createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
  },
});

app.set("io", io);

io.on("connection", (socket) => {
  console.log(`Client connected: ${socket.id}`);

  // Customer joins a room to receive updates for their order.
  socket.on("joinOrder", (orderId) => {
    if (!orderId) return;

    socket.join(`order_${orderId}`);

    console.log(`Socket ${socket.id} joined order_${orderId}`);
  });

  // Chef/Admin joins the staff notification room.
  socket.on("joinStaff", () => {
    socket.join("staff");

    console.log(`Staff socket ${socket.id} joined staff room`);
  });

  socket.on("disconnect", () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});

// -----------------------------
// START SERVER
// -----------------------------

const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

