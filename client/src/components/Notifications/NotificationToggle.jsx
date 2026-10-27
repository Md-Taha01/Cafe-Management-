import { useEffect, useState } from "react";

import {
  getNotificationPreference,
  setNotificationPreference,
  requestNotificationPermission,
  registerNotificationServiceWorker,
  subscribeToPush,
  unsubscribeFromPush,
} from "./NotificationService";

function NotificationToggle() {
  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    const isSupported =
      "Notification" in window &&
      "serviceWorker" in navigator &&
      "PushManager" in window;

    setSupported(isSupported);

    if (!isSupported) return;

    setEnabled(
      getNotificationPreference() &&
        Notification.permission === "granted"
    );
  }, []);

  const handleToggle = async () => {
    if (loading) return;

    setLoading(true);

    try {
      if (enabled) {
        await unsubscribeFromPush();
        setEnabled(false);
        return;
      }

      if (!supported) {
        throw new Error(
          "Push notifications are not supported by this browser."
        );
      }

      const permission = await requestNotificationPermission();

      if (permission !== "granted") {
        throw new Error(
          "Please allow notifications in your browser settings."
        );
      }

      await registerNotificationServiceWorker();
      await subscribeToPush();

      setNotificationPreference(true);
      setEnabled(true);

      const registration = await navigator.serviceWorker.ready;

      await registration.showNotification("Owl's Cafe 🦉", {
        body: "Notifications are now enabled!",
        tag: "owls-notification-enabled",
        silent: false,
      });
    } catch (error) {
      console.error("Notification enable error:", error);

      setNotificationPreference(false);
      setEnabled(false);

      alert(error.message || "Failed to enable notifications.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full rounded-xl border border-[#E8D7C3] bg-[#FFFDF9] p-2 shadow-[0_3px_12px_rgba(59,33,21,0.08)] sm:max-w-[350px]">
      <div className="flex items-center justify-between gap-2">
        {/* ICON */}
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F3E4D2] text-base">
          🔔
        </div>

        {/* TEXT */}
        <div className="min-w-0 flex-1 text-left">
          <strong className="block text-sm font-semibold leading-tight text-[#3B2115]">
            Enable Notifications
          </strong>

          <small className="mt-1 block text-xs leading-tight text-[#806B5D]">
            {loading
              ? "Setting up notifications..."
              : enabled
                ? "Notifications enabled"
                : "Get Owl's updates"}
          </small>
        </div>

        {/* TOGGLE */}
        <button
          type="button"
          onClick={handleToggle}
          disabled={loading || !supported}
          aria-label={
            enabled
              ? "Disable notifications"
              : "Enable notifications"
          }
          aria-pressed={enabled}
          className={`relative h-5 w-9 shrink-0 cursor-pointer rounded-full border transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${
            enabled
              ? "border-[#B95018] bg-[#B95018]"
              : "border-[#E8D7C3] bg-[#F3E4D2]"
          }`}
        >
          <span
            className={`absolute top-[2px] h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-all duration-200 ${
              enabled ? "left-[17px]" : "left-[2px]"
            }`}
          />
        </button>
      </div>
    </div>
  );
}

export default NotificationToggle;