const Order = require("../models/Order");

// ==========================================
// GET ADMIN ANALYTICS
// ==========================================
const getAnalytics = async (req, res) => {
  try {
    const now = new Date();

    // Start of today
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);

    // End of today
    const endOfDay = new Date(now);
    endOfDay.setHours(23, 59, 59, 999);

    // Completed orders today
    const todayOrders = await Order.find({
      orderStatus: "completed",
      createdAt: {
        $gte: startOfDay,
        $lte: endOfDay,
      },
    });

    let todaySales = 0;
    let onlineSales = 0;
    let offlineSales = 0;

    todayOrders.forEach((order) => {
      todaySales += order.subtotal;

      if (order.payment.paymentMode === "Online") {
        onlineSales += order.subtotal;
      }

      if (order.payment.paymentMode === "Offline") {
        offlineSales += order.subtotal;
      }
    });

    // Total completed orders
    const totalCompletedOrders = await Order.countDocuments({
      orderStatus: "completed",
    });

    // Total orders
    const totalOrders = await Order.countDocuments();

    // Active orders
    const activeOrders = await Order.countDocuments({
      orderStatus: {
        $in: ["pending", "confirmed", "cooking", "ready"],
      },
    });

    res.status(200).json({
      success: true,
      data: {
        todaySales,
        onlineSales,
        offlineSales,
        totalCompletedOrders,
        totalOrders,
        activeOrders,
      },
    });
  } catch (error) {
    console.error("Get analytics error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch analytics",
    });
  }
};

// ==========================================
// GET COMPLETED ORDER HISTORY
// ==========================================
const getOrderHistory = async (req, res) => {
  try {
    const orders = await Order.find({
      orderStatus: "completed",
    })
      .populate("items.menuItem")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    console.error("Get order history error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch order history",
    });
  }
};

// ==========================================
// GET SALES BY DATE RANGE
// ==========================================
const getSalesByDateRange = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: "startDate and endDate are required",
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    end.setHours(23, 59, 59, 999);

    const orders = await Order.find({
      orderStatus: "completed",
      createdAt: {
        $gte: start,
        $lte: end,
      },
    });

    let totalSales = 0;
    let onlineSales = 0;
    let offlineSales = 0;

    orders.forEach((order) => {
      totalSales += order.subtotal;

      if (order.payment.paymentMode === "Online") {
        onlineSales += order.subtotal;
      }

      if (order.payment.paymentMode === "Offline") {
        offlineSales += order.subtotal;
      }
    });

    res.status(200).json({
      success: true,
      data: {
        startDate,
        endDate,
        totalOrders: orders.length,
        totalSales,
        onlineSales,
        offlineSales,
      },
    });
  } catch (error) {
    console.error("Get sales by date range error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch sales",
    });
  }
};

module.exports = {
  getAnalytics,
  getOrderHistory,
  getSalesByDateRange,
};