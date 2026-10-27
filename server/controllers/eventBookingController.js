const mongoose = require("mongoose");
const EventBooking = require("../models/EventBooking");
const { sendStaffPush } = require("../services/staffPush");

// ==========================================
// GENERATE EVENT BOOKING ID
// ==========================================

const generateBookingId = async () => {
  const lastBooking = await EventBooking.findOne({
    bookingId: /^OWL-EV-\d+$/,
  })
    .sort({ createdAt: -1 })
    .select("bookingId")
    .lean();

  const lastNumber = lastBooking
    ? Number(lastBooking.bookingId.replace("OWL-EV-", ""))
    : 0;

  return `OWL-EV-${String(lastNumber + 1).padStart(4, "0")}`;
};

// ==========================================
// HELPER: START OF TODAY
// ==========================================

const getStartOfToday = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};

// ==========================================
// HELPER: ESCAPE REGEX
// ==========================================

const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// ==========================================
// CREATE EVENT BOOKING
// CUSTOMER PORTAL
// ==========================================

const createEventBooking = async (req, res) => {
  try {
    const {
      eventType,
      eventDate,
      eventTime,
      guests,
      handlerName,
      handlerNumber,
      selectedMenu,
    } = req.body;

    // Validate event type.

    const validEventTypes = ["Birthday", "Party", "Get Together", "Other"];

    if (!validEventTypes.includes(eventType)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid event type.",
      });
    }

    // Validate event date.

    if (!eventDate || Number.isNaN(Date.parse(eventDate))) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid event date.",
      });
    }

    const parsedEventDate = new Date(eventDate);

    if (parsedEventDate.getTime() < Date.now()) {
      return res.status(400).json({
        success: false,
        message: "Event date cannot be in the past.",
      });
    }

    // Validate event time.

    if (typeof eventTime !== "string" || !eventTime.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide the event time.",
      });
    }

    // Validate guest count.

    const guestCount = Number(guests);

    if (!Number.isInteger(guestCount) || guestCount < 1) {
      return res.status(400).json({
        success: false,
        message: "Guest count must be at least 1.",
      });
    }

    // Validate handler name.

    if (typeof handlerName !== "string" || !handlerName.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide the event handler name.",
      });
    }

    // Validate handler mobile number.

    const normalizedHandlerNumber = String(handlerNumber || "").trim();

    if (!/^\+?[0-9\s()-]{7,18}$/.test(normalizedHandlerNumber)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid handler mobile number.",
      });
    }

    // Validate selected menu.

    if (!Array.isArray(selectedMenu) || selectedMenu.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please select at least one menu item.",
      });
    }

    // Validate each menu item.

    const validatedMenu = [];

    for (const item of selectedMenu) {
      if (!item || typeof item.name !== "string" || !item.name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Invalid menu item.",
        });
      }

      const price = Number(item.price);

      if (!Number.isFinite(price) || price < 0) {
        return res.status(400).json({
          success: false,
          message: `Invalid price for ${item.name}.`,
        });
      }

      validatedMenu.push({
        name: item.name.trim(),
        price,
        quantityPerPerson: 1,
      });
    }

    // Calculate amounts on the server.
    // Prices are calculated per person.

    const perPersonAmount = validatedMenu.reduce(
      (total, item) => total + item.price,
      0,
    );

    const estimatedAmount = perPersonAmount * guestCount;

    // Generate booking ID.

    const bookingId = await generateBookingId();

    // Save booking in MongoDB.
    // Admin can assign a handler later.

    const booking = await EventBooking.create({
      bookingId,
      eventType,
      eventDate: parsedEventDate,
      eventTime: eventTime.trim(),
      guests: guestCount,

      // Save the handler details submitted by the client.
      handlerName: handlerName.trim(),
      handlerNumber: normalizedHandlerNumber,

      selectedMenu: validatedMenu,
      perPersonAmount,
      estimatedAmount,
      status: "pending",
    });

    // ==========================================
    // NOTIFY CHEF AND ADMIN ABOUT NEW EVENT
    // ==========================================

    // Notification failures must not cancel the booking.
    try {
      const io = req.app.get("io");

      const staffNotification = {
        bookingId: booking.bookingId,
        eventType: booking.eventType,
        eventDate: booking.eventDate,
        eventTime: booking.eventTime,
        guests: booking.guests,
        title: "New Event Booking",
        message: `New ${booking.eventType} booking received for ${booking.guests} guests.`,
        type: "new_event_booking",
        createdAt: new Date(),
      };

      // Real-time notification for connected staff.
      if (io) {
        io.to("staff").emit("newEventBooking", staffNotification);
      }

      // Push notification for staff when they are away from the page.
      await sendStaffPush({
        title: "🦉 New Event Booking",
        body: staffNotification.message,
        message: staffNotification.message,
        type: "new_event_booking",
        url: "/event-management",
        data: {
          bookingId: booking.bookingId,
          eventType: booking.eventType,
          eventDate: booking.eventDate,
          eventTime: booking.eventTime,
          guests: booking.guests,
        },
      });
    } catch (notificationError) {
      console.error(
        "Failed to notify staff about event booking:",
        notificationError.message,
      );
    }

    return res.status(201).json({
      success: true,
      message: "Event booking submitted successfully.",
      data: booking,
    });
  } catch (error) {
    console.error("Create event booking error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create event booking.",
    });
  }
};

// ==========================================
// GET ALL EVENT BOOKINGS
// ADMIN / STAFF
// ==========================================

const getEventBookings = async (req, res) => {
  try {
    const bookings = await EventBooking.find()
      .sort({ eventDate: 1, eventTime: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    console.error("Get event bookings error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch event bookings.",
    });
  }
};

// ==========================================
// GET UPCOMING EVENTS
// ==========================================

const getUpcomingEventBookings = async (req, res) => {
  try {
    const today = getStartOfToday();

    const bookings = await EventBooking.find({
      eventDate: { $gte: today },
      status: { $nin: ["rejected", "cancelled"] },
    })
      .sort({ eventDate: 1, eventTime: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: bookings.length,
      message:
        bookings.length > 0
          ? "Upcoming events fetched successfully."
          : "No upcoming events found.",
      data: bookings,
    });
  } catch (error) {
    console.error("Get upcoming events error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch upcoming events.",
    });
  }
};

// ==========================================
// GET EVENT HISTORY
// Optional date: YYYY-MM-DD
// ==========================================

const getEventHistory = async (req, res) => {
  try {
    const { date } = req.query;

    let dateFilter;

    if (date) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return res.status(400).json({
          success: false,
          message: "Date must use YYYY-MM-DD format.",
        });
      }

      const [year, month, day] = date.split("-").map(Number);

      const startDate = new Date(year, month - 1, day);

      // Validate the calendar date.

      if (
        startDate.getFullYear() !== year ||
        startDate.getMonth() !== month - 1 ||
        startDate.getDate() !== day
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid calendar date.",
        });
      }

      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 1);

      dateFilter = {
        eventDate: {
          $gte: startDate,
          $lt: endDate,
        },
      };
    } else {
      // Without a date, return events before today.

      dateFilter = {
        eventDate: {
          $lt: getStartOfToday(),
        },
      };
    }

    const bookings = await EventBooking.find(dateFilter)
      .sort({ eventDate: -1, eventTime: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: bookings.length,
      message:
        bookings.length > 0
          ? "Event history fetched successfully."
          : "No events found for the selected date.",
      data: bookings,
    });
  } catch (error) {
    console.error("Get event history error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch event history.",
    });
  }
};

// ==========================================
// GET ONE EVENT BOOKING
// Accepts MongoDB ID or booking ID
// ==========================================

const getEventBooking = async (req, res) => {
  try {
    const { id } = req.params;

    const isMongoId = mongoose.Types.ObjectId.isValid(id);

    const booking = isMongoId
      ? await EventBooking.findById(id).lean()
      : await EventBooking.findOne({
          bookingId: id.trim(),
        }).lean();

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Event booking not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    console.error("Get event booking error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch event booking.",
    });
  }
};

// ==========================================
// FIND BOOKINGS BY HANDLER NAME OR BOOKING ID
// ==========================================

const lookupEventsByHandler = async (req, res) => {
  try {
    // Accept either a handler name or a booking ID.
    // Example booking ID: OWL-EV-0005.

    const searchValue =
      typeof req.body.handlerName === "string"
        ? req.body.handlerName.trim()
        : typeof req.body.bookingId === "string"
          ? req.body.bookingId.trim()
          : "";

    if (!searchValue) {
      return res.status(400).json({
        success: false,
        message: "Please enter a handler name or event booking ID.",
        data: [],
      });
    }

    let bookings;

    // If the input is a booking ID, search by bookingId.
    // Otherwise, search by handlerName.

    if (/^OWL-EV-\d+$/i.test(searchValue)) {
      const booking = await EventBooking.findOne({
        bookingId: searchValue,
      })
        .select(
          "bookingId eventType eventDate eventTime guests handlerName handlerNumber status selectedMenu perPersonAmount estimatedAmount",
        )
        .lean();

      bookings = booking ? [booking] : [];
    } else {
      bookings = await EventBooking.find({
        handlerName: {
          $regex: `^${escapeRegex(searchValue)}$`,
          $options: "i",
        },
      })
        .sort({ eventDate: -1 })
        .select(
          "bookingId eventType eventDate eventTime guests handlerName handlerNumber status",
        )
        .lean();
    }

    if (bookings.length === 0) {
      return res.status(404).json({
        success: false,
        message:
          "No event booking was found. Check the booking ID or handler name and try again.",
        data: [],
      });
    }

    return res.status(200).json({
      success: true,
      count: bookings.length,
      message: "Matching event booking(s) found.",
      data: bookings,
    });
  } catch (error) {
    console.error("Lookup event by handler error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to look up event bookings.",
    });
  }
};

// ==========================================
// ASSIGN / UPDATE EVENT HANDLER
// ADMIN
// ==========================================

const assignEventHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { handlerName, handlerNumber } = req.body;

    if (typeof handlerName !== "string" || !handlerName.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide the event handler name.",
      });
    }

    // Accept either MongoDB ID or booking ID.

    const booking = mongoose.Types.ObjectId.isValid(id)
      ? await EventBooking.findById(id)
      : await EventBooking.findOne({
          bookingId: id.trim(),
        });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Event booking not found.",
      });
    }

    if (["rejected", "cancelled"].includes(booking.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot assign a handler to a ${booking.status} booking.`,
      });
    }

    const normalizedHandlerNumber =
      typeof handlerNumber === "string" ? handlerNumber.trim() : "";

    // Validate the mobile number when one is supplied.

    if (
      normalizedHandlerNumber &&
      !/^\+?[0-9\s()-]{7,18}$/.test(normalizedHandlerNumber)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid handler mobile number.",
      });
    }

    booking.handlerName = handlerName.trim();
    booking.handlerNumber = normalizedHandlerNumber;

    await booking.save();

    return res.status(200).json({
      success: true,
      message: "Event handler assigned successfully.",
      data: booking,
    });
  } catch (error) {
    console.error("Assign event handler error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to assign event handler.",
    });
  }
};

// ==========================================
// UPDATE EVENT BOOKING STATUS
// ==========================================

const updateEventBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = [
      "pending",
      "approved",
      "rejected",
      "completed",
      "cancelled",
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event booking status.",
      });
    }

    const isMongoId = mongoose.Types.ObjectId.isValid(id);

    const booking = isMongoId
      ? await EventBooking.findById(id)
      : await EventBooking.findOne({
          bookingId: id.trim(),
        });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Event booking not found.",
      });
    }

    // Allowed status transitions.

    const allowedTransitions = {
      pending: ["approved", "rejected", "cancelled"],
      approved: ["completed", "cancelled"],
      rejected: [],
      completed: [],
      cancelled: [],
    };

    if (!allowedTransitions[booking.status]?.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Booking cannot move from ${booking.status} to ${status}.`,
      });
    }

    booking.status = status;

    await booking.save();

    return res.status(200).json({
      success: true,
      message: `Event booking status updated to ${status}.`,
      data: booking,
    });
  } catch (error) {
    console.error("Update event booking status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update event booking status.",
    });
  }
};

// ==========================================
// DELETE EVENT HISTORY
// ADMIN ONLY
// Deletes past event bookings.
// Upcoming bookings are preserved.
// ==========================================

const deleteEventHistory = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const result = await EventBooking.deleteMany({
      eventDate: { $lt: today },
    });

    return res.status(200).json({
      success: true,
      message: `Deleted ${
        result.deletedCount || 0
      } event history record(s). Upcoming bookings were preserved.`,
      deletedCount: result.deletedCount || 0,
    });
  } catch (error) {
    console.error("Delete event history error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete event history.",
    });
  }
};

// ==========================================
// DELETE ONE EVENT BOOKING
// ADMIN ONLY
// ==========================================

const deleteEventBooking = async (req, res) => {
  try {
    const { id } = req.params;

    const booking = await EventBooking.findById(id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Event booking not found.",
      });
    }

    await EventBooking.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Event booking deleted successfully.",
    });
  } catch (error) {
    console.error("Delete event booking error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete event booking.",
    });
  }
};

// ==========================================
// EXPORT CONTROLLERS
// ==========================================

module.exports = {
  createEventBooking,
  getEventBookings,
  getEventBooking,
  updateEventBookingStatus,
  getUpcomingEventBookings,
  getEventHistory,
  deleteEventHistory,
  deleteEventBooking,
  lookupEventsByHandler,
  assignEventHandler,
};