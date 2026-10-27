const webpush = require("web-push");
const PushSubscription = require("../models/PushSubscription");

let vapidConfigured = false;

function configureWebPush() {
  if (vapidConfigured) return true;

  const {
    VAPID_SUBJECT,
    VAPID_PUBLIC_KEY,
    VAPID_PRIVATE_KEY,
  } = process.env;

  if (
    !VAPID_SUBJECT ||
    !VAPID_PUBLIC_KEY ||
    !VAPID_PRIVATE_KEY
  ) {
    console.error(
      "Staff push notifications disabled: VAPID configuration is missing."
    );

    return false;
  }

  try {
    webpush.setVapidDetails(
      VAPID_SUBJECT,
      VAPID_PUBLIC_KEY,
      VAPID_PRIVATE_KEY
    );

    vapidConfigured = true;
    return true;
  } catch (error) {
    console.error("Failed to configure Web Push:", error.message);
    return false;
  }
}

async function sendStaffPush({
  title,
  body,
  message,
  type,
  url = "/",
  data = {},
}) {
  if (!configureWebPush()) {
    return { sent: 0, failed: 0 };
  }

  try {
    const subscriptions = await PushSubscription.find({
      role: { $in: ["chef", "admin"] },
    });

    if (subscriptions.length === 0) {
      console.log("No staff push subscriptions found.");

      return { sent: 0, failed: 0 };
    }

    const payload = JSON.stringify({
      title,
      body: body || message || "",
      message: message || body || "",
      type,
      data,
      url,
      timestamp: new Date().toISOString(),
    });

    let sent = 0;
    let failed = 0;

    await Promise.all(
      subscriptions.map(async (subscription) => {
        try {
          await webpush.sendNotification(
            {
              endpoint: subscription.endpoint,
              keys: {
                p256dh: subscription.keys.p256dh,
                auth: subscription.keys.auth,
              },
            },
            payload
          );

          sent += 1;
        } catch (error) {
          failed += 1;

          console.error(
            "Staff push notification failed:",
            error.statusCode || error.message
          );

          // Remove expired subscriptions.
          if (
            error.statusCode === 404 ||
            error.statusCode === 410
          ) {
            await PushSubscription.deleteOne({
              _id: subscription._id,
            }).catch((deleteError) => {
              console.error(
                "Failed to remove expired push subscription:",
                deleteError.message
              );
            });
          }
        }
      })
    );

    console.log(
      `Staff push notification: ${sent} sent, ${failed} failed.`
    );

    return { sent, failed };
  } catch (error) {
    console.error(
      "Failed to send staff push notifications:",
      error.message
    );

    return { sent: 0, failed: 1 };
  }
}

module.exports = {
  sendStaffPush,
};
