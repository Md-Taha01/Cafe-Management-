const express = require("express");

const {
  createNotification,
  savePushSubscription,
  saveStaffPushSubscription,
  createBroadcastNotification,
  getOrderNotifications,
  markNotificationAsRead,
} = require("../controllers/notificationController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

const router = express.Router();

// ==========================================
// ORDER NOTIFICATION
// ==========================================

// Temporarily without authentication
router.post(
  "/",
  // protect,
  // authorize("chef", "admin"),
  createNotification
);

// ==========================================
// SAVE CUSTOMER PUSH SUBSCRIPTION
// ==========================================

// Customer has no login
router.post(
  "/push-subscription",
  savePushSubscription
);

// ==========================================
// SAVE STAFF PUSH SUBSCRIPTION
// CHEF / ADMIN ONLY
// ==========================================

router.post(
  "/staff-push-subscription",
  protect,
  authorize("chef", "admin"),
  saveStaffPushSubscription
);

// ==========================================
// BROADCAST
// ==========================================

// Temporarily without authentication
router.post(
  "/broadcast",
  // protect,
  // authorize("chef", "admin"),
  createBroadcastNotification
);

// ==========================================
// GET ORDER NOTIFICATIONS
// ==========================================

router.get(
  "/order/:orderId",
  getOrderNotifications
);

// ==========================================
// MARK AS READ
// ==========================================

router.put(
  "/:id/read",
  markNotificationAsRead
);

module.exports = router;