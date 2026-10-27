import NotificationPanel from "../NotificationPanel";
import PaymentModal from "../PaymentModal";

function ChefModals({ showNotifications, setShowNotifications, showPaymentModal, selectedPaymentOrder, handleClosePayment, handlePaymentSaved }) {
  return (
    <>
      {showNotifications && (
        <NotificationPanel onClose={() => setShowNotifications(false)} />
      )}

      {/* =================================
          PAYMENT MODAL
      ================================= */}

      {showPaymentModal && selectedPaymentOrder && (
        <PaymentModal
          order={selectedPaymentOrder}
          onClose={handleClosePayment}
          onPaymentSaved={handlePaymentSaved}
        />
      )}
    </>
  );
}

export default ChefModals;
