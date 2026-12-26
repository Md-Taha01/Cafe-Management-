import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { io } from "socket.io-client";

const API_URL = import.meta.env.VITE_API_URL || "https://cafe-management-of7x.onrender.com";

function CreateOrder() {
  const navigate = useNavigate();
  const location = useLocation();

  // ==========================================
  // ROLE
  // ==========================================

  const role =
    location.state?.role ||
    (location.pathname.toLowerCase().includes("admin") ? "Admin" : "Chef");

  // ==========================================
  // HUT
  // ==========================================

  const [hutNumber, setHutNumber] = useState(
    location.state?.hutNumber ? String(location.state.hutNumber) : "",
  );

  // ==========================================
  // MENU
  // ==========================================

  const [menu, setMenu] = useState([]);
  const [loadingMenu, setLoadingMenu] = useState(true);
  const [menuError, setMenuError] = useState("");

  // ==========================================
  // FOOD GROUP / SEARCH
  // ==========================================

  const [selectedGroup, setSelectedGroup] = useState(null);
  const [selectedSubgroup, setSelectedSubgroup] = useState("All");
  const [search, setSearch] = useState("");
  const [hutDropdownOpen, setHutDropdownOpen] = useState(false);
  const [selectedLocationType, setSelectedLocationType] = useState("hut");
  // const [hutNumber, setHutNumber] = useState("");
  const [tableNumber, setTableNumber] = useState("");

  // ==========================================
  // SELECTED FOOD
  // ==========================================

  const [selectedItems, setSelectedItems] = useState([]);

  // ==========================================
  // ORDER STATE
  // ==========================================

  const [placingOrder, setPlacingOrder] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [error, setError] = useState("");

  // ==========================================
  // FETCH MENU
  // ==========================================

  useEffect(() => {
    let isMounted = true;

    const fetchMenu = async (showLoading = false) => {
      try {
        if (showLoading && isMounted) {
          setLoadingMenu(true);
        }
        if (isMounted) setMenuError("");

        const response = await fetch(`${API_URL}/api/menu`);
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load menu");
        }

        const availableItems = (
          Array.isArray(result.data) ? result.data : []
        ).filter((item) => item.isAvailable !== false);

        if (!isMounted) return;
        setMenu(availableItems);

        // Keep the selected order consistent with the latest menu.
        // Removed/unavailable dishes are removed from the selection;
        // updated names and prices are refreshed from MongoDB.
        const availableById = new Map(
          availableItems.map((item) => [String(item._id), item]),
        );
        setSelectedItems((previousItems) =>
          previousItems
            .map((selectedItem) => {
              const latestItem = availableById.get(
                String(selectedItem.menuItem),
              );
              if (!latestItem) return null;
              return {
                ...selectedItem,
                name: latestItem.name,
                price: Number(latestItem.price || 0),
              };
            })
            .filter(Boolean),
        );
      } catch (err) {
        console.error("Create Order menu error:", err);
        if (isMounted) {
          setMenuError(err.message || "Unable to load menu. Please try again.");
        }
      } finally {
        if (isMounted && showLoading) setLoadingMenu(false);
        else if (isMounted) setLoadingMenu(false);
      }
    };

    const socket = io(API_URL, {
      transports: ["websocket", "polling"],
    });

    fetchMenu(true);

    // The admin menu editor emits this event after creating,
    // updating, or deleting a dish. Reload the menu immediately.
    const handleMenuUpdated = () => {
      fetchMenu(false);
    };

    socket.on("menuUpdated", handleMenuUpdated);

    return () => {
      isMounted = false;
      socket.off("menuUpdated", handleMenuUpdated);
      socket.disconnect();
    };
  }, []);

  // ==========================================
  // FOOD GROUPS
  // ==========================================

  /*
    Every category from MongoDB becomes a
    Food Group.

    IMPORTANT:
    There is NO "All" category.
  */

  const groups = useMemo(() => {
    const categoryMap = new Map();

    menu.forEach((item) => {
      const category = String(item.category || "").trim();

      if (!category) return;

      if (!categoryMap.has(category)) {
        categoryMap.set(category, 0);
      }

      categoryMap.set(category, categoryMap.get(category) + 1);
    });

    return Array.from(categoryMap.entries()).map(([name, count]) => ({
      name,
      count,
    }));
  }, [menu]);

  // ==========================================
  // GROUP ICON
  // ==========================================

  const getGroupIcon = (groupName) => {
    const name = groupName.toLowerCase();

    if (name.includes("shawarma")) return "🌯";
    if (name.includes("pizza")) return "🍕";
    if (name.includes("burger")) return "🍔";
    if (name.includes("sandwich")) return "🥪";
    if (name.includes("fries")) return "🍟";
    if (name.includes("shake")) return "🥤";
    if (name.includes("boba")) return "🧋";
    if (name.includes("dessert")) return "🍰";
    if (name.includes("pasta")) return "🍝";
    if (name.includes("coffee")) return "☕";
    if (name.includes("drink")) return "🥤";
    if (name.includes("beverage")) return "🥤";
    if (name.includes("boneless")) return "🍗";
    if (name.includes("chicken")) return "🍗";

    return "🍽️";
  };

  // ==========================================
  // SEARCH RESULTS
  // ==========================================

  const searchResults = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    if (!searchText) {
      return [];
    }

    return menu.filter((item) =>
      String(item.name || "")
        .toLowerCase()
        .includes(searchText),
    );
  }, [menu, search]);

  // ==========================================
  // SELECTED GROUP ITEMS
  // ==========================================

  // Build subgroup labels from the actual fields in the seeded menu.
  // Pizza: type + size (e.g. Chicken Small, Veg Large).
  // Sandwich: type already contains labels such as Single Chicken / Triple Veg.
  // Pasta: type contains Chicken / Veg.
  // Other categories can still use an explicit subgroup field if available.
  const getItemSubgroup = (item) => {
    const explicitGroup = String(
      item.groupName ??
        item.group ??
        item.subCategory ??
        item.subcategory ??
        item.variantGroup ??
        item.sizeGroup ??
        "",
    ).trim();

    if (explicitGroup) return explicitGroup;

    const category = String(item.category || "")
      .trim()
      .toLowerCase();
    const type = String(item.type || "").trim();
    const size = String(item.size || "").trim();

    if (category === "pizza") {
      if (type && size) return `${type} ${size}`;
      if (type) return type;
      if (size) return size;
    }

    if (type) return type;

    // Burger items in the supplied seed data don't have a `type` field,
    // so classify them from their names to provide Chicken / Veg tabs.
    if (category === "burger") {
      const name = String(item.name || "").toLowerCase();
      if (
        name.includes("chicken") ||
        name.includes("zinger") ||
        name === "tandoori burger"
      )
        return "Chicken";
      if (name.includes("veg") || name.includes("paneer")) return "Veg";
    }

    return "";
  };

  const selectedGroupSubgroups = useMemo(() => {
    if (!selectedGroup) return [];

    const names = menu
      .filter((item) => item.category === selectedGroup)
      .map(getItemSubgroup)
      .filter(Boolean);

    return [...new Set(names)];
  }, [menu, selectedGroup]);

  const selectedGroupItems = useMemo(() => {
    if (!selectedGroup) return [];

    return menu.filter((item) => {
      if (item.category !== selectedGroup) return false;
      if (selectedSubgroup === "All") return true;
      return getItemSubgroup(item) === selectedSubgroup;
    });
  }, [menu, selectedGroup, selectedSubgroup]);

  // ==========================================
  // SELECT FOOD GROUP
  // ==========================================

  const handleSelectGroup = (groupName) => {
    setSelectedGroup(groupName);
    setSelectedSubgroup("All");
    setSearch("");
    setError("");
    setSuccessMessage("");
  };

  // ==========================================
  // BACK TO FOOD GROUPS
  // ==========================================

  const handleBackToGroups = () => {
    setSelectedGroup(null);
    setSelectedSubgroup("All");
    setSearch("");
    setError("");
  };

  // ==========================================
  // SEARCH
  // ==========================================

  const handleSearchChange = (event) => {
    const value = event.target.value;

    setSearch(value);
    setError("");

    /*
      When searching, search the complete menu.
      The group selection is temporarily removed.
    */

    if (value.trim()) {
      setSelectedGroup(null);
      setSelectedSubgroup("All");
    }
  };

  // ==========================================
  // ADD ITEM
  // ==========================================

  const addItem = (item) => {
    setSelectedItems((previousItems) => {
      const existingItem = previousItems.find(
        (selectedItem) => selectedItem.menuItem === item._id,
      );

      if (existingItem) {
        return previousItems.map((selectedItem) =>
          selectedItem.menuItem === item._id
            ? {
                ...selectedItem,
                quantity: selectedItem.quantity + 1,
              }
            : selectedItem,
        );
      }

      return [
        ...previousItems,
        {
          menuItem: item._id,
          name: item.name,
          price: Number(item.price || 0),
          quantity: 1,
        },
      ];
    });

    setError("");
  };

  // ==========================================
  // INCREASE
  // ==========================================

  const increaseItem = (menuItemId) => {
    setSelectedItems((previousItems) =>
      previousItems.map((item) =>
        item.menuItem === menuItemId
          ? {
              ...item,
              quantity: item.quantity + 1,
            }
          : item,
      ),
    );
  };

  // ==========================================
  // DECREASE
  // ==========================================

  const decreaseItem = (menuItemId) => {
    setSelectedItems((previousItems) =>
      previousItems
        .map((item) =>
          item.menuItem === menuItemId
            ? {
                ...item,
                quantity: item.quantity - 1,
              }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  // ==========================================
  // REMOVE ITEM
  // ==========================================

  const removeItem = (menuItemId) => {
    setSelectedItems((previousItems) =>
      previousItems.filter((item) => item.menuItem !== menuItemId),
    );
  };

  // ==========================================
  // GET QUANTITY
  // ==========================================

  const getQuantity = (menuItemId) => {
    const item = selectedItems.find(
      (selectedItem) => selectedItem.menuItem === menuItemId,
    );

    return item?.quantity || 0;
  };

  // ==========================================
  // TOTAL ITEMS
  // ==========================================

  const totalItems = selectedItems.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  // ==========================================
  // TOTAL PRICE
  // ==========================================

  const totalPrice = selectedItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  // ==========================================
  // ORDER THE FOOD
  // ==========================================

  const handleOrderFood = async () => {
    setError("");
    setSuccessMessage("");

    const HutsNumber = Number(hutNumber);
    const TableNumber = Number(tableNumber);

    if (
      selectedLocationType === "hut" &&
      (!Number.isInteger(HutsNumber) || HutsNumber < 1 || HutsNumber > 12)
    ) {
      setError("Please select a valid Hut number (1–12).");
      return;
    }

    if (
      selectedLocationType === "table" &&
      (!Number.isInteger(TableNumber) || TableNumber < 1 || TableNumber > 5)
    ) {
      setError("Please select a valid Table number (1–5).");
      return;
    }

    if (selectedItems.length === 0) {
      setError("Please select at least one food item.");
      return;
    }

    try {
      setPlacingOrder(true);

      const response = await fetch(`${API_URL}/api/orders`, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          // Keep HutsNumber populated for compatibility with the existing API.
          HutsNumber: selectedLocationType === "hut" ? HutsNumber : TableNumber,
          locationType: selectedLocationType,
          ...(selectedLocationType === "table" ? { TableNumber } : {}),

          items: selectedItems.map((item) => ({
            menuItem: item.menuItem,
            quantity: item.quantity,
          })),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to create order.");
      }

      console.log("Manual order created:", result.data);

      setSuccessMessage(
        `Order ${result.data?.orderNumber || ""} created successfully.`,
      );

      /*
        Keep the Hut selected.
        This is useful when staff needs
        to add more food later.
      */

      setSelectedGroup(null);
      setSearch("");
    } catch (err) {
      console.error("Create manual order error:", err);

      setError(err.message || "Unable to create order.");
    } finally {
      setPlacingOrder(false);
    }
  };

  // ==========================================
  // BACK
  // ==========================================

  const handleBack = () => {
    navigate(role.toLowerCase() === "admin" ? "/admin" : "/chef");
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="min-h-screen bg-[#0D1725] px-4 py-6 text-[#FFF8F0] sm:px-6">
      <div className="mx-auto w-full max-w-[1100px]">
        {/* ==================================
            HEADER
        ================================== */}

        <header className="mb-6 flex items-center gap-3">
          <button
            type="button"
            onClick={handleBack}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#FFBD45] bg-transparent text-xl text-[#FFBD45] transition hover:bg-[#FFBD45] hover:text-[#0D1725]"
          >
            ←
          </button>

          <div>
            <p className="m-0 text-[11px] font-extrabold tracking-[2px] text-[#FFBD45]">
              {role.toUpperCase()} PORTAL
            </p>

            <h1 className="m-0 mt-1 text-2xl font-bold sm:text-3xl">
              Create Order
            </h1>
          </div>
        </header>

        {/* ==================================
            SELECT HUT
        ================================== */}

        {/* ORDER DETAILS */}
        <section className="mb-6 rounded-2xl border border-[#293647] bg-[#111D2C] p-5 sm:p-6">
          {/* Heading */}
          <div className="mb-5">
            <p className="text-xs font-extrabold tracking-[2.5px] text-[#FFBD45]">
              ORDER DETAILS
            </p>

            <h2 className="mt-2 text-2xl font-bold text-[#FFF8F0]">
              Select Location
            </h2>

            <p className="mt-2 text-sm text-gray-400">
              Choose a hut or a table for your order.
            </p>
          </div>

          {/* Location Type */}
          <div className="mb-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setSelectedLocationType("hut")}
              className={`rounded-xl border p-1 text-center transition ${
                selectedLocationType === "hut"
                  ? "border-[#FFBD45] bg-[#FFBD45]/10 text-[#FFBD45]"
                  : "border-[#293647] bg-[#0D1725] text-gray-300 hover:border-[#293647]"
              }`}
            >
              <span className="block text-xl">🏡</span>
              <span className="mt-2 block font-semibold">Hut</span>
              <span className="mt-1 block text-xs opacity-70">12 huts</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedLocationType("table")}
              className={`rounded-xl border p-1 text-center transition ${
                selectedLocationType === "table"
                  ? "border-[#FFBD45] bg-[#FFBD45]/10 text-[#FFBD45]"
                  : "border-[#293647] bg-[#0D1725] text-gray-300 hover:border-[#293647]"
              }`}
            >
              <span className="block text-xl">🪑</span>
              <span className="mt-2 block font-semibold">Table</span>
              <span className="mt-1 block text-xs opacity-70">5 tables</span>
            </button>
          </div>

          {/* Hut Grid */}
          {selectedLocationType === "hut" && (
            <div>
              <h3 className="mb-2 text-sm font-semibold text-gray-300">
                Choose Your Hut
              </h3>

              <div className="flex gap-2 overflow-x-auto pb-2">
                {Array.from({ length: 12 }, (_, index) => index + 1).map(
                  (hut) => {
                    const selected = String(hutNumber) === String(hut);
                    return (
                      <button
                        key={hut}
                        type="button"
                        onClick={() => setHutNumber(String(hut))}
                        aria-pressed={selected}
                        aria-label={`Select Hut ${hut}`}
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border text-sm font-bold transition ${
                          selected
                            ? "border-[#FFBD45] bg-[#FFBD45] text-[#080F1A]"
                            : "border-[#293647] bg-[#0D1725] text-[#FFF8F0] hover:border-[#FFBD45]"
                        }`}
                      >
                        {hut}
                      </button>
                    );
                  },
                )}
              </div>
            </div>
          )}

          {/* Table Grid */}
          {selectedLocationType === "table" && (
            <div>
              <h3 className="mb-3 text-sm font-semibold text-gray-300">
                Choose Your Table
              </h3>

              <div className="flex gap-2 overflow-x-auto pb-2">
                {[1, 2, 3, 4, 5].map((table) => {
                  const selected = String(tableNumber) === String(table);
                  return (
                    <button
                      key={table}
                      type="button"
                      onClick={() => setTableNumber(String(table))}
                      aria-pressed={selected}
                      aria-label={`Select Table ${table}`}
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border text-sm font-bold transition ${
                        selected
                          ? "border-[#FFBD45] bg-[#FFBD45] text-[#080F1A]"
                          : "border-[#293647] bg-[#0D1725] text-[#FFF8F0] hover:border-[#FFBD45]"
                      }`}
                    >
                      {table}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Selection Summary */}
          {((selectedLocationType === "hut" && hutNumber) ||
            (selectedLocationType === "table" && tableNumber)) && (
            <div className="mt-5 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3">
              <p className="m-0 text-sm text-emerald-400">
                ✓ Selected:{" "}
                <strong>
                  {selectedLocationType === "hut"
                    ? `Hut ${hutNumber}`
                    : `Table ${tableNumber}`}
                </strong>
              </p>
            </div>
          )}
        </section>

        {/* ==================================
            ERROR
        ================================== */}

        {error && (
          <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* ==================================
            SUCCESS
        ================================== */}

        {successMessage && (
          <div className="mb-5 rounded-xl border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm text-green-300">
            ✓ {successMessage}
          </div>
        )}

        {/* ==================================
            SELECT FOOD
        ================================== */}

        <section className="mb-6 rounded-2xl border border-[#293647] bg-[#111D2C] p-5">
          {/* TITLE */}

          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <p className="m-0 text-[10px] font-extrabold tracking-[1.5px] text-[#FFBD45]">
                SELECT FOOD
              </p>

              <h2 className="m-0 mt-1 text-xl font-bold sm:text-2xl">
                Choose Food
              </h2>
            </div>

            <span className="shrink-0 rounded-full bg-[#293647] px-4 py-2 text-sm text-[#B8C0CC]">
              {totalItems} item
              {totalItems !== 1 ? "s" : ""}
            </span>
          </div>

          {/* ==================================
              SEARCH
          ================================== */}

          <div className="mb-5 flex items-center gap-3 rounded-xl border border-[#293647] bg-[#0D1725] px-4">
            <span className="text-lg">🔍</span>

            <input
              type="text"
              value={search}
              onChange={handleSearchChange}
              placeholder="Search food..."
              className="w-full bg-transparent py-4 text-sm text-[#FFF8F0] outline-none placeholder:text-[#B8C0CC] sm:text-base"
            />

            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedGroup(null);
                }}
                className="shrink-0 text-xs text-[#B8C0CC] hover:text-[#FFBD45]"
              >
                Clear
              </button>
            )}
          </div>

          {/* ==================================
              SEARCH RESULTS
          ================================== */}

          {search.trim() ? (
            <>
              <div className="mb-4">
                <p className="m-0 text-[10px] font-extrabold tracking-[1.5px] text-[#FFBD45]">
                  SEARCH RESULTS
                </p>

                <h3 className="m-0 mt-1 text-base font-semibold">
                  {searchResults.length} food
                  {searchResults.length !== 1 ? " items" : " item"} found
                </h3>
              </div>

              {searchResults.length === 0 ? (
                <div className="rounded-xl border border-[#293647] bg-[#0D1725] py-10 text-center text-sm text-[#B8C0CC]">
                  No food found for "{search}".
                </div>
              ) : (
                <FoodGrid
                  items={searchResults}
                  getQuantity={getQuantity}
                  addItem={addItem}
                  increaseItem={increaseItem}
                  decreaseItem={decreaseItem}
                />
              )}
            </>
          ) : selectedGroup ? (
            /* ==================================
               SELECTED GROUP
            ================================== */

            <>
              <div className="mb-4 flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleBackToGroups}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#293647] bg-[#111D2C] text-lg text-[#FFF8F0] transition hover:border-[#FFBD45] hover:text-[#FFBD45]"
                >
                  ←
                </button>

                <div>
                  <p className="m-0 text-[10px] font-extrabold tracking-[1.5px] text-[#FFBD45]">
                    FOOD GROUP
                  </p>

                  <h3 className="m-0 mt-1 flex items-center gap-2 text-xl font-bold">
                    <span>{getGroupIcon(selectedGroup)}</span>

                    {selectedGroup}
                  </h3>
                </div>
              </div>

              {selectedGroupSubgroups.length > 0 && (
                <div className="mb-4 flex gap-2 overflow-x-auto pb-2">
                  {["All", ...selectedGroupSubgroups].map((subgroup) => (
                    <button
                      key={subgroup}
                      type="button"
                      onClick={() => setSelectedSubgroup(subgroup)}
                      aria-pressed={selectedSubgroup === subgroup}
                      className={`shrink-0 rounded-full border px-3 py-2 text-xs font-semibold transition ${
                        selectedSubgroup === subgroup
                          ? "border-[#FFBD45] bg-[#FFBD45] text-[#080F1A]"
                          : "border-[#293647] bg-[#0D1725] text-[#B8C0CC] hover:border-[#FFBD45] hover:text-[#FFBD45]"
                      }`}
                    >
                      {subgroup}
                    </button>
                  ))}
                </div>
              )}

              {selectedGroupItems.length === 0 ? (
                <div className="rounded-xl border border-[#293647] bg-[#0D1725] py-10 text-center text-sm text-[#B8C0CC]">
                  No food available in this group.
                </div>
              ) : (
                <FoodGrid
                  items={selectedGroupItems}
                  getQuantity={getQuantity}
                  addItem={addItem}
                  increaseItem={increaseItem}
                  decreaseItem={decreaseItem}
                />
              )}

              <button
                type="button"
                onClick={handleBackToGroups}
                className="mt-5 w-full rounded-xl border border-[#293647] bg-transparent px-4 py-3 text-sm font-semibold text-[#B8C0CC] transition hover:border-[#FFBD45] hover:text-[#FFBD45]"
              >
                ← Back to Food Groups
              </button>
            </>
          ) : (
            /* ==================================
               FOOD GROUPS
            ================================== */

            <>
              <div className="mb-4">
                <p className="m-0 text-[10px] font-extrabold tracking-[1.5px] text-[#FFBD45]">
                  FOOD GROUPS
                </p>

                <p className="m-0 mt-1 text-xs text-[#B8C0CC]">
                  Select a group to view its food varieties.
                </p>
              </div>

              {loadingMenu ? (
                <div className="py-12 text-center text-sm text-[#B8C0CC]">
                  Loading food groups...
                </div>
              ) : menuError ? (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 py-10 text-center text-sm text-red-300">
                  {menuError}
                </div>
              ) : groups.length === 0 ? (
                <div className="rounded-xl border border-[#293647] bg-[#0D1725] py-10 text-center text-sm text-[#B8C0CC]">
                  No food groups available.
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-5 lg:grid-cols-5">
                  {groups.map((group) => (
                    <button
                      key={group.name}
                      type="button"
                      onClick={() => handleSelectGroup(group.name)}
                      className="group flex min-h-[115px] flex-col items-center justify-center rounded-2xl border border-[#293647] bg-[#0D1725] p-4 text-center transition duration-200 hover:-translate-y-1 hover:border-[#FFBD45] hover:bg-[#111D2C]"
                    >
                      <span className="mb-2 text-3xl transition-transform duration-200 group-hover:scale-110">
                        {getGroupIcon(group.name)}
                      </span>

                      <span className="text-sm font-bold text-[#FFF8F0]">
                        {group.name}
                      </span>

                      <span className="mt-1 text-[10px] text-[#B8C0CC]">
                        {group.count} item
                        {group.count !== 1 ? "s" : ""}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </section>

        {/* ==================================
            CURRENT ORDER
        ================================== */}

        {selectedItems.length > 0 && (
          <section className="mb-6 rounded-2xl border border-[#293647] bg-[#111D2C] p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="m-0 text-[10px] font-extrabold tracking-[1.5px] text-[#FFBD45]">
                  CURRENT ORDER
                </p>

                <h2 className="m-0 mt-1 text-lg font-bold">Selected Food</h2>
              </div>

              <span className="text-sm text-[#B8C0CC]">
                {selectedLocationType === "hut"
                  ? `Hut ${hutNumber || "—"}`
                  : `Table ${tableNumber || "—"}`}
              </span>
            </div>

            {/* SELECTED ITEMS */}

            <div className="space-y-1.5">
              {selectedItems.map((item) => (
                <div
                  key={item.menuItem}
                  className="flex min-w-0 items-center gap-2 rounded-lg border border-[#293647] bg-[#0D1725] px-2.5 py-2"
                >
                  <p className="min-w-0 flex-1 truncate text-xs font-semibold sm:text-sm">
                    {item.name}
                  </p>
                  <span className="shrink-0 text-xs font-semibold text-[#B8C0CC]">
                    ₹{Number(item.price).toLocaleString("en-IN")}
                  </span>
                  <button
                    type="button"
                    aria-label={`Decrease ${item.name}`}
                    onClick={() => decreaseItem(item.menuItem)}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#293647] text-sm"
                  >
                    −
                  </button>
                  <span className="w-4 shrink-0 text-center text-xs font-bold text-[#FFBD45]">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    aria-label={`Increase ${item.name}`}
                    onClick={() => increaseItem(item.menuItem)}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#FFBD45] text-sm font-bold text-[#080F1A]"
                  >
                    +
                  </button>
                </div>
              ))}
            </div>

            {/* TOTAL */}

            <div className="mt-5 flex items-center justify-between rounded-xl bg-[#FFBD45] px-4 py-3 text-[#0D1725]">
              <span className="text-sm font-bold">Total</span>

              <strong className="text-xl">
                ₹{totalPrice.toLocaleString("en-IN")}
              </strong>
            </div>

            {/* ORDER THE FOOD */}

            <button
              type="button"
              onClick={handleOrderFood}
              disabled={
                placingOrder ||
                (selectedLocationType === "hut" ? !hutNumber : !tableNumber) ||
                selectedItems.length === 0
              }
              className="mt-3 w-full rounded-xl bg-[#FFBD45] px-4 py-3 text-sm font-extrabold text-[#0D1725] transition hover:bg-[#FFD27A] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {placingOrder ? "Ordering..." : "🍽️ Order the Food"}
            </button>
          </section>
        )}

        {/* ==================================
            ORDER CREATED
        ================================== */}

        {successMessage && (
          <section className="rounded-2xl border border-[#293647] bg-[#111D2C] p-5">
            <div className="mb-4">
              <p className="m-0 text-[10px] font-extrabold tracking-[1.5px] text-[#7bd89a]">
                ORDER CREATED
              </p>

              <h2 className="m-0 mt-1 text-lg font-bold">
                Order sent successfully
              </h2>

              <p className="m-0 mt-2 text-xs text-[#B8C0CC]">
                The order has been sent to the backend and will appear in the
                staff order list.
              </p>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

// =====================================================
// FOOD GRID
// =====================================================

function FoodGrid({ items, getQuantity, addItem, increaseItem, decreaseItem }) {
  return (
    <div className="space-y-1.5">
      {items.map((item) => {
        const quantity = getQuantity(item._id);
        return (
          <div
            key={item._id}
            className={`flex min-w-0 items-center gap-2 rounded-lg border px-2.5 py-2 ${
              quantity > 0
                ? "border-[#FFBD45]/70 bg-[#111D2C]"
                : "border-[#293647] bg-[#0D1725]"
            }`}
          >
            <span className="min-w-0 flex-1 truncate text-xs font-semibold text-[#FFF8F0] sm:text-sm">
              {item.name}
            </span>
            <span className="shrink-0 text-xs font-bold text-[#FFBD45] sm:text-sm">
              ₹{Number(item.price || 0).toLocaleString("en-IN")}
            </span>
            {quantity === 0 ? (
              <button
                type="button"
                onClick={() => addItem(item)}
                className="shrink-0 rounded-md bg-[#FFBD45] px-3 py-1.5 text-xs font-bold text-[#080F1A] transition hover:bg-[#FFD27A]"
              >
                Add
              </button>
            ) : (
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  aria-label={`Decrease ${item.name}`}
                  onClick={() => decreaseItem(item._id)}
                  className="flex h-7 w-7 items-center justify-center rounded-md bg-[#293647] text-sm text-[#FFF8F0]"
                >
                  −
                </button>
                <span className="w-4 text-center text-xs font-bold text-[#FFBD45]">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label={`Increase ${item.name}`}
                  onClick={() => increaseItem(item._id)}
                  className="flex h-7 w-7 items-center justify-center rounded-md bg-[#FFBD45] text-sm font-bold text-[#080F1A]"
                >
                  +
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default CreateOrder;
