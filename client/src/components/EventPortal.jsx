import { useState } from "react";

const API_URL =
  import.meta.env.VITE_API_URL || "https://cafe-management-of7x.onrender.com";

function EventPortal({ onBack, onNewEvent }) {
  const [eventId, setEventId] = useState("");
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // ==========================================
  // FIND EVENT BY BOOKING ID
  // ==========================================

  const handleFindEvent = async (e) => {
    e.preventDefault();

    const bookingId = eventId.trim().toUpperCase();

    if (!bookingId) {
      setErrorMessage("Please enter your event booking ID.");
      return;
    }

    setLoading(true);
    setErrorMessage("");
    setSuccessMessage("");
    setBooking(null);

    try {
      const response = await fetch(
        `${API_URL}/api/events/${encodeURIComponent(bookingId)}`
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Event booking not found."
        );
      }

      const rawBooking =
        result.data?.booking || result.data?.event || result.data;

      if (!rawBooking || typeof rawBooking !== "object") {
        throw new Error("No event booking details were returned.");
      }

      // Convert backend field names into the format used by this UI.

      const normalizedBooking = {
        ...rawBooking,

        id:
          rawBooking.bookingId ||
          rawBooking.id ||
          rawBooking._id ||
          bookingId,

        handlerName:
          rawBooking.handlerName || "Unassigned",

        handlerNumber:
          rawBooking.handlerNumber ||
          rawBooking.handlerMobileNumber ||
          rawBooking.handlerMobile ||
          rawBooking.handlerPhone ||
          "",

        eventType: rawBooking.eventType || "Event",

        date:
          rawBooking.eventDate || rawBooking.date || "",

        time:
          rawBooking.eventTime || rawBooking.time || "",

        guests: rawBooking.guests ?? "Not specified",

        menu: Array.isArray(rawBooking.selectedMenu)
          ? rawBooking.selectedMenu
          : Array.isArray(rawBooking.menu)
            ? rawBooking.menu
            : [],

        estimatedAmount: Number(
          rawBooking.estimatedAmount ?? 0
        ),

        status: rawBooking.status || "pending",
      };

      setBooking(normalizedBooking);

      setSuccessMessage("Event booking found successfully.");
    } catch (error) {
      console.error("Find event error:", error);

      setErrorMessage(
        error.message || "Unable to find your event booking."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // FORMAT DATE
  // ==========================================

  const formatDate = (value) => {
    if (!value) return "Not specified";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  // ==========================================
  // FORMAT TIME
  // ==========================================

  const formatTime = (value) => {
    if (!value) return "Not specified";

    if (/^\d{2}:\d{2}$/.test(value)) {
      const [hours, minutes] = value.split(":").map(Number);

      const date = new Date();
      date.setHours(hours, minutes, 0, 0);

      return date.toLocaleTimeString("en-IN", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
    }

    return value;
  };

  // ==========================================
  // COPY EVENT ID
  // ==========================================

  const copyEventId = async () => {
    if (!booking?.id) return;

    try {
      await navigator.clipboard.writeText(String(booking.id));

      setSuccessMessage("Event ID copied successfully.");
      setErrorMessage("");
    } catch (error) {
      console.error("Copy Event ID error:", error);

      setErrorMessage(
        "Unable to copy the Event ID. Please select and copy it manually."
      );
    }
  };

  // ==========================================
  // STATUS LABEL
  // ==========================================

  const getStatusLabel = (status) => {
    const normalizedStatus = String(status || "")
      .replace(/([a-z])([A-Z])/g, "$1 $2")
      .replace(/[_-]/g, " ")
      .trim();

    return normalizedStatus || "Pending";
  };

  const isApproved = (status) =>
    /approved|confirmed/i.test(String(status || ""));

  const isRejected = (status) =>
    /rejected|cancelled|canceled/i.test(String(status || ""));

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="min-h-screen w-full bg-[#FAF3E8] font-[Arial,sans-serif] text-[#3B2115]">
      {/* HEADER */}

      <header className="sticky top-0 z-10 flex min-h-[70px] items-center gap-3 border-b border-[#E8D7C3] bg-[#FFFDF9]/95 px-4 py-3 shadow-[0_4px_15px_rgba(0,0,0,0.2)] backdrop-blur sm:px-6">
        <button
          type="button"
          aria-label="Go back"
          className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#B95018] bg-transparent text-[23px] text-[#B95018] transition-all duration-200 hover:bg-[#F3E4D2] active:scale-95"
          onClick={onBack}
        >
          ←
        </button>

        <h2 className="text-xl font-bold text-[#B95018] sm:text-2xl">
          Event Portal
        </h2>
      </header>

      {/* CONTENT */}

      <main className="mx-auto w-full max-w-[1000px] px-4 pb-12 pt-6 sm:px-6 sm:pt-8">
        {/* INTRO */}

        <section className="mb-7 text-center sm:mb-9">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-[#E8D7C3] bg-[#FFFDF9] text-[32px] shadow-[0_5px_18px_rgba(0,0,0,0.12)]">
            🎉
          </div>

          <h1 className="mb-2 text-2xl font-extrabold text-[#B95018] sm:text-3xl">
            Your Events
          </h1>

          <p className="mx-auto max-w-md text-sm leading-relaxed text-[#806B5D] sm:text-base">
            Find your existing event booking or create a new event.
          </p>
        </section>

        {/* FIND EVENT */}

        <section className="mb-4 w-full rounded-2xl border border-[#E8D7C3] bg-[#FFFDF9] p-4 shadow-[0_6px_20px_rgba(0,0,0,0.08)] sm:p-6">
          <h3 className="mb-2 text-lg font-bold text-[#B95018] sm:text-xl">
            Find Your Event
          </h3>

          <p className="mb-4 text-sm leading-relaxed text-[#806B5D]">
            Enter the Event ID provided after submitting your booking.
          </p>

          <form onSubmit={handleFindEvent}>
            <div className="mb-3 flex h-[50px] w-full items-center gap-3 rounded-xl border border-[#E8D7C3] bg-[#FAF3E8] px-3 transition-colors focus-within:border-[#B95018] sm:px-4">
              <span className="text-lg" aria-hidden="true">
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
                placeholder="Enter Event ID (e.g. OWL-EV-XXXX)"
                value={eventId}
                onChange={(e) => {
                  setEventId(e.target.value);
                  setErrorMessage("");
                  setSuccessMessage("");
                  setBooking(null);
                }}
                aria-label="Event booking ID"
                className="w-full min-w-0 border-0 bg-transparent text-sm text-[#3B2115] outline-none placeholder:text-[#806B5D]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="min-h-[48px] w-full cursor-pointer rounded-xl border border-[#B95018] bg-[#B95018] px-4 py-3 text-sm font-extrabold text-white transition-all duration-200 hover:bg-[#963D12] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
            >
              {loading ? "Finding Your Event..." : "Find My Event"}
            </button>
          </form>

          {/* ERROR MESSAGE */}

          {errorMessage && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-relaxed text-red-800"
            >
              {errorMessage}
            </div>
          )}

          {/* SUCCESS MESSAGE */}

          {successMessage && (
            <div
              role="status"
              className="mt-4 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800"
            >
              {successMessage}
            </div>
          )}
        </section>

        {/* NEW EVENT */}

        <button
          type="button"
          className="mb-6 flex min-h-[76px] w-full cursor-pointer items-center gap-3 rounded-2xl border border-[#E8D7C3] bg-[#FFFDF9] p-4 text-left transition-all duration-200 hover:border-[#B95018] hover:bg-[#F3E4D2] active:scale-[0.99] sm:p-5"
          onClick={onNewEvent}
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#B95018] bg-[#B95018] text-2xl font-bold text-white">
            ＋
          </span>

          <div className="min-w-0 flex-1">
            <strong className="mb-1 block text-base font-bold text-[#B95018] sm:text-lg">
              New Event
            </strong>

            <small className="block text-xs text-[#806B5D] sm:text-sm">
              Create a new event booking
            </small>
          </div>

          <span className="shrink-0 text-2xl text-[#B95018]">
            →
          </span>
        </button>

        {/* EVENT RESULT */}

        {booking && (
          <section className="w-full overflow-hidden rounded-2xl border border-[#E8D7C3] bg-[#FFFDF9] shadow-[0_8px_28px_rgba(0,0,0,0.08)]">
            {/* RESULT HEADER */}

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8D7C3] p-4 sm:p-5">
              <h3 className="text-lg font-extrabold text-[#B95018] sm:text-xl">
                Current Booking
              </h3>

              <span
                className={`rounded-full border px-3 py-1.5 text-[11px] font-bold ${
                  isApproved(booking.status)
                    ? "border-green-300 bg-green-50 text-green-800"
                    : isRejected(booking.status)
                      ? "border-red-300 bg-red-50 text-red-800"
                      : "border-[#B95018] bg-[#F3E4D2] text-[#B95018]"
                }`}
              >
                {isApproved(booking.status)
                  ? "✓ "
                  : isRejected(booking.status)
                    ? "✕ "
                    : "⏳ "}
                {getStatusLabel(booking.status)}
              </span>
            </div>

            {/* EVENT ID */}

            <div className="border-b border-[#E8D7C3] p-4 sm:p-5">
              <span className="mb-1 block text-xs text-[#806B5D]">
                Event ID
              </span>

              <strong className="flex flex-wrap items-center gap-2 break-all text-sm text-[#3B2115] sm:text-base">
                {booking.id}

                <button
                  type="button"
                  aria-label="Copy event ID"
                  title="Copy Event ID"
                  className="shrink-0 cursor-pointer rounded-md p-1 text-base text-[#B95018] transition-colors hover:bg-[#F3E4D2]"
                  onClick={copyEventId}
                >
                  📋 Copy
                </button>
              </strong>
            </div>

            {/* BOOKING DETAILS */}

            <div className="grid grid-cols-1 gap-4 border-b border-[#E8D7C3] p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3">
              {/* EVENT HANDLER */}

              <div className="min-w-0 rounded-xl border border-[#E8D7C3] bg-[#FAF3E8] p-3">
                <span className="mb-1 block text-xs text-[#806B5D]">
                  Event Handler
                </span>

                <strong className="block break-words text-sm font-bold text-[#3B2115]">
                  {booking.handlerName || "Unassigned"}
                </strong>
              </div>

              {/* HANDLER MOBILE NUMBER */}

              <div className="min-w-0 rounded-xl border border-[#E8D7C3] bg-[#FAF3E8] p-3">
                <span className="mb-1 block text-xs text-[#806B5D]">
                  Handler's Mobile Number
                </span>

                {booking.handlerNumber ? (
                  <a
                    href={`tel:${booking.handlerNumber.replace(/[^\d+]/g, "")}`}
                    className="block break-words text-sm font-bold text-[#B95018] hover:underline"
                  >
                    📱 {booking.handlerNumber}
                  </a>
                ) : (
                  <strong className="block break-words text-sm font-bold text-[#3B2115]">
                    Not available
                  </strong>
                )}
              </div>

              {/* OTHER DETAILS */}

              {[
                ["Event", booking.eventType],
                ["Date", formatDate(booking.date)],
                ["Time", formatTime(booking.time)],
                ["Guests", booking.guests],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="min-w-0 rounded-xl border border-[#E8D7C3] bg-[#FAF3E8] p-3"
                >
                  <span className="mb-1 block text-xs text-[#806B5D]">
                    {label}
                  </span>

                  <strong className="block break-words text-sm font-bold text-[#3B2115]">
                    {value}
                  </strong>
                </div>
              ))}
            </div>

            {/* SELECTED MENU */}

            <div className="border-b border-[#E8D7C3] p-4 sm:p-5">
              <h4 className="mb-3 text-base font-extrabold text-[#B95018]">
                Selected Menu
              </h4>

              {booking.menu.length > 0 ? (
                booking.menu.map((item, index) => (
                  <div
                    className="flex items-center justify-between gap-3 border-b border-[#E8D7C3] py-3 last:border-b-0"
                    key={`${item.name}-${index}`}
                  >
                    <span className="text-sm text-[#3B2115]">
                      {item.name}
                    </span>

                    <span className="whitespace-nowrap text-xs font-semibold text-[#806B5D] sm:text-sm">
                      ₹
                      {Number(item.price || 0).toLocaleString("en-IN")}
                      {" / person"}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-[#806B5D]">
                  No menu details are available for this booking.
                </p>
              )}
            </div>

            {/* ESTIMATED TOTAL */}

            <div className="flex items-center justify-between gap-3 border-b border-[#E8D7C3] bg-[#FAF3E8] p-4 sm:p-5">
              <span className="text-sm text-[#806B5D] sm:text-base">
                Estimated Amount
              </span>

              <strong className="text-xl font-extrabold text-[#B95018] sm:text-2xl">
                ₹
                {Number(booking.estimatedAmount || 0).toLocaleString(
                  "en-IN"
                )}
              </strong>
            </div>

            {/* EVENT HISTORY */}

            <div className="p-4 sm:p-5">
              <h3 className="mb-3 text-lg font-extrabold text-[#B95018]">
                Event History
              </h3>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E8D7C3] bg-[#FAF3E8] p-3 sm:p-4">
                <div className="min-w-0">
                  <strong className="mb-1 block text-sm text-[#3B2115]">
                    {booking.eventType}
                  </strong>

                  <span className="block text-xs text-[#806B5D]">
                    {formatDate(booking.date)}
                  </span>
                </div>

                <span
                  className={`shrink-0 rounded-full border px-3 py-1 text-[11px] font-bold ${
                    isApproved(booking.status)
                      ? "border-green-300 bg-green-50 text-green-800"
                      : isRejected(booking.status)
                        ? "border-red-300 bg-red-50 text-red-800"
                        : "border-[#B95018] bg-[#F3E4D2] text-[#B95018]"
                  }`}
                >
                  {getStatusLabel(booking.status)}
                </span>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default EventPortal;