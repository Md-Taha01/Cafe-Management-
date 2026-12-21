const menuDish = [
  // =================================
  // 2. PIZZA
  // =================================

  {
    category: "Pizza",
    groups: [
      {
        name: "Chicken Small",
        type: "chicken",
        items: [
          { name: "Chicken Cheese Pizza", price: 129 },
          { name: "Chicken Tikka Pizza", price: 139 },
          { name: "Chicken Popcorn Pizza", price: 149 },
          { name: "Chicken Kabab Pizza", price: 159 },
          { name: "Chicken Tandoori Pizza", price: 169 },
          { name: "Chicken Creamy Pizza", price: 169 },
          { name: "Chicken 2 in 1 Pizza", price: 149 },
        ],
      },

      {
        name: "Chicken Large",
        type: "chicken",
        items: [
          { name: "Chicken Cheese Pizza", price: 199 },
          { name: "Chicken Tikka Pizza", price: 219 },
          { name: "Chicken Popcorn Pizza", price: 229 },
          { name: "Chicken Kabab Pizza", price: 249 },
          { name: "Chicken Tandoori Pizza", price: 249 },
          { name: "Chicken Creamy Pizza", price: 269 },
          { name: "Chicken 2 in 1 Pizza", price: 229 },
        ],
      },

      {
        name: "Veg Small",
        type: "veg",
        items: [
          { name: "Plain Cheese Pizza", price: 119 },
          { name: "Veg Corn Pizza", price: 129 },
          { name: "Margherita Cheese Pizza", price: 169 },
          { name: "Veggie Lover Cheese Pizza", price: 169 },
          { name: "Veg Paneer Cheese Pizza", price: 149 },
        ],
      },

      {
        name: "Veg Large",
        type: "veg",
        items: [
          { name: "Plain Cheese Pizza", price: 169 },
          { name: "Veg Corn Pizza", price: 179 },
          { name: "Margherita Cheese Pizza", price: 229 },
          { name: "Veggie Lover Cheese Pizza", price: 229 },
          { name: "Veg Paneer Cheese Pizza", price: 199 },
        ],
      },
    ],
  },

  // =================================
  // 3. SANDWICH
  // =================================

  {
    category: "Sandwich",
    groups: [
      {
        name: "Single Chicken",
        type: "chicken",
        items: [
          { name: "Chicken Cheese Sandwich", price: 119 },
          { name: "Chicken Tikka Sandwich", price: 139 },
          { name: "Chicken Popcorn Sandwich", price: 139 },
          { name: "Chicken Schezwan Sandwich", price: 139 },
          { name: "Chicken Tandoori Schezwan Sandwich", price: 149 },
        ],
      },

      {
        name: "Triple Chicken",
        type: "chicken",
        items: [
          { name: "Chicken Cheese Triple Sandwich", price: 179 },
          { name: "Chicken Tikka Triple Sandwich", price: 209 },
          { name: "Chicken Popcorn Triple Sandwich", price: 209 },
          { name: "Chicken Schezwan Triple Sandwich", price: 209 },
          { name: "Chicken Tandoori Schezwan Triple Sandwich", price: 219 },
        ],
      },

      {
        name: "Regular Veg",
        type: "veg",
        items: [
          { name: "Regular Veg Cheese Sandwich", price: 89 },
          { name: "Corn Sandwich", price: 79 },
          { name: "Veg Peri Peri Sandwich", price: 99 },
          { name: "Veg Tandoori Sandwich", price: 99 },
          { name: "Veg Schezwan Sandwich", price: 109 },
          { name: "Paneer Veg Sandwich", price: 119 },
          { name: "Veggie Lover Sandwich", price: 119 },
        ],
      },

      {
        name: "Triple Veg",
        type: "veg",
        items: [
          { name: "Regular Veg Cheese Triple Sandwich", price: 109 },
          { name: "Corn Triple Sandwich", price: 119 },
          { name: "Veg Peri Peri Triple Sandwich", price: 129 },
          { name: "Veg Tandoori Triple Sandwich", price: 129 },
          { name: "Veg Schezwan Triple Sandwich", price: 139 },
          { name: "Paneer Veg Triple Sandwich", price: 149 },
          { name: "Veggie Lover Triple Sandwich", price: 149 },
        ],
      },
    ],
  },

  // =================================
  // 4. BURGER
  // =================================

  {
    category: "Burger",
    items: [
      { name: "Zinger Burger", price: 99 },
      { name: "Chicken Cheese Burger", price: 119 },
      { name: "Tandoori Burger", price: 149 },
      { name: "Chicken Peri Peri Burger", price: 129 },
      { name: "Paneer Potato Peri Peri Burger", price: 109 },
      { name: "Tandoori Veg Burger", price: 129 },
    ],
  },

  // =================================
  // 1. SHAWARMA
  // =================================

  {
    category: "Shawarma",
    items: [
      { name: "Regular Shawarma", price: 80 },
      { name: "Cheese Shawarma", price: 109 },
      { name: "Double Chicken Shawarma", price: 120 },
      { name: "Zinger Shawarma", price: 140 },
      { name: "Half Fry Shawarma (Owl Spcl.)", price: 149 },
    ],
  },

  // =================================
  // 5. FRIES
  // =================================

  {
    category: "Fries",
    items: [
      { name: "Plain Fries", price: 69 },
      { name: "Salted Fries", price: 79 },
      { name: "Peri Peri Fries", price: 89 },
      { name: "Loaded with Mayonnaise Fries", price: 109 },
      { name: "Loaded with Cheese Fries", price: 119 },
      { name: "Popcorn Loaded Fries", price: 159 },
    ],
  },

  // =================================
  // 6. MAGGIE
  // =================================

  {
    category: "Maggie",
    items: [
      { name: "Plain Veg Maggie", price: 59 },
      { name: "Chicken Maggie", price: 89 },
      { name: "Egg Maggie", price: 89 },
      { name: "Chicken Cheese Maggie", price: 119 },
      { name: "Veg Cheese Maggie", price: 89 },
      { name: "Korean Veg Maggie", price: 129 },
      { name: "Korean Chicken Maggie", price: 169 },
    ],
  },

  // =================================
  // 7. PASTA
  // =================================

  {
    category: "Pasta",
    groups: [
      {
        name: "Chicken",
        type: "chicken",
        items: [
          { name: "Chicken Pasta", price: 119 },
          { name: "White Sauce Chicken Pasta", price: 129 },
          { name: "Creamy Chicken Pasta", price: 149 },
          { name: "Red Sauce Chicken Pasta", price: 129 },
        ],
      },

      {
        name: "Veg",
        type: "veg",
        items: [
          { name: "Veg Pasta", price: 89 },
          { name: "White Sauce Veg Pasta", price: 109 },
          { name: "Creamy Veg Pasta", price: 129 },
          { name: "Red Sauce Veg Pasta", price: 109 },
        ],
      },
    ],
  },

  // =================================
  // 8. KABAB
  // =================================

  {
    category: "Kabab",
    items: [
      { name: "Chicken Kabab", price: 129 },
      { name: "Chicken Cheese Kabab", price: 139 },
      { name: "Mughlai Kabab", price: 139 },
      { name: "Chicken Malai Kabab (Owl Spcl.)", price: 169 },
      { name: "Paratha", price: 30 },
    ],
  },

  // =================================
  // 9. BONELESS
  // =================================

  {
    category: "Boneless",
    items: [
      { name: "Popcorn", price: 119 },
      { name: "Chicken Cheese Popcorn", price: 149 },
      { name: "Loaded Chicken Popcorn", price: 179 },
      { name: "Chicken Crispy", price: 159 },
      { name: "Chicken Zinger Fingers", price: 169 },
    ],
  },

  // =================================
  // 10. KUNAFA
  // =================================

  {
    category: "Kunafa",
    items: [
      { name: "Cheese Kunafa", price: 349 },
      { name: "Creamy Kunafa", price: 349 },
      { name: "Nutella Kunafa", price: 359 },
      { name: "Butterscotch Kunafa", price: 379 },
      { name: "Cheese with Dry Fruits Kunafa", price: 399 },
      { name: "Nutella with Chocolate Kunafa", price: 389 },
    ],
  },

  // =================================
  // 11. SHAKES
  // =================================

  {
    category: "Shakes",
    items: [
      { name: "Cold Coffee", price: 79 },
      { name: "Chocolate Shake", price: 99 },
      { name: "Mango Shake", price: 99 },
      { name: "Blueberry Shake", price: 99 },
      { name: "Strawberry Shake", price: 99 },
      { name: "Litchi Shake", price: 99 },
      { name: "Pineapple Shake", price: 99 },
      { name: "Jamun Shake", price: 99 },
      { name: "Oreo Shake", price: 119 },
      { name: "Sitafal Shake", price: 149 },
      { name: "Dry Fruit Shake", price: 199 },
    ],
  },

  // =================================
  // 12. BOBA SPECIAL
  // =================================

  {
    category: "Boba Special",
    items: [
      { name: "Coffee Boba", price: 129 },
      { name: "Mango Boba", price: 149 },
      { name: "Strawberry Boba", price: 149 },
      { name: "Blueberry Boba", price: 139 },
    ],
  },

  // =================================
  // 13. MOJITO
  // =================================

  {
    category: "Mojito",
    items: [
      { name: "Mojito", price: 99 },
      { name: "Blue Lagoon", price: 109 },
      { name: "Blackcurrant", price: 109 },
    ],
  },

  // =================================
  // 15. DESERT
  // =================================

  {
    category: "Desert",
    items: [
      { name: "Waffle", price: 199 },
      { name: "Brownie", price: 129 },
      { name: "Brownie with Ice Cream", price: 149 },
      { name: "Sizzling Brownie", price: 219 },
      { name: "Chocolate Sandwich", price: 119 },
    ],
  },

  // =================================
  // 14. COFFEE & TEA (DIKASHAN)
  // =================================

  {
    category: "Coffee & Tea (Dikashan)",
    items: [
      { name: "Coffee", price: 30 },
      { name: "Tea", price: 30 },
    ],
  },
];

export default menuDish;
