const express = require("express");
const router = express.Router();

const {
  getFeedback,
  createFeedback,
  deleteFeedback,
} = require("../controllers/feedbackController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

// Public: Get recent feedback
router.get("/", getFeedback);

// Public: Submit feedback
router.post("/", createFeedback);

// Admin only: Delete feedback
router.delete(
  "/:id",
  protect,
  authorize("admin"),
  deleteFeedback
);

module.exports = router;