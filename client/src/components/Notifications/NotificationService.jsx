// ============================================
// OWL'S CAFE — NOTIFICATION SERVICE
// No notification history or records
// ============================================

const API_URL = "https://cafe-management-of7x.onrender.com";

// ============================================
// NOTIFICATION PREFERENCE
// ============================================

const NOTIFICATION_PREFERENCE_KEY = "owls_cafe_notifications_enabled";

export const getNotificationPreference = () => {
  return localStorage.getItem(NOTIFICATION_PREFERENCE_KEY) === "true";
};

export const setNotificationPreference = (enabled) => {
  localStorage.setItem(NOTIFICATION_PREFERENCE_KEY, String(enabled));
};

// ============================================
// REQUEST BROWSER PERMISSION
// ============================================

export const requestNotificationPermission = async () => {
  if (!("Notification" in window)) {
    return "denied";
  }

  if (Notification.permission === "granted") {
    return "granted";
  }

  if (Notification.permission === "denied") {
    return "denied";
  }

  try {
    return await Notification.requestPermission();
  } catch (error) {
    console.error("Notification permission error:", error);

    return "denied";
  }
};

// ============================================
// REGISTER SERVICE WORKER
// ============================================

export const registerNotificationServiceWorker = async () => {
  if (!("serviceWorker" in navigator)) {
    throw new Error("Service workers are not supported.");
  }

  try {
    await navigator.serviceWorker.register("/sw.js");

    // Wait for an active service worker.
    const registration = await navigator.serviceWorker.ready;

    if (!registration.active) {
      throw new Error("Service worker is not active.");
    }

    console.log("Notification service worker is active.");

    return registration;
  } catch (error) {
    console.error("Service worker registration failed:", error);

    throw error;
  }
};

// ============================================
// CONVERT VAPID KEY
// ============================================

const urlBase64ToUint8Array = (base64String) => {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);

  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");

  const rawData = window.atob(base64);

  return Uint8Array.from(
    Array.from(rawData, (character) => character.charCodeAt(0)),
  );
};

// ============================================
// SUBSCRIBE TO WEB PUSH
// ============================================

export const subscribeToPush = async () => {
  if (!("PushManager" in window)) {
    throw new Error("Push notifications are not supported.");
  }

  if (Notification.permission !== "granted") {
    throw new Error("Please allow browser notifications first.");
  }

  const publicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY;

  console.log("VAPID public key exists:", Boolean(publicKey));
  console.log("VAPID public key length:", publicKey?.length);

  if (!publicKey) {
    throw new Error(
      "VAPID public key is missing. Configure VITE_VAPID_PUBLIC_KEY in your client .env file.",
    );
  }

  // Ensure the worker is active.
  const registration = await registerNotificationServiceWorker();

  // Reuse an existing subscription if possible.
  let subscription = await registration.pushManager.getSubscription();

  if (subscription) {
    const existingKey = subscription.options?.applicationServerKey;
    const expectedKey = urlBase64ToUint8Array(publicKey);

    const keysMatch =
      existingKey &&
      existingKey.byteLength === expectedKey.byteLength &&
      expectedKey.every((byte, index) => byte === existingKey[index]);

    if (!keysMatch) {
      await subscription.unsubscribe();
      subscription = null;
    }
  }

  if (!subscription) {
    try {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      });
    } catch (error) {
      console.error("Browser push subscription failed:", error);

      if (error.name === "AbortError") {
        throw new Error(
          "The browser push service rejected the subscription. Check your VAPID public key and try again.",
        );
      }

      throw error;
    }
  }

  // Save subscription in the backend.
  const response = await fetch(
    `${API_URL}/api/notifications/push-subscription`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(subscription.toJSON()),
    },
  );

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      result.message || "The backend could not save your push subscription.",
    );
  }

  console.log("Push subscription saved successfully.");

  return subscription;
};

// ============================================
// UNSUBSCRIBE FROM WEB PUSH
// ============================================

export const unsubscribeFromPush = async () => {
  if (!("serviceWorker" in navigator)) {
    setNotificationPreference(false);
    return;
  }

  try {
    const registration = await navigator.serviceWorker.getRegistration("/");

    if (registration) {
      const subscription = await registration.pushManager.getSubscription();

      if (subscription) {
        // Disable local push delivery.
        await subscription.unsubscribe();
      }
    }
  } catch (error) {
    console.error("Push unsubscribe error:", error);

    throw error;
  } finally {
    setNotificationPreference(false);
  }
};

// ============================================
// SHOW SYSTEM NOTIFICATION
// ============================================

export const showSystemNotification = async ({
  title,
  message,
  tag = "owls-cafe",
  url = "/",
}) => {
  if (!("Notification" in window) || Notification.permission !== "granted") {
    return;
  }

  if (!getNotificationPreference()) {
    return;
  }

  try {
    const registration = await navigator.serviceWorker.ready;

    await registration.showNotification(title || "Owl's Cafe", {
      body: message || "You have a new notification.",

      tag,

      renotify: true,

      data: { url },

      silent: false,
    });
  } catch (error) {
    console.error("System notification error:", error);
  }
};

// ============================================
// HANDLE INCOMING NOTIFICATION
// No notification history is saved
// ============================================

export const handleIncomingNotification = async ({
  title,
  message,
  type = "order",
  url = "/",
}) => {
  await showSystemNotification({
    title,
    message,
    tag: `owls-${type}`,
    url,
  });
};
