const express = require("express");

const {
  createEventBooking,
  getEventBookings,
  getEventBooking,
  updateEventBookingStatus,
  getUpcomingEventBookings,
  getEventHistory,
  deleteEventHistory,
  lookupEventsByHandler,
  assignEventHandler,
} = require("../controllers/eventBookingController");

const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

const {
  // Keep your existing imports
  deleteEventBooking,
} = require("../controllers/eventBookingController");

// Customer: Create event booking
router.post("/", createEventBooking);

// Search bookings by event handler
router.post("/lookup-by-handler", lookupEventsByHandler);

// Get upcoming events
router.get("/upcoming", getUpcomingEventBookings);

// Get event history
router.get("/history", getEventHistory);

// ADMIN ONLY: Delete past event history
// Keep this route before the generic /:id route.
// DELETE ONE EVENT BOOKING — ADMIN ONLY
router.delete(
  "/:id",
  protect,
  authorize("admin"),
  deleteEventBooking
);

// Get all event bookings
router.get("/", getEventBookings);

// Assign or update event handler
router.put("/:id/handler", assignEventHandler);

// Update booking status
router.put("/:id/status", updateEventBookingStatus);

// Get one event booking
router.get("/:id", getEventBooking);

module.exports = router;