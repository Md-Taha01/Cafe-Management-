import { useEffect, useState } from "react";
import { io } from "socket.io-client";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router-dom";

import Chef from "./Pages/Chef/Chef";
import Admin from "./Pages/Admin/Admin";
import CreateOrder from "./Pages/CreateOrder";
import EventManagment from "./Pages/EventManagment";
import DishAvailability from "./Pages/DishAvailability";

import owlsLogo from "./assets/owlsLogo.png";

const API_URL = (
  import.meta.env.VITE_API_URL || "https://cafe-management-of7x.onrender.com"
).replace(/\/+$/, "");

// =================================
// STAFF REAL-TIME NOTIFICATIONS
// =================================

function StaffRealtimeNotifications() {
  const [notification, setNotification] = useState(null);
  const [browserPermission, setBrowserPermission] = useState(
    "Notification" in window ? Notification.permission : "unsupported",
  );

  useEffect(() => {
    const socket = io(API_URL, {
      transports: ["websocket", "polling"],
      reconnection: true,
    });

    let notificationTimer;

    // Keep the staff connection active on every page.
    socket.on("connect", () => {
      console.log("Staff notifications connected:", socket.id);
      socket.emit("joinStaff");
    });

    socket.on("connect_error", (error) => {
      console.error("Staff notification connection failed:", error.message);
    });

    // Short notification sound.
    const playNotificationSound = async () => {
      try {
        const AudioContextClass =
          window.AudioContext || window.webkitAudioContext;

        if (!AudioContextClass) return;

        const audioContext = new AudioContextClass();

        if (audioContext.state === "suspended") {
          await audioContext.resume();
        }

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(880, audioContext.currentTime);

        gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(
          0.2,
          audioContext.currentTime + 0.02,
        );
        gain.gain.exponentialRampToValueAtTime(
          0.0001,
          audioContext.currentTime + 0.35,
        );

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start();
        oscillator.stop(audioContext.currentTime + 0.36);

        oscillator.onended = () => {
          audioContext.close().catch(() => {});
        };
      } catch (error) {
        console.warn("Notification sound unavailable:", error);
      }
    };

    // Display a browser notification when permission is granted.
    const showBrowserNotification = (title, message, tag) => {
      if (
        !("Notification" in window) ||
        Notification.permission !== "granted"
      ) {
        return;
      }

      try {
        const options = {
          body: message,
          tag,
          icon: "/owls-logo.png",
          silent: false,
        };

        // Prefer the service worker when available.
        if ("serviceWorker" in navigator) {
          navigator.serviceWorker
            .getRegistration()
            .then((registration) => {
              if (registration) {
                return registration.showNotification(title, options);
              }

              // Foreground fallback if the app has no registered service worker.
              new Notification(title, options);
              return undefined;
            })
            .catch((error) => {
              console.error("Service-worker notification error:", error);
              try {
                new Notification(title, options);
              } catch (fallbackError) {
                console.error("Browser notification fallback failed:", fallbackError);
              }
            });
        } else {
          new Notification(title, options);
        }
      } catch (error) {
        console.error("Unable to show browser notification:", error);
      }
    };

    const handleStaffNotification = (data, fallbackTitle, type) => {
      const title = data?.title || fallbackTitle;

      const message =
        data?.message ||
        data?.body ||
        data?.notification ||
        "A new update is available.";

      console.log("Staff notification received:", data);

      setNotification({
        title,
        message,
        type,
        id: Date.now(),
      });

      clearTimeout(notificationTimer);

      notificationTimer = setTimeout(() => {
        setNotification(null);
      }, 6000);

      playNotificationSound();

      showBrowserNotification(title, message, `owls-${type}-${Date.now()}`);
    };

    // New food orders.
    socket.on("newOrder", (data) => {
      handleStaffNotification(data, "New Food Order!", "order");
    });

    // New event bookings.
    socket.on("newEventBooking", (data) => {
      handleStaffNotification(data, "New Event Booking!", "event");
    });

    return () => {
      clearTimeout(notificationTimer);
      socket.disconnect();
    };
  }, []);

  const enableBrowserNotifications = async () => {
    if (!("Notification" in window)) {
      alert("Your browser does not support browser notifications.");
      return;
    }

    try {
      const permission = await Notification.requestPermission();

      setBrowserPermission(permission);

      if (permission === "granted") {
        new Notification("Owl's Cafe", {
          body: "Browser notifications are enabled!",
          icon: "/owls-logo.png",
        });
      } else {
        alert(
          "Notifications were not enabled. Allow notifications in your browser's site settings.",
        );
      }
    } catch (error) {
      console.error("Permission request failed:", error);
    }
  };

  return (
    <>
      {/* Browser notification permission button */}
      {browserPermission !== "granted" &&
        browserPermission !== "unsupported" && (
          <button
            type="button"
            onClick={enableBrowserNotifications}
            className="fixed bottom-5 left-5 z-[10000] rounded-xl border border-[#FFBD45] bg-[#111D2C] px-4 py-3 text-sm font-bold text-[#FFBD45] shadow-xl transition hover:bg-[#172638]"
          >
            🔔 Enable browser alerts
          </button>
        )}

      {/* In-app notification toast */}
      {notification && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 top-4 z-[10001] w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-[#FFBD45] bg-[#111D2C] p-4 text-[#FFF8F0] shadow-2xl"
        >
          <div className="flex items-start gap-3">
            <span className="text-2xl" aria-hidden="true">
              {notification.type === "event" ? "🎉" : "🔔"}
            </span>

            <div className="min-w-0 flex-1">
              <p className="font-extrabold text-[#FFBD45]">
                {notification.title}
              </p>

              <p className="mt-1 break-words text-sm text-[#B8C0CC]">
                {notification.message}
              </p>
            </div>

            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => setNotification(null)}
              className="text-xl text-[#B8C0CC] hover:text-white"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </>
  );
}

// =================================
// PROFESSIONAL SVG ICONS
// =================================

function ProfessionalIcon({ name, className = "h-7 w-7" }) {
  const common = {
    className,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  if (name === "chef") {
    return (
      <svg {...common}>
        <path d="M6 20h12" />
        <path d="M7 20v-6.5h10V20" />
        <path d="M6.5 13.5a3.5 3.5 0 0 1-.7-6.9A4.8 4.8 0 0 1 15 4.8a3.8 3.8 0 0 1 3.2 6.7v2H6.5Z" />
        <path d="M10 9.5h.01M14 9.5h.01" />
      </svg>
    );
  }

  if (name === "admin") {
    return (
      <svg {...common}>
        <circle cx="12" cy="7.5" r="3.2" />
        <path d="M5.5 20v-1.8a6.5 6.5 0 0 1 13 0V20Z" />
        <path d="m9.5 14.8 2.5 2 2.5-2" />
      </svg>
    );
  }

  if (name === "eye") {
    return (
      <svg {...common}>
        <path d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6Z" />
        <circle cx="12" cy="12" r="2.5" />
      </svg>
    );
  }

  if (name === "eye-off") {
    return (
      <svg {...common}>
        <path d="m3 3 18 18" />
        <path d="M10.6 6.2A9.7 9.7 0 0 1 12 6c6.1 0 9.5 6 9.5 6a15 15 0 0 1-3 3.6M6.2 6.3C3.8 7.9 2.5 12 2.5 12s3.4 6 9.5 6a9 9 0 0 0 3-.5" />
        <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 8v4l2.5 1.5" />
    </svg>
  );
}

// =================================
// AUTH HELPERS
// =================================

function getToken() {
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("jwtToken") ||
    localStorage.getItem("accessToken")
  );
}

function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

function saveLogin(result) {
  const token = result?.token || result?.data?.token;
  const user = result?.user || result?.data?.user;

  if (!token) {
    throw new Error("Login succeeded but no token was returned.");
  }

  if (!user) {
    throw new Error("Login succeeded but no user information was returned.");
  }

  localStorage.setItem("token", token);

  localStorage.removeItem("jwtToken");
  localStorage.removeItem("accessToken");

  localStorage.setItem("user", JSON.stringify(user));

  return user;
}

function clearLogin() {
  localStorage.removeItem("token");
  localStorage.removeItem("jwtToken");
  localStorage.removeItem("accessToken");
  localStorage.removeItem("user");
}

// =================================
// APP ROUTES
// =================================

function App() {
  return (
    <BrowserRouter>
      {/* Keep one notification listener mounted across the homepage and every portal. */}
      <StaffRealtimeNotifications />
      <Routes>
        {/* STAFF HOMEPAGE */}

        <Route path="/" element={<StaffHome />} />

        <Route
          path="/chef"
          element={<Chef/>
            // <RoleRoute role="chef">
            //   <Chef />
            // </RoleRoute>
          }
        />

        {/* ADMIN PORTAL */}
        <Route
          path="/admin"
          element={
            <RoleRoute role="admin">
              <Admin />
            </RoleRoute>
          }
        />

        {/* DISH AVAILABILITY */}

        <Route
          path="/dish-availability"
          element={
            <RoleRoute role={getUser()?.role === "admin" ? "admin" : "chef"}>
              <DishAvailability />
            </RoleRoute>
          }
        />

        {/* CREATE ORDER */}

        <Route path="/create-order" element={<CreateOrder />} />

        {/* EVENT MANAGEMENT */}

        <Route path="/event-management" element={<EventManagment />} />

        {/* UNKNOWN URL */}

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

// =================================
// ROLE PROTECTION
// =================================

function RoleRoute({ role, children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  const [verificationError, setVerificationError] = useState("");

  useEffect(() => {
    let mounted = true;

    const verifyAuthentication = async () => {
      setCheckingAuth(true);
      setVerificationError("");

      const token = getToken();
      const user = getUser();

      if (!token || !user) {
        if (mounted) {
          setAuthenticated(false);
          setAuthorized(false);
          setCheckingAuth(false);
        }
        return;
      }

      // Never let a saved role from another portal grant access.
      if (user.role !== role) {
        clearLogin();
        if (mounted) {
          setAuthenticated(false);
          setAuthorized(false);
          setCheckingAuth(false);
        }
        return;
      }

      try {
        const verifyURL =
          role === "admin"
            ? `${API_URL}/api/admin/analytics`
            : `${API_URL}/api/orders`;

        const response = await fetch(verifyURL, {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.status === 401) {
          clearLogin();
          if (mounted) {
            setAuthenticated(false);
            setAuthorized(false);
            setCheckingAuth(false);
          }
          return;
        }

        if (response.status === 403) {
          clearLogin();
          if (mounted) {
            setAuthenticated(false);
            setAuthorized(false);
            setCheckingAuth(false);
            setVerificationError(
              "This account is not authorized to access this portal. Please sign in with the correct account.",
            );
          }
          return;
        }

        if (!response.ok) {
          throw new Error(`Server returned ${response.status}.`);
        }

        if (mounted) {
          setAuthenticated(true);
          setAuthorized(true);
          setCheckingAuth(false);
        }
      } catch (error) {
        console.error("Authentication verification error:", error);
        // Fail closed: do not render a protected portal when verification fails.
        if (mounted) {
          setAuthenticated(false);
          setAuthorized(false);
          setCheckingAuth(false);
          setVerificationError(
            "Could not verify your session. Check that the backend is running, then sign in again.",
          );
        }
      }
    };

    verifyAuthentication();
    return () => {
      mounted = false;
    };
  }, [role, location.pathname]);

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080F1A] p-4 text-[#FFF8F0]">
        <div className="text-center">
          <div
            className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-[#293647] border-t-[#FFBD45]"
            role="status"
            aria-label="Loading"
          />
          <p className="text-sm text-[#B8C0CC] sm:text-base">
            Checking authentication...
          </p>
        </div>
      </div>
    );
  }

  if (!authenticated || !authorized) {
    return (
      <RoleLogin
        key={role}
        role={role}
        onBack={() => navigate("/")}
        initialError={verificationError}
      />
    );
  }

  return children;
}

// =================================
// ROLE LOGIN
// =================================

function RoleLogin({ role, onBack, initialError = "" }) {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError);

  const roleName = role === "chef" ? "Chef" : "Admin";
  const roleIconName = role === "chef" ? "chef" : "admin";

  const handleLogin = async (event) => {
    event.preventDefault();
    if (loading) return;

    if (!username.trim() || !password) {
      setError("Please enter username and password.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      let result;
      try {
        result = await response.json();
      } catch {
        throw new Error(
          "The server returned an invalid response. Please try again.",
        );
      }

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message || "Login failed. Check your username and password.",
        );
      }

      const loggedInUser = saveLogin(result);
      if (loggedInUser.role !== role) {
        clearLogin();
        throw new Error(
          `This account is not authorized for the ${roleName} portal. Please use the correct portal.`,
        );
      }

      // Reload the selected portal so RoleRoute re-checks the newly saved session.
      // This matters because login is rendered inside /admin, so navigating to
      // the same pathname alone may not rerun RoleRoute's authentication effect.
      window.location.assign(role === "chef" ? "/chef" : "/admin");
    } catch (loginError) {
      console.error(`${roleName} login error:`, loginError);
      setError(loginError.message || "Unable to log in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#080F1A] px-4 py-8 sm:px-6">
      <div className="w-full max-w-[420px] rounded-2xl border border-[rgba(255,189,69,0.25)] bg-[#111D2C] p-5 text-center shadow-2xl sm:p-8">
        <img
          src={owlsLogo}
          alt="Owl's Cafe"
          className="mx-auto mb-4 h-auto w-[100px] max-w-full object-contain sm:w-[120px]"
        />
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#293647] bg-[#172638] text-[#FFBD45] sm:h-16 sm:w-16">
          <ProfessionalIcon
            name={roleIconName}
            className="h-8 w-8 sm:h-9 sm:w-9"
          />
        </div>
        <h1 className="text-2xl font-extrabold text-[#FFF8F0] sm:text-[28px]">
          {roleName} Login
        </h1>
        <p className="mb-6 mt-2 text-sm text-[#B8C0CC]">
          Owl's Cafe {roleName} Portal
        </p>

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            autoComplete="username"
            required
            className="box-border min-h-12 w-full rounded-xl border border-[rgba(255,189,69,0.25)] bg-[#080F1A] px-4 py-3 text-base text-[#FFF8F0] outline-none transition focus:border-[#FFBD45]"
          />
          <div className="relative w-full">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
              className="box-border min-h-12 w-full rounded-xl border border-[rgba(255,189,69,0.25)] bg-[#080F1A] px-4 py-3 pr-14 text-base text-[#FFF8F0] outline-none transition focus:border-[#FFBD45] focus:ring-1 focus:ring-[#FFBD45]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              title={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-lg text-[#B8C0CC] transition hover:bg-[#293647] hover:text-[#FFBD45] focus:outline-none focus:ring-2 focus:ring-[#FFBD45]"
            >
              <ProfessionalIcon
                name={showPassword ? "eye-off" : "eye"}
                className="h-5 w-5"
              />
            </button>
          </div>

          {error && (
            <p
              role="alert"
              className="break-words text-sm leading-6 text-[#FF8A8A]"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="min-h-12 w-full rounded-xl bg-[#FFBD45] px-4 py-3 text-base font-extrabold text-[#080F1A] transition hover:bg-[#FFD27A] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Logging in..." : `Login as ${roleName}`}
          </button>
          <button
            type="button"
            onClick={onBack}
            className="min-h-12 w-full rounded-xl border border-[rgba(255,189,69,0.25)] px-4 py-3 text-sm font-bold text-[#FFF8F0] transition hover:bg-[#293647]"
          >
            ← Back
          </button>
        </form>
      </div>
    </div>
  );
}

// =================================
// RESPONSIVE STAFF HOMEPAGE
// =================================

function StaffHome() {
  const navigate = useNavigate();

  const portals = [
    {
      title: "Chef",
      subtitle: "Manage kitchen orders",
      description:
        "View incoming orders, prepare meals, and update order status.",
      icon: "chef",
      path: "/chef",
    },
    {
      title: "Admin",
      subtitle: "Manage cafe operations",
      description:
        "Manage orders, review sales information, and oversee cafe operations.",
      icon: "admin",
      path: "/admin",
    },
  ];

  return (
    <div className="relative flex min-h-screen h-[100dvh] w-full flex-col overflow-hidden bg-[#080F1A] font-[Arial,sans-serif] text-[#FFF8F0] [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
      {/* DECORATIVE BACKGROUND */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,#111D2C_0%,#080F1A_65%)]"
      />

      {/* HEADER */}

      <header className="relative z-10 border-b border-[#293647] bg-[#0D1725]/80">
        <div className="mx-auto flex min-h-[76px] w-full max-w-[1400px] items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8 max-[600px]:min-h-[54px] max-[600px]:py-[6px]">
          <div className="flex min-w-0 items-center gap-3">
            <img
              src={owlsLogo}
              alt="Owl's Cafe Logo"
              className="h-11 w-11 shrink-0 object-contain sm:h-14 sm:w-14 max-[600px]:h-9 max-[600px]:w-9"
            />

            <div className="min-w-0">
              <h1 className="truncate text-base font-extrabold text-[#FFBD45] sm:text-xl">
                Owl's Cafe
              </h1>

              <p className="text-xs text-[#B8C0CC] sm:text-sm">Staff Portal</p>
            </div>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}

      <main className="relative z-10 mx-auto flex w-full max-w-[1400px] flex-1 flex-col justify-center px-4 py-6 sm:px-6 sm:py-6 lg:px-8 lg:py-6 max-[600px]:py-[6px] [@media(max-width:600px)_and_(max-height:700px)]:py-[4px]">
        {/* WELCOME */}

        <section className="mx-auto mb-10 w-full max-w-3xl text-center sm:mb-14 max-[600px]:mb-3 [@media(max-width:600px)_and_(max-height:700px)]:mb-2">
          <img
            src={owlsLogo}
            alt="Owl's Cafe"
            className="mx-auto mb-5 h-auto w-[145px] object-contain drop-shadow-xl sm:mb-7 sm:w-[190px] lg:w-[220px] max-[600px]:mb-2 max-[600px]:w-[88px] [@media(max-width:600px)_and_(max-height:700px)]:mb-1 [@media(max-width:600px)_and_(max-height:700px)]:w-[68px]"
          />

          <p className="mb-3 text-xs font-bold uppercase tracking-[3px] text-[#B8C0CC] sm:text-sm max-[600px]:mb-1 max-[600px]:tracking-[2px]">
            Welcome to
          </p>

          <h2 className="text-3xl font-extrabold leading-tight text-[#FFF8F0] sm:text-4xl lg:text-5xl max-[600px]:text-[25px] max-[600px]:leading-[1.15]">
            Owl's Cafe
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-[#B8C0CC] sm:text-base sm:leading-7 max-[600px]:mt-1.5 max-[600px]:text-xs max-[600px]:leading-[17px] [@media(max-width:600px)_and_(max-height:700px)]:mt-1">
            Choose your workspace to manage cafe operations and kitchen orders.
          </p>
        </section>

        {/* PORTAL CARDS */}

        <section className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-8  sm:grid-cols-2 sm:gap-7 lg:gap-8 max-[600px]:gap-4">
          {portals.map((portal) => (
            <button
              key={portal.path}
              type="button"
              onClick={() => navigate(portal.path)}
              className="group flex min-h-[230px] w-full flex-col rounded-2xl border border-[#293647] bg-[#111D2C]/95 p-5 text-left shadow-lg transition duration-200 hover:-translate-y-1 hover:border-[#FFBD45] hover:bg-[#172638] hover:shadow-[0_12px_35px_rgba(0,0,0,0.25)] active:scale-[0.99] sm:min-h-[250px] sm:p-6 lg:p-7 max-[600px]:min-h-0 max-[600px]:rounded-[14px] max-[600px]:p-3 [@media(max-width:600px)_and_(max-height:700px)]:p-[9px]"
            >
              <div className="flex w-full items-start justify-between gap-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#293647] bg-[#172638] text-[#FFBD45] transition group-hover:border-[#FFBD45] sm:h-16 sm:w-16 max-[600px]:h-[42px] max-[600px]:w-[42px] [@media(max-width:600px)_and_(max-height:700px)]:h-[34px] [@media(max-width:600px)_and_(max-height:700px)]:w-[34px]">
                  <ProfessionalIcon
                    name={portal.icon}
                    className="h-7 w-7 max-[600px]:h-6 max-[600px]:w-6"
                  />
                </div>

                <span className="text-2xl text-[#777269] transition group-hover:translate-x-1 group-hover:text-[#FFBD45]">
                  →
                </span>
              </div>

              <h3 className="mt-5 text-xl font-extrabold text-[#FFF8F0] transition group-hover:text-[#FFBD45] sm:text-2xl max-[600px]:mt-2 max-[600px]:text-[17px] [@media(max-width:600px)_and_(max-height:700px)]:mt-[5px]">
                {portal.title}
              </h3>

              <p className="mt-1 text-sm font-semibold text-[#FFBD45]">
                {portal.subtitle}
              </p>

              <p className="mt-3 text-sm leading-6 text-[#B8C0CC] max-[600px]:mt-1 max-[600px]:text-xs max-[600px]:leading-[17px]">
                {portal.description}
              </p>
            </button>
          ))}
        </section>

        {/* FOOTER */}

        {/* <footer className="mt-12 border-t border-[#293647] pt-6 text-center sm:mt-16">
          <p className="text-sm font-bold text-[#FFBD45]">Owl's Cafe</p>

          <p className="mt-2 text-xs leading-5 text-[#777269]">
            Staff Management Portal
          </p>
        </footer> */}
      </main>
    </div>
  );
}

export default App;
