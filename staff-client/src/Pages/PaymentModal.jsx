import { useState } from "react";
import owlsUpiQr from "../assets/owls-upi-qr.png";

function PaymentModal({
  order,
  onClose,
  onPaymentSaved,
}) {
  // =================================
  // PAYMENT STATE
  // =================================

  const [paymentMode, setPaymentMode] = useState("");

  // =================================
  // SAVE PAYMENT
  // =================================

  const handleSavePayment = () => {
    // Payment mode is required
    if (!paymentMode) {
      alert("Please select the payment mode.");
      return;
    }

    /*
      IMPORTANT:
      Selecting Online does not confirm that
      the customer has actually paid.

      Staff must verify the payment before
      clicking Save Payment.
    */

    const confirmed = window.confirm(
      paymentMode === "online"
        ? "Have you verified that the customer's UPI payment was successfully received?"
        : "Have you received the customer's offline payment?"
    );

    if (!confirmed) {
      return;
    }

    /*
      Backend determines who received the payment.

      Chef token  → Chef
      Admin token → Admin
    */

    const paymentData = {
      paymentStatus: "received",

      paymentMode:
        paymentMode === "online"
          ? "Online"
          : "Offline",
    };

    /*
      Send payment information back
      to Chef.jsx / Admin.jsx.
    */

    onPaymentSaved(
      order.id,
      paymentData
    );
  };

  // =================================
  // RENDER
  // =================================

  return (
    <div className="fixed inset-0 z-[1600] flex items-center justify-center bg-[rgba(0,0,0,0.72)] p-5 box-border max-[600px]:p-3">

      <div className="box-border max-h-[90vh] w-full max-w-[480px] overflow-y-auto rounded-[18px] border border-[#293647] bg-[linear-gradient(180deg,#0D1725_0%,#0D1725_100%)] p-[22px] text-[#FFF8F0] shadow-[0_20px_60px_rgba(0,0,0,0.55)] [scrollbar-width:thin] [scrollbar-color:#293647_#0D1725] max-[600px]:max-h-[94vh] max-[600px]:rounded-[16px] max-[600px]:p-[18px]">

        {/* =================================
            HEADER
        ================================= */}

        <div className="flex items-start justify-between border-b border-[#293647] pb-[18px]">

          <div>

            <span className="text-[11px] font-extrabold tracking-[1.5px] text-[#FFBD45]">
              {order.isMerged
                ? "COMBINED BILL"
                : `ORDER #${order.id}`}
            </span>

            <h2 className="mt-[5px] text-[23px] text-[#FFF8F0]">
              Payment
            </h2>

          </div>

          <button
            type="button"
            className="h-[38px] w-[38px] cursor-pointer rounded-full border-none bg-[#111D2C] text-[25px] text-[#FFF8F0] hover:text-[#FFBD45]"
            onClick={onClose}
            aria-label="Close payment"
          >
            ×
          </button>

        </div>

        {/* =================================
            PAYMENT INFORMATION
        ================================= */}

        <div className="mt-5">

          <h3 className="mb-[10px] text-[14px] text-[#FFF8F0]">
            Payment Status
          </h3>

          <div className="grid gap-[9px]">

            <button
              type="button"
              className="min-h-12 cursor-pointer rounded-[10px] border border-[#FFBD45] bg-[#FFBD45] text-[13px] font-bold text-[#080F1A]"
            >
              ✓ Payment Received
            </button>

          </div>

        </div>

        {/* =================================
            PAYMENT MODE
        ================================= */}

        <div className="mt-5">

          <h3 className="mb-[10px] text-[14px] text-[#FFF8F0]">
            Payment Mode
          </h3>

          <div className="grid grid-cols-2 gap-[9px]">

            <button
              type="button"
              className={
                paymentMode === "online"
                  ? "min-h-12 cursor-pointer rounded-[10px] border border-[#FFBD45] bg-[#FFBD45] text-[13px] font-bold text-[#080F1A] transition duration-200 max-[600px]:min-h-[45px] max-[600px]:text-[12px]"
                  : "min-h-12 cursor-pointer rounded-[10px] border border-[#293647] bg-[#111D2C] text-[13px] font-bold text-[#B8C0CC] transition duration-200 hover:border-[#FFBD45] hover:text-[#FFF8F0] max-[600px]:min-h-[45px] max-[600px]:text-[12px]"
              }
              onClick={() => setPaymentMode("online")}
            >
              Online
            </button>

            <button
              type="button"
              className={
                paymentMode === "offline"
                  ? "min-h-12 cursor-pointer rounded-[10px] border border-[#FFBD45] bg-[#FFBD45] text-[13px] font-bold text-[#080F1A] transition duration-200 max-[600px]:min-h-[45px] max-[600px]:text-[12px]"
                  : "min-h-12 cursor-pointer rounded-[10px] border border-[#293647] bg-[#111D2C] text-[13px] font-bold text-[#B8C0CC] transition duration-200 hover:border-[#FFBD45] hover:text-[#FFF8F0] max-[600px]:min-h-[45px] max-[600px]:text-[12px]"
              }
              onClick={() => setPaymentMode("offline")}
            >
              Offline
            </button>

          </div>

        </div>

        {/* =================================
            UPI QR CODE
            DISPLAY ONLY FOR ONLINE PAYMENTS
        ================================= */}

        {paymentMode === "online" && (
          <div className="mt-5 rounded-[14px] border border-[#293647] bg-[#111D2C] p-4 text-center">

            <h3 className="mb-2 text-[16px] font-bold text-[#FFBD45]">
              Scan & Pay
            </h3>

            <p className="mb-4 text-[12px] text-[#B8C0CC]">
              Scan this QR code using your preferred UPI app.
            </p>

            <div className="mx-auto flex w-full max-w-[230px] items-center justify-center rounded-[12px] bg-white p-3">

              <img
                src={owlsUpiQr}
                alt="Owl's Cafe UPI payment QR code"
                className="h-auto w-full object-contain"
              />

            </div>

            <p className="mt-3 text-[12px] text-[#B8C0CC]">
              Amount to pay
            </p>

            <p className="mt-1 text-[24px] font-extrabold text-[#FFBD45]">
              ₹{Number(order.total || 0).toLocaleString("en-IN")}
            </p>

            <p className="mt-3 text-[11px] leading-5 text-[#B8C0CC]">
              Verify that the payment has reached your cafe account before saving it.
            </p>

          </div>
        )}

        {/* =================================
            COMBINED BILL INFORMATION
        ================================= */}

        {order.isMerged && (
          <div className="py-3 text-[14px] font-semibold">

            <div className="flex items-center justify-between">

              <span>
                Combined Bill
              </span>

              <strong>
                ₹{order.total}
              </strong>

            </div>

          </div>
        )}

        {/* =================================
            SUCCESSFUL ORDER PREVIEW
        ================================= */}

        <div className="mt-[25px] rounded-[14px] border border-[#293647] bg-[#111D2C] p-[17px]">

          <div className="flex items-center gap-[11px] border-b border-[#302d39] pb-[13px]">

            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[rgba(100,200,130,0.12)] font-extrabold text-[#7bd89a]">
              ✓
            </span>

            <div>

              <h3 className="m-0 text-[15px] text-[#7bd89a]">
                {order.isMerged
                  ? "Combined Orders"
                  : "Successful Order"}
              </h3>

              <small className="mt-[3px] block text-[11px] text-[#B8C0CC]">
                Huts {order.Huts}
                {" • "}

                {order.isMerged
                  ? "Multiple Orders"
                  : `Order #${order.id}`}
              </small>

            </div>

          </div>

          {/* FOOD ITEMS */}

          <div className="pt-[10px]">

            {order.items.map((item, index) => (

              <div
                className="flex justify-between py-[6px] text-[13px] text-[#FFF8F0]"
                key={index}
              >

                <span>
                  {item.name}
                </span>

                <strong className="text-[#B8C0CC]">
                  × {item.quantity}
                </strong>

              </div>

            ))}

          </div>

        </div>

        {/* =================================
            TOTAL
        ================================= */}

        <div className="mt-[15px] flex items-center justify-between border-t border-[rgba(255,255,255,0.1)] pt-3 text-[17px] font-bold">

          <span>
            Total Payment
          </span>

          <span>
            ₹{order.total}
          </span>

        </div>

        {/* =================================
            SAVE BUTTON
        ================================= */}

        <button
          className="mt-5 h-12 w-full cursor-pointer rounded-[11px] border-none bg-[#FFBD45] text-[14px] font-extrabold text-[#080F1A] transition duration-200 hover:-translate-y-px hover:bg-[#FFD27A]"
          onClick={handleSavePayment}
          type="button"
        >
          Save Payment
        </button>

      </div>

    </div>
  );
}

export default PaymentModal;