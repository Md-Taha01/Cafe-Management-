const MenuItem = require("../models/MenuItem");

// ==========================================
// MENU REAL-TIME UPDATE HELPER
// ==========================================

const emitMenuUpdate = (req, action, menuItem = null) => {
  const io = req.app.get("io");

  if (!io) return;

  io.emit("menuUpdated", {
    action,
    itemId: menuItem?._id?.toString() || null,
    item: menuItem,
    updatedAt: new Date().toISOString(),
  });
};

// ==========================================
// UPLOADED IMAGE PATH HELPER
// ==========================================

const getUploadedImagePath = (file) => {
  if (!file) return "";

  return `/uploads/menu/${file.filename}`;
};

// ==========================================
// GET ALL MENU ITEMS
// ==========================================

const getMenuItems = async (req, res) => {
  try {
    const menuItems = await MenuItem.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: menuItems.length,
      data: menuItems,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch menu items",
      error: error.message,
    });
  }
};

// ==========================================
// GET SINGLE MENU ITEM
// ==========================================

const getMenuItem = async (req, res) => {
  try {
    const menuItem = await MenuItem.findById(req.params.id);

    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: "Menu item not found",
      });
    }

    res.status(200).json({
      success: true,
      data: menuItem,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch menu item",
      error: error.message,
    });
  }
};

// ==========================================
// CREATE MENU ITEM
// ==========================================

const createMenuItem = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      category,
      type,
      size,
      isAvailable,
      isTrending,
    } = req.body;

    if (
      !name ||
      !String(name).trim() ||
      price === undefined ||
      price === null ||
      !Number.isFinite(Number(price)) ||
      Number(price) < 0 ||
      !category ||
      !String(category).trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid name, price and category are required",
      });
    }

    // Support both uploaded files and an existing image URL.
    const uploadedDishImage = req.files?.image?.[0];
    const uploadedCategoryImage = req.files?.categoryImage?.[0];

    const image = uploadedDishImage
      ? getUploadedImagePath(uploadedDishImage)
      : req.body.image || "";

    const categoryImage = uploadedCategoryImage
      ? getUploadedImagePath(uploadedCategoryImage)
      : req.body.categoryImage || "";

    const menuItem = await MenuItem.create({
      name: String(name).trim(),
      description,
      price: Number(price),
      category: String(category).trim(),
      type,
      size,
      image,
      categoryImage,
      isAvailable,
      isTrending,
    });

    // Notify connected clients after saving to MongoDB.
    emitMenuUpdate(req, "created", menuItem);

    res.status(201).json({
      success: true,
      message: "Menu item created successfully",
      data: menuItem,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create menu item",
      error: error.message,
    });
  }
};

// ==========================================
// UPDATE MENU ITEM
// ==========================================

const updateMenuItem = async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "description",
      "price",
      "category",
      "type",
      "size",
      "image",
      "categoryImage",
      "isAvailable",
      "isTrending",
    ];

    // Only update supported menu fields.
    const updates = Object.fromEntries(
      Object.entries(req.body).filter(([key]) =>
        allowedFields.includes(key)
      )
    );

    // Validate price when supplied.
    if (
      updates.price !== undefined &&
      (
        updates.price === "" ||
        !Number.isFinite(Number(updates.price)) ||
        Number(updates.price) < 0
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid price",
      });
    }

    // Replace image paths only when new files are uploaded.
    const uploadedDishImage = req.files?.image?.[0];
    const uploadedCategoryImage = req.files?.categoryImage?.[0];

    if (uploadedDishImage) {
      updates.image = getUploadedImagePath(uploadedDishImage);
    }

    if (uploadedCategoryImage) {
      updates.categoryImage = getUploadedImagePath(
        uploadedCategoryImage
      );
    }

    // Convert values that arrive as strings in FormData.
    if (updates.price !== undefined) {
      updates.price = Number(updates.price);
    }

    if (updates.isAvailable !== undefined) {
      updates.isAvailable = updates.isAvailable === "true" ||
        updates.isAvailable === true;
    }

    if (updates.isTrending !== undefined) {
      updates.isTrending = updates.isTrending === "true" ||
        updates.isTrending === true;
    }

    const menuItem = await MenuItem.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: "Menu item not found",
      });
    }

    // Notify connected clients after updating MongoDB.
    emitMenuUpdate(req, "updated", menuItem);

    res.status(200).json({
      success: true,
      message: "Menu item updated successfully",
      data: menuItem,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update menu item",
      error: error.message,
    });
  }
};

// ==========================================
// DELETE MENU ITEM
// ==========================================

const deleteMenuItem = async (req, res) => {
  try {
    const menuItem = await MenuItem.findByIdAndDelete(req.params.id);

    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: "Menu item not found",
      });
    }

    // Notify clients so they can refresh their menus.
    emitMenuUpdate(req, "deleted", menuItem);

    res.status(200).json({
      success: true,
      message: "Menu item deleted successfully",
      data: {
        _id: menuItem._id,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete menu item",
      error: error.message,
    });
  }
};

// ==========================================
// EXPORT CONTROLLERS
// ==========================================

module.exports = {
  getMenuItems,
  getMenuItem,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
};
