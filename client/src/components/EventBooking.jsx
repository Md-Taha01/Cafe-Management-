import { useEffect, useRef, useState } from "react";

import menuDish from "./menuDish";
import owlsLogo from "../assets/owlsLogo.png";

function EventBooking({ onBack }) {
  // =========================================
  // CURRENT DATE & TIME
  // =========================================

  const [currentDateTime, setCurrentDateTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // =========================================
  // EVENT DETAILS
  // =========================================

  const [eventType, setEventType] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventTime, setEventTime] = useState("");
  const [guests, setGuests] = useState("");

  // =========================================
  // EVENT HANDLER
  // =========================================

  const [handlerName, setHandlerName] = useState("");
  const [handlerNumber, setHandlerNumber] = useState("");

  // =========================================
  // MENU
  // =========================================

  const [selectedMenu, setSelectedMenu] = useState([]);
  const [menuSearch, setMenuSearch] = useState("");
  const [highlightedMenu, setHighlightedMenu] = useState("");

  const menuSectionRefs = useRef({});

  // =========================================
  // BOOKING STATUS
  // =========================================

  // =========================================
  // BOOKING STATUS
  // =========================================

  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingId, setBookingId] = useState("");
  const [submissionError, setSubmissionError] = useState("");

  // =========================================
  // EVENT TYPES
  // =========================================

  const eventTypes = ["Birthday", "Party", "Get Together", "Other"];

  // =========================================
  // TODAY'S DATE
  // =========================================

  const today = new Date();

  const minimumDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  // =========================================
  // CURRENT DAY / DATE / TIME
  // =========================================

  const currentDay = currentDateTime.toLocaleDateString("en-IN", {
    weekday: "long",
  });

  const currentDate = currentDateTime.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const currentTime = currentDateTime.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  // =========================================
  // MENU SEARCH
  // =========================================

  const normalizedSearch = menuSearch.trim().toLowerCase();

  // =========================================
  // FILTER MENU BY CATEGORY / ITEM
  // =========================================

  const filteredmenuDish = menuDish
    .map((section) => {
      const categoryMatches = section.category
        .toLowerCase()
        .includes(normalizedSearch);

      if (section.groups) {
        const filteredGroups = section.groups
          .map((group) => {
            const groupMatches = group.name
              .toLowerCase()
              .includes(normalizedSearch);

            const filteredItems = group.items.filter((item) => {
              const itemMatches = item.name
                .toLowerCase()
                .includes(normalizedSearch);

              return (
                !normalizedSearch ||
                categoryMatches ||
                groupMatches ||
                itemMatches
              );
            });

            return {
              ...group,
              items: filteredItems,
            };
          })
          .filter((group) => group.items.length > 0);

        return {
          ...section,
          groups: filteredGroups,
        };
      }

      const filteredItems = section.items.filter((item) => {
        const itemMatches = item.name.toLowerCase().includes(normalizedSearch);

        return !normalizedSearch || categoryMatches || itemMatches;
      });

      return {
        ...section,
        items: filteredItems,
      };
    })
    .filter((section) => {
      if (!normalizedSearch) {
        return true;
      }

      if (section.groups) {
        return section.groups.some((group) => group.items.length > 0);
      }

      return section.items.length > 0;
    });

  // =========================================
  // SEARCH HANDLER
  // =========================================

  const handleMenuSearch = (value) => {
    setMenuSearch(value);

    const searchValue = value.trim().toLowerCase();

    if (!searchValue) {
      setHighlightedMenu("");
      return;
    }

    const matchingSection = menuDish.find((section) => {
      const categoryMatches = section.category
        .toLowerCase()
        .includes(searchValue);

      if (categoryMatches) {
        return true;
      }

      if (section.groups) {
        return section.groups.some((group) => {
          const groupMatches = group.name.toLowerCase().includes(searchValue);

          const itemMatches = group.items.some((item) =>
            item.name.toLowerCase().includes(searchValue),
          );

          return groupMatches || itemMatches;
        });
      }

      return section.items.some((item) =>
        item.name.toLowerCase().includes(searchValue),
      );
    });

    if (!matchingSection) {
      setHighlightedMenu("");
      return;
    }

    setHighlightedMenu(matchingSection.category);

    setTimeout(() => {
      menuSectionRefs.current[matchingSection.category]?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 100);
  };

  // =========================================
  // ADD / REMOVE MENU ITEM
  // =========================================

  const toggleMenuItem = (item, selectionKey = item.name) => {
    if (item.price === null || item.price === undefined) {
      return;
    }

    setSelectedMenu((current) => {
      const exists = current.some(
        (selected) => selected.selectionKey === selectionKey,
      );

      if (exists) {
        return current.filter(
          (selected) => selected.selectionKey !== selectionKey,
        );
      }

      return [
        ...current,
        {
          ...item,
          selectionKey,
        },
      ];
    });
  };

  // =========================================
  // ESTIMATE
  // =========================================

  const guestCount = Number(guests) || 0;

  const perPersonAmount = selectedMenu.reduce(
    (total, item) => total + Number(item.price || 0),
    0,
  );

  const estimatedAmount = perPersonAmount * guestCount;

  // =========================================
  // EVENT TIME VALIDATION
  // 5 PM → 4 AM
  // =========================================

  const handleEventTimeChange = (value) => {
    if (!value) {
      setEventTime("");
      return;
    }

    const [hours, minutes] = value.split(":").map(Number);
    const totalMinutes = hours * 60 + minutes;

    const openingTime = 16 * 60; // 4:00 PM
    const closingTime = 4 * 60; // 4:00 AM

    const validTime =
      totalMinutes >= openingTime || totalMinutes <= closingTime;

    if (!validTime) {
      setEventTime("");
      return;
    }

    setEventTime(value);
  };

  // =========================================
  // RESET BOOKING FORM
  // =========================================

  const handleReset = () => {
    setEventType("");
    setEventDate("");
    setEventTime("");
    setGuests("");
    setHandlerName("");
    setHandlerNumber("");
    setSelectedMenu([]);
    setMenuSearch("");
    setHighlightedMenu("");
    setSubmissionError("");
  };

  // =========================================
  // SUBMIT BOOKING TO BACKEND
  // =========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;

    if (!eventType) {
      alert("Please select an event type.");
      return;
    }

    if (!eventDate) {
      alert("Please select the event date.");
      return;
    }

    // if (!eventTime) {
    //   alert("Please select an event time between 6:00 PM and 4:00 AM.");
    //   return;
    // }

    if (!guests || !Number.isInteger(Number(guests)) || Number(guests) < 2) {
      alert("Please enter at least 2 guests.");
      return;
    }

    if (!handlerName.trim()) {
      alert("Please enter the event handler name.");
      return;
    }

    if (!handlerNumber.trim()) {
      alert("Please enter the event handler number.");
      return;
    }

    if (selectedMenu.length === 0) {
      alert("Please select at least one menu item.");
      return;
    }

    setIsSubmitting(true);
    setSubmissionError("");

    try {
      const API_URL = import.meta.env.VITE_API_URL || "https://cafe-management-of7x.onrender.com";

      const response = await fetch(`${API_URL}/api/events`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          eventType,
          eventDate,
          eventTime,
          guests: Number(guests),
          handlerName: handlerName.trim(),
          handlerNumber: handlerNumber.trim(),
          selectedMenu: selectedMenu.map((item) => ({
            name: item.name,
            price: Number(item.price),
          })),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to submit event booking.");
      }

      // Save the real booking ID returned by MongoDB.

      setBookingId(result.data.bookingId);

      // Show success only after the backend confirms saving.

      setSubmitted(true);
    } catch (error) {
      console.error("Event booking submission error:", error);

      setSubmissionError(
        error.message || "Unable to submit your booking. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // =========================================
  // SUCCESS / WAITING SCREEN
  // =========================================

  if (submitted) {
    return (
      <div className="min-h-screen w-full bg-[#FAF3E8] text-[#3B2115] pb-10">
        {/* HEADER */}

        <header className="w-full min-h-[75px] px-4 sm:px-6 lg:px-10 py-3 flex items-center gap-3 bg-[#FFFDF9] border-b border-[#F3E4D2] sticky top-0 z-20">
          <button
            className="w-10 h-10 border border-[#B95018] rounded-full bg-transparent text-[#B95018] text-[22px] cursor-pointer shrink-0 active:scale-[0.94]"
            onClick={onBack}
          >
            ←
          </button>

          <img
            src={owlsLogo}
            alt="Owl's Cafe"
            className="w-[42px] h-[42px] object-contain shrink-0 max-[480px]:w-[38px] max-[480px]:h-[38px]"
          />

          <h2 className="text-[#B95018] text-[20px] font-extrabold max-[480px]:text-[18px]">
            Event Booking
          </h2>
        </header>

        {/* SUCCESS */}

        <main className="w-full max-w-[900px] mx-auto py-[35px] px-4 sm:px-6">
          <div className="text-center text-[60px] mb-[15px]">🎉</div>

          <h2 className="text-center text-[#B95018] text-[23px] leading-[1.3]">
            Booking Request Submitted
          </h2>

          <p className="my-[10px] mx-auto mb-5 max-w-[350px] text-center text-[#806B5D] text-[14px] leading-[1.6]">
            Your event booking request has been sent to Owl's Cafe.
          </p>

          {/* STATUS */}

          <div className="mb-[18px] p-[15px] bg-[#F3E4D2] border border-[#E8D7C3] rounded-[12px] flex items-start gap-3">
            <span className="text-[27px]">⏳</span>

            <div>
              <strong className="block text-[#B95018] text-[15px]">
                Waiting for Approval
              </strong>

              <p className="mt-[5px] text-[#806B5D] text-[12px] leading-[1.5]">
                Our team will review your request and confirm your event.
              </p>
            </div>
          </div>

          {/* SUMMARY */}

          <div className="p-4 bg-[#FFFDF9] border border-[#F3E4D2] rounded-[14px]">
            <div className="mb-3 pb-3 border-b border-[#F3E4D2] flex flex-col gap-[5px]">
              <span className="text-[#806B5D] text-[12px]">Event ID</span>

              <strong className="text-[#B95018] text-[14px] break-words mr-2">
                {bookingId}
              </strong>

              <button
                className="cursor-pointer"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(bookingId);
                    alert("Booking ID copied successfully!");
                  } catch {
                    alert("Unable to copy the booking ID.");
                  }
                }}
              >
                📋
              </button>
            </div>

            <div className="min-h-[35px] flex justify-between gap-[10px] text-[#806B5D] text-[13px]">
              <span>Event Handler</span>

              <span className="text-[#3B2115] text-right">{handlerName}</span>
            </div>

            <div className="min-h-[35px] flex justify-between gap-[10px] text-[#806B5D] text-[13px]">
              <span>Handler Number</span>

              <span className="text-[#3B2115] text-right">{handlerNumber}</span>
            </div>

            <div className="min-h-[35px] flex justify-between gap-[10px] text-[#806B5D] text-[13px]">
              <span>Event</span>

              <span className="text-[#3B2115] text-right">{eventType}</span>
            </div>

            <div className="min-h-[35px] flex justify-between gap-[10px] text-[#806B5D] text-[13px]">
              <span>Date</span>

              <span className="text-[#3B2115] text-right">{eventDate}</span>
            </div>

            <div className="min-h-[35px] flex justify-between gap-[10px] text-[#806B5D] text-[13px]">
              <span>Time</span>

              <span className="text-[#3B2115] text-right">{eventTime}</span>
            </div>

            <div className="min-h-[35px] flex justify-between gap-[10px] text-[#806B5D] text-[13px]">
              <span>Guests</span>

              <span className="text-[#3B2115] text-right">{guestCount}</span>
            </div>

            {/* SELECTED MENU */}

            <div className="mt-3 pt-3 border-t border-[#F3E4D2]">
              <h3 className="mb-2 text-[#B95018] text-[14px]">Selected Menu</h3>

              {selectedMenu.map((item) => (
                <div
                  className="min-h-[32px] flex justify-between items-center gap-[10px] text-[#806B5D] text-[12px]"
                  key={item.selectionKey || item.name}
                >
                  <span>{item.name}</span>

                  <span className="text-[#806B5D] whitespace-nowrap">
                    ₹{item.price} / person
                  </span>
                </div>
              ))}
            </div>

            {/* TOTAL */}

            <div className="mt-3 pt-[13px] border-t border-[#F3E4D2] flex justify-between items-center text-[#3B2115] text-[15px] font-extrabold">
              <span>Estimated Amount</span>

              <strong className="text-[#B95018] text-[20px]">
                ₹{estimatedAmount}
              </strong>
            </div>
          </div>

          <button
            className="w-full min-h-[48px] mt-[18px] border border-[#B95018] rounded-[10px] bg-transparent text-[#B95018] text-[14px] font-extrabold cursor-pointer active:scale-[0.98]"
            onClick={onBack}
          >
            ← Back to Event Portal
          </button>
        </main>
      </div>
    );
  }

  // =========================================
  // BOOKING FORM
  // =========================================

  return (
    <div className="min-h-screen w-full bg-[#FAF3E8] text-[#3B2115] pb-10">
      {/* HEADER */}

      <header className="w-full min-h-[75px] px-4 sm:px-6 lg:px-10 py-3 flex items-center gap-3 bg-[#FFFDF9] border-b border-[#F3E4D2] sticky top-0 z-20">
        <button
          className="w-10 h-10 border border-[#B95018] rounded-full bg-transparent text-[#B95018] text-[22px] cursor-pointer shrink-0 active:scale-[0.94]"
          onClick={onBack}
        >
          ←
        </button>

        <img
          src={owlsLogo}
          alt="Owl's Cafe"
          className="w-[42px] h-[42px] object-contain shrink-0 max-[480px]:w-[38px] max-[480px]:h-[38px]"
        />

        <h2 className="text-[#B95018] text-[20px] font-extrabold max-[480px]:text-[18px]">
          Event Booking
        </h2>
      </header>

      {/* CURRENT DATE & TIME */}

      <div className="w-[calc(100%-24px)] max-w-[900px] mx-auto mt-5 mb-2 p-5 sm:p-6 text-center bg-[#FFFDF9] border border-[#F3E4D2] rounded-2xl shadow-[0_8px_28px_rgba(0,0,0,0.25)]">
        <div className="text-[#B95018] text-[18px] font-extrabold">
          {currentDay}
        </div>

        <div className="mt-1 text-[#806B5D] text-[14px]">{currentDate}</div>

        <div className="mt-2 text-[#3B2115] text-[22px] font-extrabold tracking-[0.5px]">
          {currentTime}
        </div>
      </div>

      {/* CONTENT */}

      <main className="w-full max-w-[1400px] mx-auto px-3 sm:px-6 lg:px-10 pt-5 pb-10">
        {/* INTRO */}

        <section className="mb-[25px]">
          <h1 className="mb-2 text-[#B95018] text-[25px] font-extrabold max-[480px]:text-[23px]">
            🎉 Plan Your Event
          </h1>

          <p className="text-[#806B5D] text-[14px] leading-[1.6]">
            Tell us about your event and choose the menu you'd like to serve
            your guests.
          </p>
        </section>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5 lg:gap-6">
          <div className="mx-auto grid w-full max-w-[1200px] grid-cols-1 lg:grid-cols-2 items-start justify-items-center gap-5 lg:gap-7">
            <div className="flex min-w-0 w-full max-w-[560px] flex-col items-center gap-5 lg:gap-6">
              {/* EVENT TYPE */}

              <section className="min-w-0 w-full self-start p-4 sm:p-5 bg-[#FFFDF9] border border-[#F3E4D2] rounded-2xl shadow-[0_8px_24px_rgba(0,0,0,0.16)]">
                <h3 className="mb-[15px] text-[#3B2115] text-[17px] font-extrabold">
                  Select Event
                </h3>

                <div className="grid grid-cols-2 gap-[10px]">
                  {eventTypes.map((type) => (
                    <button
                      type="button"
                      key={type}
                      className={`
                    min-h-[48px]
                    p-[10px]
                    border
                    rounded-[10px]
                    text-[14px]
                    font-bold
                    cursor-pointer
                    ${
                      eventType === type
                        ? "border-[#B95018] bg-[#B95018] text-[#FAF3E8] shadow-[0_4px_12px_rgba(201,154,80,0.18)]"
                        : "border-[#E8D7C3] bg-[#FAF3E8] text-[#806B5D] hover:border-[#B95018] hover:bg-[#F3E4D2]"
                    }
                    max-[480px]:text-[13px]
                  `}
                      onClick={() => setEventType(type)}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </section>

              {/* EVENT HANDLER */}

              <section className="min-w-0 w-full self-start p-4 sm:p-5 bg-[#FFFDF9] border border-[#F3E4D2] rounded-2xl shadow-[0_8px_24px_rgba(0,0,0,0.16)]">
                <h3 className="mb-[15px] text-[#3B2115] text-[17px] font-extrabold">
                  Event Handler
                </h3>

                <div className="mb-[15px]">
                  <label className="block mb-[7px] text-[#806B5D] text-[13px] font-bold">
                    Handler Name
                  </label>

                  <input
                    type="text"
                    placeholder="Enter event handler name"
                    value={handlerName}
                    onChange={(e) => setHandlerName(e.target.value)}
                    required
                    className="w-full min-h-[48px] p-[11px_12px] border border-[#F3E4D2] rounded-[9px] outline-none bg-[#FAF3E8] text-[#3B2115] text-[16px] placeholder:text-[#806B5D] focus:border-[#B95018] focus:shadow-[0_0_0_2px_rgba(201,154,80,0.16)]"
                  />
                </div>

                <div className="mb-[15px]">
                  <label className="block mb-[7px] text-[#806B5D] text-[13px] font-bold">
                    Handler Number
                  </label>

                  <input
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    maxLength={10}
                    placeholder="Enter 10-digit phone number"
                    value={handlerNumber}
                    onChange={(e) =>
                      setHandlerNumber(
                        e.target.value.replace(/\D/g, "").slice(0, 10),
                      )
                    }
                    required
                    className="w-full min-h-[48px] p-[11px_12px] border border-[#F3E4D2] rounded-[9px] outline-none bg-[#FAF3E8] text-[#3B2115] text-[16px] placeholder:text-[#806B5D] focus:border-[#B95018] focus:shadow-[0_0_0_2px_rgba(201,154,80,0.16)]"
                  />
                </div>

                {/* EVENT ID */}

                <div className="mt-[18px] p-[13px] bg-[#FFFDF9] border border-dashed border-[#E8D7C3] rounded-[10px] flex flex-col gap-[5px]">
                  <span className="text-[#806B5D] text-[12px]">
                    Your Event ID
                  </span>

                  <strong className="text-[#B95018] text-[15px] break-words">
                    Generated after submission
                  </strong>

                  <small className="text-[#806B5D] text-[11px] leading-[1.5]">
                    Keep this ID safe. It will be used to trace your event
                    booking.
                  </small>
                </div>
              </section>
            </div>
            <div className="min-w-0 flex w-full max-w-[560px] justify-center">
              {/* EVENT DETAILS */}

              <section className="min-w-0 w-full self-start p-4 sm:p-5 bg-[#FFFDF9] border border-[#F3E4D2] rounded-2xl shadow-[0_8px_24px_rgba(0,0,0,0.16)]">
                <h3 className="mb-[15px] text-[#3B2115] text-[17px] font-extrabold">
                  Event Details
                </h3>

                {/* DATE */}

                <div className="mb-[15px] last:mb-0">
                  <label className="block mb-[7px] text-[#806B5D] text-[13px] font-bold">
                    Event Date
                  </label>

                  <input
                    type="date"
                    min={minimumDate}
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    required
                    className="w-full min-h-[48px] p-[11px_12px] border border-[#F3E4D2] rounded-[9px] outline-none bg-[#FAF3E8] text-[#3B2115] text-[16px] focus:border-[#B95018] focus:shadow-[0_0_0_2px_rgba(201,154,80,0.16)] placeholder:text-[#806B5D]"
                  />
                </div>

                {/* TIME */}

                <div className="mb-[15px]">
                  <label className="block mb-[4px] text-[#806B5D] text-[13px] font-bold">
                    Event Time
                  </label>

                  <h3 className="mt-2 mb-3 text-[#B95018] text-[16px] font-extrabold">
                    Cafe Timings: 5:00 PM – 4:00 AM
                  </h3>

                  <input
                    type="time"
                    value={eventTime}
                    onChange={(e) => handleEventTimeChange(e.target.value)}
                    required
                    className="w-full min-h-[48px] p-[11px_12px] border border-[#F3E4D2] rounded-[9px] outline-none bg-[#FAF3E8] text-[#3B2115] text-[16px] focus:border-[#B95018] focus:shadow-[0_0_0_2px_rgba(201,154,80,0.16)]"
                  />
                </div>

                {/* GUESTS */}

                <div className="mb-[15px]">
                  <label className="block mb-[7px] text-[#806B5D] text-[13px] font-bold">
                    Number of Guests
                  </label>

                  <input
                    type="number"
                    min="2"
                    placeholder="Enter number of guests"
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    required
                    className="w-full min-h-[48px] p-[11px_12px] border border-[#F3E4D2] rounded-[9px] outline-none bg-[#FAF3E8] text-[#3B2115] text-[16px] placeholder:text-[#806B5D] focus:border-[#B95018] focus:shadow-[0_0_0_2px_rgba(201,154,80,0.16)]"
                  />
                </div>
              </section>
            </div>
          </div>

          {/* MENU */}

          <section className="w-full min-w-0 p-4 sm:p-5 lg:p-6 bg-[#FFFDF9] border border-[#F3E4D2] rounded-2xl shadow-[0_8px_24px_rgba(0,0,0,0.16)]">
            <h3 className="mb-[15px] text-[#3B2115] text-[17px] font-extrabold">
              Select Your Menu
            </h3>

            <p className="mt-[-7px] mb-[15px] text-[#806B5D] text-[12px] leading-[1.5]">
              Select the items you want to serve. All prices are calculated per
              person.
            </p>

            {/* MENU SEARCH */}

            <div className="w-full min-h-[48px] my-[15px] px-3 flex items-center gap-2 bg-[#FAF3E8] border border-[#F3E4D2] rounded-[9px] focus-within:border-[#B95018]">
              <span className="text-[18px]">🔍</span>

              <input
                type="text"
                placeholder="Search menu..."
                value={menuSearch}
                onChange={(e) => handleMenuSearch(e.target.value)}
                className="flex-1 min-w-0 border-none outline-none bg-transparent text-[#3B2115] text-[14px] placeholder:text-[#806B5D]"
              />

              {menuSearch && (
                <button
                  type="button"
                  className="border-none bg-transparent text-[#B95018] text-[22px] cursor-pointer"
                  onClick={() => {
                    setMenuSearch("");
                    setHighlightedMenu("");
                  }}
                >
                  ×
                </button>
              )}
            </div>

            {/* NO RESULT */}

            {menuSearch && filteredmenuDish.length === 0 && (
              <div className="p-[18px] mb-[15px] text-center bg-[#FFFDF9] border border-[#F3E4D2] rounded-[10px] text-[#806B5D] text-[13px]">
                No menu items found.
              </div>
            )}

            {/* MENU CATEGORIES */}

            <div className="columns-1 md:columns-2 2xl:columns-3 gap-4 lg:gap-5">
              {filteredmenuDish.map((section) => {
                const isHighlighted = highlightedMenu === section.category;

                return (
                  <div
                    key={section.category}
                    ref={(element) => {
                      menuSectionRefs.current[section.category] = element;
                    }}
                    className={`
                      mb-4 w-full break-inside-avoid inline-block align-top
                      p-[13px]
                      bg-[#FFFDF9]
                      border
                      rounded-[12px]
                      scroll-mt-[90px]
                      transition-[border-color,box-shadow,background]
                      duration-[250ms]
                      p-3
                      ${
                        isHighlighted
                          ? "border-[#B95018] shadow-[0_0_0_2px_rgba(201,154,80,0.16),0_8px_25px_rgba(0,0,0,0.25)] bg-[#F3E4D2]"
                          : "border-[#F3E4D2]"
                      }
                    `}
                  >
                    {/* CATEGORY TITLE */}

                    <div className="mb-3 pb-[10px] border-b border-[#F3E4D2]">
                      <h4 className="text-[#B95018] text-[18px] font-extrabold text-[17px] sm:text-[18px]">
                        {section.category}
                      </h4>
                    </div>

                    {/* GROUPED MENU */}

                    {section.groups ? (
                      section.groups.map((group) => (
                        <div className="mb-[13px] last:mb-0" key={group.name}>
                          <div className="mb-[7px] flex items-center gap-[7px] text-[#806B5D] text-[13px] font-extrabold">
                            <span>
                              {group.type === "chicken" ? "🍗" : "🌱"}
                            </span>

                            <span>{group.name}</span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {group.items.map((item) => {
                              const selectionKey = `${section.category}::${group.name}::${item.name}`;
                              const selected = selectedMenu.some(
                                (selectedItem) =>
                                  selectedItem.selectionKey === selectionKey,
                              );

                              const itemMatches =
                                normalizedSearch &&
                                item.name
                                  .toLowerCase()
                                  .includes(normalizedSearch);

                              const unavailable =
                                item.price === null || item.price === undefined;

                              return (
                                <button
                                  type="button"
                                  key={item.selectionKey || item.name}
                                  disabled={unavailable}
                                  className={`
                                    w-full
                                    min-h-[55px]
                                    p-[9px_10px]
                                    border
                                    rounded-[9px]
                                    bg-[#FAF3E8]
                                    text-[#3B2115]
                                    flex
                                    items-center
                                    justify-between
                                    gap-[10px]
                                    text-left
                                    cursor-pointer
                                    transition-[border-color,background]
                                    duration-200
                                    min-h-[54px]
                                    p-2
                                    ${
                                      selected
                                        ? "border-[#B95018] bg-[#F3E4D2]"
                                        : itemMatches
                                          ? "border-[#B95018] bg-[#F3E4D2] shadow-[0_0_0_1px_rgba(201,154,80,0.18)]"
                                          : "border-[#F3E4D2]"
                                    }
                                    ${
                                      selected && itemMatches
                                        ? "bg-[#F3E4D2]"
                                        : ""
                                    }
                                    ${
                                      unavailable
                                        ? "opacity-[0.45] cursor-not-allowed"
                                        : ""
                                    }
                                  `}
                                  onClick={() =>
                                    toggleMenuItem(item, selectionKey)
                                  }
                                >
                                  <div className="min-w-0 flex flex-col gap-1">
                                    <strong className="text-[#3B2115] text-[13px] text-[12px] sm:text-[13px]">
                                      {item.name}
                                    </strong>

                                    <span className="text-[#806B5D] text-[11px] text-[11px]">
                                      {unavailable
                                        ? "Price unavailable"
                                        : `₹${item.price} / person`}
                                    </span>
                                  </div>

                                  <div className="w-[31px] h-[31px] rounded-full bg-[#B95018] text-[#FAF3E8] flex items-center justify-center shrink-0 text-[19px] font-black w-[29px] h-[29px] text-[18px] sm:w-[31px] sm:h-[31px] sm:text-[19px]">
                                    {selected ? "✓" : unavailable ? "—" : "+"}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))
                    ) : (
                      /* NORMAL MENU */

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {section.items.map((item) => {
                          const selectionKey = `${section.category}::${item.name}`;
                          const selected = selectedMenu.some(
                            (selectedItem) =>
                              selectedItem.selectionKey === selectionKey,
                          );

                          const itemMatches =
                            normalizedSearch &&
                            item.name.toLowerCase().includes(normalizedSearch);

                          const unavailable =
                            item.price === null || item.price === undefined;

                          return (
                            <button
                              type="button"
                              key={item.selectionKey || item.name}
                              disabled={unavailable}
                              className={`
                                w-full
                                min-h-[55px]
                                p-[9px_10px]
                                border
                                rounded-[9px]
                                bg-[#FAF3E8]
                                text-[#3B2115]
                                flex
                                items-center
                                justify-between
                                gap-[10px]
                                text-left
                                cursor-pointer
                                transition-[border-color,background]
                                duration-200
                                min-h-[54px]
                                p-2
                                ${
                                  selected
                                    ? "border-[#B95018] bg-[#F3E4D2]"
                                    : itemMatches
                                      ? "border-[#B95018] bg-[#F3E4D2] shadow-[0_0_0_1px_rgba(201,154,80,0.18)]"
                                      : "border-[#F3E4D2]"
                                }
                                ${selected && itemMatches ? "bg-[#F3E4D2]" : ""}
                                ${
                                  unavailable
                                    ? "opacity-[0.45] cursor-not-allowed"
                                    : ""
                                }
                              `}
                              onClick={() => toggleMenuItem(item, selectionKey)}
                            >
                              <div className="min-w-0 flex flex-col gap-1">
                                <strong className="text-[#3B2115] text-[13px] text-[12px] sm:text-[13px]">
                                  {item.name}
                                </strong>

                                <span className="text-[#806B5D] text-[11px] text-[11px]">
                                  {unavailable
                                    ? "Price unavailable"
                                    : `₹${item.price} / person`}
                                </span>
                              </div>

                              <div className="w-[31px] h-[31px] rounded-full bg-[#B95018] text-[#FAF3E8] flex items-center justify-center shrink-0 text-[19px] font-black w-[29px] h-[29px] text-[18px] sm:w-[31px] sm:h-[31px] sm:text-[19px]">
                                {selected ? "✓" : unavailable ? "—" : "+"}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* SELECTED MENU */}

          {selectedMenu.length > 0 && (
            <section className="min-w-0 p-4 sm:p-5 bg-[#FFFDF9] border border-[#F3E4D2] rounded-2xl shadow-[0_8px_24px_rgba(0,0,0,0.16)]">
              <h3 className="mb-3 text-[#B95018] text-[16px]">Selected Menu</h3>

              {selectedMenu.map((item) => (
                <div
                  className="min-h-[38px] py-2 border-b border-[#F3E4D2] last:border-b-0 flex items-center justify-between gap-[10px]"
                  key={item.selectionKey || item.name}
                >
                  <span className="text-[#3B2115] text-[13px]">
                    {item.name}
                  </span>

                  <span className="text-[#806B5D] text-[12px] whitespace-nowrap">
                    ₹{item.price} / person
                  </span>
                </div>
              ))}
            </section>
          )}

          {/* ESTIMATE */}

          <section className="min-w-0 p-4 sm:p-5 bg-[#FFFDF9] border border-[#F3E4D2] rounded-2xl shadow-[0_8px_24px_rgba(0,0,0,0.16)]">
            <div className="min-h-[35px] flex items-center justify-between text-[#806B5D] text-[14px]">
              <span>Per Person</span>

              <strong className="text-[#3B2115]">₹{perPersonAmount}</strong>
            </div>

            <div className="min-h-[35px] flex items-center justify-between text-[#806B5D] text-[14px]">
              <span>Guests</span>

              <strong className="text-[#3B2115]">{guestCount}</strong>
            </div>

            <div className="mt-[10px] pt-[13px] border-t border-[#F3E4D2] text-[16px] font-extrabold flex items-center justify-between">
              <span>Estimated Amount</span>

              <strong className="text-[#B95018] text-[21px]">
                ₹{estimatedAmount}
              </strong>
            </div>
          </section>

          {/* SUBMIT */}

          {submissionError && (
            <div
              role="alert"
              className="mb-4 p-3 border border-red-500 rounded-lg bg-[#FAF3E8] text-red-400 text-sm"
            >
              {submissionError}
            </div>
          )}

          <div className="flex w-full flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleReset}
              disabled={isSubmitting}
              className="min-h-[54px] w-full rounded-xl border border-[#B95018] bg-transparent px-4 text-[16px] font-bold text-[#B95018] transition hover:bg-[#F3E4D2] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 sm:w-1/3"
            >
              Reset Form
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="min-h-[54px] w-full rounded-xl border border-[#B95018] bg-[#B95018] px-4 text-[16px] font-black text-[#FAF3E8] shadow-[0_8px_22px_rgba(201,154,80,0.2)] transition-all duration-200 hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 sm:flex-1"
            >
              {isSubmitting
                ? "Submitting Booking..."
                : "Submit Booking Request"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
export default EventBooking;
