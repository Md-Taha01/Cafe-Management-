const Notification = require("../models/Notification");
const PushSubscription = require("../models/PushSubscription");
const webpush = require("web-push");

// ==========================================
// WEB PUSH CONFIGURATION
// ==========================================

webpush.setVapidDetails(
  process.env.VAPID_SUBJECT,
  process.env.VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY
);

// ==========================================
// CREATE ORDER NOTIFICATION
// ==========================================

const createNotification = async (req, res) => {
  try {
    const {
      order,
      HutsNumber,
      type,
      title,
      message,
    } = req.body;

    if (!order || !HutsNumber || !type || !title || !message) {
      return res.status(400).json({
        success: false,
        message: "All order notification fields are required",
      });
    }

    const notification = await Notification.create({
      order,
      HutsNumber,
      type,
      title,
      message,
    });

    // Send only to customer connected to this order
    const io = req.app.get("io");

    if (io) {
      io.to(`order_${order}`).emit(
        "orderNotification",
        {
          order,
          HutsNumber,
          type,
          title,
          message,
          notificationId: notification._id,
          createdAt: notification.createdAt,
        }
      );
    }

    res.status(201).json({
      success: true,
      message: "Notification created successfully",
      data: notification,
    });
  } catch (error) {
    console.error(
      "Create notification error:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Failed to create notification",
    });
  }
};

// ==========================================
// SAVE PUSH SUBSCRIPTION
// ==========================================

const savePushSubscription = async (req, res) => {
  try {
    const subscription = req.body;

    if (
      !subscription ||
      !subscription.endpoint ||
      !subscription.keys
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid push subscription",
      });
    }

    const savedSubscription =
      await PushSubscription.findOneAndUpdate(
        {
          endpoint: subscription.endpoint,
        },
        {
          endpoint: subscription.endpoint,
          keys: {
            p256dh: subscription.keys.p256dh,
            auth: subscription.keys.auth,
          },
        },
        {
          new: true,
          upsert: true,
        }
      );

    res.status(201).json({
      success: true,
      message: "Push subscription saved",
      data: savedSubscription,
    });
  } catch (error) {
    console.error(
      "Save push subscription error:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Failed to save push subscription",
    });
  }
};

// ==========================================
// CREATE BROADCAST NOTIFICATION
// ==========================================

const createBroadcastNotification = async (
  req,
  res
) => {
  try {
    const {
      title,
      message,
    } = req.body;

    if (!title || !message) {
      return res.status(400).json({
        success: false,
        message: "Title and message are required",
      });
    }

    // Save notification
    const notification =
      await Notification.create({
        type: "broadcast",
        title: title.trim(),
        message: message.trim(),
      });

    // ======================================
    // SOCKET.IO
    // ======================================

    const io = req.app.get("io");

    if (io) {
      io.emit("customerNotification", {
        type: "broadcast",
        title: notification.title,
        message: notification.message,
        notificationId: notification._id,
        createdAt: notification.createdAt,
      });
    }

    // ======================================
    // WEB PUSH
    // ======================================

    const subscriptions =
      await PushSubscription.find();

    const payload = JSON.stringify({
      title: notification.title,
      message: notification.message,
      type: "broadcast",
      notificationId: String(
        notification._id
      ),
    });

    const pushResults =
      await Promise.allSettled(
        subscriptions.map(
          async (subscription) => {
            try {
              await webpush.sendNotification(
                {
                  endpoint:
                    subscription.endpoint,

                  keys: {
                    p256dh:
                      subscription.keys.p256dh,

                    auth:
                      subscription.keys.auth,
                  },
                },
                payload
              );
            } catch (error) {
              // Subscription is no longer valid
              if (
                error.statusCode === 404 ||
                error.statusCode === 410
              ) {
                await PushSubscription.deleteOne(
                  {
                    _id: subscription._id,
                  }
                );
              }

              throw error;
            }
          }
        )
      );

    const successfulPushes =
      pushResults.filter(
        (result) =>
          result.status === "fulfilled"
      ).length;

    console.log(
      `Push notifications sent: ${successfulPushes}/${subscriptions.length}`
    );

    res.status(201).json({
      success: true,
      message:
        "Notification sent to customers",
      data: notification,
      pushCount: successfulPushes,
    });
  } catch (error) {
    console.error(
      "Broadcast notification error:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Failed to send broadcast notification",
    });
  }
};

// ==========================================
// GET NOTIFICATIONS FOR AN ORDER
// ==========================================

const getOrderNotifications = async (
  req,
  res
) => {
  try {
    const notifications =
      await Notification.find({
        order: req.params.orderId,
      }).sort({
        createdAt: -1,
      });

    res.status(200).json({
      success: true,
      count: notifications.length,
      data: notifications,
    });
  } catch (error) {
    console.error(
      "Get notifications error:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Failed to fetch notifications",
    });
  }
};

// ==========================================
// MARK NOTIFICATION AS READ
// ==========================================

const markNotificationAsRead = async (
  req,
  res
) => {
  try {
    const notification =
      await Notification.findById(
        req.params.id
      );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      });
    }

    notification.isRead = true;

    await notification.save();

    res.status(200).json({
      success: true,
      message:
        "Notification marked as read",
      data: notification,
    });
  } catch (error) {
    console.error(
      "Mark notification error:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Failed to update notification",
    });
  }
};

// ==========================================
// SAVE STAFF PUSH SUBSCRIPTION
// ==========================================

const saveStaffPushSubscription = async (req, res) => {
  try {
    const subscription = req.body;

    if (
      !subscription ||
      !subscription.endpoint ||
      !subscription.keys?.p256dh ||
      !subscription.keys?.auth
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid push subscription.",
      });
    }

    const role = req.user?.role;

    if (!["chef", "admin"].includes(role)) {
      return res.status(403).json({
        success: false,
        message: "Only Chef and Admin accounts can register staff notifications.",
      });
    }

    const savedSubscription =
      await PushSubscription.findOneAndUpdate(
        {
          endpoint: subscription.endpoint,
        },
        {
          $set: {
            endpoint: subscription.endpoint,
            keys: {
              p256dh: subscription.keys.p256dh,
              auth: subscription.keys.auth,
            },
            role,
            user: req.user._id,
          },
        },
        {
          new: true,
          upsert: true,
          runValidators: true,
        }
      );

    return res.status(201).json({
      success: true,
      message: "Staff push subscription saved.",
      data: {
        id: savedSubscription._id,
        role: savedSubscription.role,
      },
    });
  } catch (error) {
    console.error(
      "Save staff push subscription error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to save staff push subscription.",
    });
  }
};

module.exports = {
  createNotification,
  savePushSubscription,
  saveStaffPushSubscription,
  createBroadcastNotification,
  getOrderNotifications,
  markNotificationAsRead,
};