const mongoose = require("mongoose");

// ==========================================
// EVENT MENU ITEM
// ==========================================

const eventMenuItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    quantityPerPerson: {
      type: Number,
      default: 1,
      min: 1,
    },
  },
  {
    _id: false,
  },
);

// ==========================================
// EVENT BOOKING
// ==========================================

const eventBookingSchema = new mongoose.Schema(
  {
    // Example: OWL-EV-0001
    bookingId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    eventType: {
      type: String,
      required: true,
      enum: ["Birthday", "Party", "Get Together", "Other"],
      trim: true,
    },

    eventDate: {
      type: Date,
      required: true,
    },

    eventTime: {
      type: String,
      required: true,
      trim: true,
    },

    guests: {
      type: Number,
      required: true,
      min: 1,
    },

    handlerName: {
      type: String,
      default: "Unassigned",
      trim: true,
    },

    // Event handler information

    handlerName: {
      type: String,
      required: true,
      trim: true,
      default: "Unassigned",
    },

    handlerNumber: {
      type: String,
      trim: true,
      default: "",
    },

    selectedMenu: {
      type: [eventMenuItemSchema],
      required: true,

      validate: {
        validator: (items) => items.length > 0,
        message: "At least one menu item must be selected.",
      },
    },

    perPersonAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    estimatedAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "completed", "cancelled"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("EventBooking", eventBookingSchema);
