import { useNavigate } from "react-router-dom";
import owlsLogo from "../assets/owlsLogo.png";

export default function PortalNavbar({
  portalName = "CHEF PORTAL",
  onMenuClick,
  onBackClick,
}) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBackClick) {
      onBackClick();
      return;
    }

    navigate(-1);
  };

  return (
    <header className="relative z-20 mx-auto grid min-h-[115px] w-full max-w-[1200px] grid-cols-[48px_minmax(0,1fr)_auto_48px] items-center gap-2 border-b-2 border-[#293647] bg-[#080F1A] px-3 py-4 sm:min-h-[160px] sm:grid-cols-[75px_minmax(0,1fr)_auto_75px] sm:gap-5 sm:px-6 sm:py-5 lg:min-h-[220px] lg:grid-cols-[100px_minmax(0,1fr)_auto_100px] lg:gap-9 lg:px-10 lg:py-6">
      {/* Back button */}
      <button
        type="button"
        onClick={handleBack}
        aria-label="Go back"
        className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#FFBD45] bg-transparent text-3xl leading-none text-[#FFBD45] transition hover:bg-[#FFBD45]/10 hover:-translate-x-0.5 sm:h-[75px] sm:w-[75px] sm:text-4xl lg:h-[100px] lg:w-[100px] lg:text-5xl"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-6 w-6 sm:h-8 sm:w-8"><path d="M19 12H5m0 0 7-7m-7 7 7 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>

      {/* Owl's Cafe logo */}
      <div className="flex min-w-0 items-center justify-start">
        <img
          src={owlsLogo}
          alt="Owl's Cafe"
          className="block h-20 w-full max-w-[105px] object-contain sm:h-[125px] sm:max-w-[140px] lg:h-40 lg:max-w-[180px]"
        />
      </div>

      {/* Portal label */}
      <div className="flex min-h-[45px] min-w-0 items-center justify-center whitespace-nowrap rounded-full border-2 border-[#FFBD45] bg-transparent px-3 py-2 text-center text-[11px] font-bold text-[#FFBD45] sm:min-h-[70px] sm:min-w-[135px] sm:px-5 sm:py-3 sm:text-2xl lg:min-h-[90px] lg:min-w-[165px] lg:px-7 lg:py-4 lg:text-[32px]">
        {portalName}
      </div>

      {/* Hamburger menu */}
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open menu"
        className="flex h-12 w-12 flex-col items-center justify-center gap-[5px] rounded-full border-2 border-[#FFBD45] bg-transparent transition hover:bg-[#FFBD45]/10 sm:h-[75px] sm:w-[75px] sm:gap-[7px] lg:h-[110px] lg:w-[110px] lg:gap-[10px]"
      >
        <span className="block h-[3px] w-[23px] bg-[#FFBD45] transition-all hover:w-[26px] sm:h-1 sm:w-8 lg:h-[5px] lg:w-[42px]" />
        <span className="block h-[3px] w-[23px] bg-[#FFBD45] transition-all hover:w-[26px] sm:h-1 sm:w-8 lg:h-[5px] lg:w-[42px]" />
        <span className="block h-[3px] w-[23px] bg-[#FFBD45] transition-all hover:w-[26px] sm:h-1 sm:w-8 lg:h-[5px] lg:w-[42px]" />
      </button>
    </header>
  );
}
