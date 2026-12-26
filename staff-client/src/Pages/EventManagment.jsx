import { useCallback, useEffect, useMemo, useState } from "react";

const API_URL = (
  import.meta.env.VITE_API_URL || "https://cafe-management-of7x.onrender.com"
).replace(/\/+$/, "");

const GOLD = "#FFBD45";

const STATUS_STYLES = {
  pending: "border-yellow-500/30 bg-yellow-500/10 text-yellow-300",
  approved: "border-green-500/30 bg-green-500/10 text-green-300",
  rejected: "border-red-500/30 bg-red-500/10 text-red-300",
  completed: "border-blue-500/30 bg-blue-500/10 text-blue-300",
  cancelled: "border-gray-500/30 bg-gray-500/10 text-gray-300",
};

const formatDate = (date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return date;

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (time) => {
  if (!time) return "Not specified";

  const match = time.match(/^(\d{1,2}):(\d{2})$/);

  if (!match) return time;

  const date = new Date();

  date.setHours(Number(match[1]), Number(match[2]), 0, 0);

  return date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

const getErrorMessage = (result, fallback) =>
  result?.message || result?.error || fallback;

function getStoredToken() {
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("jwtToken") ||
    localStorage.getItem("accessToken")
  );
}

function getStoredRole() {
  try {
    const storedUser = localStorage.getItem("user");
    const user = storedUser ? JSON.parse(storedUser) : null;
    return String(
      user?.role || user?.userRole || localStorage.getItem("role") || "",
    ).toLowerCase();
  } catch {
    return String(localStorage.getItem("role") || "").toLowerCase();
  }
}

function getBookingData(result) {
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.data?.events)) return result.data.events;
  if (Array.isArray(result?.events)) return result.events;

  return [];
}

function getStatus(booking) {
  return String(booking?.status || "pending").toLowerCase();
}

function getBookingIdentifier(booking) {
  return booking?._id || booking?.bookingId;
}

function StatusBadge({ status }) {
  const normalizedStatus = String(status || "pending").toLowerCase();

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold capitalize ${
        STATUS_STYLES[normalizedStatus] ||
        "border-gray-500/30 bg-gray-500/10 text-gray-300"
      }`}
    >
      <span className="mr-2 h-1.5 w-1.5 rounded-full bg-current" />
      {normalizedStatus}
    </span>
  );
}

function StatCard({ title, value, icon, description }) {
  return (
    <div className="rounded-2xl border border-[#293647] bg-[#111D2C] p-5 transition hover:border-[#3A4A5F]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-[#B8C0CC]">{title}</p>

          <h3 className="mt-3 text-3xl font-extrabold text-[#FFF8F0]">
            {value}
          </h3>

          <p className="mt-2 text-xs text-[#B8C0CC]">{description}</p>
        </div>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#293647] bg-[#111D2C] text-xl">
          {icon}
        </div>
      </div>
    </div>
  );
}

function EmptyState({ title, description, icon = null }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#293647] bg-[#0D1725] px-5 py-16 text-center">
      <div className="mb-4 text-5xl">{icon}</div>

      <h3 className="text-lg font-bold text-[#FFF8F0]">{title}</h3>

      <p className="mt-2 max-w-md text-sm leading-6 text-[#B8C0CC]">
        {description}
      </p>
    </div>
  );
}

function EventDetailsModal({
  booking,
  onClose,
  onStatusChange,
  onDeleteBooking,
  updating,
  isAdmin,
}) {
  if (!booking) return null;

  const status = getStatus(booking);

  const selectedMenu = Array.isArray(booking.selectedMenu)
    ? booking.selectedMenu
    : [];

  const canApprove = status === "pending";
  const canReject = status === "pending";
  const canComplete = status === "approved";
  const canCancel = ["pending", "approved"].includes(status);

  const handleStatusChange = (nextStatus) => {
    onStatusChange(booking, nextStatus);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !updating) {
          onClose();
        }
      }}
    >
      <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-[#293647] bg-[#0D1725] shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#293647] bg-[#0D1725] p-5 sm:p-6">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[2px] text-[#B8C0CC]">
              Event booking details
            </p>

            <h2 className="mt-2 break-words text-xl font-extrabold text-[#FFBD45] sm:text-2xl">
              {booking.bookingId || "Event Booking"}
            </h2>

            <div className="mt-3">
              <StatusBadge status={status} />
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={updating}
            aria-label="Close event details"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#293647] text-2xl text-[#FFF8F0] transition hover:bg-[#293647] disabled:opacity-50"
          >
            ×
          </button>
        </div>

        <div className="max-h-[65vh] space-y-6 overflow-y-auto p-5 sm:p-6">
          <section>
            <h3 className="mb-4 text-sm font-extrabold uppercase tracking-wider text-[#FFBD45]">
              Event information
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <DetailItem
                label="Handler Name"
                value={booking.handlerName || "Unassigned"}
              />

              <DetailItem
                label="Handler's Mobile Number"
                value={
                  booking.handlerNumber ||
                  booking.handlerMobileNumber ||
                  booking.handlerMobile ||
                  booking.handlerPhone ||
                  "Not available"
                }
              />

              <DetailItem
                label="Event Date"
                value={formatDate(booking.eventDate)}
              />

              <DetailItem
                label="Event Time"
                value={formatTime(booking.eventTime)}
              />

              <DetailItem
                label="Event Type"
                value={booking.eventType || "Not available"}
              />

              <DetailItem
                label="Number of Guests"
                value={booking.guests ?? "Not available"}
              />

              <DetailItem
                label="Estimated Total"
                value={formatCurrency(booking.estimatedAmount)}
                highlight
              />

              <DetailItem label="Booking Status" value={status} capitalize />
            </div>
          </section>

          <section>
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#FFBD45]">
                Selected Menu
              </h3>

              <span className="text-xs text-[#B8C0CC]">
                {selectedMenu.length} items
              </span>
            </div>

            {selectedMenu.length === 0 ? (
              <p className="rounded-xl border border-[#293647] p-4 text-sm text-[#B8C0CC]">
                No menu details available.
              </p>
            ) : (
              <div className="overflow-hidden rounded-xl border border-[#293647]">
                {selectedMenu.map((item, index) => (
                  <div
                    key={`${item.name}-${index}`}
                    className="flex items-center justify-between gap-4 border-b border-[#293647] p-4 last:border-b-0"
                  >
                    <div className="min-w-0">
                      <p className="break-words text-sm font-bold text-[#FFF8F0]">
                        {item.name}
                      </p>

                      {item.quantityPerPerson != null && (
                        <p className="mt-1 text-xs text-[#B8C0CC]">
                          {item.quantityPerPerson} per person
                        </p>
                      )}
                    </div>

                    <p className="shrink-0 text-sm font-bold text-[#FFBD45]">
                      {formatCurrency(item.price)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {booking.createdAt && (
            <p className="text-xs text-[#B8C0CC]">
              Booking created: {formatDate(booking.createdAt)}
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-3 border-t border-[#293647] bg-[#0D1725] p-5 sm:p-6">
          {canApprove && (
            <button
              type="button"
              disabled={updating}
              onClick={() => handleStatusChange("approved")}
              className="min-h-11 flex-1 rounded-xl bg-green-600 px-4 py-3 text-sm font-extrabold text-white transition hover:bg-green-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Approve
            </button>
          )}

          {canReject && (
            <button
              type="button"
              disabled={updating}
              onClick={() => handleStatusChange("rejected")}
              className="min-h-11 flex-1 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm font-extrabold text-red-300 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Reject
            </button>
          )}

          {canComplete && (
            <button
              type="button"
              disabled={updating}
              onClick={() => handleStatusChange("completed")}
              className="min-h-11 flex-1 rounded-xl bg-blue-600 px-4 py-3 text-sm font-extrabold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Mark Completed
            </button>
          )}

          {canCancel && (
            <button
              type="button"
              disabled={updating}
              onClick={() => handleStatusChange("cancelled")}
              className="min-h-11 flex-1 rounded-xl border border-[#3A4A5F] px-4 py-3 text-sm font-bold text-[#FFF8F0] transition hover:bg-[#293647] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel Event
            </button>
          )}

          <div
            className={`grid w-full gap-3 ${isAdmin ? "grid-cols-2" : "grid-cols-1"}`}
          >
            {isAdmin && (
              <button
                type="button"
                onClick={() => onDeleteBooking(booking)}
                disabled={updating}
                className="min-h-11 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm font-extrabold text-red-300 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Delete Event
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              disabled={updating}
              className="min-h-11 rounded-xl border border-[#293647] px-4 py-3 text-sm font-bold text-[#B8C0CC] transition hover:bg-[#293647] disabled:opacity-50"
            >
              {updating ? "Updating..." : "Close"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailItem({ label, value, highlight = false, capitalize = false }) {
  return (
    <div className="min-w-0 rounded-xl border border-[#293647] bg-[#0D1725] p-4">
      <p className="text-xs text-[#B8C0CC]">{label}</p>

      <p
        className={`mt-2 break-words text-sm font-bold ${
          highlight ? "text-lg text-[#FFBD45]" : "text-[#FFF8F0]"
        } ${capitalize ? "capitalize" : ""}`}
      >
        {value}
      </p>
    </div>
  );
}

function EventCard({ booking, onViewDetails }) {
  return (
    <article className="rounded-2xl border border-[#293647] bg-[#111D2C] p-5 transition hover:border-[#3A4A5F] sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg border border-[#293647] bg-[#111D2C] px-3 py-1 text-xs font-bold text-[#FFBD45]">
              {booking.bookingId || "Event Booking"}
            </span>

            <StatusBadge status={booking.status} />
          </div>

          <h3 className="mt-4 break-words text-lg font-extrabold text-[#FFF8F0]">
            {booking.eventType || "Event"}
          </h3>

          <p className="mt-1 text-sm text-[#B8C0CC]">
            Handler: {booking.handlerName || "Not available"}
          </p>
        </div>

        <div className="rounded-xl border border-[#293647] bg-[#0D1725] p-4 sm:min-w-[145px]">
          <p className="text-xs text-[#B8C0CC]">Estimated amount</p>

          <p className="mt-1 text-xl font-extrabold text-[#FFBD45]">
            {formatCurrency(booking.estimatedAmount)}
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[#293647] pt-5 sm:grid-cols-3">
        <div>
          <p className="text-xs text-[#B8C0CC]">Event date</p>

          <p className="mt-1 text-sm font-semibold text-[#FFF8F0]">
            {formatDate(booking.eventDate)}
          </p>
        </div>

        <div>
          <p className="text-xs text-[#B8C0CC]">Event time</p>

          <p className="mt-1 text-sm font-semibold text-[#FFF8F0]">
            {formatTime(booking.eventTime)}
          </p>
        </div>

        <div>
          <p className="text-xs text-[#B8C0CC]">Guests</p>

          <p className="mt-1 text-sm font-semibold text-[#FFF8F0]">
            {booking.guests ?? "Not available"}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onViewDetails(booking)}
        className="mt-5 min-h-11 w-full rounded-xl border border-[#FFBD45] bg-transparent px-4 py-3 text-sm font-extrabold text-[#FFBD45] transition hover:bg-[#FFBD45] hover:text-[#080F1A] sm:w-auto sm:min-w-[170px]"
      >
        View Details →
      </button>
    </article>
  );
}

export default function EventManagment() {
  const [activeTab, setActiveTab] = useState("upcoming");

  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [eventHistory, setEventHistory] = useState([]);

  const [selectedBooking, setSelectedBooking] = useState(null);

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [historyDate, setHistoryDate] = useState("");

  const [historyLoaded, setHistoryLoaded] = useState(false);

  const [refreshKey, setRefreshKey] = useState(0);
  const isAdmin = getStoredRole() === "admin";

  const request = useCallback(async (path, options = {}) => {
    const token = getStoredToken();

    const headers = {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    };

    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok || result.success === false) {
      throw new Error(
        getErrorMessage(
          result,
          `Request failed with status ${response.status}.`,
        ),
      );
    }

    return result;
  }, []);

  const loadUpcomingEvents = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await request("/api/events/upcoming");

      setUpcomingEvents(getBookingData(result));
    } catch (loadError) {
      console.error("Unable to load upcoming events:", loadError);

      setError(
        loadError.message ||
          "Unable to load upcoming events. Check your backend connection.",
      );
    } finally {
      setLoading(false);
    }
  }, [request]);

  const loadHistory = useCallback(
    async (date = "") => {
      setLoading(true);
      setError("");

      try {
        const query = date ? `?date=${encodeURIComponent(date)}` : "";

        const result = await request(`/api/events/history${query}`);

        setEventHistory(getBookingData(result));
        setHistoryLoaded(true);
      } catch (loadError) {
        console.error("Unable to load event history:", loadError);

        setError(
          loadError.message ||
            "Unable to load event history. Check your backend connection.",
        );
      } finally {
        setLoading(false);
      }
    },
    [request],
  );

  useEffect(() => {
    if (activeTab === "upcoming") {
      loadUpcomingEvents();
    } else if (!historyLoaded || refreshKey > 0) {
      loadHistory(historyDate);
    }
  }, [
    activeTab,
    historyDate,
    historyLoaded,
    refreshKey,
    loadUpcomingEvents,
    loadHistory,
  ]);

  const allEvents = useMemo(() => {
    const combined = [...upcomingEvents, ...eventHistory];
    const uniqueEvents = new Map();

    combined.forEach((booking) => {
      const key = booking._id || booking.bookingId;

      if (key) uniqueEvents.set(key, booking);
    });

    return [...uniqueEvents.values()];
  }, [upcomingEvents, eventHistory]);

  const filteredEvents = useMemo(() => {
    const events = activeTab === "upcoming" ? upcomingEvents : eventHistory;

    const query = searchQuery.trim().toLowerCase();

    if (!query) return events;

    return events.filter((booking) => {
      return [
        booking.bookingId,
        booking.handlerName,
        booking.eventType,
        booking.status,
      ].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(query),
      );
    });
  }, [activeTab, upcomingEvents, eventHistory, searchQuery]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todayEvents = upcomingEvents.filter((booking) => {
    if (!booking.eventDate) return false;

    const date = new Date(booking.eventDate);

    return (
      !Number.isNaN(date.getTime()) &&
      date.getFullYear() === today.getFullYear() &&
      date.getMonth() === today.getMonth() &&
      date.getDate() === today.getDate()
    );
  }).length;

  const pendingEvents = allEvents.filter(
    (booking) => getStatus(booking) === "pending",
  ).length;

  const approvedEvents = allEvents.filter(
    (booking) => getStatus(booking) === "approved",
  ).length;

  const handleStatusChange = async (booking, nextStatus) => {
    const identifier = getBookingIdentifier(booking);

    if (!identifier) {
      setError("This booking does not have a valid identifier.");
      return;
    }

    const actionMessages = {
      approved: "approve this event booking",
      rejected: "reject this event booking",
      completed: "mark this event as completed",
      cancelled: "cancel this event booking",
    };

    if (
      !window.confirm(
        `Are you sure you want to ${actionMessages[nextStatus] || nextStatus}?`,
      )
    ) {
      return;
    }

    setUpdating(true);
    setError("");
    setSuccessMessage("");

    try {
      const result = await request(
        `/api/events/${encodeURIComponent(identifier)}/status`,
        {
          method: "PUT",
          body: JSON.stringify({ status: nextStatus }),
        },
      );

      const updatedBooking =
        result?.data?.booking || result?.data?.event || result?.data;

      const updateLocalBooking = (bookingList) =>
        bookingList.map((item) => {
          const sameBooking =
            (booking._id && item._id === booking._id) ||
            (booking.bookingId && item.bookingId === booking.bookingId);

          if (!sameBooking) return item;

          if (
            updatedBooking &&
            typeof updatedBooking === "object" &&
            (updatedBooking._id || updatedBooking.bookingId)
          ) {
            return { ...item, ...updatedBooking };
          }

          return { ...item, status: nextStatus };
        });

      setUpcomingEvents(updateLocalBooking);
      setEventHistory(updateLocalBooking);

      setSelectedBooking((current) => {
        if (!current) return current;

        const sameBooking =
          (booking._id && current._id === booking._id) ||
          (booking.bookingId && current.bookingId === booking.bookingId);

        if (!sameBooking) return current;

        if (
          updatedBooking &&
          typeof updatedBooking === "object" &&
          (updatedBooking._id || updatedBooking.bookingId)
        ) {
          return { ...current, ...updatedBooking };
        }

        return { ...current, status: nextStatus };
      });

      setSuccessMessage(
        result.message || `Event booking ${nextStatus} successfully.`,
      );

      setRefreshKey((current) => current + 1);
    } catch (updateError) {
      console.error("Unable to update event status:", updateError);

      setError(
        updateError.message ||
          "Unable to update booking status. Please try again.",
      );
    } finally {
      setUpdating(false);
    }
  };

  const handleRefresh = () => {
    setError("");
    setSuccessMessage("");

    if (activeTab === "upcoming") {
      loadUpcomingEvents();
    } else {
      loadHistory(historyDate);
    }
  };

  const handleDeleteEventHistory = async () => {
    if (!isAdmin) {
      setError("Only an admin can delete event history.");
      return;
    }

    const confirmed = window.confirm(
      "Delete all event history records? This action cannot be undone.",
    );

    if (!confirmed) return;

    setLoading(true);
    setError("");
    setSuccessMessage("");

    try {
      const result = await request("/api/events/history", {
        method: "DELETE",
      });

      setEventHistory([]);
      setHistoryLoaded(true);
      setSuccessMessage(
        result.message || "Event history deleted successfully.",
      );
    } catch (deleteError) {
      console.error("Unable to delete event history:", deleteError);
      setError(
        deleteError.message ||
          "Unable to delete event history. Please check the backend delete-history endpoint.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSingleEvent = async (booking) => {
    if (!isAdmin) {
      setError("Only an admin can delete an event booking.");
      return;
    }

    const identifier = getBookingIdentifier(booking);
    if (!identifier) {
      setError("This booking does not have a valid identifier.");
      return;
    }

    const confirmed = window.confirm(
      `Delete event ${booking.bookingId || identifier}? This cannot be undone.`,
    );
    if (!confirmed) return;

    setUpdating(true);
    setError("");
    setSuccessMessage("");

    try {
      const result = await request(
        `/api/events/${encodeURIComponent(identifier)}`,
        { method: "DELETE" },
      );

      const matchesBooking = (item) =>
        (booking._id && item._id === booking._id) ||
        (booking.bookingId && item.bookingId === booking.bookingId);

      setUpcomingEvents((events) =>
        events.filter((item) => !matchesBooking(item)),
      );
      setEventHistory((events) =>
        events.filter((item) => !matchesBooking(item)),
      );
      setSelectedBooking(null);
      setSuccessMessage(
        result.message || "Event booking deleted successfully.",
      );
      setRefreshKey((current) => current + 1);
    } catch (deleteError) {
      console.error("Unable to delete event booking:", deleteError);
      setError(
        deleteError.message ||
          "Unable to delete this event. Ensure the backend DELETE /api/events/:id endpoint exists and is admin-protected.",
      );
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#080F1A] font-[Arial,sans-serif] text-[#FFF8F0]">
      {/* HEADER */}

      <header className="sticky top-0 z-30 border-b border-[#293647] bg-[#0D1725]/95 shadow-lg backdrop-blur">
        <div className="mx-auto flex min-h-[76px] w-full max-w-[1500px] items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => {
              if (window.history.length > 1) {
                window.history.back();
              } else {
                window.location.assign("/");
              }
            }}
            aria-label="Go back"
            title="Go back"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#293647] text-xl font-bold text-[#FFBD45] transition hover:bg-[#111D2C] focus:outline-none focus:ring-2 focus:ring-[#FFBD45]"
          >
            ←
          </button>

          <div className="flex min-w-0 flex-1 items-center gap-3">
            {/* <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#293647] bg-[#111D2C] text-2xl sm:h-12 sm:w-12">
              
            </div> */}

            <div className="min-w-0">
              <h1 className="truncate text-lg font-extrabold text-[#FFBD45] sm:text-xl">
                Owl's Cafe
              </h1>

              <p className="text-xs text-[#B8C0CC] sm:text-sm">
                Event Management
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* MAIN */}

      <main className="mx-auto w-full max-w-[1500px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* PAGE TITLE */}

        <section className="mb-8 flex flex-col gap-5">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div className="min-w-0">
              <p className="mb-2 text-xs font-bold uppercase tracking-[3px] text-[#B8C0CC]">
                Staff Workspace
              </p>

              <h2 className="text-2xl font-extrabold sm:text-3xl lg:text-4xl">
                Event <span className="text-[#FFBD45]">Dashboard</span>
              </h2>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-[#B8C0CC] sm:text-base">
                Manage upcoming events, review bookings, and keep track of
                completed event history.
              </p>
            </div>

            <div className="flex w-fit items-center gap-2 rounded-xl border border-[#293647] bg-[#111D2C] px-4 py-3">
              <span className="text-lg"></span>

              <div>
                <p className="text-xs text-[#B8C0CC]">Today's date</p>

                <p className="mt-1 text-sm font-bold text-[#FFF8F0]">
                  {formatDate(new Date())}
                </p>
              </div>
            </div>
          </div>

          {/* REFRESH BUTTON — MOVED BELOW THE PAGE TITLE */}
          <div className="flex justify-end border-b border-[#293647] pb-4">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#293647] px-4 py-2 text-sm font-bold text-[#FFBD45] transition hover:bg-[#111D2C] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className={loading ? "animate-spin" : ""}>↻</span>
              <span>{loading ? "Refreshing..." : "Refresh Events"}</span>
            </button>
          </div>
        </section>

        {/* ERROR MESSAGE */}

        {error && (
          <div
            role="alert"
            className="mb-6 flex flex-col justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 sm:flex-row sm:items-center"
          >
            <div>
              <p className="font-bold text-red-300">Something went wrong</p>

              <p className="mt-1 break-words text-sm leading-6 text-red-200">
                {error}
              </p>
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              className="shrink-0 rounded-lg border border-red-400/30 px-4 py-2 text-sm font-bold text-red-200 hover:bg-red-500/10"
            >
              Try Again
            </button>
          </div>
        )}

        {/* SUCCESS MESSAGE */}

        {successMessage && (
          <div
            role="status"
            className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-green-500/30 bg-green-500/10 p-4"
          >
            <p className="text-sm leading-6 text-green-300">
              ✓ {successMessage}
            </p>

            <button
              type="button"
              onClick={() => setSuccessMessage("")}
              className="text-xl text-green-300"
              aria-label="Dismiss success message"
            >
              ×
            </button>
          </div>
        )}

        {/* STATISTICS */}

        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Upcoming Events"
            value={upcomingEvents.length}
            icon=""
            description="Events scheduled for today or later"
          />

          <StatCard
            title="Today's Events"
            value={todayEvents}
            icon=""
            description="Events scheduled for today"
          />

          <StatCard
            title="Pending Approval"
            value={pendingEvents}
            icon="⏳"
            description="Bookings awaiting a decision"
          />

          <StatCard
            title="Approved Events"
            value={approvedEvents}
            icon="✓"
            description="Approved bookings not yet completed"
          />
        </section>

        {/* EVENT TABS */}

        <section className="mb-6 rounded-2xl border border-[#293647] bg-[#111D2C] p-2">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setActiveTab("upcoming");
                setSearchQuery("");
                setError("");
                setSuccessMessage("");
              }}
              className={`min-h-12 rounded-xl px-3 py-3 text-sm font-extrabold transition sm:text-base ${
                activeTab === "upcoming"
                  ? "bg-[#FFBD45] text-[#080F1A]"
                  : "text-[#B8C0CC] hover:bg-[#293647] hover:text-[#FFF8F0]"
              }`}
            >
              Upcoming Events
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab("history");
                setSearchQuery("");
                setError("");
                setSuccessMessage("");
              }}
              className={`min-h-12 rounded-xl px-3 py-3 text-sm font-extrabold transition sm:text-base ${
                activeTab === "history"
                  ? "bg-[#FFBD45] text-[#080F1A]"
                  : "text-[#B8C0CC] hover:bg-[#293647] hover:text-[#FFF8F0]"
              }`}
            >
              Event History
            </button>
          </div>
        </section>

        {/* SEARCH AND FILTERS */}

        <section className="mb-6 rounded-2xl border border-[#293647] bg-[#111D2C] p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
            <div className="min-w-0 flex-1">
              <label
                htmlFor="event-search"
                className="mb-2 block text-sm font-bold text-[#FFF8F0]"
              >
                Search Events
              </label>

              <div className="flex min-h-12 items-center gap-3 rounded-xl border border-[#293647] bg-[#080F1A] px-4 transition focus-within:border-[#FFBD45]">
                <span className="text-lg"></span>

                <input
                  id="event-search"
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search by Event ID, handler, type or status..."
                  className="min-w-0 flex-1 border-0 bg-transparent py-3 text-sm text-[#FFF8F0] outline-none placeholder:text-[#B8C0CC]"
                />

                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="text-xl text-[#FFBD45]"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>

            {activeTab === "history" && (
              <div className="w-full lg:w-64">
                <label
                  htmlFor="history-date"
                  className="mb-2 block text-sm font-bold text-[#FFF8F0]"
                >
                  Filter by Date
                </label>

                <input
                  id="history-date"
                  type="date"
                  value={historyDate}
                  onChange={(event) => {
                    setHistoryDate(event.target.value);
                    setHistoryLoaded(false);
                  }}
                  className="min-h-12 w-full rounded-xl border border-[#293647] bg-[#080F1A] px-3 text-sm text-[#FFF8F0] outline-none focus:border-[#FFBD45]"
                />
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                if (activeTab === "history") {
                  loadHistory(historyDate);
                } else {
                  loadUpcomingEvents();
                }
              }}
              disabled={loading}
              className="min-h-12 rounded-xl border border-[#293647] px-5 py-3 text-sm font-extrabold text-[#FFBD45] transition hover:bg-[#111D2C] disabled:opacity-50"
            >
              Apply Filters
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#293647] pt-4">
            <p className="text-xs text-[#B8C0CC]">
              {activeTab === "upcoming"
                ? "Showing upcoming bookings"
                : historyDate
                  ? `Showing history for ${formatDate(historyDate)}`
                  : "Showing past event bookings"}
            </p>

            <p className="text-xs font-bold text-[#FFBD45]">
              {filteredEvents.length}{" "}
              {filteredEvents.length === 1 ? "event" : "events"} found
            </p>
          </div>
        </section>

        {/* EVENT LIST */}

        <section>
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-xl font-extrabold text-[#FFF8F0]">
                {activeTab === "upcoming"
                  ? "Upcoming Bookings"
                  : "Event Records"}
              </h3>

              <p className="mt-1 text-sm text-[#B8C0CC]">
                {activeTab === "upcoming"
                  ? "Review scheduled events and manage approvals."
                  : "Review previous event bookings and their details."}
              </p>
            </div>

            {/* {activeTab === "history" && isAdmin && (
              <button
                type="button"
                onClick={handleDeleteEventHistory}
                disabled={loading || eventHistory.length === 0}
                className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2 text-sm font-bold text-red-300 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-4 w-4"
                >
                  <path
                    d="M3 6h18M9 6V4h6v2m-9 0 1 14h10l1-14M10 10v6m4-6v6"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Delete History
              </button>
            )} */}
          </div>

          {loading ? (
            <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-[#293647] bg-[#111D2C]">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#293647] border-t-[#FFBD45]" />

              <p className="mt-4 text-sm text-[#B8C0CC]">
                Loading event bookings...
              </p>
            </div>
          ) : filteredEvents.length === 0 ? (
            <EmptyState
              title={
                searchQuery
                  ? "No Matching Events"
                  : activeTab === "upcoming"
                    ? "No Events"
                    : "No Event History"
              }
              description={
                searchQuery
                  ? "Try another Event ID, handler name, event type or status."
                  : activeTab === "upcoming"
                    ? "There are no upcoming event bookings at the moment. New bookings will appear here when available."
                    : historyDate
                      ? "No event records were returned for this date."
                      : "Past event bookings will appear here when available."
              }
              icon={searchQuery ? "" : ""}
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 2xl:grid-cols-2">
              {filteredEvents.map((booking, index) => (
                <EventCard
                  key={
                    booking._id ||
                    booking.bookingId ||
                    `${booking.eventDate}-${index}`
                  }
                  booking={booking}
                  onViewDetails={setSelectedBooking}
                />
              ))}
            </div>
          )}
        </section>

        {/* FOOTER */}

        <footer className="mt-10 border-t border-[#293647] py-6 text-center">
          <p className="text-sm font-bold text-[#FFBD45]">
            Owl's Cafe · Staff Event Management
          </p>

          <p className="mt-2 text-xs leading-5 text-[#B8C0CC]">
            Manage bookings carefully and verify event details before changing
            their status.
          </p>
        </footer>
      </main>

      {/* EVENT DETAILS MODAL */}

      {selectedBooking && (
        <EventDetailsModal
          booking={selectedBooking}
          onClose={() => {
            if (!updating) setSelectedBooking(null);
          }}
          onStatusChange={handleStatusChange}
          onDeleteBooking={handleDeleteSingleEvent}
          isAdmin={isAdmin}
          updating={updating}
        />
      )}
    </div>
  );
}
