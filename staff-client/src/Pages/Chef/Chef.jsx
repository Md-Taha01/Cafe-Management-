import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import ChefHeader from "./ChefHeader";
import ChefOrderTabs from "./ChefOrderTabs";
import ChefOrdersSection from "./ChefOrdersSection";
import ChefModals from "./ChefModals";

function Chef() {
  const navigate = useNavigate();

  // =================================
  // CURRENT DATE & TIME
  // =================================

  const [currentDateTime, setCurrentDateTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // =================================
  // NOTIFICATION PANEL
  // =================================

  const [showNotifications, setShowNotifications] = useState(false);

  // =================================
  // PAYMENT MODAL
  // =================================

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPaymentOrder, setSelectedPaymentOrder] = useState(null);

  // =================================
  // ORDERS
  // =================================

  const [orders, setOrders] = useState([]);

  // =================================
  // MERGE ORDERS
  // =================================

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

  const getAuthToken = () => {
    return (
      localStorage.getItem("token") ||
      localStorage.getItem("jwtToken") ||
      localStorage.getItem("accessToken")
    );
  };

  // =================================
  // FORMAT BACKEND ORDER
  // =================================

  const formatOrder = (order) => {
    return {
      id: order.orderNumber || order._id,
      mongoId: order._id,
      Huts: order.HutsNumber,

      items: (order.items || []).map((item) => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        subtotal: item.subtotal,
      })),

      total: order.subtotal,
      status: order.orderStatus,

      paymentStatus: order.payment?.status || "pending",

      paymentMode: order.payment?.paymentMode
        ? order.payment.paymentMode.toLowerCase()
        : null,

      receivedBy: order.payment?.receivedBy
        ? order.payment.receivedBy.toLowerCase()
        : null,

      completedAt:
        order.orderStatus === "completed" ? order.updatedAt : null,

      createdAt: order.createdAt,

      billingGroupId: order.billingGroupId || null,
    };
  };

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
      console.error("Chef orders fetch error:", error);
    }
  };

  // =================================
  // AUTO REFRESH ORDERS
  // =================================

  useEffect(() => {
    fetchOrders();

    const orderRefresh = setInterval(() => {
      fetchOrders();
    }, 3000);

    return () => clearInterval(orderRefresh);
  }, []);

  // =================================
  // ACTIVE TAB
  // =================================

  const [activeTab, setActiveTab] = useState("new");

  // =================================
  // UPDATE ORDER STATUS
  // =================================

  const updateOrderStatus = async (mongoOrderId, status) => {
    try {
      const response = await fetch(
        `${API_URL}/api/orders/${mongoOrderId}/status`,
        {
          method: "PUT",
          headers: getAuthHeaders({
            "Content-Type": "application/json",
          }),
          body: JSON.stringify({
            status,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update order status");
      }

      return true;
    } catch (error) {
      console.error("Order status update error:", error);
      alert(error.message || "Failed to update order status.");
      return false;
    }
  };

  // =================================
  // ACCEPT ORDER
  // PENDING → CONFIRMED → COOKING
  // =================================

  const handleAcceptOrder = async (order) => {
    try {
      const confirmed = await updateOrderStatus(order.mongoId, "confirmed");

      if (!confirmed) return;

      const cooking = await updateOrderStatus(order.mongoId, "cooking");

      if (cooking) {
        await fetchOrders();
      }
    } catch (error) {
      console.error("Accept order error:", error);
    }
  };

  // =================================
  // COMPLETE ORDER
  // COOKING → READY → COMPLETED
  // =================================

  const handleCompleteOrder = async (order) => {
    try {
      const ready = await updateOrderStatus(order.mongoId, "ready");

      if (!ready) return;

      const completed = await updateOrderStatus(order.mongoId, "completed");

      if (completed) {
        await fetchOrders();
      }
    } catch (error) {
      console.error("Complete order error:", error);
    }
  };

  // =================================
  // OPEN PAYMENT MODAL
  // =================================

  const handlePayment = (order) => {
    setSelectedPaymentOrder(order);
    setShowPaymentModal(true);
  };

  // =================================
  // CLOSE PAYMENT
  // =================================

  const handleClosePayment = () => {
    setShowPaymentModal(false);
    setSelectedPaymentOrder(null);
  };

  // =================================
  // SAVE PAYMENT
  // INDIVIDUAL OR MERGED BILL
  // =================================

  const handlePaymentSaved = async (orderId, paymentData) => {
    try {
      if (!paymentData?.paymentMode) {
        alert("Please select a payment mode.");
        return;
      }

      // MERGED BILL PAYMENT

      if (
        selectedPaymentOrder?.isMerged &&
        selectedPaymentOrder?.billingGroupId
      ) {
        const billingGroupId = selectedPaymentOrder.billingGroupId;

        const response = await fetch(
          `${API_URL}/api/orders/billing/${billingGroupId}/payment`,
          {
            method: "PUT",
            headers: getAuthHeaders({
              "Content-Type": "application/json",
            }),
            body: JSON.stringify({
              paymentMode: paymentData.paymentMode,
              receivedBy: "Chef",
            }),
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Failed to process combined payment"
          );
        }

        alert(
          `Combined payment of ₹${result.data.totalAmount} received successfully.`
        );

        handleClosePayment();
        setSelectedMergeOrders([]);

        await fetchOrders();

        return;
      }

      // INDIVIDUAL PAYMENT

      const response = await fetch(
        `${API_URL}/api/orders/${selectedPaymentOrder.mongoId}/payment`,
        {
          method: "PUT",
          headers: getAuthHeaders({
            "Content-Type": "application/json",
          }),
          body: JSON.stringify({
            paymentMode: paymentData.paymentMode,
            receivedBy: "Chef",
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to process payment");
      }

      alert("Payment received successfully.");

      handleClosePayment();

      await fetchOrders();
    } catch (error) {
      console.error("Payment error:", error);

      alert(error.message || "Failed to process payment. Please try again.");
    }
  };

  // =================================
  // CHECK 3-DAY HISTORY
  // =================================

  const isWithinThreeDays = (completedAt) => {
    if (!completedAt) {
      return false;
    }

    const now = new Date();
    const completedDate = new Date(completedAt);

    const difference = now.getTime() - completedDate.getTime();

    const threeDays = 3 * 24 * 60 * 60 * 1000;

    return difference >= 0 && difference <= threeDays;
  };

  // =================================
  // SELECT ORDER FOR MERGING
  // =================================

  const handleMergeSelection = (order) => {
    if (order.status !== "completed" || order.paymentStatus === "received") {
      return;
    }

    setSelectedMergeOrders((previous) => {
      // Allow deselecting an order even after a hut has been selected.
      if (previous.includes(order.mongoId)) {
        return previous.filter((id) => id !== order.mongoId);
      }

      // A merged bill must contain orders from one hut only.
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

  // =================================
  // MERGE SELECTED ORDERS
  // =================================

  const handleMergeOrders = async () => {
    if (selectedMergeOrders.length < 2) {
      alert("Please select at least 2 orders to merge.");
      return;
    }

    try {
      const token = getAuthToken();

      if (!token) {
        alert("Please login to the Chef Portal first.");
        return;
      }

      setMergingOrders(true);

      const response = await fetch(`${API_URL}/api/orders/merge`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          orderIds: selectedMergeOrders,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to merge orders");
      }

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
      console.error("Merge orders error:", error);

      alert(error.message || "Failed to merge orders. Please try again.");
    } finally {
      setMergingOrders(false);
    }
  };

  // =================================
  // DATE AND TIME
  // =================================

  const day = currentDateTime.toLocaleDateString("en-IN", {
    weekday: "long",
  });

  const date = currentDateTime.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  const time = currentDateTime.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  // =================================
  // FILTER ORDERS
  // =================================

  const filteredOrders = orders
    .filter((order) => {
      if (activeTab === "new") {
        return order.status === "pending";
      }

      if (activeTab === "cooking") {
        return order.status === "cooking";
      }

      if (activeTab === "completed") {
        return (
          order.status === "completed" && order.paymentStatus !== "received"
        );
      }

      if (activeTab === "successful") {
        return (
          order.status === "completed" &&
          order.paymentStatus === "received" &&
          isWithinThreeDays(order.completedAt)
        );
      }

      return false;
    })
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

  // =================================
  // TAB TITLE
  // =================================

  const getTabTitle = () => {
    if (activeTab === "new") return "New Orders";
    if (activeTab === "cooking") return "Cooking Orders";
    if (activeTab === "completed") return "Completed Orders";
    if (activeTab === "successful") return "Successful Orders";

    return "Orders";
  };

  // =================================
  // RESPONSIVE RENDER
  // =================================

  return (
    <div className="box-border min-h-screen w-full max-w-full overflow-x-clip bg-[radial-gradient(circle_at_50%_0%,#0D1725_0%,#080F1A_45%,#080F1A_100%)] px-3 pb-8 pt-4 text-[#FFF8F0] [padding-left:max(0.75rem,env(safe-area-inset-left))] [padding-right:max(0.75rem,env(safe-area-inset-right))] sm:px-5 sm:pb-12 sm:pt-6 lg:px-7 lg:pb-[60px] lg:pt-[30px]">
      {/* HEADER */}

      <ChefHeader
        navigate={navigate}
        setShowNotifications={setShowNotifications}
        day={day}
        date={date}
        time={time}
      />

      {/* EVENT MANAGEMENT — INSIDE CHEF PORTAL */}

      <div className="mx-auto mb-4 w-full min-w-0 max-w-[900px]">
        <button
          type="button"
          onClick={() => navigate("/event-management")}
          className="flex min-h-12 w-full min-w-0 items-center gap-2 rounded-2xl border border-[#293647] bg-[#111D2C] px-3 py-3 text-left text-sm font-bold text-[#FFF8F0] transition hover:border-[#FFBD45] hover:bg-[#152337] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFBD45] sm:min-h-[58px] sm:gap-3 sm:px-5 sm:text-base"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#172538] text-lg sm:h-10 sm:w-10 sm:text-xl">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              className="h-5 w-5 text-[#FFBD45]"
            >
              <path
                d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1m-8.6 8.6-2.1 2.1"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
              <path
                d="M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Z"
                stroke="currentColor"
                strokeWidth="1.7"
              />
            </svg>
          </span>

          <span className="min-w-0 flex-1 break-words">
            Event Management
          </span>

          <span className="shrink-0 text-xl text-[#FFBD45]">→</span>
        </button>
      </div>

      {/* DISH AVAILABILITY */}

      <div className="mx-auto mb-4 w-full min-w-0 max-w-[900px]">
        <button
          type="button"
          onClick={() => navigate("/dish-availability")}
          className="flex min-h-12 w-full min-w-0 items-center gap-2 rounded-2xl border border-[#293647] bg-[#111D2C] px-3 py-3 text-left text-sm font-bold text-[#FFF8F0] transition hover:border-[#FFBD45] hover:bg-[#152337] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFBD45] sm:min-h-[58px] sm:gap-3 sm:px-5 sm:text-base"
        >
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#172538] text-lg text-[#FFBD45] sm:h-10 sm:w-10 sm:text-xl"
            aria-hidden="true"
          >
            ✓
          </span>

          <span className="min-w-0 flex-1 break-words">
            Dish Availability
          </span>

          <span className="shrink-0 text-xl text-[#FFBD45]">→</span>
        </button>
      </div>

      {/* ORDER TABS */}

      <div className="mx-auto w-full min-w-0 max-w-[900px]">
        <ChefOrderTabs
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          setSelectedMergeOrders={setSelectedMergeOrders}
        />
      </div>

      {/* ORDERS */}

      <div className="mx-auto mt-3 w-full min-w-0 max-w-[900px] sm:mt-4">
        <ChefOrdersSection
          activeTab={activeTab}
          selectedMergeOrders={selectedMergeOrders}
          filteredOrders={filteredOrders}
          getTabTitle={getTabTitle}
          setSelectedMergeOrders={setSelectedMergeOrders}
          mergingOrders={mergingOrders}
          handleMergeOrders={handleMergeOrders}
          handleMergeSelection={handleMergeSelection}
          orders={orders}
          handleAcceptOrder={handleAcceptOrder}
          handleCompleteOrder={handleCompleteOrder}
          handlePayment={handlePayment}
          isWithinThreeDays={isWithinThreeDays}
        />
      </div>

      {/* MODALS */}

      <ChefModals
        showNotifications={showNotifications}
        setShowNotifications={setShowNotifications}
        showPaymentModal={showPaymentModal}
        selectedPaymentOrder={selectedPaymentOrder}
        handleClosePayment={handleClosePayment}
        handlePaymentSaved={handlePaymentSaved}
      />
    </div>
  );
}

export default Chef;