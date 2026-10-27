function OrderNotification({ notification, onClose }) {
  if (!notification) {
    return null;
  }

  return (
    <div className="fixed left-1/2 top-3 z-[999999] box-border flex w-[calc(100%-24px)] max-w-[360px] -translate-x-1/2 items-center gap-2 rounded-xl border border-[#E8D7C3] bg-[#FFFDF9] px-3 py-2 shadow-[0_4px_16px_rgba(59,33,21,0.12)]">
      
      {/* Notification Icon */}
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F3E4D2] text-base">
        🔔
      </div>

      {/* Notification Content */}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <strong className="text-sm font-semibold leading-tight text-[#3B2115]">
          {notification.title}
        </strong>

        <span className="break-words text-xs leading-snug text-[#806B5D]">
          {notification.message}
        </span>
      </div>

      {/* Close Button */}
      <button
        type="button"
        className="shrink-0 cursor-pointer border-0 bg-transparent p-1 text-xl leading-none text-[#806B5D] hover:text-[#963D12]"
        onClick={onClose}
        aria-label="Close notification"
      >
        ×
      </button>
    </div>
  );
}

export default OrderNotification;