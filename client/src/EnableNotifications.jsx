import { useEffect, useState } from "react";

const API_URL = (
  import.meta.env.VITE_API_URL || "https://cafe-management-of7x.onrender.com"
).replace(/\/+$/, "");

const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY || "";

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map((character) => character.charCodeAt(0)));
}

export default function EnableNotifications() {
  const [supported, setSupported] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function prepareServiceWorker() {
      const isSupported =
        "serviceWorker" in navigator &&
        "PushManager" in window &&
        "Notification" in window;

      if (!isSupported) {
        if (!cancelled) setSupported(false);
        return;
      }

      setSupported(true);

      try {
        const registration = await navigator.serviceWorker.register("/sw.js");
        const subscription = await registration.pushManager.getSubscription();

        if (!cancelled && subscription) setEnabled(true);
      } catch (error) {
        console.error("Service worker registration failed:", error);
        if (!cancelled) {
          setMessage("Notifications could not be initialized in this browser.");
        }
      }
    }

    prepareServiceWorker();

    return () => {
      cancelled = true;
    };
  }, []);

  const enableNotifications = async () => {
    if (!VAPID_PUBLIC_KEY) {
      setMessage("Push notifications are not configured yet. Set VITE_VAPID_PUBLIC_KEY in the customer frontend environment.");
      return;
    }

    if (!("Notification" in window)) {
      setMessage("This browser does not support notifications.");
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      const permission =
        Notification.permission === "default"
          ? await Notification.requestPermission()
          : Notification.permission;

      if (permission !== "granted") {
        setMessage(
          permission === "denied"
            ? "Notifications are blocked in browser settings."
            : "Please allow notifications to enable them."
        );
        return;
      }

      const registration = await navigator.serviceWorker.ready;

      let subscription = await registration.pushManager.getSubscription();

      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
        });
      }

      const response = await fetch(`${API_URL}/api/notifications/push-subscription`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(subscription),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok || result.success === false) {
        throw new Error(result.message || "Could not save notification subscription.");
      }

      setEnabled(true);
      setMessage("Notifications enabled for this device.");
    } catch (error) {
      console.error("Enable notifications error:", error);
      setMessage(error.message || "Could not enable notifications.");
    } finally {
      setBusy(false);
    }
  };

  if (!supported) return null;

  return (
    <div className="fixed bottom-4 right-1 z-[1200] flex max-w-[calc(100vw-2rem)] flex-col items-end gap-2">
      {/* {message && (
        <p
          role="status"
          className="max-w-xs rounded-xl border border-[#293647] bg-[#111D2C] px-3 py-2 text-xs text-[#FFF8F0] shadow-lg"
        >
          {message}
        </p>
      )} */}

      <button
        type="button"
        onClick={enableNotifications}
        disabled={busy || enabled}
        className="rounded-full border border-[#293647] bg-[#FFBD45] px-4 py-3 text-sm font-bold text-[#20170B] shadow-lg transition hover:bg-[#FFD27A] disabled:cursor-default disabled:opacity-80"
      >
        {busy
          ? "Enabling..."
          : enabled
            ? "🔔 On"
            : "🔔 Off"}
      </button>
    </div>
  );
}
