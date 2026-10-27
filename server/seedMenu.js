const mongoose = require("mongoose");
require("dotenv").config();

const connectDB = require("./config/db");
const MenuItem = require("./models/MenuItem");

const seedMenu = async () => {
  try {
    await connectDB();

    // Remove old menu
    await MenuItem.deleteMany({});

    const menuItems = [
      // =========================
      // 1. SHAWARMA
      // =========================

      {
        name: "Regular Shawarma",
        price: 80,
        category: "Shawarma",
      },
      {
        name: "Cheese Shawarma",
        price: 109,
        category: "Shawarma",
      },
      {
        name: "Double Chicken Shawarma",
        price: 120,
        category: "Shawarma",
      },
      {
        name: "Zinger Shawarma",
        price: 140,
        category: "Shawarma",
      },
      {
        name: "Half Fry Shawarma (Owl Spcl.)",
        price: 149,
        category: "Shawarma",
      },

      // =========================
      // 2. PIZZA
      // =========================

      // Chicken Small

      {
        name: "Chicken Cheese Pizza",
        price: 129,
        category: "Pizza",
        size: "Small",
        type: "Chicken",
      },
      {
        name: "Chicken Tikka Pizza",
        price: 139,
        category: "Pizza",
        size: "Small",
        type: "Chicken",
      },
      {
        name: "Chicken Popcorn Pizza",
        price: 149,
        category: "Pizza",
        size: "Small",
        type: "Chicken",
      },
      {
        name: "Chicken Kabab Pizza",
        price: 159,
        category: "Pizza",
        size: "Small",
        type: "Chicken",
      },
      {
        name: "Chicken Tandoori Pizza",
        price: 169,
        category: "Pizza",
        size: "Small",
        type: "Chicken",
      },
      {
        name: "Chicken Creamy Pizza",
        price: 169,
        category: "Pizza",
        size: "Small",
        type: "Chicken",
      },
      {
        name: "Chicken 2 in 1 Pizza",
        price: 149,
        category: "Pizza",
        size: "Small",
        type: "Chicken",
      },

      // Chicken Large

      {
        name: "Chicken Cheese Pizza",
        price: 199,
        category: "Pizza",
        size: "Large",
        type: "Chicken",
      },
      {
        name: "Chicken Tikka Pizza",
        price: 219,
        category: "Pizza",
        size: "Large",
        type: "Chicken",
      },
      {
        name: "Chicken Popcorn Pizza",
        price: 229,
        category: "Pizza",
        size: "Large",
        type: "Chicken",
      },
      {
        name: "Chicken Kabab Pizza",
        price: 249,
        category: "Pizza",
        size: "Large",
        type: "Chicken",
      },
      {
        name: "Chicken Tandoori Pizza",
        price: 249,
        category: "Pizza",
        size: "Large",
        type: "Chicken",
      },
      {
        name: "Chicken Creamy Pizza",
        price: 269,
        category: "Pizza",
        size: "Large",
        type: "Chicken",
      },
      {
        name: "Chicken 2 in 1 Pizza",
        price: 229,
        category: "Pizza",
        size: "Large",
        type: "Chicken",
      },

      // Veg Small

      {
        name: "Plain Cheese Pizza",
        price: 119,
        category: "Pizza",
        size: "Small",
        type: "Veg",
      },
      {
        name: "Veg Corn Pizza",
        price: 129,
        category: "Pizza",
        size: "Small",
        type: "Veg",
      },
      {
        name: "Margherita Cheese Pizza",
        price: 169,
        category: "Pizza",
        size: "Small",
        type: "Veg",
      },
      {
        name: "Veggie Lover Cheese Pizza",
        price: 169,
        category: "Pizza",
        size: "Small",
        type: "Veg",
      },
      {
        name: "Veg Paneer Cheese Pizza",
        price: 149,
        category: "Pizza",
        size: "Small",
        type: "Veg",
      },

      // Veg Large

      {
        name: "Plain Cheese Pizza",
        price: 169,
        category: "Pizza",
        size: "Large",
        type: "Veg",
      },
      {
        name: "Veg Corn Pizza",
        price: 179,
        category: "Pizza",
        size: "Large",
        type: "Veg",
      },
      {
        name: "Margherita Cheese Pizza",
        price: 229,
        category: "Pizza",
        size: "Large",
        type: "Veg",
      },
      {
        name: "Veggie Lover Cheese Pizza",
        price: 229,
        category: "Pizza",
        size: "Large",
        type: "Veg",
      },
      {
        name: "Veg Paneer Cheese Pizza",
        price: 199,
        category: "Pizza",
        size: "Large",
        type: "Veg",
      },

      // =========================
      // 3. SANDWICH
      // =========================

      // Single Chicken

      {
        name: "Chicken Cheese Sandwich",
        price: 119,
        category: "Sandwich",
        type: "Single Chicken",
      },
      {
        name: "Chicken Tikka Sandwich",
        price: 139,
        category: "Sandwich",
        type: "Single Chicken",
      },
      {
        name: "Chicken Popcorn Sandwich",
        price: 139,
        category: "Sandwich",
        type: "Single Chicken",
      },
      {
        name: "Chicken Schezwan Sandwich",
        price: 139,
        category: "Sandwich",
        type: "Single Chicken",
      },
      {
        name: "Chicken Tandoori Schezwan Sandwich",
        price: 149,
        category: "Sandwich",
        type: "Single Chicken",
      },

      // Triple Chicken

      {
        name: "Chicken Cheese Triple Sandwich",
        price: 179,
        category: "Sandwich",
        type: "Triple Chicken",
      },
      {
        name: "Chicken Tikka Triple Sandwich",
        price: 209,
        category: "Sandwich",
        type: "Triple Chicken",
      },
      {
        name: "Chicken Popcorn Triple Sandwich",
        price: 209,
        category: "Sandwich",
        type: "Triple Chicken",
      },
      {
        name: "Chicken Schezwan Triple Sandwich",
        price: 209,
        category: "Sandwich",
        type: "Triple Chicken",
      },
      {
        name: "Chicken Tandoori Schezwan Triple Sandwich",
        price: 219,
        category: "Sandwich",
        type: "Triple Chicken",
      },

      // Regular Veg

      {
        name: "Regular Veg Cheese Sandwich",
        price: 89,
        category: "Sandwich",
        type: "Regular Veg",
      },
      {
        name: "Corn Sandwich",
        price: 79,
        category: "Sandwich",
        type: "Regular Veg",
      },
      {
        name: "Veg Peri Peri Sandwich",
        price: 99,
        category: "Sandwich",
        type: "Regular Veg",
      },
      {
        name: "Veg Tandoori Sandwich",
        price: 99,
        category: "Sandwich",
        type: "Regular Veg",
      },
      {
        name: "Veg Schezwan Sandwich",
        price: 109,
        category: "Sandwich",
        type: "Regular Veg",
      },
      {
        name: "Paneer Veg Sandwich",
        price: 119,
        category: "Sandwich",
        type: "Regular Veg",
      },
      {
        name: "Veggie Lover Sandwich",
        price: 119,
        category: "Sandwich",
        type: "Regular Veg",
      },

      // Triple Veg

      {
        name: "Regular Veg Cheese Triple Sandwich",
        price: 109,
        category: "Sandwich",
        type: "Triple Veg",
      },
      {
        name: "Corn Triple Sandwich",
        price: 119,
        category: "Sandwich",
        type: "Triple Veg",
      },
      {
        name: "Veg Peri Peri Triple Sandwich",
        price: 129,
        category: "Sandwich",
        type: "Triple Veg",
      },
      {
        name: "Veg Tandoori Triple Sandwich",
        price: 129,
        category: "Sandwich",
        type: "Triple Veg",
      },
      {
        name: "Veg Schezwan Triple Sandwich",
        price: 139,
        category: "Sandwich",
        type: "Triple Veg",
      },
      {
        name: "Paneer Veg Triple Sandwich",
        price: 149,
        category: "Sandwich",
        type: "Triple Veg",
      },
      {
        name: "Veggie Lover Triple Sandwich",
        price: 149,
        category: "Sandwich",
        type: "Triple Veg",
      },

      // =========================
      // 4. BURGER
      // =========================

      {
        name: "Zinger Burger",
        price: 99,
        category: "Burger",
      },
      {
        name: "Chicken Cheese Burger",
        price: 119,
        category: "Burger",
      },
      {
        name: "Tandoori Burger",
        price: 149,
        category: "Burger",
      },
      {
        name: "Chicken Peri Peri Burger",
        price: 129,
        category: "Burger",
      },
      {
        name: "Paneer Potato Peri Peri Burger",
        price: 109,
        category: "Burger",
      },
      {
        name: "Tandoori Veg Burger",
        price: 129,
        category: "Burger",
      },

      // =========================
      // 5. FRIES
      // =========================

      {
        name: "Plain Fries",
        price: 69,
        category: "Fries",
      },
      {
        name: "Salted Fries",
        price: 79,
        category: "Fries",
      },
      {
        name: "Peri Peri Fries",
        price: 89,
        category: "Fries",
      },
      {
        name: "Loaded with Mayonnaise Fries",
        price: 109,
        category: "Fries",
      },
      {
        name: "Loaded with Cheese Fries",
        price: 119,
        category: "Fries",
      },
      {
        name: "Popcorn Loaded Fries",
        price: 159,
        category: "Fries",
      },

      // =========================
      // 6. MAGGIE
      // =========================

      {
        name: "Plain Veg Maggie",
        price: 59,
        category: "Maggie",
      },
      {
        name: "Chicken Maggie",
        price: 89,
        category: "Maggie",
      },
      {
        name: "Egg Maggie",
        price: 89,
        category: "Maggie",
      },
      {
        name: "Chicken Cheese Maggie",
        price: 119,
        category: "Maggie",
      },
      {
        name: "Veg Cheese Maggie",
        price: 89,
        category: "Maggie",
      },
      {
        name: "Korean Veg Maggie",
        price: 129,
        category: "Maggie",
      },
      {
        name: "Korean Chicken Maggie",
        price: 169,
        category: "Maggie",
      },

      // =========================
      // 7. PASTA
      // =========================

      {
        name: "Chicken Pasta",
        price: 119,
        category: "Pasta",
        type: "Chicken",
      },
      {
        name: "White Sauce Chicken Pasta",
        price: 129,
        category: "Pasta",
        type: "Chicken",
      },
      {
        name: "Creamy Chicken Pasta",
        price: 149,
        category: "Pasta",
        type: "Chicken",
      },
      {
        name: "Red Sauce Chicken Pasta",
        price: 129,
        category: "Pasta",
        type: "Chicken",
      },
      {
        name: "Veg Pasta",
        price: 89,
        category: "Pasta",
        type: "Veg",
      },
      {
        name: "White Sauce Veg Pasta",
        price: 109,
        category: "Pasta",
        type: "Veg",
      },
      {
        name: "Creamy Veg Pasta",
        price: 129,
        category: "Pasta",
        type: "Veg",
      },
      {
        name: "Red Sauce Veg Pasta",
        price: 109,
        category: "Pasta",
        type: "Veg",
      },

      // =========================
      // 8. KABAB
      // =========================

      {
        name: "Chicken Kabab",
        price: 129,
        category: "Kabab",
      },
      {
        name: "Chicken Cheese Kabab",
        price: 139,
        category: "Kabab",
      },
      {
        name: "Mughlai Kabab",
        price: 139,
        category: "Kabab",
      },
      {
        name: "Chicken Malai Kabab (Owl Spcl.)",
        price: 169,
        category: "Kabab",
      },

      // =========================
      // 9. BONELESS
      // =========================

      {
        name: "Popcorn",
        price: 119,
        category: "Boneless",
      },
      {
        name: "Chicken Cheese Popcorn",
        price: 149,
        category: "Boneless",
      },
      {
        name: "Loaded Chicken Popcorn",
        price: 179,
        category: "Boneless",
      },
      {
        name: "Chicken Crispy",
        price: 159,
        category: "Boneless",
      },
      {
        name: "Chicken Zinger Fingers",
        price: 169,
        category: "Boneless",
      },

      // =========================
      // 10. KUNAFA
      // =========================

      {
        name: "Cheese Kunafa",
        price: 349,
        category: "Kunafa",
      },
      {
        name: "Creamy Kunafa",
        price: 349,
        category: "Kunafa",
      },
      {
        name: "Nutella Kunafa",
        price: 359,
        category: "Kunafa",
      },
      {
        name: "Butterscotch Kunafa",
        price: 379,
        category: "Kunafa",
      },
      {
        name: "Cheese with Dry Fruits Kunafa",
        price: 399,
        category: "Kunafa",
      },
      {
        name: "Nutella with Chocolate Kunafa",
        price: 389,
        category: "Kunafa",
      },

      // =========================
      // 11. SHAKES
      // =========================

      {
        name: "Cold Coffee",
        price: 79,
        category: "Shakes",
      },
      {
        name: "Chocolate Shake",
        price: 99,
        category: "Shakes",
      },
      {
        name: "Mango Shake",
        price: 99,
        category: "Shakes",
      },
      {
        name: "Blueberry Shake",
        price: 99,
        category: "Shakes",
      },
      {
        name: "Strawberry Shake",
        price: 99,
        category: "Shakes",
      },
      {
        name: "Litchi Shake",
        price: 99,
        category: "Shakes",
      },
      {
        name: "Pineapple Shake",
        price: 99,
        category: "Shakes",
      },
      {
        name: "Jamun Shake",
        price: 99,
        category: "Shakes",
      },
      {
        name: "Oreo Shake",
        price: 119,
        category: "Shakes",
      },
      {
        name: "Sitafal Shake",
        price: 149,
        category: "Shakes",
      },
      {
        name: "Dry Fruit Shake",
        price: 199,
        category: "Shakes",
      },

      // =========================
      // 12. BOBA SPECIAL
      // =========================

      {
        name: "Coffee Boba",
        price: 129,
        category: "Boba Special",
      },
      {
        name: "Mango Boba",
        price: 149,
        category: "Boba Special",
      },
      {
        name: "Strawberry Boba",
        price: 149,
        category: "Boba Special",
      },
      {
        name: "Blueberry Boba",
        price: 139,
        category: "Boba Special",
      },

      // =========================
      // 13. MOJITO
      // =========================

      {
        name: "Mojito",
        price: 99,
        category: "Mojito",
      },
      {
        name: "Blue Lagoon",
        price: 109,
        category: "Mojito",
      },
      {
        name: "Blackcurrant",
        price: 109,
        category: "Mojito",
      },

      // =========================
      // 14. COFFEE & TEA
      // =========================

      {
        name: "Coffee",
        price: 30,
        category: "Coffee & Tea (Dikashan)",
      },
      {
        name: "Tea",
        price: 30,
        category: "Coffee & Tea (Dikashan)",
      },

      // =========================
      // 15. DESERT
      // =========================

      {
        name: "Waffle",
        price: 199,
        category: "Desert",
      },
      {
        name: "Brownie",
        price: 129,
        category: "Desert",
      },
      {
        name: "Brownie with Ice Cream",
        price: 149,
        category: "Desert",
      },
      {
        name: "Sizzling Brownie",
        price: 219,
        category: "Desert",
      },
      {
        name: "Chocolate Sandwich",
        price: 119,
        category: "Desert",
      },
    ];

    // Insert new menu
    await MenuItem.insertMany(menuItems);

    console.log("=================================");
    console.log("New menu seeded successfully");
    console.log(`Total items added: ${menuItems.length}`);
    console.log("=================================");

    process.exit(0);
  } catch (error) {
    console.error(
      "Menu seeding failed:",
      error.message
    );

    process.exit(1);
  }
};

seedMenu();