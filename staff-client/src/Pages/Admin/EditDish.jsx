import { useCallback, useEffect, useMemo, useState } from "react";

const API_URL = "https://cafe-management-of7x.onrender.com";

function EditDish({ onBack }) {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [deletingGroup, setDeletingGroup] = useState("");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [viewMode, setViewMode] = useState("groups");
  const [groupEmojis, setGroupEmojis] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("owlsCafeGroupEmojis") || "{}");
    } catch {
      return {};
    }
  });
  const [editingEmojiCategory, setEditingEmojiCategory] = useState("");
  const [emojiDraft, setEmojiDraft] = useState("");
  const [editingId, setEditingId] = useState("");
  const [editForm, setEditForm] = useState({
    name: "",
    price: "",
    category: "",
    type: "",
    description: "",
    image: "",
    size: "",
    isAvailable: true,
    isTrending: false,
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const getAuthHeaders = () => {
    const token =
      localStorage.getItem("token") ||
      localStorage.getItem("jwtToken") ||
      localStorage.getItem("accessToken");

    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const loadMenu = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      const response = await fetch(`${API_URL}/api/menu`);
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to load menu items.");
      }
      setMenuItems(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      console.error("Load menu error:", err);
      setError(err.message || "Unable to connect to the Owls Cafe server.");
    } finally {
      if (showLoader) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMenu();
  }, [loadMenu]);

  const categories = useMemo(() => {
    const unique = [
      ...new Set(
        menuItems
          .map((item) => String(item.category || "").trim())
          .filter(Boolean),
      ),
    ];
    return ["All", ...unique];
  }, [menuItems]);

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchesCategory =
        selectedCategory === "All" || item.category === selectedCategory;
      const matchesSearch =
        !query ||
        String(item.name || "")
          .toLowerCase()
          .includes(query) ||
        String(item.category || "")
          .toLowerCase()
          .includes(query) ||
        String(item.description || "")
          .toLowerCase()
          .includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [menuItems, search, selectedCategory]);

  const groupedFilteredItems = useMemo(() => {
    return filteredItems.reduce((groups, item) => {
      const category = String(item.category || "Uncategorised").trim();
      if (!groups[category]) groups[category] = [];
      groups[category].push(item);
      return groups;
    }, {});
  }, [filteredItems]);

  const defaultGroupEmoji = (category) => {
    const name = String(category || "").toLowerCase();
    const known = {
      dummy: "🤩",
      shakes: "🥤",
      kunafa: "🍮",
      boneless: "🍗",
      "boba special": "🧋",
      mojito: "🍹",
      "coffee & tea (dikashan)": "☕",
      "coffee & tea": "☕",
      desert: "🍽️",
      dessert: "🍰",
      sandwich: "🥪",
      burger: "🍔",
      fries: "🍟",
      maggie: "🍜",
      maggi: "🍜",
      pasta: "🍝",
      kabab: "🍢",
      Kabab: "🍢",
      pizza: "🍕",
      shawarma: "🌯",
      "chicken momos": "🥟",
      momos: "🥟",
    };
    return known[name] || "🍽️";
  };

  const saveGroupEmoji = (category) => {
    const emoji = emojiDraft.trim();
    if (!emoji) {
      setEditingEmojiCategory("");
      return;
    }
    const updated = { ...groupEmojis, [category]: emoji };
    setGroupEmojis(updated);
    localStorage.setItem("owlsCafeGroupEmojis", JSON.stringify(updated));
    setEditingEmojiCategory("");
    setEmojiDraft("");
  };

  const startEditing = (item) => {
    setMessage("");
    setError("");
    setEditingId(item._id);
    setEditForm({
      name: item.name || "",
      price: String(item.price ?? ""),
      category: item.category || "",
      type: item.type || "",
      description: item.description || "",
      image: item.image || "",
      size: item.size || "",
      isAvailable: item.isAvailable !== false,
      isTrending: Boolean(item.isTrending),
    });
  };

  const cancelEditing = () => {
    setEditingId("");
    setEditForm({
      name: "",
      price: "",
      category: "",
      type: "",
      description: "",
      image: "",
      size: "",
      isAvailable: true,
      isTrending: false,
    });
  };

  const handleEditChange = (field, value) => {
    setEditForm((current) => ({ ...current, [field]: value }));
  };

  const saveDish = async (event, item) => {
    event.preventDefault();
    setMessage("");
    setError("");

    const price = Number(editForm.price);
    if (!editForm.name.trim()) return setError("Dish name is required.");
    if (!Number.isFinite(price) || price < 0)
      return setError("Enter a valid price.");
    if (!editForm.category.trim()) return setError("Category is required.");

    try {
      setSavingId(item._id);
      const response = await fetch(`${API_URL}/api/menu/${item._id}`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          name: editForm.name.trim(),
          price,
          category: editForm.category.trim(),
          type: editForm.type,
          description: editForm.description,
          image: editForm.image,
          size: editForm.size,
          isAvailable: editForm.isAvailable,
          isTrending: editForm.isTrending,
        }),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || "Failed to update dish.");
      setMessage(`${editForm.name.trim()} updated successfully.`);
      cancelEditing();
      await loadMenu(false);
    } catch (err) {
      console.error("Update dish error:", err);
      setError(err.message || "Unable to update dish.");
    } finally {
      setSavingId("");
    }
  };

  const deleteDish = async (item) => {
    if (
      !window.confirm(
        `Delete “${item.name}” permanently? This cannot be undone.`,
      )
    )
      return;
    setMessage("");
    setError("");
    try {
      setDeletingId(item._id);
      const response = await fetch(`${API_URL}/api/menu/${item._id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || "Failed to delete dish.");
      if (editingId === item._id) cancelEditing();
      setMenuItems((items) => items.filter((entry) => entry._id !== item._id));
      setMessage(`“${item.name}” deleted successfully.`);
    } catch (err) {
      console.error("Delete dish error:", err);
      setError(err.message || "Unable to delete dish.");
    } finally {
      setDeletingId("");
    }
  };

  const deleteGroup = async (groupName, items) => {
    const confirmed = window.confirm(
      `DELETE COMPLETE GROUP?\n\nGroup: ${groupName}\nDishes: ${items.length}\n\nEvery dish in this group will be permanently deleted. This action cannot be undone.`,
    );
    if (!confirmed) return;

    setMessage("");
    setError("");
    setDeletingGroup(groupName);
    const failed = [];
    let deletedCount = 0;

    try {
      // Delete one by one so each successful deletion emits the existing menuUpdated event.
      for (const item of items) {
        try {
          const response = await fetch(`${API_URL}/api/menu/${item._id}`, {
            method: "DELETE",
            headers: getAuthHeaders(),
          });
          const result = await response.json();
          if (!response.ok) throw new Error(result.message || "Delete failed");
          deletedCount += 1;
        } catch (err) {
          failed.push(item.name || item._id);
        }
      }

      await loadMenu(false);
      if (failed.length) {
        setError(
          `${deletedCount} dish(es) deleted. Could not delete: ${failed.join(", ")}. Please retry for those dishes.`,
        );
      } else {
        if (editingId && items.some((item) => item._id === editingId))
          cancelEditing();
        setMessage(
          `Group “${groupName}” deleted successfully (${deletedCount} dishes).`,
        );
        if (selectedCategory === groupName) setSelectedCategory("All");
      }
    } catch (err) {
      setError(err.message || "Unable to delete this group.");
    } finally {
      setDeletingGroup("");
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#293647] bg-[#0D1725] px-3 py-2.5 text-sm text-white outline-none transition focus:border-[#FFBD45]";
  const smallLabelClass =
    "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-400";

  return (
    <div className="min-h-screen bg-[#080F1A] px-4 py-6 text-white md:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex items-center gap-4">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#293647] bg-[#111D2C] text-xl transition hover:bg-[#293647]"
              aria-label="Back to dashboard"
            >
              ←
            </button>
          )}
          <div className="min-w-0 flex-1">
            <p className="mb-1 text-xs font-bold uppercase tracking-[0.22em] text-[#FFBD45]">
              Owls Cafe · Admin
            </p>
            <h1 className="text-2xl font-bold md:text-3xl">
              Edit & Manage Dishes
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              Update prices, edit details, remove dishes, or delete an entire
              food group.
            </p>
          </div>
          <button
            type="button"
            onClick={() => loadMenu()}
            disabled={loading}
            className="rounded-xl border border-[#293647] bg-[#111D2C] px-3 py-2 text-sm font-semibold transition hover:border-[#FFBD45] disabled:opacity-50"
          >
            {loading ? "Refreshing…" : "↻ Refresh"}
          </button>
        </header>

        {message && (
          <div
            role="status"
            className="mb-5 rounded-xl border border-emerald-700/60 bg-emerald-950/40 px-4 py-3 text-sm text-emerald-300"
          >
            ✓ {message}
          </div>
        )}
        {error && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-700/60 bg-red-950/40 px-4 py-3 text-sm text-red-300"
          >
            ⚠ {error}
          </div>
        )}

        <section className="mb-6 rounded-2xl border border-[#293647] bg-[#111D2C] p-4 md:p-5">
          <div className="grid gap-3 md:grid-cols-[1fr_240px]">
            <label>
              <span className={smallLabelClass}>Search dishes</span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={
                  viewMode === "groups"
                    ? "Search food groups…"
                    : "Search dishes…"
                }
                className={inputClass}
              />
            </label>
            <label>
              <span className={smallLabelClass}>Food group</span>
              <select
                value={selectedCategory}
                onChange={(event) => {
                  const value = event.target.value;
                  setSelectedCategory(value);
                  if (value !== "All") setViewMode("dishes");
                  else setViewMode("groups");
                }}
                className={inputClass}
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-xs text-gray-400">
            <span className="rounded-lg border border-[#293647] bg-[#0D1725] px-3 py-2">
              Total dishes:{" "}
              <strong className="text-white">{menuItems.length}</strong>
            </span>
            <span className="rounded-lg border border-[#293647] bg-[#0D1725] px-3 py-2">
              Available:{" "}
              <strong className="text-emerald-300">
                {menuItems.filter((item) => item.isAvailable !== false).length}
              </strong>
            </span>
            <span className="rounded-lg border border-[#293647] bg-[#0D1725] px-3 py-2">
              Groups:{" "}
              <strong className="text-white">{categories.length - 1}</strong>
            </span>
          </div>
        </section>

        {loading ? (
          <div className="rounded-2xl border border-[#293647] bg-[#111D2C] p-10 text-center text-gray-400">
            Loading menu from MongoDB…
          </div>
        ) : viewMode === "groups" ? (
          <section className="rounded-2xl border border-[#293647] bg-[#111D2C] p-4 md:p-6">
            <div className="mb-5">
              <h2 className="text-lg font-bold tracking-wide text-[#FFBD45]">
                FOOD GROUPS
              </h2>
              <p className="mt-1 text-sm text-gray-400">
                Select a group to view and manage its dishes. You can also
                customize each group's emoji.
              </p>
            </div>
            {categories
              .slice(1)
              .filter(
                (category) =>
                  !search.trim() ||
                  category.toLowerCase().includes(search.trim().toLowerCase()),
              ).length === 0 ? (
              <div className="py-10 text-center text-gray-400">
                No food groups found.
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8">
                {categories
                  .slice(1)
                  .filter(
                    (category) =>
                      !search.trim() ||
                      category
                        .toLowerCase()
                        .includes(search.trim().toLowerCase()),
                  )
                  .map((category) => {
                    const count = menuItems.filter(
                      (item) => String(item.category || "").trim() === category,
                    ).length;
                    const emoji =
                      groupEmojis[category] || defaultGroupEmoji(category);
                    return (
                      <div
                        key={category}
                        className="relative flex min-h-[120px] flex-col items-center justify-center rounded-[26px] border border-[#293647] bg-[#0D1725] px-3 py-4 text-center transition hover:border-[#FFBD45] hover:bg-[#111D2C]"
                      >
                        {editingEmojiCategory === category ? (
                          <div className="mb-3 flex w-full flex-col items-center gap-2">
                            <input
                              autoFocus
                              value={emojiDraft}
                              onChange={(event) =>
                                setEmojiDraft(event.target.value)
                              }
                              onKeyDown={(event) => {
                                if (event.key === "Enter")
                                  saveGroupEmoji(category);
                                if (event.key === "Escape")
                                  setEditingEmojiCategory("");
                              }}
                              placeholder="Emoji"
                              aria-label={`Emoji for ${category}`}
                              className="w-20 rounded-lg border border-[#FFBD45] bg-[#111D2C] px-2 py-1.5 text-center text-2xl text-white outline-none"
                            />
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => saveGroupEmoji(category)}
                                className="rounded-lg bg-[#FFBD45] px-3 py-1 text-xs font-bold text-[#111D2C]"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingEmojiCategory("")}
                                className="rounded-lg border border-[#293647] px-3 py-1 text-xs text-gray-300"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingEmojiCategory(category);
                              setEmojiDraft(emoji);
                            }}
                            title="Change group emoji"
                            aria-label={`Change ${category} emoji`}
                            className="mb-2 rounded-xl px-2 py-1 text-4xl transition hover:scale-110 hover:bg-[#293647]"
                          >
                            {emoji}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCategory(category);
                            setSearch("");
                            setViewMode("dishes");
                          }}
                          className="w-full"
                        >
                          <h3 className="break-words text-base font-bold leading-snug text-white">
                            {category}
                          </h3>
                          <p className="mt-2 text-sm text-gray-500">
                            {count} {count === 1 ? "item" : "items"}
                          </p>
                        </button>
                      </div>
                    );
                  })}
              </div>
            )}
          </section>
        ) : (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setViewMode("groups");
                  setSelectedCategory("All");
                  setSearch("");
                  setEditingId("");
                }}
                className="rounded-xl border border-[#293647] bg-[#111D2C] px-4 py-2.5 text-sm font-semibold text-white transition hover:border-[#FFBD45]"
              >
                ← All food groups
              </button>
              <div className="flex items-center gap-3">
                <span className="text-3xl">
                  {groupEmojis[selectedCategory] ||
                    defaultGroupEmoji(selectedCategory)}
                </span>
                <div>
                  <h2 className="font-bold text-white">{selectedCategory}</h2>
                  <p className="text-xs text-gray-400">
                    {
                      menuItems.filter(
                        (item) =>
                          String(item.category || "").trim() ===
                          selectedCategory,
                      ).length
                    }{" "}
                    dishes
                  </p>
                </div>
              </div>
            </div>
            {Object.keys(groupedFilteredItems).length === 0 ? (
              <div className="rounded-2xl border border-[#293647] bg-[#111D2C] p-10 text-center">
                <p className="text-lg font-semibold">No dishes found</p>
                <p className="mt-1 text-sm text-gray-400">
                  Try another search.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {Object.entries(groupedFilteredItems).map(
                  ([groupName, items]) => (
                    <section
                      key={groupName}
                      className="overflow-hidden rounded-2xl border border-[#293647] bg-[#111D2C]"
                    >
                      <div className="flex flex-col gap-3 border-b border-[#293647] bg-[#111D2C] p-4 sm:flex-row sm:items-center sm:justify-between md:px-5">
                        <div>
                          <h2 className="font-bold text-white md:text-lg">
                            {groupName}
                          </h2>
                          <p className="mt-1 text-xs text-gray-400">
                            {items.length} dish{items.length === 1 ? "" : "es"}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            deleteGroup(
                              groupName,
                              menuItems.filter(
                                (item) => item.category === groupName,
                              ),
                            )
                          }
                          disabled={Boolean(deletingGroup)}
                          className="rounded-xl border border-red-800/80 bg-red-950/30 px-3 py-2 text-sm font-semibold text-red-300 transition hover:bg-red-900/40 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {deletingGroup === groupName
                            ? "Deleting group…"
                            : "🗑 Delete complete group"}
                        </button>
                      </div>
                      <div className="divide-y divide-[#293647]">
                        {items.map((item) => (
                          <div key={item._id} className="p-4 md:px-5">
                            {editingId === item._id ? (
                              <form
                                onSubmit={(event) => saveDish(event, item)}
                                className="space-y-4"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <h3 className="font-semibold text-[#FFBD45]">
                                    Editing: {item.name}
                                  </h3>
                                  <span className="text-xs text-gray-500">
                                    Changes save to MongoDB
                                  </span>
                                </div>
                                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                  <label>
                                    <span className={smallLabelClass}>
                                      Dish name
                                    </span>
                                    <input
                                      value={editForm.name}
                                      onChange={(e) =>
                                        handleEditChange("name", e.target.value)
                                      }
                                      className={inputClass}
                                      required
                                    />
                                  </label>
                                  <label>
                                    <span className={smallLabelClass}>
                                      Price (₹)
                                    </span>
                                    <input
                                      type="number"
                                      min="0"
                                      step="0.01"
                                      value={editForm.price}
                                      onChange={(e) =>
                                        handleEditChange(
                                          "price",
                                          e.target.value,
                                        )
                                      }
                                      className={inputClass}
                                      required
                                    />
                                  </label>
                                  <label>
                                    <span className={smallLabelClass}>
                                      Food group
                                    </span>
                                    <input
                                      value={editForm.category}
                                      onChange={(e) =>
                                        handleEditChange(
                                          "category",
                                          e.target.value,
                                        )
                                      }
                                      className={inputClass}
                                      required
                                    />
                                  </label>
                                  <label>
                                    <span className={smallLabelClass}>
                                      Type
                                    </span>
                                    <select
                                      value={editForm.type}
                                      onChange={(e) =>
                                        handleEditChange("type", e.target.value)
                                      }
                                      className={inputClass}
                                    >
                                      <option value="">Not specified</option>
                                      <option value="Veg">Veg</option>
                                      <option value="Non-Veg">Non-Veg</option>
                                    </select>
                                  </label>
                                  <label>
                                    <span className={smallLabelClass}>
                                      Size / variant
                                    </span>
                                    <input
                                      value={editForm.size}
                                      onChange={(e) =>
                                        handleEditChange("size", e.target.value)
                                      }
                                      className={inputClass}
                                      placeholder="e.g. Regular, Large"
                                    />
                                  </label>
                                  <label>
                                    <span className={smallLabelClass}>
                                      Image URL
                                    </span>
                                    <input
                                      value={editForm.image}
                                      onChange={(e) =>
                                        handleEditChange(
                                          "image",
                                          e.target.value,
                                        )
                                      }
                                      className={inputClass}
                                      placeholder="Optional image URL"
                                    />
                                  </label>
                                  <label className="sm:col-span-2 lg:col-span-3">
                                    <span className={smallLabelClass}>
                                      Description
                                    </span>
                                    <textarea
                                      rows="2"
                                      value={editForm.description}
                                      onChange={(e) =>
                                        handleEditChange(
                                          "description",
                                          e.target.value,
                                        )
                                      }
                                      className={inputClass}
                                    />
                                  </label>
                                </div>
                                <div className="flex flex-wrap gap-5">
                                  <label className="flex items-center gap-2 text-sm text-gray-300">
                                    <input
                                      type="checkbox"
                                      checked={editForm.isAvailable}
                                      onChange={(e) =>
                                        handleEditChange(
                                          "isAvailable",
                                          e.target.checked,
                                        )
                                      }
                                      className="accent-[#FFBD45]"
                                    />{" "}
                                    Available to order
                                  </label>
                                  <label className="flex items-center gap-2 text-sm text-gray-300">
                                    <input
                                      type="checkbox"
                                      checked={editForm.isTrending}
                                      onChange={(e) =>
                                        handleEditChange(
                                          "isTrending",
                                          e.target.checked,
                                        )
                                      }
                                      className="accent-[#FFBD45]"
                                    />{" "}
                                    Mark as trending
                                  </label>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  <button
                                    type="submit"
                                    disabled={savingId === item._id}
                                    className="rounded-xl bg-[#FFBD45] px-4 py-2.5 text-sm font-bold text-[#111D2C] transition hover:bg-[#FFD27A] disabled:opacity-50"
                                  >
                                    {savingId === item._id
                                      ? "Saving…"
                                      : "✓ Save changes"}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={cancelEditing}
                                    className="rounded-xl border border-[#3b3747] px-4 py-2.5 text-sm font-semibold text-gray-300 transition hover:bg-[#293647]"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </form>
                            ) : (
                              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <h3 className="font-semibold text-white">
                                      {item.name}
                                    </h3>
                                    {item.type && (
                                      <span
                                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${String(item.type).toLowerCase().includes("non") ? "bg-red-950/50 text-red-300" : "bg-emerald-950/50 text-emerald-300"}`}
                                      >
                                        {item.type}
                                      </span>
                                    )}
                                    {item.isTrending && (
                                      <span className="rounded-md bg-amber-950/50 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                                        TRENDING
                                      </span>
                                    )}
                                    <span
                                      className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${item.isAvailable === false ? "bg-red-950/50 text-red-300" : "bg-emerald-950/50 text-emerald-300"}`}
                                    >
                                      {item.isAvailable === false
                                        ? "UNAVAILABLE"
                                        : "AVAILABLE"}
                                    </span>
                                  </div>
                                  {item.description && (
                                    <p className="mt-1 line-clamp-2 text-sm text-gray-400">
                                      {item.description}
                                    </p>
                                  )}
                                  <p className="mt-2 text-lg font-extrabold text-[#FFBD45]">
                                    ₹{Number(item.price || 0).toFixed(2)}
                                  </p>
                                </div>
                                <div className="flex shrink-0 gap-2">
                                  <button
                                    type="button"
                                    onClick={() => startEditing(item)}
                                    className="rounded-xl border border-[#FFBD45]/50 bg-[#FFBD45]/10 px-3.5 py-2 text-sm font-semibold text-[#FFBD45] transition hover:bg-[#FFBD45]/20"
                                  >
                                    ✏️ Edit
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => deleteDish(item)}
                                    disabled={
                                      deletingId === item._id ||
                                      Boolean(deletingGroup)
                                    }
                                    className="rounded-xl border border-red-800/80 bg-red-950/30 px-3.5 py-2 text-sm font-semibold text-red-300 transition hover:bg-red-900/40 disabled:opacity-50"
                                  >
                                    {deletingId === item._id
                                      ? "Deleting…"
                                      : "🗑 Delete"}
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </section>
                  ),
                )}
              </div>
            )}
          </>
        )}
{/* 
        <p className="mt-6 text-center text-xs leading-5 text-gray-500">
          Menu changes are sent through the backend's existing menu update
          events. Make sure the backend emits{" "}
          <code className="text-gray-300">menuUpdated</code> after each
          successful create, update, or delete.
        </p> */}
      </div>
    </div>
  );
}

export default EditDish;
