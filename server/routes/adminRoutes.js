const express = require("express");

const {
  getAnalytics,
  getOrderHistory,
  getSalesByDateRange,
} = require("../controllers/adminController");

const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// Admin dashboard analytics
router.get(
  "/analytics",
  protect,
  authorize("admin"),
  getAnalytics
);

// Completed order history
router.get(
  "/orders/history",
  protect,
  authorize("admin"),
  getOrderHistory
);

// Sales report by date range
router.get(
  "/sales",
  protect,
  authorize("admin"),
  getSalesByDateRange
);

module.exports = router;