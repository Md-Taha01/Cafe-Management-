/* Workbox injectManifest placeholder: Vite replaces this during build. */
self.__WB_MANIFEST;

// ========================================
// OWL'S CAFE — NOTIFICATION SERVICE WORKER
// ========================================

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// ========================================
// SHOW SYSTEM NOTIFICATION
// ========================================

async function showOrderNotification(data) {
  const title = data.title || "Owl's Cafe";

  const options = {
    body: data.message || "You have a new notification.",
    icon: "/owls-logo.png",
    badge: "/owls-logo.png",
    tag: data.tag || `owls-${data.type || "general"}`,
    renotify: true,
    data: {
      url: data.url || "/",
    },
  };

  await self.registration.showNotification(title, options);
}

// ========================================
// RECEIVE PUSH FROM BACKEND
// ========================================

self.addEventListener("push", (event) => {
  let data = {
    title: "Owl's Cafe",
    message: "You have a new notification.",
    type: "general",
  };

  try {
    if (event.data) {
      data = event.data.json();
    }
  } catch (error) {
    console.error("Push notification parsing failed:", error);

    if (event.data) {
      data.message = event.data.text();
    }
  }

  event.waitUntil(showOrderNotification(data));
});

// ========================================
// OPEN PORTAL WHEN NOTIFICATION IS CLICKED
// ========================================

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const targetUrl = new URL(
    event.notification.data?.url || "/",
    self.location.origin
  ).href;

  event.waitUntil(
    self.clients.matchAll({
      type: "window",
      includeUncontrolled: true,
    }).then(async (clients) => {
      for (const client of clients) {
        if (client.url.startsWith(self.location.origin)) {
          await client.focus();

          if (client.url !== targetUrl) {
            await client.navigate(targetUrl);
          }

          return;
        }
      }

      return self.clients.openWindow(targetUrl);
    })
  );
});