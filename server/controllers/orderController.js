const mongoose = require("mongoose");

const Order = require("../models/Order");
const MenuItem = require("../models/MenuItem");
const Notification = require("../models/Notification");
const { sendStaffPush } = require("../services/staffPush");

// ==========================================
// CREATE ORDER
// ==========================================

const createOrder = async (req, res) => {
  try {
    const { HutsNumber, items } = req.body;

    const actualHutsNumber = HutsNumber;

    if (
      actualHutsNumber === undefined ||
      actualHutsNumber === null ||
      actualHutsNumber === "" ||
      !Number.isFinite(Number(actualHutsNumber)) ||
      Number(actualHutsNumber) < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Hut number is required",
      });
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Order must contain at least one item",
      });
    }

    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {
      if (
        !item.menuItem ||
        !mongoose.Types.ObjectId.isValid(item.menuItem)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid menu item ID",
        });
      }

      if (!item.quantity || item.quantity < 1) {
        return res.status(400).json({
          success: false,
          message: "Quantity must be at least 1",
        });
      }

      const menuItem = await MenuItem.findById(item.menuItem);

      if (!menuItem) {
        return res.status(404).json({
          success: false,
          message: `Menu item not found: ${item.menuItem}`,
        });
      }

      if (!menuItem.isAvailable) {
        return res.status(400).json({
          success: false,
          message: `${menuItem.name} is currently unavailable`,
        });
      }

      const itemSubtotal = menuItem.price * item.quantity;

      subtotal += itemSubtotal;

      orderItems.push({
        menuItem: menuItem._id,
        name: menuItem.name,
        quantity: item.quantity,
        price: menuItem.price,
        subtotal: itemSubtotal,
      });
    }

    // Generate a unique-looking order number.
    // Keep this generator to avoid the previous count-based duplicate issue.
    const orderNumber = `OWL-${Date.now()}-${Math.floor(
      Math.random() * 10000
    )
      .toString()
      .padStart(4, "0")}`;

    // Save the order first.
    const order = await Order.create({
      orderNumber,
      HutsNumber: Number(actualHutsNumber),
      items: orderItems,
      subtotal,
      orderStatus: "pending",
      payment: {
        status: "pending",
      },
    });

    // ==========================================
    // NOTIFY CHEF AND ADMIN ABOUT NEW ORDER
    // ==========================================

    try {
      const io = req.app.get("io");

      const staffNotification = {
        orderId: String(order._id),
        orderNumber: order.orderNumber,
        HutsNumber: order.HutsNumber,
        title: "New Order Received",
        message: `A new order has been placed for Hut ${order.HutsNumber}.`,
        type: "new_order",
        createdAt: new Date(),
      };

      // Real-time notification for staff connected to Socket.IO.
      if (io) {
        io.to("staff").emit("newOrder", staffNotification);
      }

      // Background push notification for subscribed staff.
      await sendStaffPush({
        title: "🦉 New Order Received",
        body: staffNotification.message,
        message: staffNotification.message,
        type: "new_order",
        url: "/",
        data: {
          orderId: String(order._id),
          orderNumber: order.orderNumber,
          HutsNumber: order.HutsNumber,
        },
      });
    } catch (notificationError) {
      // Notification failure must not undo a successfully created order.
      console.error(
        "Failed to notify staff about new order:",
        notificationError.message
      );
    }

    // Return the successful order response.
    return res.status(201).json({
      success: true,
      message: "Order placed successfully 🦉",
      data: order,
    });
  } catch (error) {
    console.error("Create order error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create order",
      error: error.message,
    });
  }
};

// ==========================================
// GET SINGLE ORDER
// ==========================================

const getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate(
      "items.menuItem"
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    console.error("Get order error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch order",
      error: error.message,
    });
  }
};

// ==========================================
// GET ALL ORDERS
// ==========================================

const getOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("items.menuItem")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    console.error("Get orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch orders",
      error: error.message,
    });
  }
};

// ==========================================
// UPDATE ORDER STATUS
// ==========================================

const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const validStatuses = [
      "pending",
      "confirmed",
      "cooking",
      "ready",
      "completed",
      "cancelled",
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status",
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Allowed status transitions.
    const allowedTransitions = {
      pending: ["confirmed", "cancelled"],
      confirmed: ["cooking", "cancelled"],
      cooking: ["ready"],
      ready: ["completed", "cancelled"],
      completed: [],
      cancelled: [],
    };

    const currentStatus = order.orderStatus;

    if (
      !allowedTransitions[currentStatus] ||
      !allowedTransitions[currentStatus].includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: `Order cannot move from ${currentStatus} to ${status}`,
      });
    }

    order.orderStatus = status;

    await order.save();

    // Customer notification messages.
    const notificationData = {
      confirmed: {
        type: "order_confirmed",
        title: "Order Confirmed",
        message: `Your order #${order.orderNumber} has been confirmed.`,
      },

      cooking: {
        type: "order_cooking",
        title: "Order Cooking",
        message: `Your order #${order.orderNumber} is now being prepared.`,
      },

      ready: {
        type: "order_ready",
        title: "Order Ready",
        message: `Your order #${order.orderNumber} is ready for pickup.`,
      },

      completed: {
        type: "order_completed",
        title: "Order Completed",
        message: `Your order #${order.orderNumber} has been completed.`,
      },

      cancelled: {
        type: "order_cancelled",
        title: "Order Cancelled",
        message: `Your order #${order.orderNumber} has been cancelled.`,
      },
    };

    const notification = notificationData[status];

    if (notification) {
      const createdNotification = await Notification.create({
        order: order._id,
        HutsNumber: order.HutsNumber,
        type: notification.type,
        title: notification.title,
        message: notification.message,
      });

      // Send real-time notification to the customer's order room.
      const io = req.app.get("io");

      if (io) {
        io.to(`order_${order._id}`).emit(
          "orderNotification",
          createdNotification
        );
      }
    }

    return res.status(200).json({
      success: true,
      message: `Order status updated to ${status}`,
      data: order,
    });
  } catch (error) {
    console.error("Update order status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update order status",
      error: error.message,
    });
  }
};

// ==========================================
// UPDATE PAYMENT
// ==========================================

const updatePayment = async (req, res) => {
  try {
    const { paymentMode } = req.body;

    if (!["Online", "Offline"].includes(paymentMode)) {
      return res.status(400).json({
        success: false,
        message: "Payment mode must be Online or Offline",
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Payment receiver.
    const receivedBy = req.body.receivedBy === "Admin" ? "Admin" : "Chef";

    order.payment = {
      status: "received",
      paymentMode,
      receivedBy,
      receivedAt: new Date(),
    };

    // Payment also completes the order.
    order.orderStatus = "completed";

    await order.save();

    // Notify the customer.
    const notification = await Notification.create({
      order: order._id,
      HutsNumber: order.HutsNumber,
      type: "order_completed",
      title: "Payment Completed",
      message: `Payment received for order #${order.orderNumber}.`,
    });

    const io = req.app.get("io");

    if (io) {
      io.to(`order_${order._id}`).emit(
        "orderNotification",
        notification
      );
    }

    return res.status(200).json({
      success: true,
      message: "Payment received and order completed successfully",
      data: order,
    });
  } catch (error) {
    console.error("Update payment error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update payment",
      error: error.message,
    });
  }
};

// ==========================================
// MERGE ORDERS
// ==========================================

const mergeOrders = async (req, res) => {
  try {
    const { orderIds } = req.body;

    // Validate IDs.
    if (!Array.isArray(orderIds) || orderIds.length < 2) {
      return res.status(400).json({
        success: false,
        message: "At least two orders are required to merge",
      });
    }

    const uniqueOrderIds = [...new Set(orderIds.map(String))];

    if (uniqueOrderIds.length < 2) {
      return res.status(400).json({
        success: false,
        message: "At least two different orders are required",
      });
    }

    for (const id of uniqueOrderIds) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          success: false,
          message: `Invalid order ID: ${id}`,
        });
      }
    }

    // Find orders.
    const orders = await Order.find({
      _id: {
        $in: uniqueOrderIds,
      },
    });

    if (orders.length !== uniqueOrderIds.length) {
      return res.status(404).json({
        success: false,
        message: "One or more orders were not found",
      });
    }

    // All orders must belong to the same hut.
    const HutsNumber = orders[0].HutsNumber;

    const sameHuts = orders.every(
      (order) => order.HutsNumber === HutsNumber
    );

    if (!sameHuts) {
      return res.status(400).json({
        success: false,
        message: "Only orders from the same Hut can be merged",
      });
    }

    // All orders must be completed.
    const invalidStatus = orders.find(
      (order) => order.orderStatus !== "completed"
    );

    if (invalidStatus) {
      return res.status(400).json({
        success: false,
        message: "Only completed orders can be merged",
      });
    }

    // Paid orders cannot be merged.
    const alreadyPaid = orders.find(
      (order) => order.payment?.status === "received"
    );

    if (alreadyPaid) {
      return res.status(400).json({
        success: false,
        message: "Paid orders cannot be merged",
      });
    }

    // Create a billing group.
    const billingGroupId = new mongoose.Types.ObjectId();

    await Order.updateMany(
      {
        _id: {
          $in: uniqueOrderIds,
        },
      },
      {
        $set: {
          billingGroupId,
        },
      }
    );

    const mergedOrders = await Order.find({
      billingGroupId,
    })
      .populate("items.menuItem")
      .sort({
        createdAt: 1,
      });

    // Calculate the total.
    const totalAmount = mergedOrders.reduce(
      (total, order) => total + order.subtotal,
      0
    );

    return res.status(200).json({
      success: true,
      message: "Orders merged successfully",
      data: {
        billingGroupId,
        HutsNumber,
        orderIds: mergedOrders.map((order) => order._id),
        orders: mergedOrders,
        totalAmount,
      },
    });
  } catch (error) {
    console.error("Merge orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to merge orders",
      error: error.message,
    });
  }
};

// ==========================================
// GET BILLING GROUP
// ==========================================

const getBillingGroup = async (req, res) => {
  try {
    const { billingGroupId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(billingGroupId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid billing group ID",
      });
    }

    const orders = await Order.find({
      billingGroupId,
    })
      .populate("items.menuItem")
      .sort({
        createdAt: 1,
      });

    if (orders.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Billing group not found",
      });
    }

    const totalAmount = orders.reduce(
      (total, order) => total + order.subtotal,
      0
    );

    return res.status(200).json({
      success: true,
      data: {
        billingGroupId,
        HutsNumber: orders[0].HutsNumber,
        orders,
        totalAmount,
      },
    });
  } catch (error) {
    console.error("Get billing group error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch billing group",
      error: error.message,
    });
  }
};

// ==========================================
// PAY BILLING GROUP
// ==========================================

const payBillingGroup = async (req, res) => {
  try {
    const { billingGroupId } = req.params;
    const { paymentMode } = req.body;

    if (!mongoose.Types.ObjectId.isValid(billingGroupId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid billing group ID",
      });
    }

    if (!["Online", "Offline"].includes(paymentMode)) {
      return res.status(400).json({
        success: false,
        message: "Payment mode must be Online or Offline",
      });
    }

    const receivedBy = req.body.receivedBy === "Admin" ? "Admin" : "Chef";

    const orders = await Order.find({
      billingGroupId,
    });

    if (orders.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Billing group not found",
      });
    }

    // Calculate the total.
    const totalAmount = orders.reduce(
      (total, order) => total + order.subtotal,
      0
    );

    const receivedAt = new Date();

    // Mark all orders as paid and completed.
    await Order.updateMany(
      {
        billingGroupId,
      },
      {
        $set: {
          orderStatus: "completed",
          "payment.status": "received",
          "payment.paymentMode": paymentMode,
          "payment.receivedBy": receivedBy,
          "payment.receivedAt": receivedAt,
        },
      }
    );

    // Notify each customer.
    const io = req.app.get("io");

    for (const order of orders) {
      const notification = await Notification.create({
        order: order._id,
        HutsNumber: order.HutsNumber,
        type: "order_completed",
        title: "Payment Completed",
        message:
          `Payment received for your order #${order.orderNumber}. ` +
          `Hut bill total: ₹${totalAmount}.`,
      });

      if (io) {
        io.to(`order_${order._id}`).emit(
          "orderNotification",
          notification
        );
      }
    }

    const updatedOrders = await Order.find({
      billingGroupId,
    })
      .populate("items.menuItem")
      .sort({
        createdAt: 1,
      });

    return res.status(200).json({
      success: true,
      message: "Combined payment received and orders completed successfully",
      data: {
        billingGroupId,
        HutsNumber: orders[0].HutsNumber,
        totalAmount,
        paymentMode,
        receivedBy,
        receivedAt,
        orders: updatedOrders,
      },
    });
  } catch (error) {
    console.error("Pay billing group error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to process combined payment",
      error: error.message,
    });
  }
};

// ==========================================
// DELETE ORDER
// ==========================================

// ==========================================
// DELETE INDIVIDUAL ORDER
// ADMIN ONLY
// Only completed orders with received payment
// ==========================================

const deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate the MongoDB order ID.
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    // Find the order.
    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Only completed orders can be deleted.
    if (order.orderStatus !== "completed") {
      return res.status(400).json({
        success: false,
        message: "Only completed orders can be deleted",
      });
    }

    // Payment must have been received.
    if (order.payment?.status !== "received") {
      return res.status(400).json({
        success: false,
        message: "Only orders with received payment can be deleted",
      });
    }

    // Delete notifications associated with this order.
    await Notification.deleteMany({
      order: order._id,
    });

    // Delete only the selected order.
    await Order.findByIdAndDelete(order._id);

    return res.status(200).json({
      success: true,
      message: `Order ${order.orderNumber} deleted successfully`,
      deletedOrderId: order._id,
    });
  } catch (error) {
    console.error("Delete order error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete order",
      error: error.message,
    });
  }
};

// ==========================================
// CLEAR ALL ORDER HISTORY
// Deletes orders and their associated notifications only.
// Menu items, food groups, accounts, and settings are untouched.
// ==========================================

const clearOrderHistory = async (req, res) => {
  try {
    // Collect order IDs first so only related notifications are deleted.
    const orders = await Order.find({}, "_id").lean();
    const orderIds = orders.map((order) => order._id);

    if (orderIds.length === 0) {
      return res.status(200).json({
        success: true,
        message: "Order history is already empty",
        deletedOrders: 0,
        deletedNotifications: 0,
      });
    }

    // Delete notifications linked to these orders.
    const notificationResult = await Notification.deleteMany({
      order: {
        $in: orderIds,
      },
    });

    // Delete the orders.
    const orderResult = await Order.deleteMany({
      _id: {
        $in: orderIds,
      },
    });

    return res.status(200).json({
      success: true,
      message:
        "Order history and associated notifications cleared successfully",
      deletedOrders: orderResult.deletedCount || 0,
      deletedNotifications: notificationResult.deletedCount || 0,
    });
  } catch (error) {
    console.error("Clear order history error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to clear order history",
      error: error.message,
    });
  }
};

// ==========================================
// EXPORTS
// ==========================================

module.exports = {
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
};