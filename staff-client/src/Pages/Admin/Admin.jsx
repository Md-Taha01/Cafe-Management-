import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import owlsLogo from "../../assets/owlsLogo.png";

import PaymentModal from "../PaymentModal";
import AdminStatusOrders from "./AdminStatusOrders";
import SalesGraph from "./SalesGraph";
import DateHistory from "./DateHistory";
import CreateDish from "./CreateDish";
import NotificationPanel from "../NotificationPanel";
import EditDish from "./EditDish";
import FeedbackReview from "./FeedbackReview";

function Admin() {
  const navigate = useNavigate();

  const [showNotifications, setShowNotifications] = useState(false);
  const [salesRange, setSalesRange] = useState("week");
  const [activePage, setActivePage] = useState("dashboard");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPaymentOrder, setSelectedPaymentOrder] = useState(null);
  const [orders, setOrders] = useState([]);
  const [historyEvents, setHistoryEvents] = useState([]);
  const [historyEventsLoading, setHistoryEventsLoading] = useState(false);
  const [historyEventsError, setHistoryEventsError] = useState("");
  const [deletingOrder, setDeletingOrder] = useState(false);
  const [selectedMergeOrders, setSelectedMergeOrders] = useState([]);
  const [mergingOrders, setMergingOrders] = useState(false);

  const API_URL = (
    import.meta.env.VITE_API_URL || "https://cafe-management-of7x.onrender.com"
  ).replace(/\/+$/, "");

  const getAuthHeaders = (headers = {}) => {
    const token =
      localStorage.getItem("token") ||
      localStorage.getItem("jwtToken") ||
      localStorage.getItem("accessToken");

    return {
      ...headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  // =================================
  // FORMAT BACKEND ORDER FOR ADMIN UI
  // =================================

  const formatOrder = (order) => ({
    id: order.orderNumber || order._id,
    mongoId: order._id,
    Huts: order.HutsNumber,
    items: (order.items || []).map((item) => ({
      name: item.name,
      quantity: item.quantity,
      price: item.price,
      subtotal: item.subtotal,
    })),
    total: Number(order.subtotal) || 0,
    status: order.orderStatus || "pending",
    paymentStatus: order.payment?.status || "pending",
    paymentMode: order.payment?.paymentMode || null,
    receivedBy: order.payment?.receivedBy || null,
    completedAt: order.orderStatus === "completed" ? order.updatedAt : null,
    createdAt: order.createdAt,
    paymentReceivedAt:
      order.payment?.receivedAt ||
      (order.payment?.status === "received" ? order.updatedAt : null),
    date: order.createdAt
      ? new Date(order.createdAt).toISOString().split("T")[0]
      : "",
    time: order.createdAt
      ? new Date(order.createdAt).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })
      : "",
    billingGroupId: order.billingGroupId || null,
  });

  // =================================
  // FETCH ORDERS
  // =================================

  const fetchOrders = async () => {
    try {
      const response = await fetch(`${API_URL}/api/orders`, {
        method: "GET",
        headers: getAuthHeaders(),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch orders");
      }

      setOrders((result.data || []).map(formatOrder));
    } catch (error) {
      console.error("Admin orders fetch error:", error);
    }
  };

  // =================================
  // DELETE COMPLETED, PAID ORDER
  // =================================

  const deleteOrder = async (order) => {
    if (
      !order ||
      order.status !== "completed" ||
      order.paymentStatus !== "received"
    ) {
      alert("Only completed orders with received payment can be deleted.");
      return;
    }

    if (!order.mongoId) {
      alert("Order ID not found. Cannot delete this order.");
      return;
    }

    const confirmed = window.confirm(
      `DELETE ORDER HISTORY?\n\nAre you sure you want to permanently delete order ${order.id}? This action cannot be undone.`,
    );

    if (!confirmed) return;

    try {
      setDeletingOrder(true);

      const response = await fetch(`${API_URL}/api/orders/${order.mongoId}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete order.");
      }

      setOrders((previousOrders) =>
        previousOrders.filter((item) => item.mongoId !== order.mongoId),
      );

      setSelectedOrder(null);

      alert(result.message || "Order deleted successfully.");

      await fetchOrders();
    } catch (error) {
      console.error("Delete order error:", error);
      alert(error.message || "Could not delete order.");
    } finally {
      setDeletingOrder(false);
    }
  };

  // =================================
  // AUTOMATIC ORDER REFRESH
  // =================================

  useEffect(() => {
    fetchOrders();

    const interval = setInterval(fetchOrders, 3000);

    return () => clearInterval(interval);
  }, []);

  // Fetch event bookings for the date selected in Order History.
  useEffect(() => {
    if (!selectedDate) {
      setHistoryEvents([]);
      setHistoryEventsError("");
      return;
    }

    const controller = new AbortController();

    const fetchEventsForHistoryDate = async () => {
      setHistoryEventsLoading(true);
      setHistoryEventsError("");

      try {
        const token =
          localStorage.getItem("token") ||
          localStorage.getItem("jwtToken") ||
          localStorage.getItem("accessToken");

        const response = await fetch(
          `${API_URL}/api/events/history?date=${encodeURIComponent(selectedDate)}`,
          {
            signal: controller.signal,
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          },
        );

        const result = await response.json().catch(() => ({}));
        if (!response.ok || result.success === false) {
          throw new Error(
            result.message || `Request failed (${response.status})`,
          );
        }

        const events = Array.isArray(result.data)
          ? result.data
          : Array.isArray(result.data?.events)
            ? result.data.events
            : Array.isArray(result.events)
              ? result.events
              : [];

        setHistoryEvents(events);
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Unable to load events for order history date:", error);
          setHistoryEventsError(
            error.message || "Unable to load events for this date.",
          );
          setHistoryEvents([]);
        }
      } finally {
        if (!controller.signal.aborted) setHistoryEventsLoading(false);
      }
    };

    fetchEventsForHistoryDate();
    return () => controller.abort();
  }, [selectedDate, API_URL]);

  // =================================
  // SALES CALCULATIONS
  // =================================

  const getLocalDateKey = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const paidOrders = orders.filter(
    (order) =>
      order.paymentStatus === "received" &&
      order.paymentReceivedAt &&
      !Number.isNaN(new Date(order.paymentReceivedAt).getTime()),
  );

  const dailySalesMap = paidOrders.reduce((map, order) => {
    const dateKey = getLocalDateKey(new Date(order.paymentReceivedAt));
    map[dateKey] = (map[dateKey] || 0) + order.total;
    return map;
  }, {});

  const getSalesData = () => {
    const now = new Date();
    const data = [];

    if (salesRange === "threeDays" || salesRange === "week") {
      const numberOfDays = salesRange === "threeDays" ? 3 : 7;

      for (let i = numberOfDays - 1; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(now.getDate() - i);

        const dateKey = getLocalDateKey(date);

        data.push({
          label: date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
          }),
          value: Math.round(dailySalesMap[dateKey] || 0),
        });
      }

      return data;
    }

    if (salesRange === "month") {
      const year = now.getFullYear();
      const month = now.getMonth();
      const daysInMonth = new Date(year, month + 1, 0).getDate();

      for (let day = 1; day <= daysInMonth; day++) {
        const dateKey = getLocalDateKey(new Date(year, month, day));

        data.push({
          label: String(day),
          value: Math.round(dailySalesMap[dateKey] || 0),
        });
      }

      return data;
    }

    const year = now.getFullYear();

    for (let month = 0; month < 12; month++) {
      const monthRevenue = paidOrders.reduce((sum, order) => {
        const paymentDate = new Date(order.paymentReceivedAt);

        if (
          paymentDate.getFullYear() === year &&
          paymentDate.getMonth() === month
        ) {
          return sum + order.total;
        }

        return sum;
      }, 0);

      data.push({
        label: new Date(year, month, 1).toLocaleDateString("en-IN", {
          month: "short",
        }),
        value: Math.round(monthRevenue),
      });
    }

    return data;
  };

  const currentSales = getSalesData();

  // Total and average sales for the selected chart range
  const totalSales = currentSales.reduce(
    (sum, item) => sum + (Number(item.value) || 0),
    0,
  );

  const averageSale =
    currentSales.length > 0 ? Math.round(totalSales / currentSales.length) : 0;

  // =================================
  // ACCEPT ORDER
  // =================================

  const acceptOrder = async (orderId) => {
    try {
      const order = orders.find(
        (item) => item.id === orderId || item.mongoId === orderId,
      );

      if (!order?.mongoId) {
        throw new Error("Order ID not found.");
      }

      for (const status of ["confirmed", "cooking"]) {
        const response = await fetch(
          `${API_URL}/api/orders/${order.mongoId}/status`,
          {
            method: "PUT",
            headers: getAuthHeaders({ "Content-Type": "application/json" }),
            body: JSON.stringify({ status }),
          },
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || `Failed to set ${status} status`);
        }
      }

      await fetchOrders();
    } catch (error) {
      console.error("Admin accept order error:", error);
      alert(error.message || "Failed to accept order.");
    }
  };

  // =================================
  // COMPLETE ORDER
  // =================================

  const completeOrder = async (orderId) => {
    try {
      const order = orders.find(
        (item) => item.id === orderId || item.mongoId === orderId,
      );

      if (!order?.mongoId) {
        throw new Error("Order ID not found.");
      }

      for (const status of ["ready", "completed"]) {
        const response = await fetch(
          `${API_URL}/api/orders/${order.mongoId}/status`,
          {
            method: "PUT",
            headers: getAuthHeaders({ "Content-Type": "application/json" }),
            body: JSON.stringify({ status }),
          },
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || `Failed to set ${status} status`);
        }
      }

      await fetchOrders();
    } catch (error) {
      console.error("Admin complete order error:", error);
      alert(error.message || "Failed to complete order.");
    }
  };

  // =================================
  // PAYMENT
  // =================================

  const handlePayment = (order) => {
    setSelectedPaymentOrder(order);
    setShowPaymentModal(true);
  };

  const handleClosePayment = () => {
    setShowPaymentModal(false);
    setSelectedPaymentOrder(null);
  };

  const handlePaymentSaved = async (orderId, paymentData) => {
    try {
      if (!paymentData?.paymentMode) {
        alert("Please select a payment mode.");
        return;
      }

      if (selectedPaymentOrder?.isMerged && selectedPaymentOrder?.billingGroupId) {
        const response = await fetch(
          `${API_URL}/api/orders/billing/${selectedPaymentOrder.billingGroupId}/payment`,
          {
            method: "PUT",
            headers: getAuthHeaders({ "Content-Type": "application/json" }),
            body: JSON.stringify({
              paymentMode: paymentData.paymentMode,
              receivedBy: "Admin",
            }),
          },
        );
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.message || "Failed to process combined payment");
        }

        alert(`Combined payment of ₹${result.data.totalAmount} received successfully.`);
        handleClosePayment();
        setSelectedMergeOrders([]);
        await fetchOrders();
        return;
      }

      const order = orders.find(
        (item) => item.id === orderId || item.mongoId === orderId,
      ) || selectedPaymentOrder;

      if (!order?.mongoId) throw new Error("Order ID not found.");

      const response = await fetch(
        `${API_URL}/api/orders/${order.mongoId}/payment`,
        {
          method: "PUT",
          headers: getAuthHeaders({ "Content-Type": "application/json" }),
          body: JSON.stringify({
            paymentMode: paymentData.paymentMode,
            receivedBy: "Admin",
          }),
        },
      );
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to process payment");
      }

      alert("Payment received successfully.");
      handleClosePayment();
      await fetchOrders();
    } catch (error) {
      console.error("Admin payment error:", error);
      alert(error.message || "Failed to process payment. Please try again.");
    }
  };

  // SELECT ORDERS FOR MERGING

  const handleMergeSelection = (order) => {
    if (order.status !== "completed" || order.paymentStatus === "received") return;

    setSelectedMergeOrders((previous) => {
      if (previous.includes(order.mongoId)) {
        return previous.filter((id) => id !== order.mongoId);
      }

      const firstSelectedOrder = orders.find((item) =>
        previous.includes(item.mongoId),
      );

      if (
        firstSelectedOrder &&
        String(firstSelectedOrder.Huts) !== String(order.Huts)
      ) {
        alert(
          `You can only merge orders from the same hut. Selected hut: ${firstSelectedOrder.Huts}.`,
        );
        return previous;
      }

      return [...previous, order.mongoId];
    });
  };

  // MERGE SELECTED ORDERS

  const handleMergeOrders = async () => {
    if (selectedMergeOrders.length < 2) {
      alert("Please select at least 2 orders to merge.");
      return;
    }

    try {
      const token =
        localStorage.getItem("token") ||
        localStorage.getItem("jwtToken") ||
        localStorage.getItem("accessToken");

      if (!token) {
        alert("Please login to the Admin Portal first.");
        return;
      }

      setMergingOrders(true);
      const response = await fetch(`${API_URL}/api/orders/merge`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ orderIds: selectedMergeOrders }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Failed to merge orders");

      const mergedData = result.data;
      const mergedItems = [];
      (mergedData.orders || []).forEach((order) => {
        (order.items || []).forEach((item) => {
          mergedItems.push({
            name: item.name,
            quantity: item.quantity,
            price: item.price,
            subtotal: item.subtotal,
          });
        });
      });

      const mergedPaymentOrder = {
        id: `BILL-${mergedData.billingGroupId}`,
        mongoId: null,
        Huts: mergedData.HutsNumber,
        items: mergedItems,
        total: mergedData.totalAmount,
        status: "completed",
        paymentStatus: "pending",
        paymentMode: null,
        receivedBy: null,
        completedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        billingGroupId: mergedData.billingGroupId,
        isMerged: true,
      };

      setSelectedMergeOrders([]);
      await fetchOrders();
      setSelectedPaymentOrder(mergedPaymentOrder);
      setShowPaymentModal(true);
    } catch (error) {
      console.error("Admin merge orders error:", error);
      alert(error.message || "Failed to merge orders. Please try again.");
    } finally {
      setMergingOrders(false);
    }
  };

  // ORDER STATISTICS
  // =================================

  const pendingOrders = orders.filter(
    (order) => order.status === "pending",
  ).length;

  const cookingOrders = orders.filter(
    (order) => order.status === "cooking",
  ).length;

  const completedOrders = orders.filter(
    (order) =>
      order.status === "completed" && order.paymentStatus !== "received",
  ).length;

  const successfulOrders = orders.filter(
    (order) =>
      order.status === "completed" && order.paymentStatus === "received",
  ).length;

  const today = getLocalDateKey(new Date());

  const todaySales = Math.round(dailySalesMap[today] || 0);

  const now = new Date();

  const previousMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  const previousMonthSales = Math.round(
    paidOrders.reduce((sum, order) => {
      const paymentDate = new Date(order.paymentReceivedAt);

      if (
        paymentDate.getFullYear() === previousMonthDate.getFullYear() &&
        paymentDate.getMonth() === previousMonthDate.getMonth()
      ) {
        return sum + order.total;
      }

      return sum;
    }, 0),
  );

  const previousMonthTitle = previousMonthDate.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const historyOrders = selectedDate
    ? orders.filter((order) => order.date === selectedDate)
    : [];

  const maxSale = Math.max(...currentSales.map((item) => item.value), 1);

  const getRangeTitle = () => {
    if (salesRange === "threeDays") return "Last 3 Days";
    if (salesRange === "week") return "Last 7 Days";
    if (salesRange === "month") return "This Month";
    return "This Year";
  };

  // =================================
  // OTHER ADMIN PAGES
  // =================================

  if (activePage === "feedback-review") {
    return <FeedbackReview onBack={() => setActivePage("dashboard")} />;
  }

  if (activePage === "create-dish") {
    return <CreateDish onBack={() => setActivePage("dashboard")} />;
  }

  if (activePage === "edit-dish") {
    return <EditDish onBack={() => setActivePage("dashboard")} />;
  }

  if (activePage === "feedback-reviews") {
    return <FeedbackReview onBack={() => setActivePage("dashboard")} />;
  }

  // =================================
  // RESPONSIVE DASHBOARD
  // =================================

  return (
    <div className="min-h-screen w-full overflow-x-hidden box-border bg-[radial-gradient(circle_at_50%_0%,#0D1725_0%,#080F1A_48%,#080F1A_100%)] px-6 pt-7 pb-5 text-[#FFF8F0] sm:px-5 md:px-7 lg:px-8">
      {/* HEADER */}

      <header className="mx-auto mb-6 flex w-full max-w-[1100px] items-center gap-3">
        <button
          type="button"
          aria-label="Back to home"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#FFBD45] bg-transparent text-xl text-[#FFBD45] transition hover:bg-[#111D2C]"
          onClick={() => navigate("/")}
        >
          ←
        </button>

        <div className="min-w-0 flex-1">
          <p className="mb-1 flex flex-wrap items-center gap-2 text-[10px] font-extrabold tracking-[2px] text-[#FFBD45] sm:text-xs">
            ADMIN PORTAL
            <img
              src={owlsLogo}
              alt="Owl's Cafe logo"
              className="h-8 w-8 object-contain sm:h-10 sm:w-10"
            />
          </p>

          <h1 className="break-words text-xl font-bold sm:text-2xl md:text-[29px]">
            Admin Dashboard
          </h1>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1100px]">
        {/* EVENT MANAGEMENT — INSIDE ADMIN PORTAL ONLY */}

        <button
          type="button"
          className="mb-4 flex min-h-[60px] w-full items-center gap-3 rounded-2xl border border-[#293647] bg-[#111D2C] px-4 py-3 text-left text-sm font-bold text-[#FFF8F0] transition hover:border-[#FFBD45] hover:bg-[#111D2C] sm:px-5 sm:text-base"
          onClick={() => navigate("/event-management")}
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#293647] text-xl">
            🎉
          </span>
          <span className="min-w-0 flex-1">Event Management</span>
          <span className="shrink-0 text-xl text-[#FFBD45]">→</span>
        </button>

        {/* DISH AVAILABILITY */}

        <button
          type="button"
          className="mb-4 flex min-h-[60px] w-full items-center gap-3 rounded-2xl border border-[#293647] bg-[#111D2C] px-4 py-3 text-left text-sm font-bold text-[#FFF8F0] transition hover:border-[#FFBD45] hover:bg-[#0D1725] sm:px-5 sm:text-base"
          onClick={() => navigate("/dish-availability")}
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0D1725] text-xl text-[#FFBD45]">
            ✓
          </span>
          <span className="min-w-0 flex-1">Dish Availability</span>
          <span className="shrink-0 text-xl text-[#FFBD45]">→</span>
        </button>

        {/* NOTIFICATIONS */}

        <button
          type="button"
          className="mb-5 flex min-h-[60px] w-full items-center gap-3 rounded-2xl border border-[#293647] bg-[#111D2C] px-4 py-3 text-left text-sm font-bold text-[#FFF8F0] transition hover:border-[#FFBD45] hover:bg-[#111D2C] sm:px-5 sm:text-base"
          onClick={() => setShowNotifications(true)}
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#293647] text-xl">
            🔔
          </span>
          <span className="min-w-0 flex-1">Send Notification to Customers</span>
          <span className="shrink-0 text-xl text-[#FFBD45]">→</span>
        </button>

        {/* CUSTOMER FEEDBACK */}
        <button
          type="button"
          className="mb-5 flex min-h-[60px] w-full items-center gap-3 rounded-2xl border border-[#293647] bg-[#111D2C] px-4 py-3 text-left text-sm font-bold text-[#FFF8F0] transition hover:border-[#FFBD45] sm:px-5 sm:text-base"
          onClick={() => setActivePage("feedback-review")}
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#293647] text-xl">
            ⭐
          </span>
          <span className="min-w-0 flex-1">Customer Feedback & Reviews</span>
          <span className="shrink-0 text-xl text-[#FFBD45]">→</span>
        </button>

        {/* QUICK STATS */}

        <section className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {[
            {
              label: "Today's Sales",
              value: `₹${todaySales.toLocaleString("en-IN")}`,
            },
            {
              label: "Average Sale",
              value: `₹${averageSale.toLocaleString("en-IN")}`,
            },
            { label: "Total Orders", value: orders.length },
            { label: "Payment Received", value: successfulOrders },
            // {
            //   label: `Previous Month · ${previousMonthTitle}`,
            //   value: `₹${previousMonthSales.toLocaleString("en-IN")}`,
            // },
          ].map((item) => (
            <div
              key={item.label}
              className="min-w-0 rounded-2xl border border-[#293647] bg-[#111D2C] p-4 sm:p-5"
            >
              <span className="mb-2 block break-words text-[11px] text-[#B8C0CC] sm:text-xs">
                {item.label}
              </span>
              <strong className="block break-words text-lg text-[#FFF8F0] sm:text-xl md:text-2xl">
                {item.value}
              </strong>
            </div>
          ))}
        </section>

        {/* CREATE ORDER */}

        <button
          type="button"
          className="mb-6 w-full rounded-2xl border border-[#293647] bg-[#111D2C] p-4 text-center text-sm font-bold text-[#FFF8F0] transition hover:border-[#FFBD45] sm:p-5 sm:text-base"
          onClick={() =>
            navigate("/create-order", { state: { role: "admin" } })
          }
        >
          + Create Order
        </button>

        {/* ORDER OVERVIEW */}

        <section className="mb-6 rounded-2xl border border-[#293647] bg-[#111D2C] p-4 sm:p-5">
          <div className="mb-4">
            <p className="mb-1 text-[10px] font-extrabold tracking-[1.5px] text-[#FFBD45]">
              ORDER OVERVIEW
            </p>
            <h2 className="text-lg font-bold sm:text-xl">Today's Orders</h2>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {[
              {
                label: "Pending",
                value: pendingOrders,
                status: "pending",
                color: "text-[#FFBD45]",
              },
              {
                label: "Cooking",
                value: cookingOrders,
                status: "cooking",
                color: "text-[#7db8ff]",
              },
              {
                label: "Completed",
                value: completedOrders,
                status: "completed",
                color: "text-[#c0b9ca]",
              },
              {
                label: "Paid",
                value: successfulOrders,
                status: "paid",
                color: "text-[#FFF8F0]",
              },
            ].map((item) => (
              <button
                type="button"
                key={item.status}
                className={`flex min-h-[90px] min-w-0 flex-col justify-between rounded-xl border p-3 text-left transition hover:-translate-y-0.5 hover:border-[#FFBD45] sm:p-4 ${
                  selectedStatus === item.status
                    ? "border-[#FFBD45] bg-[#111D2C] shadow-[inset_0_0_0_1px_#FFBD45]"
                    : "border-[#293647] bg-[#111D2C]"
                }`}
                onClick={() => setSelectedStatus(item.status)}
              >
                <span className="text-xs text-[#B8C0CC] sm:text-sm">
                  {item.label}
                </span>
                <strong className={`text-2xl sm:text-3xl ${item.color}`}>
                  {item.value}
                </strong>
              </button>
            ))}
          </div>
        </section>

        {/* DISH MANAGEMENT */}

        <div className="mb-6 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            className="min-h-14 w-full rounded-2xl border border-[#293647] bg-[#111D2C] p-4 text-sm font-bold text-[#FFF8F0] transition hover:border-[#FFBD45] sm:text-base"
            onClick={() => setActivePage("create-dish")}
          >
            + Create New Dish
          </button>

          <button
            type="button"
            className="min-h-14 w-full rounded-2xl border border-[#293647] bg-[#111D2C] p-4 text-sm font-bold text-[#FFF8F0] transition hover:border-[#FFBD45] sm:text-base"
            onClick={() => setActivePage("edit-dish")}
          >
            ✏️ Edit & Manage Dishes
          </button>
        </div>

        {/* ORDER STATUS */}

        <AdminStatusOrders
          selectedStatus={selectedStatus}
          setSelectedStatus={setSelectedStatus}
          orders={orders}
          setSelectedOrder={setSelectedOrder}
          acceptOrder={acceptOrder}
          completeOrder={completeOrder}
          handlePayment={handlePayment}
          selectedMergeOrders={selectedMergeOrders}
          handleMergeSelection={handleMergeSelection}
          handleMergeOrders={handleMergeOrders}
          mergingOrders={mergingOrders}
        />

        {/* SALES GRAPH */}

        <div className="mt-6 min-w-0">
          <SalesGraph
            salesRange={salesRange}
            setSalesRange={setSalesRange}
            getRangeTitle={getRangeTitle}
            currentSales={currentSales}
            maxSale={maxSale}
            totalSales={totalSales}
            averageSale={averageSale}
          />
        </div>

        {/* PREVIOUS MONTH + DATE HISTORY GRID */}

        <section className="mt-4 grid min-w-0 grid-cols-1 items-stretch gap-4 lg:grid-cols-1 lg:gap-6 ">
        
          {/* DATE HISTORY */}
          <div className="min-w-0">
            <DateHistory
              setSelectedDate={setSelectedDate}
              setSelectedOrder={setSelectedOrder}
              historyOrders={historyOrders}
              historyEvents={historyEvents}
              historyEventsLoading={historyEventsLoading}
              historyEventsError={historyEventsError}
              selectedDate={selectedDate}
            />
          </div>
        </section>

        {/* Keep native date-picker calendar icon visible on dark backgrounds */}
        <style>{`
          input[type="date"]::-webkit-calendar-picker-indicator {
            filter: invert(1);
            opacity: 1;
            cursor: pointer;
            color-scheme: white;
          }
          input[type="date"] {
            color-scheme: dark;
          }
        `}</style>
      </main>

      {/* ORDER DETAILS MODAL */}

      {selectedOrder && (
        <div
          className="fixed inset-0 z-[2000] flex items-center justify-center overflow-y-auto bg-black/75 p-3 sm:p-5"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedOrder(null);
            }
          }}
        >
          <div className="my-auto max-h-[92dvh] w-full max-w-[480px] overflow-y-auto rounded-2xl border border-[#293647] bg-[linear-gradient(180deg,#0D1725,#111D2C)] p-4 text-sm sm:p-6">
            <div className="flex items-start justify-between gap-3 border-b border-[#293647] pb-4">
              <div className="min-w-0">
                <span className="text-[9px] font-extrabold tracking-[1.5px] text-[#FFBD45]">
                  ORDER DETAILS
                </span>
                <h2 className="mt-1 break-all text-lg font-bold sm:text-2xl">
                  #{selectedOrder.id}
                </h2>
              </div>

              <button
                type="button"
                aria-label="Close order details"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#101B2A] text-2xl text-[#FFF8F0]"
                onClick={() => setSelectedOrder(null)}
              >
                ×
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
              <div className="min-w-0">
                <span className="text-[#B8C0CC]">Huts: </span>
                <strong className="break-words">{selectedOrder.Huts}</strong>
              </div>
              <div className="min-w-0">
                <span className="text-[#B8C0CC]">Date: </span>
                <strong className="break-words">{selectedOrder.date}</strong>
              </div>
              <div className="min-w-0">
                <span className="text-[#B8C0CC]">Time: </span>
                <strong className="break-words">{selectedOrder.time}</strong>
              </div>
            </div>

            <div className="mt-5">
              <h3 className="mb-3 font-bold text-[#FFF8F0]">Ordered Items</h3>

              <div className="space-y-1">
                {selectedOrder.items.map((item, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1 border-b border-[#293647] py-3 text-xs text-[#B8C0CC] sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:text-sm"
                  >
                    <span className="break-words">{item.name}</span>
                    <span>× {item.quantity}</span>
                    <strong className="col-span-2 sm:col-span-1">
                      ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                    </strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between gap-3 rounded-xl bg-[#FFBD45] p-3 text-[#0D1725] sm:p-4">
              <span className="font-bold">Total Bill</span>
              <strong className="break-words text-lg sm:text-xl">
                ₹{selectedOrder.total.toLocaleString("en-IN")}
              </strong>
            </div>

            <div className="mt-5">
              <h3 className="mb-2 font-bold text-[#FFF8F0]">Payment</h3>

              <div className="flex items-center justify-between gap-3 border-b border-[#293647] py-3">
                <span className="text-[#B8C0CC]">Status</span>
                <strong
                  className={
                    selectedOrder.paymentStatus === "received"
                      ? "text-[#7bd89a]"
                      : "text-[#FFBD45]"
                  }
                >
                  {selectedOrder.paymentStatus === "received"
                    ? "✓ Received"
                    : "Pending"}
                </strong>
              </div>

              {selectedOrder.paymentStatus === "received" && (
                <>
                  <div className="flex items-center justify-between gap-3 border-b border-[#293647] py-3">
                    <span className="text-[#B8C0CC]">Mode</span>
                    <strong className="break-words">
                      {selectedOrder.paymentMode}
                    </strong>
                  </div>

                  <div className="flex items-center justify-between gap-3 py-3">
                    <span className="text-[#B8C0CC]">Received By</span>
                    <strong className="break-words">
                      {selectedOrder.receivedBy}
                    </strong>
                  </div>
                </>
              )}
            </div>

            {selectedOrder.status === "completed" &&
              selectedOrder.paymentStatus === "received" && (
                <button
                  type="button"
                  onClick={() => deleteOrder(selectedOrder)}
                  disabled={deletingOrder}
                  className="mt-5 w-full rounded-xl border border-red-700 bg-red-950/40 px-4 py-3 text-sm font-bold text-red-300 transition hover:bg-red-900/60 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {deletingOrder ? "Deleting Order…" : "🗑 Delete This Order"}
                </button>
              )}
          </div>
        </div>
      )}

      {/* NOTIFICATIONS */}

      {showNotifications && (
        <NotificationPanel onClose={() => setShowNotifications(false)} />
      )}

      {/* PAYMENT MODAL */}

      {showPaymentModal && selectedPaymentOrder && (
        <PaymentModal
          order={selectedPaymentOrder}
          onClose={handleClosePayment}
          onPaymentSaved={handlePaymentSaved}
        />
      )}
    </div>
  );
}

export default Admin;
