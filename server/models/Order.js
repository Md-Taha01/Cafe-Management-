const mongoose = require("mongoose");

// ==========================================
// ORDER ITEM
// ==========================================

const orderItemSchema = new mongoose.Schema(
  {
    menuItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MenuItem",
      required: true,
    },

    name: {
      type: String,
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    _id: false,
  }
);

// ==========================================
// PAYMENT
// ==========================================

const paymentSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ["pending", "received"],
      default: "pending",
    },

    paymentMode: {
      type: String,
      enum: ["Online", "Offline"],
      default: null,
    },

    receivedBy: {
      type: String,
      enum: ["Chef", "Admin"],
      default: null,
    },

    receivedAt: {
      type: Date,
      default: null,
    },
  },
  {
    _id: false,
  }
);

// ==========================================
// ORDER
// ==========================================

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
    },

    HutsNumber: {
      type: Number,
      required: true,
    },

    items: {
      type: [orderItemSchema],

      required: true,

      validate: {
        validator: (items) => items.length > 0,
        message: "Order must contain at least one item.",
      },
    },

    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },

    orderStatus: {
      type: String,

      enum: [
        "pending",
        "confirmed",
        "cooking",
        "ready",
        "completed",
        "cancelled",
      ],

      default: "pending",
    },

    // ==========================================
    // BILLING GROUP
    // ==========================================
    // Multiple orders can share the same billing
    // group when the customer wants one final bill.

    billingGroupId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
      index: true,
    },

    payment: {
      type: paymentSchema,

      default: () => ({}),
    },
  },

  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Order", orderSchema);