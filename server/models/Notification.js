const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    // Required only for order-related notifications
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: false,
    },

    // Required only for order-related notifications
    HutsNumber: {
      type: Number,
      required: false,
    },

    type: {
      type: String,
      enum: [
        "order_confirmed",
        "order_cooking",
        "order_ready",
        "order_completed",
        "order_cancelled",
        "broadcast",
      ],
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    message: {
      type: String,
      required: true,
      trim: true,
    },

    isRead: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Notification", notificationSchema);