const express = require("express");

const {
  createOrder,
  getOrder,
  getOrders,
  updateOrderStatus,
  updatePayment,
  mergeOrders,
  getBillingGroup,
  payBillingGroup,
  deleteOrder,
  clearOrderHistory,
} = require("../controllers/orderController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

const router = express.Router();

// ==========================================
// CUSTOMER — PUBLIC
// ==========================================

// Customers can place orders using their table QR code.
router.post("/", createOrder);

// Customers can view a single order.
router.get("/:id", getOrder);

// ==========================================
// CHEF — NO LOGIN REQUIRED
// ==========================================

// View all orders
router.get("/", getOrders);

// Merge orders
router.post("/merge", mergeOrders);

// Get billing group
router.get("/billing/:billingGroupId", getBillingGroup);

// Pay billing group
router.put("/billing/:billingGroupId/payment", payBillingGroup);

// Update order status
router.put("/:id/status", updateOrderStatus);

// Update individual order payment
router.put("/:id/payment", updatePayment);

// ==========================================
// ADMIN ONLY — LOGIN REQUIRED
// ==========================================

// Clear all order history
router.delete(
  "/clear-history",
  protect,
  authorize("admin"),
  clearOrderHistory
);

// Delete an individual completed and paid order
router.delete(
  "/:id",
  protect,
  authorize("admin"),
  deleteOrder
);

module.exports = router;