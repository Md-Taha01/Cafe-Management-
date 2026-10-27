const express = require("express");

const {
  login,
} = require("../controllers/authController");

const {
  protect,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Login
router.post("/login", login);


module.exports = router;