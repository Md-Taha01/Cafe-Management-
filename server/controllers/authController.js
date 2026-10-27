const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");

// ==========================================
// LOGIN
// ==========================================

const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // -----------------------------
    // VALIDATION
    // -----------------------------

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Username and password are required",
      });
    }

    const me = async (req, res) => {
      try {
        res.json({
          success: true,
          user: {
            id: req.user._id,
            name: req.user.name,
            username: req.user.username,
            role: req.user.role,
          },
        });
      } catch (error) {
        console.error("Get current user error:", error);

        res.status(500).json({
          success: false,
          message: "Failed to get current user",
        });
      }
    };

    // -----------------------------
    // FIND USER
    // -----------------------------

    const user = await User.findOne({ username });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password",
      });
    }

    // -----------------------------
    // CHECK ACTIVE STATUS
    // -----------------------------

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "This account is inactive",
      });
    }

    // -----------------------------
    // CHECK PASSWORD
    // -----------------------------

    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password",
      });
    }

    // -----------------------------
    // CREATE JWT
    // -----------------------------

    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || "1d",
      },
    );

    // -----------------------------
    // RESPONSE
    // -----------------------------

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          username: user.username,
          role: user.role,
        },
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      success: false,
      message: "Login failed",
      error: error.message,
    });
  }
};

module.exports = {
  login,
};
