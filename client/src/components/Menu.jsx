import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import menuDish from "./menuDish";
import owlsLogo from "../assets/owlsLogo.png";
import boba1 from "../assets/Boba 1.png";
import boneless1 from "../assets/Boneless 1.png";
import boneless2 from "../assets/Boneless 2.png";
import burger1 from "../assets/Burger 1.png";
import burger2 from "../assets/Burger 2.png";
import coffee1 from "../assets/Coffe 1.png";
import desert1 from "../assets/Desert 1.png";
import desert2 from "../assets/Desert 2.png";
import fries1 from "../assets/Fries 1.png";
import fries2 from "../assets/Fries 2.png";
import kabab1 from "../assets/Kabab 1.png";
import kabab2 from "../assets/Kabab 2.png";
import kunafa1 from "../assets/Kunafa 1.png";
import kunafa2 from "../assets/Kunafa 2.png";
import maggie1 from "../assets/Maggie 1.png";
import maggie2 from "../assets/Maggie 2.png";
import maggie3 from "../assets/Maggie 3.png";
import mojito1 from "../assets/Mojito 1.png";
import pasta1 from "../assets/Pasta 1.png";
import pasta2 from "../assets/Pasta 2.png";
import sandwich1 from "../assets/Sandwich 1.png";
import sandwich2 from "../assets/Sandwich 2.png";
import sandwich3 from "../assets/Sandwich 3.png";
import sandwich4 from "../assets/Sandwich 4.png";
import sandwich5 from "../assets/Sandwich 5.png";
import sandwich6 from "../assets/Sandwich 6.png";
import sandwich7 from "../assets/Sandwich 7.png";
import sandwich8 from "../assets/Sandwich 8.png";
import sandwich9 from "../assets/Sandwich 9.png";
import sandwich10 from "../assets/Sandwich 10.png";
import shakes1 from "../assets/Shakes 1.png";
import shakes2 from "../assets/Shakes 2.png";
import shakes3 from "../assets/Shakes 3.png";
import shakes4 from "../assets/Shakes 4.png";
import shawarma1 from "../assets/Shawarma 1.png";
import shawarma2 from "../assets/Shawarma 2.png";
import tea1 from "../assets/Tea 1.png";
import pizza1 from "../assets/Pizza 1.png";
import pizza2 from "../assets/Pizza 2.png";
import pizza3 from "../assets/Pizza 3.png";
import pizza4 from "../assets/Pizza 4.png";
import pizza5 from "../assets/Pizza 5.png";
import pizza6 from "../assets/Pizza 6.png";
import pizza7 from "../assets/Pizza 7.png";
import pizza8 from "../assets/Pizza 8.png";
import pizza9 from "../assets/Pizza 9.png";
import pizza10 from "../assets/Pizza 10.png";

const MENU_IMAGES = {
  Shawarma: [shawarma1, shawarma2],
  "Pizza|Chicken Small": [pizza1, pizza2, pizza3],
  "Pizza|Chicken Large": [pizza4, pizza5, pizza6],
  "Pizza|Veg Small": [pizza7, pizza8],
  "Pizza|Veg Large": [pizza9, pizza10],
  "Sandwich|Single Chicken": [sandwich1, sandwich2],
  "Sandwich|Triple Chicken": [sandwich3, sandwich4],
  "Sandwich|Regular Veg": [sandwich5, sandwich6, sandwich7],
  "Sandwich|Triple Veg": [sandwich8, sandwich9, sandwich10],
  Burger: [burger1, burger2],
  Fries: [fries1, fries2],
  Maggie: [maggie1, maggie2, maggie3],
  "Pasta|Chicken": [pasta1],
  "Pasta|Veg": [pasta2],
  Kabab: [kabab1, kabab2],
  Boneless: [boneless1, boneless2],
  Kunafa: [kunafa1, kunafa2],
  Shakes: [shakes1, shakes2, shakes3, shakes4],
  "Boba Special": [boba1],
  Mojito: [mojito1],
  "Coffee & Tea (Dikashan)": [tea1, coffee1],
  Desert: [desert1, desert2],
};

const API_URL = "https://cafe-management-of7x.onrender.com";

function Menu({
  HutsNumber,
  onBack,
  cart,
  onAddToCart,
  onIncrease,
  onDecrease,
  totalItems,
  totalPrice,
  onViewCart,

  // ORDER STATUS
  orderedItems,
  orderedTotalItems,
  orderedTotalPrice,
  showOrderStatus,
  orderExpanded,
  onToggleOrder,
  orderStatus,
}) {
  // =================================
  // MENU DATA FROM BACKEND
  // =================================

  const [menuData, setMenuData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =================================
  // SEARCH / CATEGORY
  // =================================

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // =================================
  // FETCH MENU FROM BACKEND
  // =================================

  useEffect(() => {
    let isMounted = true;

    const fetchMenu = async (showLoader = false) => {
      try {
        if (showLoader && isMounted) {
          setLoading(true);
        }

        if (isMounted) {
          setError("");
        }

        const response = await fetch(`${API_URL}/api/menu`);

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load menu");
        }

        if (!Array.isArray(result.data)) {
          throw new Error("Invalid menu data received from server");
        }

        if (isMounted) {
          // Keep unavailable dishes visible so customers can see their status.
          // Deleted dishes disappear after the next successful fetch.
          setMenuData(result.data);
        }
      } catch (error) {
        console.error("Menu fetch error:", error);

        if (isMounted) {
          setError("Unable to load menu. Please try again.");
        }
      } finally {
        if (isMounted && showLoader) {
          setLoading(false);
        } else if (isMounted) {
          setLoading(false);
        }
      }
    };

    // Initial menu load.
    fetchMenu(true);

    // =================================
    // REAL-TIME MENU UPDATES
    // =================================

    const socket = io(API_URL, {
      path: "/socket.io",
      transports: ["websocket", "polling"],
      reconnection: true,
    });

    const handleMenuUpdated = () => {
      // Refetch from MongoDB after an admin creates,
      // updates, or deletes a menu item.
      fetchMenu(false);
    };

    socket.on("menuUpdated", handleMenuUpdated);

    return () => {
      isMounted = false;
      socket.off("menuUpdated", handleMenuUpdated);
      socket.disconnect();
    };
  }, []);

  // =================================
  // CATEGORIES
  // =================================

  // Keep all existing predefined categories visible.
  // Also include categories created by Admin that are
  // not already present in menuDish.
  const existingCategories = menuDish.map((section) => section.category);

  const dynamicCategories = [
    ...new Set(
      menuData
        .map((item) => item.category)
        .filter(
          (category) => category && !existingCategories.includes(category),
        ),
    ),
  ];

  const categories = ["All", ...existingCategories, ...dynamicCategories];

  // =================================
  // SEARCH / CATEGORY FILTER
  // =================================

  const searchText = search.trim().toLowerCase();

  // Search matches dish names, category names, and configured group names.
  // A group-name match keeps every available dish in that group visible.
  const filteredMenu = menuData.filter((item) => {
    const itemName = (item.name || "").trim().toLowerCase();
    const itemCategory = (item.category || "").trim().toLowerCase();

    const categorySection = menuDish.find(
      (section) =>
        (section.category || "").trim().toLowerCase() === itemCategory,
    );

    const groupNameMatches = (categorySection?.groups || []).some((group) =>
      (group.name || "").trim().toLowerCase().includes(searchText),
    );

    const matchesSearch =
      !searchText ||
      itemName.includes(searchText) ||
      itemCategory.includes(searchText) ||
      groupNameMatches;

    const matchesCategory =
      selectedCategory === "All" || item.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // =================================
  // GROUP MATCHING
  // =================================

  const getGroupItems = (section, group, sectionItems) => {
    const groupName = (group.name || "").trim().toLowerCase();
    const groupType = (group.type || "").trim().toLowerCase();

    return sectionItems.filter((item) => {
      const itemName = (item.name || "").trim().toLowerCase();
      const itemType = (item.type || "").trim().toLowerCase();
      const itemSize = (item.size || "").trim().toLowerCase();

      // When a search exactly targets a configured group, show every dish
      // in that group according to the group definition.
      const groupSearchMatch = searchText && groupName.includes(searchText);

      if (section.category === "Pizza") {
        const expectedType =
          groupType || (groupName.includes("chicken") ? "chicken" : "veg");
        const expectedSize = groupName.includes("small")
          ? "small"
          : groupName.includes("large")
            ? "large"
            : "";

        return groupSearchMatch
          ? itemType === expectedType && itemSize === expectedSize
          : itemType === expectedType && itemSize === expectedSize;
      }

      if (section.category === "Sandwich") {
        // Supports type="Single Chicken" / "Regular Veg" and
        // type="Chicken"/"Veg" plus size="Single"/"Regular"/"Triple".
        if (itemType === groupName) return true;

        if (groupType) {
          const groupSize = groupName.replace(groupType, "").trim();
          return itemType === groupType && itemSize === groupSize;
        }

        return itemType === groupName;
      }

      if (section.category === "Pasta") {
        return itemType === groupName || (groupType && itemType === groupType);
      }

      // Generic groups (including Mojito) can use either their configured
      // type or the group name. This lets searches by "Mojito" show all
      // items assigned to the Mojito group even if their names differ.
      if (groupType && itemType === groupType) return true;
      if (itemType === groupName) return true;

      // Some menu data uses category-only groups with no type metadata.
      // If the group is the only configured group in the category, include
      // all filtered items from that category.
      return (
        (!groupType && (section.groups || []).length === 1) ||
        itemName.includes(searchText)
      );
    });
  };

  // =================================
  // BUILD DISPLAY SECTIONS
  // =================================

  // Keep the predefined section layout and grouping.
  // Dynamically add any categories created by Admin.
  const allSections = [
    ...menuDish,
    ...dynamicCategories.map((category) => ({
      category,
      items: [],
    })),
  ];

  const menuSections = allSections
    .filter((section) => {
      // ---------------------------------
      // CATEGORY SELECTION
      // ---------------------------------

      if (selectedCategory !== "All" && section.category !== selectedCategory) {
        return false;
      }

      // ---------------------------------
      // SEARCH FILTER
      // ---------------------------------

      // Keep a category visible for direct dish matches, category matches,
      // or searches matching one of its configured group names.
      const categoryItems = menuData.filter(
        (item) =>
          (item.category || "").toLowerCase() ===
          (section.category || "").toLowerCase(),
      );
      const groupNameMatches = (section.groups || []).some((group) =>
        (group.name || "").trim().toLowerCase().includes(searchText),
      );

      return (
        filteredMenu.some((item) => item.category === section.category) ||
        (searchText &&
          (section.category || "").trim().toLowerCase().includes(searchText)) ||
        (groupNameMatches && categoryItems.length > 0)
      );
    })
    .map((section) => {
      // Only backend dishes that match the current
      // search/category filter.
      const categoryItems = menuData.filter(
        (item) => item.category === section.category,
      );

      const categorySearchMatch =
        searchText &&
        (section.category || "").trim().toLowerCase().includes(searchText);

      const groupSearchMatch = (section.groups || []).some((group) =>
        (group.name || "").trim().toLowerCase().includes(searchText),
      );

      // If searching a category/group label, feed all category dishes into
      // the group renderer. Otherwise show only dishes matching the query.
      const sectionItems =
        categorySearchMatch || groupSearchMatch
          ? categoryItems
          : filteredMenu.filter((item) => item.category === section.category);

      // =================================
      // NORMAL CATEGORIES
      // =================================

      if (!section.groups) {
        return {
          ...section,
          items: sectionItems,
        };
      }

      // =================================
      // GROUPED CATEGORIES
      // =================================

      const groups = section.groups
        .map((group) => ({
          ...group,

          items: getGroupItems(section, group, sectionItems),
        }))
        .filter((group) => group.items.length > 0);

      // =================================
      // FALLBACK
      // =================================

      // If dishes exist but none match the predefined
      // group rules, still display those dishes.
      if (sectionItems.length > 0 && groups.length === 0) {
        return {
          ...section,
          groups: [
            {
              name: "Menu Items",
              type: "",
              items: sectionItems,
            },
          ],
        };
      }

      // Hide an empty grouped category.
      if (groups.length === 0) {
        return null;
      }

      return {
        ...section,
        groups,
      };
    })
    .filter(Boolean);

  // =================================
  // GET UNIQUE CART KEY
  // =================================

  const getCartKey = (item) => {
    if (item?._id) {
      return item._id;
    }

    return [
      item?.category || "",
      item?.name || "",
      item?.type || "",
      item?.size || "",
    ]
      .join("|")
      .toLowerCase();
  };

  // =================================
  // RENDER FOOD CARD
  // =================================

  const renderFoodCard = (item) => {
    const itemKey = getCartKey(item);
    const cartItem = cart.find((cartItem) => getCartKey(cartItem) === itemKey);
    const isAvailable = item.isAvailable !== false;

    return (
      <div
        className={`flex min-h-[68px] items-center gap-2 border-b border-dotted border-[#E8D7C3] px-1 py-3 sm:gap-2 ${
          !isAvailable ? "opacity-75" : ""
        }`}
        key={item._id || itemKey}
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <h4 className="break-words text-[#3B2115] text-xs sm:text-sm leading-snug mb-1.5 font-semibold tracking-wide">
              {item.name}
            </h4>
            {!isAvailable && (
              <span className="mb-1.5 rounded-full border border-[#B95018]/30 bg-[#B95018]/10 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-[#B95018] sm:text-[10px]">
                Unavailable
              </span>
            )}
          </div>

          <p className="mt-1 text-[#B95018] text-sm sm:text-base font-extrabold leading-none">
            ₹{item.price}
          </p>
        </div>

        {!isAvailable ? (
          <button
            type="button"
            disabled
            aria-label={`${item.name} is currently unavailable`}
            className="shrink-0 cursor-not-allowed rounded-lg border border-[#B9A99A] bg-[#E8DCCF] px-2.5 py-2 text-[10px] font-bold text-[#806B5D] sm:px-3 sm:text-xs"
          >
            Not Available
          </button>
        ) : !cartItem ? (
          <button
            type="button"
            className="shrink-0 rounded-lg border border-[#B95018] bg-[#B95018] px-2.5 py-2 text-[11px] font-bold text-white transition hover:bg-[#963D12] sm:px-3 sm:text-xs"
            onClick={() => onAddToCart(item)}
          >
            + Add
          </button>
        ) : (
          <div className="flex items-center gap-1 sm:gap-[10px]">
            <button
              type="button"
              aria-label={`Decrease ${item.name} quantity`}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#B95018] bg-[#FFF9F1] text-base font-bold text-[#B95018] transition hover:bg-[#F3E4D2] sm:h-9 sm:w-9 sm:text-lg"
              onClick={() => onDecrease(item._id || itemKey)}
            >
              −
            </button>

            <span className="min-w-[20px] text-center text-[#3B2115] font-bold">
              {cartItem.quantity}
            </span>

            <button
              type="button"
              aria-label={`Increase ${item.name} quantity`}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#B95018] bg-[#FFF9F1] text-base font-bold text-[#B95018] transition hover:bg-[#F3E4D2] sm:h-9 sm:w-9 sm:text-lg"
              onClick={() => onIncrease(item._id || itemKey)}
            >
              +
            </button>
          </div>
        )}
      </div>
    );
  };

  // Image arrays are keyed by category or category|group name.
  // Each block renders only the images configured for it.
  const getMenuImages = (category, groupName = null) => {
    const key = groupName ? `${category}|${groupName}` : category;
    return MENU_IMAGES[key] || [];
  };

  // =================================
  // RENDER A MENU SECTION/GROUP BESIDE ITS IMAGES
  // Gallery is vertically centered beside the food list.
  // =================================

  const renderImageMenuBlock = ({
    categoryTitle,
    title,
    items,
    images = [],
    imageOnLeft = true,
    blockKey,
    singleBlock = false,
  }) => (
    <section
      key={blockKey}
      className={`w-full min-w-0 rounded-2xl border border-[#E8D7C3] bg-[#FFFDF9] p-3 sm:p-4 shadow-[0_5px_18px_rgba(0,0,0,0.22)] ${
        singleBlock ? "max-w-5xl justify-self-center" : ""
      }`}
    >
      <div className="mb-3 border-b border-[#E8D7C3] pb-2">
        <p className="mb-1 text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] text-[#806B5D]">
          {categoryTitle}
        </p>
        <h3 className="font-serif text-[22px] sm:text-[25px] font-semibold italic tracking-wide text-[#B95018]">
          {title}
        </h3>
      </div>

      <div
        className={`flex flex-row items-center gap-2 sm:gap-4 ${
          imageOnLeft ? "flex-row" : "flex-row-reverse"
        }`}
      >
        {images.length > 0 && (
          <div className="flex w-[35%] min-w-0 shrink-0 flex-col items-center justify-center gap-2 self-center sm:w-[36%]">
            {images.map((image, index) => (
              <div
                key={`${blockKey}-image-${index}`}
                className="w-full overflow-hidden rounded-[12px] border-[3px] border-[#E8D7C3] bg-[#FFF9F1] p-[3px] shadow-[0_5px_14px_rgba(0,0,0,0.28)]"
              >
                <img
                  src={image}
                  alt={`${categoryTitle} ${title} menu image ${index + 1}`}
                  className="block h-[130px] w-full rounded-[8px] object-cover sm:h-[120px] lg:h-[140px] 2xl:h-[150px]"
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        )}

        <div className="min-w-0 flex-1 text-left">
          <div className="flex flex-col gap-0">
            {(items || []).map(renderFoodCard)}
          </div>
        </div>
      </div>
    </section>
  );

  // =================================
  // RENDER
  // =================================

  return (
    <div className="min-h-screen bg-[#FAF3E8] text-[#3B2115] w-full max-w-[1600px] mx-auto shadow-[0_0_35px_rgba(0,0,0,0.35)]">
      {/* HEADER */}

      <header className="sticky top-0 z-10 min-h-[65px] px-4 py-3 pr-18 bg-[#30231d] border-b border-[#E8D7C3] flex items-center gap-3">
        <button
          className="w-10 h-10 border border-[#B95018] rounded-full bg-transparent text-[#B95018] text-[22px]"
          onClick={onBack}
        >
          ←
        </button>

        <img src={owlsLogo} alt="Owl's Cafe" className="w-[95px] h-auto" />

        <div className="ml-auto px-3 py-2 border border-[#E8D7C3] rounded-full text-[#B95018] text-[13px] font-semibold">
          Huts {HutsNumber}
        </div>
      </header>

      {/* CONTENT */}

      <div className="px-3 sm:px-5 lg:px-7 pt-5 pb-[100px]">
        <h2 className="text-[#a2722e] text-[23px] mb-4 font-serif italic tracking-wide">
          What's on your mind today?
        </h2>

        {/* SEARCH */}

        <div className="mb-5 flex h-12 w-full items-center gap-3 rounded-xl border border-[#E8D7C3] bg-[#FFF9F1] px-4 shadow-sm transition focus-within:border-[#B95018]">
          <span className="text-[18px]">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="10.8" cy="10.8" r="6.8" />
              <path d="m16 16 4.2 4.2" />
            </svg>
          </span>

          <input
            type="text"
            placeholder="Search food..."
            value={search}
            className="w-full border-0 outline-none bg-transparent text-[#3B2115] text-base placeholder:text-[#806B5D]"
            onChange={(e) => {
              const value = e.target.value;

              setSearch(value);

              if (value.trim() !== "") {
                setSelectedCategory("All");
              }
            }}
          />
        </div>

        {/* CATEGORIES */}

        <div className="mb-6 flex w-full flex-wrap gap-2 pb-2">
          {categories.map((category) => (
            <button
              key={category}
              className={
                selectedCategory === category && search.trim() === ""
                  ? "shrink-0 rounded-full border border-[#B95018] bg-[#B95018] px-4 py-2.5 text-sm font-bold text-white whitespace-nowrap shadow-sm"
                  : "shrink-0 rounded-full border border-[#E8D7C3] bg-[#FFFDF9] px-4 py-2.5 text-sm font-medium text-[#3B2115] whitespace-nowrap transition hover:border-[#B95018]"
              }
              onClick={() => {
                setSelectedCategory(category);
                setSearch("");
              }}
            >
              {category}
            </button>
          ))}
        </div>

        {/* LOADING */}

        {loading && (
          <div className="bg-[#FFF9F1] border border-[#E8D7C3] text-[#B95018] px-[16px] py-[12px] rounded-[10px] mb-[25px] font-semibold">
            Loading menu...
          </div>
        )}

        {/* ERROR */}

        {!loading && error && (
          <div className="bg-[#FFF9F1] border border-[#E8D7C3] text-[#B95018] px-[16px] py-[12px] rounded-[10px] mb-[25px] font-semibold">
            {error}
          </div>
        )}

        {/* NO FOOD */}

        {!loading && !error && menuSections.length === 0 && (
          <div className="bg-[#FFF9F1] border border-[#E8D7C3] text-[#B95018] px-[16px] py-[12px] rounded-[10px] mb-[25px] font-semibold">
            No food found.
          </div>
        )}

        {/* MENU: each category/group is its own grid card */}
        {!loading &&
          !error &&
          (() => {
            const menuBlocks = menuSections.flatMap((section) => {
              // Categories without subgroups become one card.
              if (!section.groups) {
                const imageIndex = menuDish.findIndex(
                  (entry) => entry.category === section.category,
                );

                return [
                  {
                    categoryTitle: section.category,
                    title: section.category,
                    items: section.items || [],
                    images: getMenuImages(section.category),
                    imageOnLeft: imageIndex % 2 === 0,
                    blockKey: section.category,
                  },
                ];
              }

              // Each subgroup is a separate card, not one giant category card.
              return (section.groups || []).map((group, groupIndex) => ({
                categoryTitle: section.category,
                title: group.name,
                items: group.items || [],
                images: getMenuImages(section.category, group.name),
                imageOnLeft: groupIndex % 2 === 0,
                blockKey: `${section.category}-${group.name}`,
              }));
            });

            const isSingleBlock = menuBlocks.length === 1;

            return (
              <div
                className={`w-full gap-4 lg:gap-5 ${
                  isSingleBlock
                    ? "grid grid-cols-1 place-items-center"
                    : "grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5"
                }`}
              >
                {menuBlocks.map((block) =>
                  renderImageMenuBlock({
                    ...block,
                    singleBlock: isSingleBlock,
                  }),
                )}
              </div>
            );
          })()}
      </div>

      {/* FLOATING CART */}

      {cart.length > 0 && (
        <button
          className="fixed bottom-[15px] left-1/2 -translate-x-1/2 w-[calc(100%-30px)] max-w-[450px] min-h-[65px] px-4 py-3 border border-[#B95018] rounded-xl bg-[#B95018] text-[#FFFFFF] flex items-center justify-between shadow-[0_8px_25px_rgba(0,0,0,0.4)] cursor-pointer z-[100]"
          onClick={onViewCart}
        >
          <div className="flex items-center gap-[9px] text-[15px] font-bold">
            <span className="text-[22px]">🛒</span>

            <span>
              {totalItems} {totalItems === 1 ? "item" : "items"}
            </span>
          </div>

          <div className="flex flex-col items-end text-[16px] font-extrabold">
            ₹{totalPrice}
            <span className="text-[11px] mt-[2px]">View Cart →</span>
          </div>
        </button>
      )}
    </div>
  );
}

export default Menu;
