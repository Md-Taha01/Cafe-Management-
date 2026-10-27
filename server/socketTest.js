const { io } = require("socket.io-client");

const socket = io("http://localhost:5000");

socket.on("connect", () => {
  console.log("Connected to Socket.IO 🦉");
  console.log("Socket ID:", socket.id);

  // Replace this with your actual order ID
  const orderId = "6aab8c582af5adbdb7ae95ff";

  socket.emit("joinOrder", orderId);

  console.log(`Joined order_${orderId}`);
});

socket.on("orderNotification", (notification) => {
  console.log("🔔 Notification received:");
  console.log(notification);
});

socket.on("disconnect", () => {
  console.log("Disconnected from Socket.IO");
});

socket.on("connect_error", (error) => {
  console.error("Socket connection error:", error.message);
});