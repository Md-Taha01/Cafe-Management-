import { useState, useEffect } from "react";
import owlsLogo from "../assets/owlsLogo.png";
import owls_img from "../assets/Owls_img.jpeg";
// import owls_img-1 from "../assets/Owls_img-1.jpeg";
// import owls_img-2 from "../assets/Owls_img-2.jpeg";
// import owls_img-3 from "../assets/Owls_img-3.jpeg"

const MAPS_URL = "https://maps.app.goo.gl/hUerRDvyJSM76vaP6";
const API_URL = import.meta.env.VITE_API_URL || "https://cafe-management-of7x.onrender.com";
const PHONE_NUMBER = "+918055298080";
const CAFE_EMAIL = "";
const CAFE_ADDRESS =
  "Beside Bluestar Dhaba, Padegaon, Aurangabad, Maharashtra 431001";

function WelcomeScreen({ onScanQR, onEvent }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [menuFilter, setMenuFilter] = useState("Quick Bites");
  const [developerOpen, setDeveloperOpen] = useState(false);
  const [callPopupOpen, setCallPopupOpen] = useState(false);
  const [reviewName, setReviewName] = useState("");
  const [reviewRating, setReviewRating] = useState("5");
  const [reviewText, setReviewText] = useState("");
  const [reviewMessage, setReviewMessage] = useState("");
  const [recentFeedback, setRecentFeedback] = useState([]);
  const [feedbackLoading, setFeedbackLoading] = useState(true);
  const [feedbackSubmitting, setFeedbackSubmitting] = useState(false);

  const fetchRecentFeedback = async () => {
    try {
      const response = await fetch(`${API_URL}/api/feedback`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not load feedback.");
      }

      setRecentFeedback(Array.isArray(result.data) ? result.data : []);
    } catch (error) {
      console.error("Failed to load feedback:", error);
      setRecentFeedback([]);
    } finally {
      setFeedbackLoading(false);
    }
  };

  useEffect(() => {
    fetchRecentFeedback();
  }, []);

  const handleFeedbackSubmit = async (event) => {
    event.preventDefault();
    setReviewMessage("");
    setFeedbackSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/api/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: reviewName.trim(),
          rating: Number(reviewRating),
          message: reviewText.trim(),
        }),
      });
      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || "Could not submit your feedback.");
      }

      setReviewMessage("Thank you! Your feedback has been submitted.");
      setReviewName("");
      setReviewRating("5");
      setReviewText("");
      await fetchRecentFeedback();
    } catch (error) {
      console.error("Failed to submit feedback:", error);
      setReviewMessage(
        error.message || "Could not submit feedback. Please try again."
      );
    } finally {
      setFeedbackSubmitting(false);
    }
  };

  const navLinks = [
    ["Menu", "#menu"],
    ["Gallery", "#gallery"],
    ["Reservations", "#reservations"],
    ["Location", "#location"],
    ["Reviews", "#reviews"],
  ];

  const menuGroups = [
    { name: "Shawarma", category: "Quick Bites" },
    { name: "Pizza", category: "Quick Bites" },
    { name: "Burger", category: "Quick Bites" },
    { name: "Fries", category: "Quick Bites" },
    { name: "Maggi", category: "Quick Bites" },
    { name: "Sandwich", category: "Quick Bites" },
    { name: "Pasta", category: "Quick Bites" },
    { name: "Kabab", category: "Quick Bites" },
    { name: "Boneless", category: "Quick Bites" },

    { name: "Mojito", category: "Drinks" },
    { name: "Boba Special", category: "Drinks" },
    { name: "Coffee Tea", category: "Drinks" },

    { name: "Dessert", category: "Dessert" },
    { name: "Kunafa", category: "Dessert" },
    { name: "Cream", category: "Dessert" },
  ];

  const filteredMenuGroups = menuGroups.filter((item) => {
    if (menuFilter === "All") return true;
    if (menuFilter === "Quick Bites") {
      return item.category === "Quick Bites";
    }
    if (menuFilter === "Veg") {
      return item.type === "Veg" || item.type === "Both";
    }
    if (menuFilter === "Non-Veg") {
      return item.type === "Non-Veg" || item.type === "Both";
    }
    return item.category === menuFilter;
  });

  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Check if the app is already installed
    if (window.matchMedia("(display-mode: standalone)").matches) {
      setIsInstalled(true);
    }

    // Listen for the install prompt
    const handleBeforeInstall = (event) => {
      event.preventDefault();
      setDeferredPrompt(event);
    };

    // Detect successful installation
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstallApp = async () => {
    if (!deferredPrompt) {
      alert(
        "To install Owl's Cafe, open your browser menu and select 'Install app' or 'Add to Home Screen'.",
      );
      return;
    }

    deferredPrompt.prompt();

    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === "accepted") {
      setDeferredPrompt(null);
    }
  };

  return (
    <div className="min-h-screen w-full scroll-smooth bg-[#FAF3E8] font-[Arial,sans-serif] text-[#3B2115]">
      <header className="sticky top-0 z-50 border-b border-[#E8D7C3] bg-[#FFF9F1]/95 shadow-sm backdrop-blur-md">
        <nav className="mx-auto flex min-h-[76px] max-w-[1400px] items-center justify-between gap-4 px-5 py-3 sm:px-8 lg:px-12">
          <a
            href="#top"
            className="flex shrink-0 items-center gap-3"
            aria-label="Owl's Cafe home"
          >
            <img
              src={owlsLogo}
              alt="Owl's Cafe logo"
              className="h-12 w-12 object-contain sm:h-14 sm:w-14"
            />
            <span className="leading-tight">
              <span className="block text-lg font-black tracking-tight sm:text-xl">
                Owl's Cafe
              </span>
              <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#806B5D] sm:text-[11px]">
                Good food. Good moments.
              </span>
            </span>
          </a>
          <div className="hidden items-center gap-7 lg:flex">
            {navLinks.map(([label, href]) => (
              <a
                key={label}
                href={href}
                className="text-sm font-semibold text-[#806B5D] transition hover:text-[#B95018]"
              >
                {label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => setDeveloperOpen((open) => !open)}
              aria-expanded={developerOpen}
              className="text-sm font-semibold text-[#806B5D] transition hover:text-[#B95018]"
            >
              Developer
            </button>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation"
            aria-expanded={mobileMenuOpen}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E8D7C3] bg-[#FFFDF9] text-2xl lg:hidden"
          >
            {mobileMenuOpen ? "×" : "☰"}
          </button>
        </nav>
        {mobileMenuOpen && (
          <div className="grid grid-cols-2 gap-2 border-t border-[#E8D7C3] bg-[#FFF9F1] px-4 py-3 sm:grid-cols-3 lg:hidden">
            {navLinks.map(([label, href]) => (
              <a
                key={label}
                href={href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl border border-[#E8D7C3]/80 px-3 py-3 text-center text-sm font-semibold text-[#806B5D] hover:bg-[#FAF3E8] hover:text-[#B95018]"
              >
                {label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setDeveloperOpen((open) => !open);
                setMobileMenuOpen(false);
              }}
              aria-expanded={developerOpen}
              className="rounded-xl border border-[#E8D7C3]/80 px-3 py-3 text-center text-sm font-semibold text-[#806B5D] hover:bg-[#FAF3E8] hover:text-[#B95018]"
            >
              Developer
            </button>
          </div>
        )}
      </header>

      <main id="top">
        <section className="relative isolate flex min-h-[650px] items-center overflow-hidden bg-[#3B2115] sm:min-h-[700px] lg:min-h-[min(780px,calc(100vh-76px))]">
          <img
            src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=2200&q=85"
            alt="Warmly lit cafe dining space"
            className="absolute inset-0 -z-20 h-full w-full object-cover"
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#21140F]/90 via-[#21140F]/70 to-[#21140F]/25" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#21140F]/45 via-transparent to-[#21140F]/15" />
          <div className="mx-auto w-full max-w-[1400px] px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
            <div className="max-w-3xl text-left">
              <p className="mb-5 inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.24em] text-[#F4C99D] sm:text-sm">
                <span className="h-px w-9 bg-[#D16A2D]" />
                Welcome to Owl's Cafe
              </p>
              <h1 className="max-w-3xl text-5xl font-black leading-[1.04] tracking-tight text-[#FFF9F1] sm:text-6xl md:text-7xl lg:text-[88px]">
                Good food.
                <br />
                <span className="font-normal italic text-[#F4C99D]">
                  Better moments.
                </span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-white/85 sm:mt-8 sm:text-lg sm:leading-8">
                Come together over delicious food, refreshing drinks, and a cozy
                atmosphere made for sharing good moments.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:flex-wrap">
                <button
                  type="button"
                  onClick={onScanQR}
                  className="inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-[#B95018] px-7 py-4 text-sm font-bold text-white shadow-lg transition hover:bg-[#963D12] active:scale-[0.98] sm:text-base"
                >
                  Scan to Order <span>↗</span>
                </button>
                <button
                  type="button"
                  onClick={onEvent}
                  className="inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-[#FFF9F1] px-7 py-4 text-sm font-bold text-[#3B2115] transition hover:bg-white sm:text-base"
                >
                  Reservations <span>↗</span>
                </button>
                <a
                  href="#location"
                  className="inline-flex min-h-14 items-center justify-center gap-3 rounded-full border border-white/60 bg-white/10 px-7 py-4 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20 sm:text-base"
                >
                  Get Directions <span>↗</span>
                </a>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setCallPopupOpen((open) => !open)}
                    aria-expanded={callPopupOpen}
                    className="inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-full border bg-white/10 border-white/30 px-7 py-4 text-sm font-bold text-white transition hover:border-white/70 hover:bg-white/10 sm:w-auto sm:text-base"
                  >
                    Call Now <span>{callPopupOpen ? "×" : "↗"}</span>
                  </button>
                  {callPopupOpen && (
                    <div className="absolute left-0 top-full z-30 mt-3 w-[min(290px,calc(100vw-3rem))] rounded-2xl border border-[#E8D7C3] bg-[#FFFDF9] p-5 text-[#3B2115] shadow-2xl">
                      <p className="text-sm font-extrabold">
                        Contact Owl's Cafe
                      </p>
                      <a
                        href={`tel:${PHONE_NUMBER}`}
                        className="mt-3 block break-all text-sm font-semibold text-[#B95018] hover:underline"
                      >
                        ☎ +91 80552 98080
                      </a>
                      {CAFE_EMAIL ? (
                        <a
                          href={`mailto:${CAFE_EMAIL}`}
                          className="mt-2 block break-all text-sm text-[#806B5D] hover:text-[#B95018]"
                        >
                          ✉ {CAFE_EMAIL}
                        </a>
                      ) : (
                        <p className="mt-2 text-xs text-[#806B5D]">
                          Cafe email can be added here when confirmed.
                        </p>
                      )}
                    </div>
                  )}
                </div>
                {/* <div className="mt-1 ">
                  <NotificationToggle />
                </div> */}
                <div className="mt-1">
                  {!isInstalled && (
                    <button
                      onClick={handleInstallApp}
                      className="flex w-full items-center gap-2 rounded-xl border border-[#E8D7C3] bg-[#FFFDF9] px-5 py-2 text-[#3B2115] shadow-sm transition-all duration-300 hover:border-[#B95018] hover:bg-[#FAF3E8] active:scale-[0.98]"
                    >
                      {/* Install Icon */}
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F3E4D2] text-[#B95018]">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="22"
                          height="22"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M12 3v12" />
                          <path d="m7 10 5 5 5-5" />
                          <path d="M5 17v3h14v-3" />
                        </svg>
                      </span>

                      {/* Button Text */}
                      <span className="flex flex-col items-start">
                        <span className="text-sm font-bold text-[#B95018]">
                          Install App
                        </span>
                        <span className="text-xs text-[#806B5D]">
                          Add Owl's Cafe to your device
                        </span>
                      </span>
                    </button>
                  )}
                </div>
              </div>
              <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-white/80">
                <span>✦ Freshly prepared</span>
                <span>✦ Made for sharing</span>
                <span>✦ Cozy by Nature</span>
                <span>✦ Hygienically Prepared</span>
              </div>
              <div></div>
            </div>
          </div>
        </section>

        <section
          id="reservations"
          className="scroll-mt-24 bg-[#FFF9F1] px-5 py-8 sm:px-8 lg:px-12"
        >
          <div className="mx-auto grid max-w-[1200px] gap-4 md:grid-cols-2">
            <article className="flex flex-col gap-5 rounded-3xl border border-[#E8D7C3] bg-[#FAF3E8] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B95018]">
                  Plan something special
                </p>
                <h2 className="mt-2 text-2xl font-black">
                  Book your next gathering at Owl's Cafe.
                </h2>
                <p className="mt-2 text-sm leading-6 text-[#806B5D]">
                  Explore event booking for celebrations, get-togethers, and
                  special occasions.
                </p>
              </div>
              <button
                type="button"
                onClick={onEvent}
                className="shrink-0 self-start rounded-full bg-[#3B2115] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#B95018] sm:self-center"
              >
                Pre-book an Event ↗
              </button>
            </article>
            <article className="flex flex-col gap-5 rounded-3xl border border-[#E8D7C3] bg-[#FFFDF9] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B95018]">
                  Already booked?
                </p>
                <h2 className="mt-2 text-2xl font-black">
                  Track your booked event.
                </h2>
                <p className="mt-2 text-sm leading-6 text-[#806B5D]">
                  Open event management to check your booking details and
                  status.
                </p>
              </div>
              <button
                type="button"
                onClick={onEvent}
                className="shrink-0 self-start rounded-full border border-[#E8D7C3] bg-[#FAF3E8] px-6 py-4 text-sm font-bold text-[#3B2115] transition hover:border-[#D16A2D] hover:text-[#B95018] sm:self-center"
              >
                Track Event ↗
              </button>
            </article>
          </div>
        </section>

        <section
          id="menu"
          className="scroll-mt-24 bg-[#FFF9F1] px-5 py-1 sm:px-5 sm:py-2 lg:px-12"
        >
          <div className="mx-auto max-w-[1200px] rounded-[2rem] border border-[#E8D7C3] bg-[#FAF3E8] p-5 shadow-sm sm:p-8 lg:p-10">
            <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#B95018]">
                  Explore our menu
                </p>
                <h2 className="mt-2 text-3xl font-black tracking-tight text-[#3B2115] sm:text-4xl">
                  Something for every craving.
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-[#806B5D]">
                  Browse our menu by food preference or choose a category to
                  explore.
                </p>
              </div>
            </div>

            <div className="mb-6 flex flex-wrap gap-3">
              {["Quick Bites", "Drinks", "Dessert"].map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setMenuFilter(filter)}
                  aria-pressed={menuFilter === filter}
                  className={`rounded-full border px-6 py-3 text-sm font-bold transition sm:text-base ${
                    menuFilter === filter
                      ? "border-[#3B2115] bg-[#3B2115] text-white"
                      : "border-[#E8D7C3] bg-[#FFFDF9] text-[#806B5D] hover:border-[#D16A2D] hover:text-[#B95018]"
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {filteredMenuGroups.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={onScanQR}
                  className="group flex min-h-[88px] items-center justify-between gap-2 rounded-2xl border border-[#E8D7C3] bg-[#FFFDF9] px-3 py-3 text-left transition hover:-translate-y-0.5 hover:border-[#D16A2D] hover:shadow-md"
                >
                  <span>
                    <span className="block text-base font-extrabold text-[#3B2115] sm:text-lg">
                      {item.name}
                    </span>

                    <span className="mt-1 block text-xs text-[#806B5D]">
                      {item.category === "Quick Bites"
                        ? "Explore options"
                        : item.category === "Drinks"
                          ? "Refreshing drinks"
                          : "Something sweet"}
                    </span>
                  </span>

                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F6E4D5] text-lg font-bold text-[#B95018] transition group-hover:bg-[#B95018] group-hover:text-white">
                    ↗
                  </span>
                </button>
              ))}
            </div>

            <p className="mt-6 rounded-xl bg-[#EAF0EF] px-4 py-4 text-sm leading-6 text-[#3B2115]">
              For item options, prices (it may varies), and availability, scan your table or hut
              QR code to view the live menu.
            </p>
          </div>
        </section>

        <section
          id="gallery"
          className="scroll-mt-24 bg-[#FAF3E8] px-5 py-8 sm:px-8 sm:py-10 lg:px-12"
        >
          <div className="mx-auto max-w-[1200px]">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:mb-10 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#B95018]">
                  A little look inside
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
                  Made for good company.
                </h2>
              </div>
              <p className="max-w-md text-sm leading-6 text-[#806B5D]">
                A welcoming place to catch up, relax, and enjoy something
                delicious.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
              <div className="col-span-2 overflow-hidden rounded-2xl sm:col-span-1">
                <img
                  src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80"
                  alt="Cozy restaurant interior"
                  loading="lazy"
                  className="h-56 w-full object-cover transition duration-500 hover:scale-105 sm:h-72"
                />
              </div>
              <div className="overflow-hidden rounded-2xl">
                <img
                  src="https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=900&q=80"
                  alt="Freshly prepared food"
                  loading="lazy"
                  className="h-56 w-full object-cover transition duration-500 hover:scale-105 sm:h-72"
                />
              </div>
              <div className="overflow-hidden rounded-2xl">
                <img
                  src= {owls_img}
                  alt="Logo Of cafe"
                  loading="lazy"
                  className="h-56 w-full object-cover transition duration-500 hover:scale-105 sm:h-72"
                />
              </div>
              <div className="overflow-hidden rounded-2xl sm:col-span-1 col-span-2">
                <img
                  src="https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=900&q=80"
                  alt="Cafe seating and coffee"
                  loading="lazy"
                  className="h-56 w-full object-cover transition duration-500 hover:scale-105 sm:h-72"
                />
              </div>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                [
                  "A welcoming environment",
                  "A relaxed place to unwind, connect, and enjoy your time together.",
                ],
                [
                  "Privacy matters",
                  "Comfortable seating and a setting where you can enjoy conversations at your own pace.",
                ],
                [
                  "Made for celebrations",
                  "A cozy spot for meetups, birthdays, and special cafe events.",
                ],
              ].map(([title, description]) => (
                <article
                  key={title}
                  className="rounded-2xl border border-[#E8D7C3] bg-[#FFF9F1] p-5"
                >
                  <h3 className="font-extrabold text-[#3B2115]">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#806B5D]">
                    {description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="location"
          className="scroll-mt-24 bg-[#FFF9F1] px-5 py-4 sm:px-8 sm:py-8 lg:px-12"
        >
          <div className="mx-auto grid max-w-[1200px] gap-8 rounded-[2rem] border border-[#E8D7C3] bg-[#FAF3E8] p-5 sm:p-7 lg:grid-cols-2 lg:items-center lg:gap-10 lg:p-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#B95018]">
                Visit us
              </p>
              <h2 className="mt-3 text-3xl font-black leading-tight sm:text-4xl">
                Come by Owl's Cafe.
              </h2>
              <p className="mt-5 text-base leading-7 text-[#806B5D]">
                {CAFE_ADDRESS}
              </p>
              <a
                href={`tel:${PHONE_NUMBER}`}
                className="mt-4 inline-block text-xl font-extrabold text-[#3B2115] hover:text-[#B95018]"
              >
                +91 80552 98080
              </a>
              <p className="mt-2 text-sm text-[#806B5D]">
                <strong>Opening hours:</strong> Evening 5pm to Morning 4am
              </p>
              <div className="mt-7 border-t border-[#E8D7C3] pt-6">
                <h3 className="font-extrabold">Planning a visit?</h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-[#806B5D]">
                  Check event availability before your visit by Id.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <a
                    href={MAPS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center rounded-full bg-[#B95018] px-6 py-3 font-bold text-white transition hover:bg-[#963D12]"
                  >
                    Open in Maps ↗
                  </a>
                  <button
                    type="button"
                    onClick={onEvent}
                    className="rounded-full border border-[#E8D7C3] bg-[#FFFDF9] px-6 py-3 font-bold text-[#3B2115] hover:border-[#D16A2D]"
                  >
                    Reserve / Book Event
                  </button>
                </div>
              </div>
            </div>
            <div className="min-h-[320px] overflow-hidden rounded-3xl border border-[#E8D7C3] bg-[#EAF0EF] shadow-sm sm:min-h-[420px]">
              <iframe
                title="Owl's Cafe location map"
                src="https://www.google.com/maps?q=Beside%20Bluestar%20Dhaba%2C%20Padegaon%2C%20Aurangabad%2C%20Maharashtra%20431001&output=embed"
                className="h-[320px] w-full sm:h-[420px]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>
        </section>

        <section
          id="reviews"
          className="scroll-mt-24 bg-[#FAF3E8] px-5 py-4 sm:px-8 sm:py-8 lg:px-12"
        >
          <div className="mx-auto max-w-[1200px] rounded-[2rem] border border-[#E8D7C3] bg-gradient-to-br from-[#FFFDF9] to-[#F3E7D8] p-6 sm:p-7 lg:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#B95018]">
              Share your feedback
            </p>
            <h2 className="mt-3 max-w-4xl text-3xl font-black leading-tight sm:text-4xl">
              Tell us about your Experience.
            </h2>
            <div className="mt-8 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
              <form
                className="rounded-3xl border border-[#E8D7C3] bg-white/80 p-5 sm:p-6"
                onSubmit={handleFeedbackSubmit}
              >
                <h3 className="text-xl font-extrabold">How was your visit?</h3>
                <p className="mt-1 text-sm text-[#806B5D]">
                  Your feedback helps us make every visit better.
                </p>
                <label className="mt-5 block text-xs font-bold uppercase tracking-wider">
                  Your name
                  <input
                    value={reviewName}
                    onChange={(event) => setReviewName(event.target.value)}
                    required
                    maxLength={80}
                    placeholder="Enter your name"
                    className="mt-2 w-full rounded-xl border border-[#E8D7C3] bg-[#FFFDF9] px-4 py-3 text-sm outline-none focus:border-[#B95018]"
                  />
                </label>
                <label className="mt-4 block text-xs font-bold uppercase tracking-wider">
                  Rating
                  <select
                    value={reviewRating}
                    onChange={(event) => setReviewRating(event.target.value)}
                    className="mt-2 w-full rounded-xl border border-[#E8D7C3] bg-[#FFFDF9] px-4 py-3 text-sm outline-none focus:border-[#B95018]"
                  >
                    <option value="5">★★★★★ — Excellent</option>
                    <option value="4">★★★★☆ — Very good</option>
                    <option value="3">★★★☆☆ — Good</option>
                    <option value="2">★★☆☆☆ — Could be better</option>
                    <option value="1">★☆☆☆☆ — Needs improvement</option>
                  </select>
                </label>
                <label className="mt-4 block text-xs font-bold uppercase tracking-wider">
                  Your review
                  <textarea
                    value={reviewText}
                    onChange={(event) => setReviewText(event.target.value)}
                    required
                    maxLength={1000}
                    rows={5}
                    placeholder="Tell us what you liked about the food, service, or atmosphere..."
                    className="mt-2 w-full resize-y rounded-xl border border-[#E8D7C3] bg-[#FFFDF9] px-4 py-3 text-sm outline-none focus:border-[#B95018]"
                  />
                </label>
                <button
                  type="submit"
                  disabled={feedbackSubmitting}
                  className="mt-5 rounded-full bg-[#B95018] px-6 py-3 font-bold text-white transition hover:bg-[#963D12] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {feedbackSubmitting ? "Submitting..." : "Submit review →"}
                </button>
                {reviewMessage && (
                  <p
                    role="status"
                    className="mt-4 rounded-xl bg-[#EAF0EF] p-3 text-sm leading-6 text-[#3B2115]"
                  >
                    {reviewMessage}
                  </p>
                )}
              </form>
              <aside className="rounded-3xl border border-[#E8D7C3] bg-[#FFF9F1] p-5 sm:p-7">
                <h3 className="text-2xl font-black">Recent feedback</h3>
                <p className="mt-2 text-sm leading-6 text-[#806B5D]">
                  See what guests have shared about their visits to Owl's Cafe.
                </p>

                <div className="mt-5 max-h-[400px] space-y-3 overflow-y-auto pr-2 sm:max-h-[200px]">
                  {feedbackLoading ? (
                    <p className="rounded-2xl border border-[#E8D7C3] bg-white/70 p-4 text-sm text-[#806B5D]">
                      Loading feedback...
                    </p>
                  ) : recentFeedback.length === 0 ? (
                    <p className="rounded-2xl border border-[#E8D7C3] bg-white/70 p-4 text-sm leading-6 text-[#806B5D]">
                      No feedback yet. Be the first to share your experience!
                    </p>
                  ) : (
                    recentFeedback.map((feedback) => (
                      <article
                        key={feedback._id || `${feedback.name}-${feedback.createdAt}`}
                        className="rounded-2xl border border-[#E8D7C3] bg-white/80 p-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <p className="font-extrabold text-[#3B2115]">
                            {feedback.name}
                          </p>
                          <span
                            className="shrink-0 text-sm tracking-wide text-[#D16A2D]"
                            aria-label={`${feedback.rating} out of 5 stars`}
                          >
                            {"★".repeat(Math.max(0, Math.min(5, Number(feedback.rating) || 0)))}
                            <span className="text-[#D8C7B6]">
                              {"☆".repeat(5 - Math.max(0, Math.min(5, Number(feedback.rating) || 0)))}
                            </span>
                          </span>
                        </div>
                        <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-[#806B5D]">
                          {feedback.message}
                        </p>
                      </article>
                    ))
                  )}
                </div>
              </aside>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E8D7C3] bg-[#3B2115] px-5 py-5 text-[#FFF9F1] sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src={owlsLogo} alt="" className="h-9 w-9 object-contain" />
            <div>
              <p className="text-sm font-extrabold">Owl's Cafe</p>
              <p className="mt-1 text-xs text-white/60">
                Good food. Good moments.
              </p>
            </div>
          </div>
          <p className="text-right text-xs text-white/55">
            © Since 2025 Owl's Cafe
          </p>
        </div>
      </footer>

      {developerOpen && (
        <div className="fixed bottom-4 right-4 z-[60] w-[min(290px,calc(100vw-2rem))] rounded-2xl border border-[#E8D7C3] bg-[#FFFDF9] p-4 text-[#3B2115] shadow-2xl sm:bottom-6 sm:right-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#B95018]">
                Website developer
              </p>
              <p className="mt-1 font-extrabold">Siddiqui Taha</p>
              <a
                href="mailto:siddiquitaha232@gmail.com"
                className="mt-1 block break-all text-sm text-[#806B5D] hover:text-[#B95018]"
              >
                siddiquitaha232@gmail.com
              </a>
            </div>
            <button
              type="button"
              onClick={() => setDeveloperOpen(false)}
              aria-label="Close developer details"
              className="rounded-full px-2 py-1 text-lg text-[#806B5D] hover:bg-[#FAF3E8]"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default WelcomeScreen;
