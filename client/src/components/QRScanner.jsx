import { useEffect, useRef } from "react";
import {
  Html5Qrcode,
  Html5QrcodeScannerState,
} from "html5-qrcode";

function QRScanner({ onScanSuccess, onClose }) {
  const scannerRef = useRef(null);
  const scannedRef = useRef(false);
  const cancelledRef = useRef(false);

  useEffect(() => {
    const scanner = new Html5Qrcode("qr-reader");

    scannerRef.current = scanner;
    scannedRef.current = false;
    cancelledRef.current = false;

    const startScanner = async () => {
      try {
        await scanner.start(
          { facingMode: "environment" },
          {
            fps: 10,
            qrbox: {
              width: 250,
              height: 250,
            },
          },
          (decodedText) => {
            if (
              cancelledRef.current ||
              scannedRef.current
            ) {
              return;
            }

            scannedRef.current = true;
            onScanSuccess(decodedText);
          },
          () => {
            // Ignore unsuccessful scan attempts
          }
        );

        if (cancelledRef.current) {
          await stopScanner(scanner);
        }
      } catch (error) {
        if (!cancelledRef.current) {
          console.error(
            "Unable to start QR scanner:",
            error
          );
        }
      }
    };

    startScanner();

    return () => {
      cancelledRef.current = true;
      stopScanner(scanner);
    };
  }, [onScanSuccess]);

  const stopScanner = async (scanner) => {
    try {
      const state = scanner.getState();

      if (
        state === Html5QrcodeScannerState.SCANNING ||
        state === Html5QrcodeScannerState.PAUSED
      ) {
        await scanner.stop();
      }

      scanner.clear();
    } catch (error) {
      console.log("Scanner cleanup:", error.message);
    }
  };

  const handleClose = async () => {
    cancelledRef.current = true;

    if (scannerRef.current) {
      await stopScanner(scannerRef.current);
      scannerRef.current = null;
    }

    onClose();
  };

  return (
    <div className="min-h-screen w-full bg-[#FAF3E8] text-[#3B2115] flex items-center justify-center px-4 py-8 sm:px-6">

      {/* Centered scanner card */}
      <div className="w-full max-w-[480px] rounded-[24px] border border-[#F3E4D2] bg-[#FFFDF9] p-5 shadow-[0_20px_60px_rgba(0,0,0,0.35)] sm:p-8">

        {/* Header */}
        <div className="mb-6 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close QR scanner"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E8D7C3] bg-[#FAF3E8] text-2xl text-[#B95018] transition hover:bg-[#F3E4D2] active:scale-95"
          >
            ←
          </button>

          <h2 className="text-xl font-bold text-[#B95018] sm:text-2xl">
            Scan Huts QR
          </h2>
        </div>

        {/* Description */}
        <p className="mb-6 text-center text-sm leading-6 text-[#806B5D] sm:text-base">
          Scan the QR code placed on your hut to continue.
        </p>

        {/* Scanner */}
        <div className="rounded-2xl border border-[#F3E4D2] bg-[#FAF3E8] p-3 sm:p-4">

          <div
            id="qr-reader"
            className="
              mx-auto w-full max-w-[400px] overflow-hidden rounded-xl
              [&_video]:!w-full
              [&_video]:!rounded-xl
              [&_canvas]:!rounded-xl
              [&_#qr-reader__scan_region]:!overflow-hidden
              [&_#qr-reader__scan_region]:!rounded-xl
              [&_#qr-reader__dashboard]:!mt-3
              [&_#qr-reader__dashboard_section]:!text-[#806B5D]
              [&_#qr-reader__dashboard_section_csr]:!text-center
              [&_button]:!rounded-lg
              [&_button]:!border-0
              [&_button]:!bg-[#B95018]
              [&_button]:!px-4
              [&_button]:!py-2.5
              [&_button]:!font-semibold
              [&_button]:!text-[#FAF3E8]
              [&_button]:!cursor-pointer
              [&_select]:!rounded-lg
              [&_select]:!border
              [&_select]:!border-[#E8D7C3]
              [&_select]:!bg-[#FFFDF9]
              [&_select]:!p-2
              [&_select]:!text-[#3B2115]
              [&_a]:!text-[#B95018]
            "
          />

        </div>

        {/* Helper text */}
        <div className="mt-5 rounded-xl border border-dashed border-[#E8D7C3] bg-[#FAF3E8] px-4 py-3">
          <p className="text-center text-sm leading-6 text-[#806B5D]">
            Position the QR code inside the scanning frame.
            Keep your camera steady for faster scanning.
          </p>
        </div>

        {/* Stop button */}
        <button
          type="button"
          onClick={handleClose}
          className="mt-6 w-full rounded-xl bg-[#B95018] px-5 py-3.5 font-bold text-[#FAF3E8] transition hover:bg-[#B95018] active:scale-[0.98]"
        >
          Stop Scanning
        </button>

      </div>
    </div>
  );
}

export default QRScanner;