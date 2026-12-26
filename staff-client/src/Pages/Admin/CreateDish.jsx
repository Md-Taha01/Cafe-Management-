import { useEffect, useState } from "react";

const API_URL = "https://cafe-management-of7x.onrender.com";

function CreateDish({ onBack }) {
  const [category, setCategory] = useState("");
  const [foodType, setFoodType] = useState("");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");

  // Frontend-only dish image picker (backend upload will be connected later).
  const [dishImages, setDishImages] = useState([]);
  const [imageError, setImageError] = useState("");

  // Separate image selection for dishes created inside the New Group modal.
  const [groupDishImages, setGroupDishImages] = useState([]);
  const [groupImageError, setGroupImageError] = useState("");

  // New Food Group
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupEmoji, setNewGroupEmoji] = useState("🥤");
  const [newGroupItems, setNewGroupItems] = useState([{ name: "", price: "" }]);

  // Only these three emojis are available for food groups.
  const groupEmojiOptions = ["🥤", "🍽️", "😛", null];

  const [loading, setLoading] = useState(false);
  const [groupLoading, setGroupLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Default groups are only used until the menu is loaded from MongoDB.
  // After loading, groups are generated automatically from MenuItem.category.
  const [foodGroups, setFoodGroups] = useState([
    "Shawarma",
    "Pizza",
    "Sandwich",
    "Burger",
    "Fries",
    "Maggi",
    "Momos",
    "Kabab",
    "Boba Special",
    "Dessert",
    "Other",
  ]);

  const [menuLoading, setMenuLoading] = useState(true);
  const [menuItems, setMenuItems] = useState([]);

  // Food Type is shown only for groups where Veg / Non-Veg makes sense.
  const foodTypeGroups = [
    "Shawarma",
    "Pizza",
    "Sandwich",
    "Burger",
    "Maggi",
    "Momos",
    "Kabab",
  ];

  const showFoodType = foodTypeGroups.includes(category);

  // ==========================================
  // LOAD FOOD GROUPS FROM THE ACTUAL MENU
  // ==========================================

  const loadFoodGroups = async () => {
    try {
      setMenuLoading(true);

      const response = await fetch(`${API_URL}/api/menu`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load menu groups.");
      }

      const items = Array.isArray(result.data) ? result.data : [];

      setMenuItems(items);

      const groups = [];
      const seen = new Set();

      items.forEach((item) => {
        const group = String(item.category || "").trim();

        if (!group) return;

        const key = group.toLowerCase();

        if (!seen.has(key)) {
          seen.add(key);
          groups.push(group);
        }
      });

      // If the database is empty, keep the existing default groups.
      if (groups.length > 0) {
        setFoodGroups(groups);
      }
    } catch (error) {
      console.error("Load food groups error:", error);

      // Keep fallback groups so the page remains usable
      // if the server is temporarily unavailable.
    } finally {
      setMenuLoading(false);
    }
  };

  useEffect(() => {
    loadFoodGroups();
  }, []);

  // ==========================================
  // CURRENT GROUP ITEMS
  // ==========================================

  const selectedGroupItems = menuItems.filter(
    (item) =>
      String(item.category || "")
        .trim()
        .toLowerCase() ===
      String(category || "")
        .trim()
        .toLowerCase(),
  );

  // ==========================================
  // AUTH
  // ==========================================

  const getToken = () =>
    localStorage.getItem("token") ||
    localStorage.getItem("jwtToken") ||
    localStorage.getItem("accessToken");

  const getAuthHeaders = () => {
    const token = getToken();

    return {
      ...(token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {}),
    };
  };

  // ==========================================
  // DISH IMAGES (FRONTEND ONLY)
  // ==========================================

  // const handleImageSelection = (event) => {
  //   const files = Array.from(event.target.files || []);
  //   setImageError("");

  //   if (!files.length) return;

  //   const remainingSlots = 3 - dishImages.length;
  //   if (remainingSlots <= 0) {
  //     setImageError("You can add a maximum of 3 images.");
  //     event.target.value = "";
  //     return;
  //   }

  //   const imageFiles = files.filter((file) => file.type.startsWith("image/"));
  //   if (imageFiles.length !== files.length) {
  //     setImageError("Please select image files only.");
  //   }

  //   const acceptedFiles = imageFiles.slice(0, remainingSlots);
  //   if (imageFiles.length > remainingSlots) {
  //     setImageError("Only 3 images are allowed. Extra images were skipped.");
  //   }

  //   setDishImages((previous) => [
  //     ...previous,
  //     ...acceptedFiles.map((file) => ({
  //       file,
  //       previewUrl: URL.createObjectURL(file),
  //       id: `${file.name}-${file.lastModified}-${Math.random()}`,
  //     })),
  //   ]);

  //   event.target.value = "";
  // };

  const removeDishImage = (imageId) => {
    setDishImages((previous) => {
      const imageToRemove = previous.find((image) => image.id === imageId);
      if (imageToRemove) URL.revokeObjectURL(imageToRemove.previewUrl);
      return previous.filter((image) => image.id !== imageId);
    });
    setImageError("");
  };

  const handleGroupImageSelection = (event) => {
    const files = Array.from(event.target.files || []);
    setGroupImageError("");
    if (!files.length) return;

    const remainingSlots = 3 - groupDishImages.length;
    if (remainingSlots <= 0) {
      setGroupImageError("You can add a maximum of 3 images.");
      event.target.value = "";
      return;
    }

    const imageFiles = files.filter((file) => file.type.startsWith("image/"));
    if (imageFiles.length !== files.length) {
      setGroupImageError("Please select image files only.");
    }

    const acceptedFiles = imageFiles.slice(0, remainingSlots);
    if (imageFiles.length > remainingSlots) {
      setGroupImageError(
        "Only 3 images are allowed. Extra images were skipped.",
      );
    }

    setGroupDishImages((previous) => [
      ...previous,
      ...acceptedFiles.map((file) => ({
        file,
        previewUrl: URL.createObjectURL(file),
        id: `${file.name}-${file.lastModified}-${Math.random()}`,
      })),
    ]);
    event.target.value = "";
  };

  const removeGroupDishImage = (imageId) => {
    setGroupDishImages((previous) => {
      const imageToRemove = previous.find((image) => image.id === imageId);
      if (imageToRemove) URL.revokeObjectURL(imageToRemove.previewUrl);
      return previous.filter((image) => image.id !== imageId);
    });
    setGroupImageError("");
  };

  // ==========================================
  // CREATE SINGLE DISH
  // ==========================================

  const handleCreateDish = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!category) {
      setError("Please select a food group.");
      return;
    }

    if (showFoodType && !foodType) {
      setError("Please select Veg or Non-Veg.");
      return;
    }

    if (!name.trim()) {
      setError("Please enter the dish name.");
      return;
    }

    if (!price || !Number.isFinite(Number(price)) || Number(price) <= 0) {
      setError("Please enter a valid price.");
      return;
    }

    const token = getToken();

    if (!token) {
      setError("Admin login token not found. Please login again.");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();

      formData.append("name", name.trim());
      formData.append("description", "");
      formData.append("price", String(Number(price)));
      formData.append("category", category);
      formData.append("type", foodType || "");
      formData.append("size", "");
      formData.append("isAvailable", "true");
      formData.append("isTrending", "false");

      // The current backend schema supports one image per dish.
      if (dishImages.length > 0) {
        formData.append("image", dishImages[0].file);
      }

      const response = await fetch(`${API_URL}/api/menu`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to create dish.");
      }

      // Release temporary image previews.
      dishImages.forEach((image) => {
        URL.revokeObjectURL(image.previewUrl);
      });

      setDishImages([]);
      setImageError("");

      // Refresh the menu from MongoDB.
      await loadFoodGroups();

      setMessage("Dish created successfully 🦉");

      setName("");
      setPrice("");
      setFoodType("");
    } catch (error) {
      console.error("Create dish error:", error);

      setError(error.message || "Unable to connect to the Owls Cafe server.");
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // DELETE EXISTING DISH
  // ==========================================

  const handleDeleteDish = async (item) => {
    if (!item?._id) {
      setError("Unable to identify this dish.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${item.name}"?`,
    );

    if (!confirmed) return;

    setMessage("");
    setError("");

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/api/menu/${item._id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete dish.");
      }

      await loadFoodGroups();
      setMessage(`"${item.name}" deleted successfully.`);
    } catch (error) {
      console.error("Delete dish error:", error);
      setError(error.message || "Unable to delete dish. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // NEW GROUP ITEM INPUT
  // ==========================================

  const handleNewGroupItemChange = (index, field, value) => {
    setNewGroupItems((previousItems) =>
      previousItems.map((item, itemIndex) =>
        itemIndex === index
          ? {
              ...item,
              [field]: value,
            }
          : item,
      ),
    );
  };

  const handleAddGroupItem = () => {
    setNewGroupItems((previousItems) => [
      ...previousItems,
      {
        name: "",
        price: "",
      },
    ]);
  };

  const handleRemoveGroupItem = (index) => {
    if (newGroupItems.length === 1) return;

    setNewGroupItems((previousItems) =>
      previousItems.filter((_, itemIndex) => itemIndex !== index),
    );
  };

  // ==========================================
  // CREATE NEW FOOD GROUP + MULTIPLE ITEMS
  // ==========================================

  const handleCreateGroup = async () => {
    setMessage("");
    setError("");

    const groupName = newGroupName.trim();

    // Group name + selected emoji
    const groupDisplayName = `${newGroupEmoji} ${groupName}`;

    if (!groupName) {
      setError("Please enter a group name.");
      return;
    }

    // ==========================================
    // VALIDATE ITEMS
    // ==========================================

    const validItems = newGroupItems
      .map((item) => ({
        name: item.name.trim(),
        price: Number(item.price),
      }))
      .filter((item) => item.name);

    if (validItems.length === 0) {
      setError("Please add at least one item.");
      return;
    }

    const invalidPrice = validItems.some(
      (item) => !Number.isFinite(item.price) || item.price <= 0,
    );

    if (invalidPrice) {
      setError("Please enter a valid price for every item.");
      return;
    }

    const incompleteItem = newGroupItems.some(
      (item) =>
        item.name.trim() !== "" && (!item.price || Number(item.price) <= 0),
    );

    if (incompleteItem) {
      setError("Please enter a valid price for every item.");
      return;
    }

    // ==========================================
    // CHECK DUPLICATE GROUP
    // ==========================================

    const duplicateGroup = foodGroups.some((group) => {
      const plainGroup = String(group)
        .replace(/^(🥤|🍽️|😛)\s*/u, "")
        .trim();

      return plainGroup.toLowerCase() === groupName.toLowerCase();
    });

    if (duplicateGroup) {
      setError(`"${groupName}" already exists.`);
      return;
    }

    // ==========================================
    // CHECK DUPLICATE ITEMS
    // ==========================================

    const duplicateItems = validItems.some(
      (item, index) =>
        validItems.findIndex(
          (otherItem) =>
            otherItem.name.toLowerCase() === item.name.toLowerCase(),
        ) !== index,
    );

    if (duplicateItems) {
      setError("Please use a different name for each item.");
      return;
    }

    // ==========================================
    // TEMPORARILY DISABLED AUTH
    // ==========================================

    // const token = getToken();

    // if (!token) {
    //   setError(
    //     "Admin login token not found. Please login again.",
    //   );
    //   return;
    // }

    try {
      setGroupLoading(true);

      const createdItems = [];

      // ==========================================
      // CREATE ALL ITEMS
      // ==========================================

      for (let index = 0; index < validItems.length; index++) {
        const item = validItems[index];

        const formData = new FormData();

        formData.append("name", item.name);
        formData.append("description", "");
        formData.append("price", String(item.price));
        formData.append("category", groupDisplayName);
        formData.append("type", "");
        formData.append("size", "");
        formData.append("isAvailable", "true");
        formData.append("isTrending", "false");

        // Use the corresponding selected image when available.
        if (groupDishImages[index]?.file) {
          formData.append("image", groupDishImages[index].file);
        }

        const token = getToken();

        if (!token) {
          throw new Error("Admin login token not found. Please login again.");
        }

        const response = await fetch(`${API_URL}/api/menu`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || `Failed to create ${item.name}.`);
        }

        if (result.data) {
          createdItems.push(result.data);
        }
      }

      // ==========================================
      // REFRESH MENU FROM MONGODB
      // ==========================================

      if (createdItems.length > 0) {
        await loadFoodGroups();
      }

      // Select the newly created group
      setCategory(groupDisplayName);

      setNewGroupName("");
      setNewGroupEmoji("🥤");

      setNewGroupItems([
        {
          name: "",
          price: "",
        },
      ]);
      groupDishImages.forEach((image) => URL.revokeObjectURL(image.previewUrl));
      setGroupDishImages([]);
      setGroupImageError("");

      setShowCreateGroup(false);

      setMessage(
        `${createdItems.length} item${
          createdItems.length !== 1 ? "s" : ""
        } added to "${groupName}" successfully 🦉`,
      );
    } catch (error) {
      console.error("Create group error:", error);

      setError(error.message || "Unable to create the new food group.");
    } finally {
      setGroupLoading(false);
    }
  };

  // ==========================================
  // CLOSE GROUP MODAL
  // ==========================================

  const closeGroupModal = () => {
    if (groupLoading) return;

    setShowCreateGroup(false);

    setNewGroupName("");

    setNewGroupEmoji("🥤");

    setNewGroupItems([
      {
        name: "",
        price: "",
      },
    ]);
    groupDishImages.forEach((image) => URL.revokeObjectURL(image.previewUrl));
    setGroupDishImages([]);
    setGroupImageError("");
  };

  // ==========================================
  // UI
  // ==========================================

  return (
    <div className="min-h-screen bg-[#080F1A] px-4 py-6 text-white md:px-8">
      {/* HEADER */}

      <div className="mb-8 flex items-center gap-4">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#293647] bg-[#111D2C] text-xl transition hover:bg-[#293647]"
          >
            ←
          </button>
        )}

        <div>
          <h1 className="text-2xl font-bold">Create Dish</h1>

          <p className="mt-1 text-sm text-gray-400">
            Add a new item to the cafe menu
          </p>
        </div>
      </div>

      {/* FORM CARD */}

      <form
        onSubmit={handleCreateDish}
        className="mx-auto max-w-2xl rounded-2xl border border-[#293647] bg-[#0D1725] p-5 shadow-xl md:p-7"
      >
        {/* FOOD GROUP */}

        <div className="mb-6">
          <label className="mb-2 block text-sm font-medium text-gray-300">
            Food Group
          </label>

          {/* CREATE NEW GROUP */}

          <button
            type="button"
            onClick={() => {
              setShowCreateGroup(true);
              setNewGroupName("");
              setNewGroupEmoji("🥤");

              setNewGroupItems([
                {
                  name: "",
                  price: "",
                },
              ]);
              setGroupDishImages([]);
              setGroupImageError("");

              setMessage("");
              setError("");
            }}
            className="mb-3 w-full rounded-xl border border-[#FFBD45] bg-transparent px-4 py-3 text-sm font-bold text-[#FFBD45] transition hover:bg-[#FFBD45]/10"
          >
            + Create New Group
          </button>

          {/* SELECT FOOD GROUP */}

          <select
            value={category}
            onChange={(e) => {
              const nextCategory = e.target.value;

              setCategory(nextCategory);

              if (!foodTypeGroups.includes(nextCategory)) {
                setFoodType("");
              }
            }}
            className="w-full rounded-lg border border-[#293647] bg-[#111D2C] px-3 py-2 text-sm text-[#FFF8F0] outline-none transition-colors focus:border-[#FFBD45] focus:ring-1 focus:ring-[#FFBD45]/20 cursor-pointer"
          >
            <option value="">
              {menuLoading ? "Loading Food Groups..." : "Select Food Group"}
            </option>

            {foodGroups.map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
          </select>
        </div>

        {/* EXISTING ITEMS IN SELECTED GROUP */}

        {category && (
          <div className="mb-6 rounded-2xl border border-[#293647] bg-[#080F1A] p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[1.5px] text-[#FFBD45]">
                  {category} Menu
                </p>

                <p className="mt-1 text-sm font-semibold text-white">
                  {selectedGroupItems.length} item
                  {selectedGroupItems.length !== 1 ? "s" : ""} in this group
                </p>
              </div>

              <button
                type="button"
                onClick={() => loadFoodGroups()}
                disabled={menuLoading}
                className="rounded-lg border border-[#293647] px-3 py-1.5 text-xs font-semibold text-gray-300 transition hover:border-[#FFBD45] hover:text-[#FFBD45] disabled:opacity-50"
              >
                {menuLoading ? "Refreshing..." : "Refresh"}
              </button>
            </div>

            {selectedGroupItems.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#293647] px-4 py-4 text-center text-sm text-gray-500">
                No items in {category} yet. Create the first item below.
              </p>
            ) : (
              <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                {selectedGroupItems.map((item) => (
                  <div
                    key={item._id || `${item.name}-${item.price}`}
                    className="flex items-center justify-between gap-4 rounded-xl border border-[#2f2b38] bg-[#111D2C] px-4 py-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-white">
                        {item.name}
                      </p>

                      <p className="mt-0.5 text-xs text-gray-500">
                        {item.isAvailable === false
                          ? "Currently unavailable"
                          : "Available"}
                      </p>
                    </div>

                    <p className="shrink-0 font-bold text-[#FFBD45]">
                      ₹{Number(item.price || 0).toFixed(0)}
                    </p>

                    <button
                      type="button"
                      onClick={() => handleDeleteDish(item)}
                      disabled={loading || menuLoading}
                      className="shrink-0 rounded-lg border border-red-500/40 px-3 py-2 text-xs font-semibold text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* FOOD TYPE */}

        {showFoodType && (
          <div className="mb-6">
            <label className="mb-3 block text-sm font-medium text-gray-300">
              Food Type
            </label>

            <div className="grid grid-cols-3 gap-3">
              {/* VEG */}

              <button
                type="button"
                onClick={() => setFoodType("Veg")}
                className={`rounded-xl border px-4 py-3 font-medium transition ${
                  foodType === "Veg"
                    ? "border-green-500 bg-green-500/15 text-green-400"
                    : "border-[#293647] bg-[#111D2C] text-gray-300 hover:border-green-500/50"
                }`}
              >
                <span className="mr-2 inline-block h-3 w-3 rounded-full border border-green-500 bg-green-500" />
                Veg
              </button>

              {/* NON VEG */}

              <button
                type="button"
                onClick={() => setFoodType("Non-Veg")}
                className={`rounded-xl border px-4 py-3 font-medium transition ${
                  foodType === "Non-Veg"
                    ? "border-red-500 bg-red-500/15 text-red-400"
                    : "border-[#293647] bg-[#111D2C] text-gray-300 hover:border-red-500/50"
                }`}
              >
                <span className="mr-2 inline-block h-3 w-3 rounded-full border border-red-500 bg-red-500" />
                Non-Veg
              </button>

              {/* Null */}

              <button
                type="button"
                onClick={() => setFoodType(null)}
                className={`rounded-xl border px-4 py-3 font-medium transition ${
                  foodType === null
                    ? "border-red-500 bg-red-500/15 text-red-400"
                    : "border-[#293647] bg-[#111D2C] text-gray-300 hover:border-red-500/50"
                }`}
              >
                <span className="mr-2 inline-block h-3 w-3 rounded-full border border-blue-500 bg-blue-500" />
                None
              </button>
            </div>
          </div>
        )}

        {/* DISH NAME */}

        <div className="mb-6">
          <label className="mb-2 block text-sm font-medium text-gray-300">
            Dish Name
          </label>

          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter dish name"
            className="w-full rounded-xl border border-[#293647] bg-[#111D2C] px-4 py-3 text-white placeholder-gray-500 outline-none transition focus:border-[#FFBD45]"
          />
        </div>

        {/* PRICE */}

        <div className="mb-6">
          <label className="mb-2 block text-sm font-medium text-gray-300">
            Price
          </label>

          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
              ₹
            </span>

            <input
              type="number"
              min="1"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Enter price"
              className="w-full rounded-xl border border-[#293647] bg-[#111D2C] py-3 pl-9 pr-4 text-white placeholder-gray-500 outline-none transition focus:border-[#FFBD45]"
            />
          </div>
        </div>

        {/* DISH IMAGES — FRONTEND PREVIEW ONLY */}

        {/* <div className="mb-6">
          <div className="mb-2 flex items-center justify-between gap-3">
            <label className="block text-sm font-medium text-gray-300">
              Dish Images <span className="text-gray-500">(up to 3)</span>
            </label>
            <span className="rounded-full bg-[#293647] px-2.5 py-1 text-xs text-gray-300">
              {dishImages.length}/3 selected
            </span>
          </div>

          <p className="mb-3 text-xs leading-5 text-gray-500">
            Choose images from your device or take a photo with your camera.
            These previews are temporary until backend image upload is
            connected.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#FFBD45]/70 bg-[#FFBD45]/5 px-3 py-3 text-sm font-semibold text-[#FFBD45] transition hover:bg-[#FFBD45]/10">
              <span aria-hidden="true">📁</span>
              Choose from files
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageSelection}
                disabled={dishImages.length >= 3}
                className="sr-only"
                aria-label="Choose dish images from files"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#293647] bg-[#111D2C] px-3 py-3 text-sm font-semibold text-gray-200 transition hover:border-[#FFBD45] hover:text-[#FFBD45]">
              <span aria-hidden="true">📷</span>
              Take a photo
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleImageSelection}
                disabled={dishImages.length >= 3}
                className="sr-only"
                aria-label="Capture a dish photo using the camera"
              />
            </label>
          </div>

          {imageError && (
            <p className="mt-2 text-xs text-red-400">{imageError}</p>
          )}

          {dishImages.length > 0 && (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {dishImages.map((image, index) => (
                <div
                  key={image.id}
                  className="overflow-hidden rounded-xl border border-[#293647] bg-[#111D2C]"
                >
                  <img
                    src={image.previewUrl}
                    alt={`Dish preview ${index + 1}`}
                    className="h-32 w-full object-cover"
                  />
                  <div className="flex items-center justify-between gap-2 px-3 py-2">
                    <span className="min-w-0 truncate text-xs text-gray-300">
                      Image {index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeDishImage(image.id)}
                      className="shrink-0 text-xs font-semibold text-red-400 hover:text-red-300"
                      aria-label={`Remove image ${index + 1}`}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div> */}

        {/* SUCCESS MESSAGE */}

        {message && (
          <div className="mb-5 rounded-xl border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm text-green-400">
            {message}
          </div>
        )}

        {/* ERROR MESSAGE */}

        {error && (
          <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}

        {/* ADD MORE ITEM */}

        <button
          type="button"
          onClick={() => {
            if (!category) {
              setError("Please select a food group first.");
              return;
            }

            setName("");
            setPrice("");
            setFoodType("");
            setMessage("");
            setError("");
          }}
          className="mb-3 w-full rounded-xl border border-dashed border-[#FFBD45] bg-transparent px-5 py-3 font-bold text-[#FFBD45] transition hover:bg-[#FFBD45]/10"
        >
          + Add More Item
        </button>

        {/* CREATE BUTTON */}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-[#FFBD45] px-5 py-3.5 font-bold text-black transition hover:bg-[#FFD27A] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Creating Dish..." : "Create Dish"}
        </button>
      </form>

      {/* CREATE GROUP MODAL */}

      {showCreateGroup && (
        <div className="fixed inset-0 z-[3000] flex items-center justify-center overflow-y-auto bg-[rgba(0,0,0,0.75)] px-4 py-6">
          <div className="w-full max-w-[560px] rounded-2xl border border-[#293647] bg-[#111D2C] p-5 shadow-2xl">
            <div className="mb-5">
              <p className="m-0 text-[10px] font-extrabold tracking-[1.5px] text-[#FFBD45]">
                NEW FOOD GROUP
              </p>

              <h2 className="m-0 mt-1 text-xl font-bold text-white">
                Create New Group
              </h2>

              <p className="m-0 mt-2 text-xs text-gray-500">
                Create a group and add as many food items as you need, each with
                its own price.
              </p>
            </div>

            {/* GROUP NAME */}

            <label className="mb-2 block text-sm font-medium text-gray-300">
              Group Name
            </label>

            <input
              type="text"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              className="w-full rounded-xl border border-[#293647] bg-[#0D1725] px-4 py-3 text-white placeholder-gray-500 outline-none focus:border-[#FFBD45]"
            />

            {/* GROUP EMOJI */}

            <div className="mt-4">
              <label className="mb-2 block text-sm font-medium text-gray-300">
                Group Emoji
              </label>

              <div className="grid grid-cols-4 gap-3">
                {groupEmojiOptions.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setNewGroupEmoji(emoji)}
                    disabled={groupLoading}
                    aria-label={`Select ${emoji} group emoji`}
                    className={`flex h-14 items-center justify-center rounded-xl border text-2xl transition ${
                      newGroupEmoji === emoji
                        ? "border-[#FFBD45] bg-[#FFBD45]/10 ring-1 ring-[#FFBD45]"
                        : "border-[#293647] bg-[#0D1725] hover:border-[#FFBD45]/60"
                    } disabled:opacity-50`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            {/* DISH IMAGES FOR THE NEW GROUP — FRONTEND PREVIEW ONLY */}
            {/* <div className="mt-5 rounded-xl border border-[#293647] bg-[#0D1725] p-4">
              <div className="mb-2 flex items-center justify-between gap-3">
                <label className="block text-sm font-medium text-gray-300">
                  Dish Images <span className="text-gray-500">(up to 3)</span>
                </label>
                <span className="rounded-full bg-[#293647] px-2.5 py-1 text-xs text-gray-300">
                  {groupDishImages.length}/3 selected
                </span>
              </div>
              <p className="mb-3 text-xs leading-5 text-gray-500">
                Choose images from your files or take photos. These previews are
                temporary until image uploads are connected.
              </p>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#FFBD45]/70 bg-[#FFBD45]/5 px-3 py-3 text-sm font-semibold text-[#FFBD45] transition hover:bg-[#FFBD45]/10">
                  <span aria-hidden="true">📁</span>
                  Choose from files
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleGroupImageSelection}
                    disabled={groupLoading || groupDishImages.length >= 3}
                    className="sr-only"
                    aria-label="Choose images for new group dishes"
                  />
                </label>
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#293647] bg-[#111D2C] px-3 py-3 text-sm font-semibold text-gray-200 transition hover:border-[#FFBD45] hover:text-[#FFBD45]">
                  <span aria-hidden="true">📷</span>
                  Take a photo
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleGroupImageSelection}
                    disabled={groupLoading || groupDishImages.length >= 3}
                    className="sr-only"
                    aria-label="Capture an image for new group dishes"
                  />
                </label>
              </div>
              {groupImageError && (
                <p className="mt-2 text-xs text-red-400">{groupImageError}</p>
              )}
              {groupDishImages.length > 0 && (
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {groupDishImages.map((image, index) => (
                    <div
                      key={image.id}
                      className="overflow-hidden rounded-xl border border-[#293647] bg-[#111D2C]"
                    >
                      <img
                        src={image.previewUrl}
                        alt={`New group dish preview ${index + 1}`}
                        className="h-28 w-full object-cover"
                      />
                      <div className="flex items-center justify-between gap-2 px-3 py-2">
                        <span className="min-w-0 truncate text-xs text-gray-300">
                          Image {index + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeGroupDishImage(image.id)}
                          disabled={groupLoading}
                          className="shrink-0 text-xs font-semibold text-red-400 hover:text-red-300 disabled:opacity-50"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div> */}

            {/* ITEMS */}

            <div className="mt-5 flex items-center justify-between gap-3">
              <div>
                <p className="m-0 text-sm font-bold text-white">Items</p>

                <p className="m-0 mt-1 text-xs text-gray-500">
                  Add as many varieties as you need.
                </p>
              </div>

              <span className="rounded-full bg-[#293647] px-3 py-1 text-xs text-gray-400">
                {newGroupItems.length} item
                {newGroupItems.length !== 1 ? "s" : ""}
              </span>
            </div>

            <div className="mt-3 max-h-[330px] space-y-3 overflow-y-auto pr-1">
              {newGroupItems.map((item, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-[#293647] bg-[#0D1725] p-3"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-400">
                      Item {index + 1}
                    </span>

                    {newGroupItems.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveGroupItem(index)}
                        disabled={groupLoading}
                        className="text-xs font-semibold text-red-400 hover:text-red-300 disabled:opacity-50"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-[1fr_110px] gap-2 max-[450px]:grid-cols-1">
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) =>
                        handleNewGroupItemChange(index, "name", e.target.value)
                      }
                      disabled={groupLoading}
                      className="w-full rounded-lg border border-[#293647] bg-[#0D1725] px-3 py-3 text-sm text-white placeholder-gray-500 outline-none focus:border-[#FFBD45] disabled:opacity-50"
                    />

                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">
                        ₹
                      </span>

                      <input
                        type="number"
                        min="1"
                        value={item.price}
                        onChange={(e) =>
                          handleNewGroupItemChange(
                            index,
                            "price",
                            e.target.value,
                          )
                        }
                        placeholder="Price"
                        disabled={groupLoading}
                        className="w-full rounded-lg border border-[#293647] bg-[#0D1725] py-3 pl-7 pr-3 text-sm text-white placeholder-gray-500 outline-none focus:border-[#FFBD45] disabled:opacity-50"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* ADD MORE ITEM */}

            <button
              type="button"
              onClick={handleAddGroupItem}
              disabled={groupLoading}
              className="mt-3 w-full rounded-xl border border-dashed border-[#FFBD45] bg-transparent px-4 py-3 text-sm font-bold text-[#FFBD45] transition hover:bg-[#FFBD45]/10 disabled:opacity-50"
            >
              + Add More Item
            </button>

            {/* ACTIONS */}

            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={closeGroupModal}
                disabled={groupLoading}
                className="flex-1 rounded-xl border border-[#293647] bg-transparent px-4 py-3 text-sm font-bold text-gray-400 transition hover:border-[#FFBD45] hover:text-[#FFBD45] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleCreateGroup}
                disabled={groupLoading}
                className="flex-1 rounded-xl bg-[#FFBD45] px-4 py-3 text-sm font-extrabold text-black transition hover:bg-[#FFD27A] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {groupLoading ? "Creating..." : "Create Group"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CreateDish;
