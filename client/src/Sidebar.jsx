import { useEffect, useState } from "react";
import owlsLogo from "./assets/owlsLogo.png";

function Sidebar() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activePage, setActivePage] = useState(null);

  // =================================
  // INSTALL APP
  // =================================

  const [installPrompt, setInstallPrompt] = useState(null);

  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault();

      setInstallPrompt(event);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    // Check if app is already installed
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
    };
  }, []);

  // =================================
  // INSTALL FUNCTION
  // =================================

  const handleInstallApp = async () => {
    // Android / Chrome install prompt
    if (installPrompt) {
      installPrompt.prompt();

      const { outcome } = await installPrompt.userChoice;

      if (outcome === "accepted") {
        setIsInstalled(true);
      }

      setInstallPrompt(null);

      return;
    }

    // Browser does not provide install prompt
    alert(
      "To install Owl's Cafe, open your browser menu and select 'Add to Home Screen' or 'Install App'.",
    );
  };

  // =================================
  // CLOSE SIDEBAR
  // =================================

  const closeSidebar = () => {
    setSidebarOpen(false);
    setActivePage(null);
  };

  return (
    <>
      {/* =================================
          HAMBURGER BUTTON
      ================================= */}

      <button
         className="fixed top-[18px] right-[18px] w-[44px] h-[44px] border border-[#E9C06E] rounded-full bg-[#302219] text-[#E9C06E] text-[24px] leading-none flex items-center justify-center cursor-pointer z-[9990] shadow-[0_5px_18px_rgba(0,0,0,0.35)]"
        onClick={() => setSidebarOpen(true)}
        aria-label="Open menu"
      >
        ☰
      </button>

      {/* =================================
          OVERLAY
      ================================= */}

      {sidebarOpen && (
        <div className="fixed inset-0 z-[9995] bg-[rgba(0,0,0,0.65)]"
         onClick={closeSidebar} />
      )}

      {/* =================================
          SIDEBAR
      ================================= */}

      <aside
        className={`fixed top-0 right-0 z-[10000] flex h-screen w-[300px] max-w-[85vw] flex-col border-l border-[#765333] bg-[#211813] shadow-[-10px_0_35px_rgba(0,0,0,0.45)] [transition:transform_0.28s_ease] ${sidebarOpen ? "translate-x-0" : "translate-x-full"} max-[480px]:w-[300px]`}
      >
        {/* HEADER */}

        <div className="flex min-h-[75px] items-center   justify-between gap-[10px] border-b border-[#765333] bg-[#302219] px-[15px] py-[10px]">
          <div className="flex items-center gap-[5px]">
            <span className="text-[28px] ">
              <img  
              src={owlsLogo} alt="Owl's Cafe" />
            </span>

            <div>
              <h2 className="text-[18px] font-extrabold text-[#E9C06E]">Owl's Cafe</h2>

              <small className="mt-[2px] block text-[10px] text-[#A58D70]">Customer Portal</small>
            </div>
          </div>

          <button
            className="h-[38px] w-[38px] shrink-0 cursor-pointer rounded-full border border-[#E9C06E] bg-transparent text-[25px] text-[#E9C06E] active:scale-[0.94]"
            onClick={closeSidebar}
            aria-label="Close menu"
          >
            ×
          </button>
        </div>

        {/* =================================
            INSTALL APP
            AFTER TITLE / BEFORE CONTENT
        ================================= */}

        {!isInstalled && (
          <div className="px-[15px] pb-[5px] pt-[12px]">
            <button className="flex min-h-[58px] w-full cursor-pointer items-center gap-[10px] rounded-[10px] border border-[#E9C06E] bg-[#302219] px-[11px] py-[9px] text-left text-[#f5e6c8] active:scale-[0.98]" onClick={handleInstallApp}>
              <span className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-[#C99A50] text-[17px] text-[#211813]">📲</span>

              <div>
                <strong className="block text-[13px] text-[#E9C06E]">Install App</strong>

                <small className="mt-[3px] block text-[10px] leading-[1.3] text-[#B9A58A]">Add Owl's Cafe to your home screen</small>
              </div>

              <span className="shrink-0 text-[19px] text-[#E9C06E]">→</span>
            </button>
          </div>
        )}

        {/* =================================
            SIDEBAR CONTENT
        ================================= */}

       <div className="flex-1 overflow-y-auto [scrollbar-width:thin] [scrollbar-color:#C99B52_#211813] px-[15px] pb-[5px] pt-[10px] text-center">
          {/* ABOUT */}

          <section className="mb-[20px] border-b border-[#493321] pb-[20px] last:border-b-0">
            <h3 className="mb-[8px] text-[14px] font-extrabold text-[#E9C06E]">Owl's Cafe</h3>

            <p className="text-[12px] leading-[1.6] text-[#D9C09A]">
              Delicious food, refreshing drinks and a cozy place to enjoy great
              moments.
            </p>
          </section>

          {/* ADDRESS */}

          <section className="mb-[20px] border-b border-[#493321] pb-[20px] last:border-b-0">
            <h3 className="mb-[8px] text-[14px] font-extrabold text-[#E9C06E]">📍 Address</h3>

            <p className="text-[12px] leading-[1.6] text-[#D9C09A]">Beside Bluestar Dhaba, Padegaon Aurangabad 431001</p>

            <a
              href="https://maps.app.goo.gl/hUerRDvyJSM76vaP6"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#E9C06E] decoration-n  text-sm"
            >
              Direction
            </a>
          </section>

          {/* CONTACTS */}

          <section className="mb-[20px] border-b border-[#493321] pb-[20px] last:border-b-0">
            <h3 className="mb-[8px] text-[14px] font-extrabold text-[#E9C06E]">☕ Contacts</h3>

            <p className="text-[12px] leading-[1.6] text-[#D9C09A]">📞 91 8055298080</p>
          </section>

          {/* DEVELOPER */}

          <section className="mb-[20px] border-b border-[#493321] pb-[20px] last:border-b-0">
            <h3 className="mb-[8px] text-[14px] font-extrabold text-[#E9C06E]">👨‍💻 Developer</h3>

            <p className="text-[12px] leading-[1.6] text-[#D9C09A]">Website design & development by</p>

            <button
              className="border-none bg-none p-0 text-[#F5E6C8] cursor-pointer text-sm hover:text-[#E9C06E]"
              onClick={() => setActivePage("developer")}
            >
              <strong className="cursor-pointer text-[#F5E6C8] hover:text-[#E9C06E]">Taha</strong>

            </button>
          </section>

          {/* LEGAL */}

          <section className="mb-[20px] border-b border-[#493321] pb-[20px] last:border-b-0">
            <h3 className="mb-[8px] text-[14px] font-extrabold text-[#E9C06E]">Legal</h3>

            <button
              className="flex min-h-[42px] w-full cursor-pointer items-center justify-between border-0 bg-transparent py-[8px] text-left text-[13px] text-[#F5E6C8] hover:text-[#E9C06E]"
              onClick={() => setActivePage("privacy")}
            >
              Privacy Policy
              <span className="text-[18px] text-[#E9C06E]">→</span>
            </button>

            <button
              className="flex min-h-[42px] w-full cursor-pointer items-center justify-between border-0 bg-transparent py-[8px] text-left text-[13px] text-[#F5E6C8] hover:text-[#E9C06E]"
              onClick={() => setActivePage("terms")}
            >
              Terms & Conditions
              <span className="text-[18px] text-[#E9C06E]">→</span>
            </button>
          </section>
        </div>

        {/* =================================
            FOOTER BOTTOM
        ================================= */}

        <div className="border-t border-[#765333] bg-[#302219] px-[15px] pb-[18px] pt-[14px] text-center">
          <p className="text-[10px] leading-[1.6] text-[#A58D70]">© 2025 Owl's Cafe</p>

          <p className="text-[10px] leading-[1.6] text-[#A58D70]">All rights reserved.</p>
        </div>
      </aside>

      {/* =================================
          PRIVACY POLICY
      ================================= */}

      {activePage === "privacy" && (
        <div className="fixed right-0 top-0 z-[10010] flex h-screen w-[300px] max-w-[85vw] flex-col bg-[#211813] shadow-[-10px_0_35px_rgba(0,0,0,0.45)] max-[480px]:w-[300px]">
          <div className="flex min-h-[75px] items-center gap-[12px] border-b border-[#765333] bg-[#302219] px-[15px] py-[12px]">
            <button className="h-[38px] w-[38px] cursor-pointer rounded-full border border-[#E9C06E] bg-transparent text-[21px] text-[#E9C06E]" onClick={() => setActivePage(null)}>←</button>

            <h2 className="text-[#E9C06E] text-xl cursor-pointer"
            >Privacy Policy</h2>
          </div>

          <div className="flex-1 overflow-y-auto px-[16px] pb-[30px] pt-[20px]">
            <p className="text-[12px] leading-[1.7] text-[#D9C09A]">
              Owl's Cafe respects your privacy. This website is designed to
              provide information about our cafe, menu, food items, events and
              services.
            </p>

            <h3 className="mt-[20px] mb-[7px] text-[14px] text-[#E9C06E]">Information We Receive</h3>

            <p className="text-[12px] leading-[1.7] text-[#D9C09A]">
              We may receive information that you voluntarily provide when
              making an enquiry, placing an order or requesting an event
              booking.
            </p>

            <h3 className="mt-[20px] mb-[7px] text-[14px] text-[#E9C06E]">Orders & Event Bookings</h3>

            <p className="text-[12px] leading-[1.7] text-[#D9C09A]">
              Information provided for food orders or event bookings may be used
              to process your request and provide the requested service.
            </p>

            <h3 className="mt-[20px] mb-[7px] text-[14px] text-[#E9C06E]">Cookies & Local Storage</h3>

            <p className="text-[12px] leading-[1.7] text-[#D9C09A]">
              Our website may use basic browser technologies required for the
              functionality of the application.
            </p>

            <h3 className="mt-[20px] mb-[7px] text-[14px] text-[#E9C06E]">Contact</h3>

            <p className="text-[12px] leading-[1.7] text-[#D9C09A]">For questions regarding privacy, please contact Owl's Cafe.</p>
          </div>
        </div>
      )}

      {/* =================================
          TERMS & CONDITIONS
      ================================= */}

      {activePage === "terms" && (
        <div className="fixed right-0 top-0 z-[10010] flex h-screen w-[300px] max-w-[85vw] flex-col bg-[#211813] shadow-[-10px_0_35px_rgba(0,0,0,0.45)] max-[480px]:w-[300px]">
          <div className="flex min-h-[75px] items-center gap-[12px] border-b border-[#765333] bg-[#302219] px-[15px] py-[12px]">
            <button className="h-[38px] w-[38px] cursor-pointer rounded-full border border-[#E9C06E] bg-transparent text-[21px] text-[#E9C06E]" onClick={() => setActivePage(null)}>←</button>

            <h2 className="text-[#E9C06E] text-xl cursor-pointer"
            >Terms & Conditions</h2>
          </div>

          <div className="flex-1 overflow-y-auto px-[16px] pb-[30px] pt-[20px]">
            <h3 className="mt-0 mb-[7px] text-[14px] text-[#E9C06E]">Use of Website</h3>

            <p className="text-[12px] leading-[1.7] text-[#D9C09A]">
              By using the Owl's Cafe website, you agree to use the service
              responsibly and provide accurate information when required.
            </p>

            <h3 className="mt-[20px] mb-[7px] text-[14px] text-[#E9C06E]">Food Orders</h3>

            <p className="text-[12px] leading-[1.7] text-[#D9C09A]">
              Food orders submitted through the customer portal are subject to
              availability and confirmation by Owl's Cafe.
            </p>

            <h3 className="mt-[20px] mb-[7px] text-[14px] text-[#E9C06E]">Event Bookings</h3>

            <p className="text-[12px] leading-[1.7] text-[#D9C09A]">
              Event booking requests are not considered confirmed until they
              have been reviewed and approved by Owl's Cafe.
            </p>

            <h3 className="mt-[20px] mb-[7px] text-[14px] text-[#E9C06E]">Estimated Amount</h3>

            <p className="text-[12px] leading-[1.7] text-[#D9C09A]">
              Amounts displayed during event booking are estimates. The final
              amount may change after confirmation.
            </p>

            <h3 className="mt-[20px] mb-[7px] text-[14px] text-[#E9C06E]">Contact</h3>

            <p className="text-[12px] leading-[1.7] text-[#D9C09A]">For questions about these terms, please contact Owl's Cafe.</p>
          </div>
        </div>
      )}

      {/* =================================
    DEVELOPER PROFILE
================================= */}

      {activePage === "developer" && (
        <div className="fixed right-[25px] top-1/2 z-[10020] w-[280px] max-w-[calc(100vw-40px)] -translate-y-1/2 overflow-hidden rounded-[14px] border border-[#E9C06E] bg-[#302219] shadow-[0_15px_45px_rgba(0,0,0,0.55)] max-[480px]:right-[20px] max-[480px]:w-[270px]">
          {/* HEADER */}

          <div className="flex min-h-[65px] items-center justify-between border-b border-[#765333] bg-[#493321] px-[13px] py-[10px]">
            <div className="flex items-center gap-[10px]">
              <span className="flex h-[40px] w-[40px] items-center justify-center rounded-full bg-[#E9C06E] text-[19px]">👨‍💻</span>

              <div>
                <h2 className="m-0 text-[17px] font-extrabold text-[#E9C06E]">Taha</h2>

                <small className="mt-[2px] block text-[10px] text-[#B9A58A]">Developer</small>
              </div>
            </div>

            <button
              onClick={() => setActivePage(null)}
              aria-label="Close developer profile"
              className="flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-full border border-[#E9C06E] bg-transparent text-[22px] leading-none text-[#E9C06E] active:scale-[0.94]"
            >
              ×
            </button>
          </div>

          {/* CONTENT */}

          <div className="px-[15px] py-[18px] max-[480px]:px-[14px] max-[480px]:py-[16px]">
            <div className="py-[4px]">
              <div>
                <small className="mb-[5px] block text-[10px] text-[#B9A58A]">Name</small>

                <strong className="block text-[15px] font-bold text-[#f5e6c8] max-[480px]:text-[14px]">Siddiqui Taha</strong>
                <p className="mt-[5px] break-words text-[12px] text-[#D9C09A] max-[480px]:text-[11px]">siddiquitaha232@gmail.com</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Sidebar;
