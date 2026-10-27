import owlsLogo from "../../assets/owlsLogo.png";

function ChefHeader({ navigate, setShowNotifications, day, date, time }) {
  return (
    <>
      <header className="mx-auto mb-5 flex w-full max-w-[900px] min-w-0 items-center gap-2 sm:mb-6 sm:gap-3">
        <button
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#FFBD45] bg-transparent text-[21px] text-[#FFBD45] sm:h-10 sm:w-10"
          onClick={() => navigate("/")}
        >
          ←
        </button>
        <div className="min-w-0">
          <p className="m-0 mb-1 flex flex-wrap items-center gap-2 text-[11px] font-extrabold tracking-[1.5px] text-[#FFBD45] sm:text-xs sm:tracking-[2px]">
            CHEF PORTAL
            <img src={owlsLogo} alt="Owl’s Cafe logo" className="h-8 w-8 object-contain sm:h-10 sm:w-10" />
          </p>

          <h1 className="m-0 break-words text-xl text-[#FFF8F0] sm:text-2xl md:text-[29px]">
            Chef Dashboard
          </h1>
        </div>
      </header>

      {/* =================================
          SEND NOTIFICATION
      ================================= */}

      <button
        className="mx-auto mb-4 flex h-auto min-h-[58px] w-full max-w-[900px] cursor-pointer items-center gap-3 rounded-2xl border border-[#293647] bg-[#111D2C] px-3 py-3 text-left font-[inherit] text-sm font-bold text-[#FFF8F0] transition-all duration-200 hover:-translate-y-px hover:border-[#FFBD45] hover:bg-[#152337] sm:mb-5 sm:gap-3 sm:px-5 sm:text-[15px]"
        onClick={() => setShowNotifications(true)}
      >
        <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full bg-[#172538] text-[19px] max-[700px]:h-[34px] max-[700px]:w-[34px] max-[700px]:text-[17px]">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5 text-[#FFBD45]">
            <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </span>

        <span className="flex-1 text-left">Send Notification to Customers</span>

        <span className="text-[22px] font-medium text-[#FFBD45] transition-transform duration-200">
          →
        </span>
      </button>

      {/* =================================
          DATE & TIME
      ================================= */}

      <section className="mx-auto mb-7 box-border w-full max-w-[900px] rounded-2xl border border-[#293647] bg-[#111D2C] p-5 text-center max-[700px]:p-[18px]">
        <p className="mb-[5px] text-[15px] font-bold text-[#FFBD45]">{day}</p>

        <h2 className="m-0 text-[21px] text-[#FFF8F0] max-[700px]:text-[18px]">
          {date}
        </h2>

        <p className="mt-2 text-[17px] font-semibold text-[#B8C0CC] max-[700px]:text-[16px]">
          {time}
        </p>
      </section>

      <button
        className="mx-auto mb-5 block box-border min-h-[58px] w-full max-w-[900px] cursor-pointer rounded-2xl border border-[#293647] bg-[#111D2C] p-4 text-center text-sm text-[#FFF8F0] transition hover:border-[#FFBD45] sm:mb-7 sm:p-5 sm:text-base"
        onClick={() =>
          navigate("/create-order", {
            state: { role: "chef" },
          })
        }
      >
        + Create Order
      </button>
    </>
  );
}

export default ChefHeader;
