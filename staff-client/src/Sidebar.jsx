import { useEffect, useState } from "react";
import owlsLogo from "./assets/owlsLogo.png";

function Sidebar() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activePage, setActivePage] = useState(null);

  // INSTALL APP
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);

  // NOTIFICATIONS
  const [notificationPermission, setNotificationPermission] = useState(
    typeof Notification !== "undefined"
      ? Notification.permission
      : "unsupported",
  );

  useEffect(() => {
    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };

    const handleAppInstalled = () => setIsInstalled(true);

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    if (
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true
    ) {
      setIsInstalled(true);
    }

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  // INSTALL APP
  const handleInstallApp = async () => {
    if (installPrompt) {
      installPrompt.prompt();

      const { outcome } = await installPrompt.userChoice;

      if (outcome === "accepted") {
        setIsInstalled(true);
      }

      setInstallPrompt(null);
      return;
    }

    alert(
      "To install Owl's Cafe, open your browser menu and select 'Add to Home Screen' or 'Install App'.",
    );
  };

  // ENABLE NOTIFICATIONS
  const handleEnableNotifications = async () => {
    if (!("Notification" in window)) {
      setNotificationPermission("unsupported");
      alert("Notifications are not supported by this browser.");
      return;
    }

    if (!window.isSecureContext) {
      alert(
        "Notifications require HTTPS or localhost. Please open Owl's Cafe using a secure connection.",
      );
      return;
    }

    if (Notification.permission === "denied") {
      alert(
        "Notifications are blocked by your browser. Open your browser's site settings, allow notifications for Owl's Cafe, and reload the page.",
      );
      return;
    }

    try {
      const permission = await Notification.requestPermission();

      setNotificationPermission(permission);

      if (permission === "granted") {
        new Notification("Owl's Cafe", {
          body: "Notifications are enabled on this device.",
          icon: owlsLogo,
        });
      }
    } catch (error) {
      console.error("Unable to enable notifications:", error);
      alert("Could not enable notifications on this device.");
    }
  };

  // CLOSE SIDEBAR
  const closeSidebar = () => {
    setSidebarOpen(false);
    setActivePage(null);
  };

  // REUSABLE NOTIFICATION BUTTON
  const NotificationButton = () => (
    <div className="px-[15px] pb-[5px] pt-[8px]">
      <button
        type="button"
        onClick={handleEnableNotifications}
        className="flex min-h-[58px] w-full cursor-pointer items-center gap-[12px] rounded-[12px] border border-[#293647] bg-[#111D2C] px-[12px] py-[10px] text-left text-[#FFF8F0] transition hover:border-[#FFBD45] hover:bg-[#152337] active:scale-[0.98]"
      >
        <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full bg-[#FFBD45] text-[#080F1A]">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            className="h-5 w-5"
          >
            <path
              d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>

        <span className="min-w-0 flex-1">
          <strong className="block text-[14px] font-bold text-[#FFBD45]">
            {notificationPermission === "denied"
              ? "Notifications Blocked"
              : "Enable Notifications"}
          </strong>

          <small className="mt-[3px] block text-[11px] leading-[1.4] text-[#B8C0CC]">
            {notificationPermission === "denied"
              ? "Allow notifications in browser settings"
              : "Get updates from Owl's Cafe"}
          </small>
        </span>

        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          className="h-5 w-5 shrink-0 text-[#FFBD45]"
        >
          <path
            d="m9 18 6-6-6-6"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  );

  return (
    <>
      {/* HAMBURGER BUTTON */}

      <button
        className="fixed right-[18px] top-[18px] z-[9990] flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-full border border-[#FFBD45] bg-[#0D1725] text-[#FFBD45] shadow-[0_5px_18px_rgba(0,0,0,0.35)]"
        onClick={() => setSidebarOpen(true)}
        aria-label="Open menu"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          className="h-6 w-6"
        >
          <path
            d="M4 6h16M4 12h16M4 18h16"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </button>

      {/* OVERLAY */}

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-[9995] bg-[rgba(0,0,0,0.65)]"
          onClick={closeSidebar}
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={`fixed right-0 top-0 z-[10000] flex h-screen w-[300px] max-w-[85vw] flex-col border-l border-[#293647] bg-[#080F1A] shadow-[-10px_0_35px_rgba(0,0,0,0.45)] [transition:transform_0.28s_ease] ${
          sidebarOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* HEADER */}

        <div className="flex min-h-[75px] items-center justify-between gap-[10px] border-b border-[#293647] bg-[#0D1725] px-[15px] py-[10px]">
          <div className="flex min-w-0 items-center gap-[8px]">
            <img
              src={owlsLogo}
              alt="Owl's Cafe"
              className="h-[48px] w-[70px] shrink-0 object-contain"
            />

            <div className="min-w-0">
              <h2 className="text-[18px] font-extrabold text-[#FFBD45]">
                Owl's Cafe
              </h2>

              <small className="mt-[2px] block text-[10px] text-[#B8C0CC]">
                Management Portal
              </small>
            </div>
          </div>

          <button
            className="flex h-[38px] w-[38px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#FFBD45] bg-transparent text-[25px] text-[#FFBD45] active:scale-[0.94]"
            onClick={closeSidebar}
            aria-label="Close menu"
          >
            ×
          </button>
        </div>

        {/* INSTALL APP */}

        {!isInstalled && (
          <div className="px-[15px] pb-[5px] pt-[12px]">
            <button
              className="flex min-h-[58px] w-full cursor-pointer items-center gap-[10px] rounded-[10px] border border-[#FFBD45] bg-[#0D1725] px-[11px] py-[9px] text-left text-[#FFF8F0] active:scale-[0.98]"
              onClick={handleInstallApp}
            >
              <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full bg-[#FFBD45] text-[#080F1A]">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-5 w-5"
                >
                  <path
                    d="M12 16V3m0 0L7.5 7.5M12 3l4.5 4.5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>

              <span className="min-w-0 flex-1">
                <strong className="block text-[14px] text-[#FFBD45]">
                  Install App
                </strong>

                <small className="mt-[3px] block text-[11px] leading-[1.4] text-[#B8C0CC]">
                  Add Owl's Cafe to your home screen
                </small>
              </span>

              <span className="shrink-0 text-[22px] text-[#FFBD45]">→</span>
            </button>
          </div>
        )}

        {/* ENABLE NOTIFICATIONS
            IMPORTANT: THIS IS NO LONGER DEPENDENT ON isInstalled */}

        {notificationPermission !== "granted" &&
          notificationPermission !== "unsupported" && <NotificationButton />}

        {/* NOTIFICATIONS ENABLED MESSAGE */}

        {notificationPermission === "granted" && (
          <div className="mx-[15px] mt-[8px] flex items-center gap-[10px] rounded-[10px] border border-[#293647] bg-[#111D2C] px-[12px] py-[12px]">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              className="h-5 w-5 shrink-0 text-[#FFBD45]"
            >
              <path
                d="m5 12 4 4L19 6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            <span className="text-[12px] text-[#B8C0CC]">
              Notifications are enabled on this device.
            </span>
          </div>
        )}

        {/* SIDEBAR CONTENT */}

        <div className="flex-1 overflow-y-auto px-[15px] pb-[5px] pt-[10px] text-center [scrollbar-color:#FFBD45_#080F1A] [scrollbar-width:thin]">
          {/* ABOUT */}

          <section className="mb-[20px] border-b border-[#111D2C] pb-[20px]">
            <h3 className="mb-[8px] text-[14px] font-extrabold text-[#FFBD45]">
              Owl's Cafe
            </h3>

            <p className="text-[12px] leading-[1.6] text-[#B8C0CC]">
              Delicious food, refreshing drinks and a cozy place to enjoy great
              moments.
            </p>
          </section>

          {/* ADDRESS */}

          <section className="mb-[20px] border-b border-[#111D2C] pb-[20px]">
            <h3 className="mb-[8px] flex items-center justify-center gap-2 text-[14px] font-extrabold text-[#FFBD45]">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className="h-4 w-4"
              >
                <path
                  d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                />
                <circle
                  cx="12"
                  cy="10"
                  r="2.5"
                  stroke="currentColor"
                  strokeWidth="1.7"
                />
              </svg>
              Address
            </h3>

            <p className="text-[12px] leading-[1.6] text-[#B8C0CC]">
              Beside Bluestar Dhaba, Padegaon Aurangabad 431001
            </p>

            <a
              href="https://maps.app.goo.gl/hUerRDvyJSM76vaP6"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-[#338fd0] hover:underline"
            >
              Direction ↗
            </a>
          </section>

          {/* CONTACT */}

          <section className="mb-[20px] border-b border-[#111D2C] pb-[20px]">
            <h3 className="mb-[8px] flex items-center justify-center gap-2 text-[14px] font-extrabold text-[#FFBD45]">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className="h-4 w-4"
              >
                <path
                  d="M7 3h10l2 5H5l2-5ZM5 8h14l-1 12H6L5 8Z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                />
                <path
                  d="M9 12h6"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              </svg>
              Contact
            </h3>

            <p className="flex items-center justify-center gap-2 text-[12px] leading-[1.6] text-[#B8C0CC]">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className="h-4 w-4 shrink-0"
              >
                <path
                  d="M7 3H4a1 1 0 0 0-1 1c0 9.4 7.6 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 3a14 14 0 0 1-6-6l3-2-2-5Z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                />
              </svg>
              91 8055298080
            </p>
          </section>

          {/* DEVELOPER */}

          <section className="mb-[20px] border-b border-[#111D2C] pb-[20px]">
            <h3 className="mb-[8px] flex items-center justify-center gap-2 text-[14px] font-extrabold text-[#FFBD45]">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className="h-4 w-4"
              >
                <rect
                  x="3"
                  y="4"
                  width="18"
                  height="13"
                  rx="2"
                  stroke="currentColor"
                  strokeWidth="1.7"
                />
                <path
                  d="m8 9-2 1.5L8 12m8-3 2 1.5-2 1.5m-3-4-2 5m-3 6h8m-4-3v3"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Developer
            </h3>

            <p className="text-[12px] leading-[1.6] text-[#B8C0CC]">
              Website design & development by
            </p>

            <button
              className="cursor-pointer border-0 bg-transparent p-0 text-sm text-[#FFF8F0] hover:text-[#FFBD45]"
              onClick={() => setActivePage("developer")}
            >
              <strong>Taha</strong>
            </button>
          </section>

          {/* LEGAL */}

          <section className="mb-[20px] pb-[20px]">
            <h3 className="mb-[8px] text-[14px] font-extrabold text-[#FFBD45]">
              Legal
            </h3>

            <button
              className="flex min-h-[42px] w-full cursor-pointer items-center justify-between border-0 bg-transparent py-[8px] text-left text-[13px] text-[#FFF8F0] hover:text-[#FFBD45]"
              onClick={() => setActivePage("privacy")}
            >
              Privacy Policy
              <span className="text-[18px] text-[#FFBD45]">→</span>
            </button>

            <button
              className="flex min-h-[42px] w-full cursor-pointer items-center justify-between border-0 bg-transparent py-[8px] text-left text-[13px] text-[#FFF8F0] hover:text-[#FFBD45]"
              onClick={() => setActivePage("terms")}
            >
              Terms & Conditions
              <span className="text-[18px] text-[#FFBD45]">→</span>
            </button>
          </section>
        </div>

        {/* FOOTER */}

        <div className="border-t border-[#293647] bg-[#0D1725] px-[15px] pb-[18px] pt-[14px] text-center">
          <p className="text-[10px] leading-[1.6] text-[#B8C0CC]">
            © 2026 Owl's Cafe
          </p>

          <p className="text-[10px] leading-[1.6] text-[#B8C0CC]">
            All rights reserved.
          </p>
        </div>
      </aside>

      {/* PRIVACY POLICY */}

      {activePage === "privacy" && (
        <div className="fixed right-0 top-0 z-[10010] flex h-screen w-[300px] max-w-[85vw] flex-col bg-[#080F1A] shadow-[-10px_0_35px_rgba(0,0,0,0.45)]">
          <div className="flex min-h-[75px] items-center gap-[12px] border-b border-[#293647] bg-[#0D1725] px-[15px] py-[12px]">
            <button
              className="h-[38px] w-[38px] cursor-pointer rounded-full border border-[#FFBD45] bg-transparent text-[21px] text-[#FFBD45]"
              onClick={() => setActivePage(null)}
              aria-label="Back"
            >
              ←
            </button>

            <h2 className="text-xl text-[#FFBD45]">Privacy Policy</h2>
          </div>

          <div className="flex-1 overflow-y-auto px-[16px] pb-[30px] pt-[20px]">
            <p className="text-[12px] leading-[1.7] text-[#B8C0CC]">
              Owl's Cafe respects your privacy. This website is designed to
              provide information about our cafe, menu, food items, events and
              services.
            </p>

            <h3 className="mb-[7px] mt-[20px] text-[14px] text-[#FFBD45]">
              Information We Receive
            </h3>

            <p className="text-[12px] leading-[1.7] text-[#B8C0CC]">
              We may receive information that you voluntarily provide when
              making an enquiry, placing an order or requesting an event
              booking.
            </p>

            <h3 className="mb-[7px] mt-[20px] text-[14px] text-[#FFBD45]">
              Orders & Event Bookings
            </h3>

            <p className="text-[12px] leading-[1.7] text-[#B8C0CC]">
              Information provided for food orders or event bookings may be used
              to process your request and provide the requested service.
            </p>

            <h3 className="mb-[7px] mt-[20px] text-[14px] text-[#FFBD45]">
              Cookies & Local Storage
            </h3>

            <p className="text-[12px] leading-[1.7] text-[#B8C0CC]">
              Our website may use basic browser technologies required for the
              functionality of the application.
            </p>

            <h3 className="mb-[7px] mt-[20px] text-[14px] text-[#FFBD45]">
              Contact
            </h3>

            <p className="text-[12px] leading-[1.7] text-[#B8C0CC]">
              For questions regarding privacy, please contact Owl's Cafe.
            </p>
          </div>
        </div>
      )}

      {/* TERMS & CONDITIONS */}

      {activePage === "terms" && (
        <div className="fixed right-0 top-0 z-[10010] flex h-screen w-[300px] max-w-[85vw] flex-col bg-[#080F1A] shadow-[-10px_0_35px_rgba(0,0,0,0.45)]">
          <div className="flex min-h-[75px] items-center gap-[12px] border-b border-[#293647] bg-[#0D1725] px-[15px] py-[12px]">
            <button
              className="h-[38px] w-[38px] cursor-pointer rounded-full border border-[#FFBD45] bg-transparent text-[21px] text-[#FFBD45]"
              onClick={() => setActivePage(null)}
              aria-label="Back"
            >
              ←
            </button>

            <h2 className="text-xl text-[#FFBD45]">Terms & Conditions</h2>
          </div>

          <div className="flex-1 overflow-y-auto px-[16px] pb-[30px] pt-[20px]">
            <h3 className="mb-[7px] mt-0 text-[14px] text-[#FFBD45]">
              Use of Website
            </h3>

            <p className="text-[12px] leading-[1.7] text-[#B8C0CC]">
              By using the Owl's Cafe website, you agree to use the service
              responsibly and provide accurate information when required.
            </p>

            <h3 className="mb-[7px] mt-[20px] text-[14px] text-[#FFBD45]">
              Food Orders
            </h3>

            <p className="text-[12px] leading-[1.7] text-[#B8C0CC]">
              Food orders submitted through the customer portal are subject to
              availability and confirmation by Owl's Cafe.
            </p>

            <h3 className="mb-[7px] mt-[20px] text-[14px] text-[#FFBD45]">
              Event Bookings
            </h3>

            <p className="text-[12px] leading-[1.7] text-[#B8C0CC]">
              Event booking requests are not considered confirmed until they
              have been reviewed and approved by Owl's Cafe.
            </p>

            <h3 className="mb-[7px] mt-[20px] text-[14px] text-[#FFBD45]">
              Estimated Amount
            </h3>

            <p className="text-[12px] leading-[1.7] text-[#B8C0CC]">
              Amounts displayed during event booking are estimates. The final
              amount may change after confirmation.
            </p>

            <h3 className="mb-[7px] mt-[20px] text-[14px] text-[#FFBD45]">
              Contact
            </h3>

            <p className="text-[12px] leading-[1.7] text-[#B8C0CC]">
              For questions about these terms, please contact Owl's Cafe.
            </p>
          </div>
        </div>
      )}

      {/* DEVELOPER PROFILE */}

      {activePage === "developer" && (
        <div className="fixed right-[25px] top-1/2 z-[10020] w-[280px] max-w-[calc(100vw-40px)] -translate-y-1/2 overflow-hidden rounded-[14px] border border-[#FFBD45] bg-[#0D1725] shadow-[0_15px_45px_rgba(0,0,0,0.55)]">
          <div className="flex min-h-[65px] items-center justify-between border-b border-[#293647] bg-[#111D2C] px-[13px] py-[10px]">
            <div className="flex items-center gap-[10px]">
              <span className="flex h-[40px] w-[40px] items-center justify-center rounded-full bg-[#FFBD45] text-[#080F1A]">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-5 w-5"
                >
                  <rect
                    x="3"
                    y="4"
                    width="18"
                    height="13"
                    rx="2"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                  <path
                    d="m8 9-2 1.5L8 12m8-3 2 1.5-2 1.5m-3-4-2 5m-3 6h8m-4-3v3"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>

              <div>
                <h2 className="m-0 text-[17px] font-extrabold text-[#FFBD45]">
                  Taha
                </h2>

                <small className="mt-[2px] block text-[10px] text-[#B8C0CC]">
                  Developer
                </small>
              </div>
            </div>

            <button
              onClick={() => setActivePage(null)}
              aria-label="Close developer profile"
              className="flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-full border border-[#FFBD45] bg-transparent text-[22px] leading-none text-[#FFBD45] active:scale-[0.94]"
            >
              ×
            </button>
          </div>

          <div className="px-[15px] py-[18px]">
            <small className="mb-[5px] block text-[10px] text-[#B8C0CC]">
              Name
            </small>

            <strong className="block text-[15px] font-bold text-[#FFF8F0]">
              Siddiqui Taha
            </strong>

            <p className="mt-[5px] break-words text-[12px] text-[#B8C0CC]">
              siddiquitaha232@gmail.com
            </p>
          </div>
        </div>
      )}
    </>
  );
}

export default Sidebar;
