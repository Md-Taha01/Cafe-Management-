const express = require("express");

const upload = require("../middleware/menuImageUpload");

const {
  getMenuItems,
  getMenuItem,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
} = require("../controllers/menuController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

const router = express.Router();

// ==========================================
// PUBLIC MENU
// ==========================================

// Get all menu items
router.get("/", getMenuItems);

// Get one menu item
router.get("/:id", getMenuItem);

// ==========================================
// ADMIN ONLY
// ==========================================

// Create a menu item with optional dish/category images
router.post(
  "/",
  protect,
  authorize("admin"),
  upload.fields([
    { name: "image", maxCount: 3 },
    { name: "categoryImage", maxCount: 3 },
  ]),
  createMenuItem
);

// Update a menu item with optional new images
router.put(
  "/:id",
  protect,
  authorize("admin"),
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "categoryImage", maxCount: 1 },
  ]),
  updateMenuItem
);

// Delete a menu item
router.delete(
  "/:id",
  protect,
  authorize("admin"),
  deleteMenuItem
);

module.exports = router;
