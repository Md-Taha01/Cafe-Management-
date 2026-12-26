import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";

const API_URL = (
  import.meta.env.VITE_API_URL || "https://cafe-management-of7x.onrender.com"
).replace(/\/+$/, "");

function DishAvailability() {
  const navigate = useNavigate();
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingDish, setUpdatingDish] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");

  const getAuthHeaders = (headers = {}) => {
    const token =
      localStorage.getItem("token") ||
      localStorage.getItem("jwtToken") ||
      localStorage.getItem("accessToken");

    return {
      ...headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const fetchDishes = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/api/menu`, {
        headers: getAuthHeaders(),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load menu items.");
      }

      const menuItems = Array.isArray(result) ? result : result.data;
      if (!Array.isArray(menuItems)) {
        throw new Error("Invalid menu response from server.");
      }

      setDishes(menuItems);
      setError("");
    } catch (err) {
      console.error("Dish availability fetch error:", err);
      setError(err.message || "Unable to load menu items.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDishes();

    const socket = io(API_URL, {
      transports: ["websocket", "polling"],
      reconnection: true,
    });

    socket.on("menuUpdated", fetchDishes);

    return () => {
      socket.off("menuUpdated", fetchDishes);
      socket.disconnect();
    };
  }, [fetchDishes]);

  const handleRefresh = async () => {
    setAvailabilityFilter("all");
    setSearch("");
    setLoading(true);
    await fetchDishes();
  };

  const toggleAvailability = async (dish) => {
    const currentlyAvailable = dish.isAvailable !== false;

    if (currentlyAvailable) {
      const confirmed = window.confirm(
        `Mark "${dish.name}" as unavailable?\n\nCustomers will still see this dish, but they will not be able to add it to their cart.`
      );
      if (!confirmed) return;
    }

    setUpdatingDish(dish._id);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/menu/${dish._id}`, {
        method: "PUT",
        headers: getAuthHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ isAvailable: !currentlyAvailable }),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update availability.");
      }

      const updatedDish = result.data?.menuItem || result.data || result.menuItem;
      if (updatedDish?._id) {
        setDishes((previous) =>
          previous.map((item) =>
            String(item._id) === String(dish._id)
              ? { ...item, ...updatedDish }
              : item
          )
        );
      } else {
        await fetchDishes();
      }
    } catch (err) {
      console.error("Availability update error:", err);
      setError(err.message || "Failed to update dish availability.");
    } finally {
      setUpdatingDish(null);
    }
  };

  const availableCount = dishes.filter(
    (dish) => dish.isAvailable !== false
  ).length;
  const unavailableCount = dishes.length - availableCount;

  const filteredDishes = dishes.filter((dish) => {
    const matchesSearch = String(dish.name || "")
      .toLowerCase()
      .includes(search.trim().toLowerCase());

    const isAvailable = dish.isAvailable !== false;
    const matchesAvailability =
      availabilityFilter === "all" ||
      (availabilityFilter === "available" && isAvailable) ||
      (availabilityFilter === "unavailable" && !isAvailable);

    return matchesSearch && matchesAvailability;
  });

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080F1A] text-[#FFF8F0]">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-[#293647] border-t-[#FFBD45]" role="status" aria-label="Loading menu" />
          <p className="text-sm text-[#B8C0CC]">Loading menu items...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080F1A] px-4 py-6 text-[#FFF8F0] sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-5xl">
        <header className="mb-6 flex items-center gap-3">
          <button type="button" onClick={() => navigate(-1)} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#293647] bg-[#111D2C] text-xl transition hover:border-[#FFBD45]" aria-label="Go back">←</button>
          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-extrabold sm:text-2xl">Dish Availability</h1>
            <p className="mt-1 text-sm text-[#B8C0CC]">Manage which dishes customers can order.</p>
          </div>
          <button type="button" onClick={handleRefresh} className="shrink-0 rounded-xl border border-[#293647] bg-[#111D2C] px-3 py-2 text-sm font-semibold transition hover:border-[#FFBD45] sm:px-4">Refresh</button>
        </header>

        <section className="mb-5 grid grid-cols-2 gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => setAvailabilityFilter((current) => current === "available" ? "all" : "available")}
            aria-pressed={availabilityFilter === "available"}
            className={`rounded-2xl border bg-[#111D2C] p-4 text-left transition sm:p-6 ${availabilityFilter === "available" ? "border-emerald-400 ring-2 ring-emerald-400/30" : "border-emerald-500/20 hover:border-emerald-400/60"}`}
          >
            <p className="text-sm text-[#B8C0CC] sm:text-base">Available</p>
            <p className="mt-2 text-2xl font-extrabold text-emerald-400 sm:text-4xl">{availableCount}</p>
          </button>
          <button
            type="button"
            onClick={() => setAvailabilityFilter((current) => current === "unavailable" ? "all" : "unavailable")}
            aria-pressed={availabilityFilter === "unavailable"}
            className={`rounded-2xl border bg-[#111D2C] p-4 text-left transition sm:p-6 ${availabilityFilter === "unavailable" ? "border-red-400 ring-2 ring-red-400/30" : "border-red-500/20 hover:border-red-400/60"}`}
          >
            <p className="text-sm text-[#B8C0CC] sm:text-base">Unavailable</p>
            <p className="mt-2 text-2xl font-extrabold text-red-400 sm:text-4xl">{unavailableCount}</p>
          </button>
        </section>

        <div className="mb-5">
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search dishes..." className="w-full rounded-xl border border-[#293647] bg-[#111D2C] px-4 py-3 text-sm text-[#FFF8F0] outline-none placeholder:text-[#778397] focus:border-[#FFBD45]" />
        </div>

        {error && (
          <div role="alert" className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            <span>{error}</span>
            <button type="button" onClick={() => setError("")} className="text-lg leading-none" aria-label="Dismiss error">×</button>
          </div>
        )}

        {filteredDishes.length === 0 ? (
          <div className="rounded-2xl border border-[#293647] bg-[#111D2C] px-4 py-12 text-center">
            <p className="font-semibold">{dishes.length === 0 ? "No menu items found." : "No dishes match this filter."}</p>
            <p className="mt-2 text-sm text-[#B8C0CC]">{dishes.length === 0 ? "Add dishes to your menu first." : "Choose another availability filter or search term."}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDishes.map((dish) => {
              const isAvailable = dish.isAvailable !== false;
              const isUpdating = updatingDish === dish._id;

              return (
                <article key={dish._id} className="flex min-w-0 flex-col justify-between rounded-2xl border border-[#293647] bg-[#111D2C] p-4 transition hover:border-[#40516A]">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="break-words font-bold">{dish.name || "Unnamed dish"}</h2>
                      <p className="mt-2 text-lg font-extrabold text-[#FFBD45]">₹{Number(dish.price || 0).toLocaleString("en-IN")}</p>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${isAvailable ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"}`}>
                      {isAvailable ? "Available" : "Unavailable"}
                    </span>
                  </div>
                  <button type="button" disabled={isUpdating} onClick={() => toggleAvailability(dish)} className={`mt-5 min-h-11 w-full rounded-xl px-4 py-3 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${isAvailable ? "border border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20" : "bg-emerald-500 text-[#08120D] hover:bg-emerald-400"}`}>
                    {isUpdating ? "Updating..." : isAvailable ? "Mark Unavailable" : "Mark Available"}
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default DishAvailability;
