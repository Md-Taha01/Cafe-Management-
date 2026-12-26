import { useCallback, useEffect, useRef, useState } from "react";

import QRScanner from "./components/QRScanner";
import Menu from "./components/Menu";
import Cart from "./components/Cart";
import EventBooking from "./components/EventBooking";
import EventPortal from "./components/EventPortal";
import WelcomeScreen from "./components/WelcomeScreen";
import OrderNotification from "./components/Notifications/OrderNotification";

// import "./App.css";
import socket from "./socket";
import {
  handleIncomingNotification,
} from "./components/Notifications/NotificationService";

function App() {
  // =================================
  // SCREEN STATES
  // =================================

  const [showScanner, setShowScanner] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [eventScreen, setEventScreen] = useState("none");

  // =================================
  // Huts
  // =================================

  const [HutsNumber, setHutsNumber] = useState(null);

  // =================================
  // CART
  // =================================

  const [cart, setCart] = useState([]);

  // =================================
  // ORDER STATUS
  // =================================

  const [orderedItems, setOrderedItems] = useState([]);
  const [showOrderStatus, setShowOrderStatus] = useState(false);
  const [orderExpanded, setOrderExpanded] = useState(false);

  // =================================
  // CURRENT ORDER ID
  // =================================

  const [currentOrderId, setCurrentOrderId] = useState(null);

  // =================================
  // CUSTOMER NOTIFICATION TOAST
  // =================================

  const [customerNotification, setCustomerNotification] =
    useState(null);

  const lastOrderStatusRef = useRef(null);

  // =================================
  // SOCKET.IO NOTIFICATIONS
  // =================================

  useEffect(() => {
    const joinOrderRoom = () => {
      if (!currentOrderId) {
        return;
      }

      socket.emit("joinOrder", currentOrderId);

      console.log(
        `Customer joined order_${currentOrderId}`
      );
    };

    const handleConnect = () => {
      console.log(
        "Customer connected to Socket.IO 🦉",
        socket.id
      );

      // Rejoin after a reconnect.
      joinOrderRoom();
    };

    const handleDisconnect = (reason) => {
      console.log(
        "Customer Socket.IO disconnected:",
        reason
      );
    };

    const handleOrderNotification = (notification) => {
      console.log(
        "🔔 Order Notification received:",
        notification
      );

      // Ignore notifications belonging to another order.
      if (
        currentOrderId &&
        notification?.order &&
        String(notification.order)
          // String(currentOrderId)
      ) {
        return;
      }

      const notificationData = {
        title:
          notification?.title ||
          "Order Update",

        message:
          notification?.message ||
          "Your order has been updated.",
      };

      lastOrderStatusRef.current =
        notification?.type ||
        lastOrderStatusRef.current;

      // Show a real floating toast.
      setCustomerNotification(notificationData);
    };

    const handleCustomerNotification = async (notification) => {
      console.log(
        "📢 Customer Notification received:",
        notification
      );

      const notificationData = {
        title:
          notification?.title ||
          "Owl's Cafe",

        message:
          notification?.message ||
          "You have a new notification.",
      };

      // Show the notification on the customer panel.
      setCustomerNotification(notificationData);

      // Save it through the existing notification service.
      await handleIncomingNotification({
        title: notificationData.title,
        message: notificationData.message,
        type: notification?.type || "broadcast",
      });
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);

    socket.on(
      "orderNotification",
      handleOrderNotification
    );

    socket.on(
      "customerNotification",
      handleCustomerNotification
    );

    // If the socket is already connected when the
    // order ID changes, join immediately.
    if (socket.connected) {
      joinOrderRoom();
    }

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);

      socket.off(
        "orderNotification",
        handleOrderNotification
      );

      socket.off(
        "customerNotification",
        handleCustomerNotification
      );
    };
  }, [currentOrderId]);

  // =================================
  // ORDER STATUS FALLBACK
  // =================================

  // If a socket event is missed, polling still detects the
  // status change and shows the same floating notification.

  useEffect(() => {
    if (!currentOrderId) {
      lastOrderStatusRef.current = null;
      return;
    }

    const statusMessages = {
      pending: {
        title: "Order Pending",
        message: "Your order has been received.",
      },

      confirmed: {
        title: "Order Confirmed",
        message: "Your order has been confirmed.",
      },

      cooking: {
        title: "Order Cooking",
        message:
          "Your order is now being prepared.",
      },

      ready: {
        title: "Order Ready",
        message:
          "Your order is ready for pickup.",
      },

      completed: {
        title: "Order Completed",
        message:
          "Your order has been completed.",
      },

      cancelled: {
        title: "Order Cancelled",
        message:
          "Your order has been cancelled.",
      },
    };

    const checkOrderStatus = async () => {
      try {
        const response = await fetch(
          `https://cafe-management-of7x.onrender.com/api/orders/${currentOrderId}`
        );

        const result = await response.json();

        if (!response.ok || !result?.data) {
          return;
        }

        const status = result.data.orderStatus;

        if (!lastOrderStatusRef.current) {
          lastOrderStatusRef.current = status;
          return;
        }

        if (
          status !== lastOrderStatusRef.current &&
          statusMessages[status]
        ) {
          lastOrderStatusRef.current = status;

          setCustomerNotification(
            statusMessages[status]
          );
        }
      } catch (error) {
        console.error(
          "Order status notification check error:",
          error
        );
      }
    };

    checkOrderStatus();

    const interval = setInterval(
      checkOrderStatus,
      2500
    );

    return () => clearInterval(interval);
  }, [currentOrderId]);

  // =================================
  // AUTO-CLOSE NOTIFICATION
  // =================================

  useEffect(() => {
    if (!customerNotification) {
      return;
    }

    const timer = setTimeout(() => {
      setCustomerNotification(null);
    }, 6000);

    return () => clearTimeout(timer);
  }, [customerNotification]);

  // =================================
  // QR SCAN SUCCESS
  // =================================

  const handleScanSuccess = useCallback(
    (decodedText) => {
      console.log("QR Code:", decodedText);

      setHutsNumber(decodedText);

      // Start fresh for new Huts scan
      setCart([]);
      setOrderedItems([]);
      setShowOrderStatus(false);
      setOrderExpanded(false);
      setCurrentOrderId(null);
      setCustomerNotification(null);

      setShowScanner(false);
    },
    []
  );

  // =================================
  // GET CART ITEM KEY
  // =================================

  /*
    Every MongoDB menu item has a unique _id.

    Example:

    Chicken Cheese Pizza - Small
    _id: 671abc...

    Chicken Cheese Pizza - Large
    _id: 671def...

    Therefore _id is the primary cart identifier.
  */

  const getCartItemKey = (item) => {
    if (!item) {
      return "";
    }

    if (typeof item === "string") {
      return item;
    }

    if (item._id) {
      return String(item._id);
    }

    if (item.menuItem) {
      return String(item.menuItem);
    }

    return [
      item.category || "",
      item.name || "",
      item.type || "",
      item.size || "",
    ]
      .join("|")
      .toLowerCase();
  };

  // =================================
  // ADD TO CART
  // =================================

  const addToCart = (item) => {
    setCart((currentCart) => {
      const itemKey = getCartItemKey(item);

      const existingItem = currentCart.find(
        (cartItem) =>
          getCartItemKey(cartItem) === itemKey
      );

      if (existingItem) {
        return currentCart.map((cartItem) =>
          getCartItemKey(cartItem) === itemKey
            ? {
                ...cartItem,
                quantity:
                  cartItem.quantity + 1,
              }
            : cartItem
        );
      }

      return [
        ...currentCart,
        {
          ...item,
          quantity: 1,
        },
      ];
    });
  };

  // =================================
  // INCREASE QUANTITY
  // =================================

  const increaseQuantity = (itemOrId) => {
    const itemKey = getCartItemKey(itemOrId);

    setCart((currentCart) =>
      currentCart.map((item) =>
        getCartItemKey(item) === itemKey
          ? {
              ...item,
              quantity: item.quantity + 1,
            }
          : item
      )
    );
  };

  // =================================
  // DECREASE QUANTITY
  // =================================

  const decreaseQuantity = (itemOrId) => {
    const itemKey = getCartItemKey(itemOrId);

    setCart((currentCart) =>
      currentCart
        .map((item) =>
          getCartItemKey(item) === itemKey
            ? {
                ...item,
                quantity: item.quantity - 1,
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // =================================
  // CART TOTALS
  // =================================

  const totalItems = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const totalPrice = cart.reduce(
    (total, item) =>
      total + item.price * item.quantity,
    0
  );

  // =================================
  // ORDER TOTALS
  // =================================

  const orderedTotalItems = orderedItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const orderedTotalPrice = orderedItems.reduce(
    (total, item) =>
      total + item.price * item.quantity,
    0
  );

  // =================================
  // PLACE ORDER
  // =================================

  const handlePlaceOrder = async () => {
    if (cart.length === 0) {
      return;
    }

    if (!HutsNumber) {
      return;
    }

    // ---------------------------------
    // Prepare backend order
    // ---------------------------------

    const orderItems = cart.map((item) => ({
      menuItem: item._id || item.menuItem,
      quantity: item.quantity,
    }));

    // Check that every item has a MongoDB ID
    const missingMenuItem = orderItems.some(
      (item) => !item.menuItem
    );

    if (missingMenuItem) {
      console.error(
        "One or more cart items do not have a MongoDB MenuItem ID."
      );

      alert(
        "Menu data is not connected to the server yet. Please refresh and try again."
      );

      return;
    }

    try {
      // =================================
      // CHECK LATEST MENU AVAILABILITY
      // =================================

      // Check the latest availability before submitting the order.
      // The backend still performs its own validation when creating the order.

      const menuResponse = await fetch(
        "https://cafe-management-of7x.onrender.com/api/menu"
      );

      if (menuResponse.ok) {
        const menuResult = await menuResponse.json();

        const latestMenu = Array.isArray(menuResult)
          ? menuResult
          : menuResult?.data;

        if (Array.isArray(latestMenu)) {
          const unavailableItems = cart.filter((cartItem) => {
            const cartItemId = String(
              cartItem._id || cartItem.menuItem || ""
            );

            const latestItem = latestMenu.find(
              (menuItem) => String(menuItem._id) === cartItemId
            );

            return (
              !latestItem ||
              latestItem.isAvailable === false
            );
          });

          if (unavailableItems.length > 0) {
            const unavailableNames = unavailableItems
              .map((item) => item.name || "An item")
              .join(", ");

            alert(
              `These items are no longer available: ${unavailableNames}. Please remove them from your cart and try again.`
            );

            return;
          }
        }
      }

      // ---------------------------------
      // SEND ORDER TO BACKEND
      // ---------------------------------

      const response = await fetch(
        "https://cafe-management-of7x.onrender.com/api/orders",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            HutsNumber: Number(HutsNumber),
            items: orderItems,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        console.error(
          "Order creation failed:",
          result
        );

        alert(
          result.message ||
            "Failed to place order."
        );

        return;
      }

      // ---------------------------------
      // BACKEND CREATED THE ORDER
      // ---------------------------------

      const createdOrder = result.data;

      console.log(
        "Order created successfully:",
        createdOrder
      );

      // Save actual MongoDB order ID
      setCurrentOrderId(createdOrder._id);

      // Join Socket.IO room.
      // The effect above will also rejoin automatically
      // if the socket reconnects later.

      if (socket.connected) {
        socket.emit(
          "joinOrder",
          createdOrder._id
        );

        console.log(
          `Customer joined order_${createdOrder._id}`
        );
      } else {
        console.log(
          "Socket is not connected yet. It will join the order room when connected."
        );
      }

      // ---------------------------------
      // UPDATE LOCAL ORDER DISPLAY
      // ---------------------------------

      const newOrder = cart.map((item) => ({
        ...item,
      }));

      setOrderedItems((currentOrders) => {
        const updatedOrders = [
          ...currentOrders,
        ];

        newOrder.forEach((newItem) => {
          const newItemKey =
            getCartItemKey(newItem);

          const existingIndex =
            updatedOrders.findIndex(
              (item) =>
                getCartItemKey(item) ===
                newItemKey
            );

          if (existingIndex >= 0) {
            updatedOrders[existingIndex] = {
              ...updatedOrders[
                existingIndex
              ],

              quantity:
                updatedOrders[
                  existingIndex
                ].quantity +
                newItem.quantity,
            };
          } else {
            updatedOrders.push({
              ...newItem,
            });
          }
        });

        return updatedOrders;
      });

      // ---------------------------------
      // CLEAR CART
      // ---------------------------------

      setCart([]);

      // Return to menu
      setShowCart(false);

      // Show order status
      setShowOrderStatus(true);

      setOrderExpanded(false);
    } catch (error) {
      console.error(
        "Place order error:",
        error
      );

      alert(
        "Unable to connect to the Owls Cafe server."
      );
    }
  };

  // =================================
  // CANCEL ALL CART ITEMS
  // =================================

  const handleCancelAll = () => {
    setCart([]);
  };

  // =================================
  // BACK FROM MENU
  // =================================

  const handleBackFromMenu = () => {
    setHutsNumber(null);

    setCart([]);
    setOrderedItems([]);
    setCurrentOrderId(null);
    setCustomerNotification(null);

    setShowOrderStatus(false);
    setOrderExpanded(false);
  };

  // =================================
  // EVENT BOOKING SCREEN
  // =================================

  if (eventScreen === "portal") {
    return (
      <div className="min-h-screen w-full bg-[#11101a] text-white flex flex-col">
        <EventPortal
          onBack={() => setEventScreen("none")}
          onNewEvent={() =>
            setEventScreen("new")
          }
        />
      </div>
    );
  }

  if (eventScreen === "new") {
    return (
      <div className="min-h-screen w-full bg-[#11101a] text-white flex flex-col">
        <EventBooking
          onBack={() =>
            setEventScreen("portal")
          }
        />
      </div>
    );
  }

  // =================================
  // QR SCANNER SCREEN
  // =================================

  if (showScanner) {
    return (
      <div className="min-h-screen w-full bg-[#11101a] text-white flex flex-col">
        <QRScanner
          onScanSuccess={handleScanSuccess}
          onClose={() =>
            setShowScanner(false)
          }
        />
      </div>
    );
  }

  // =================================
  // CART SCREEN
  // =================================

  if (showCart) {
    return (
      <div className="min-h-screen w-full bg-[#11101a] text-white flex flex-col">
        <Cart
          cart={cart}
          onIncrease={increaseQuantity}
          onDecrease={decreaseQuantity}
          onClose={() =>
            setShowCart(false)
          }
          onPlaceOrder={handlePlaceOrder}
          onCancelAll={handleCancelAll}
        />
      </div>
    );
  }

  // =================================
  // MENU SCREEN
  // =================================

  if (HutsNumber) {
    return (
      <div className="min-h-screen w-full max-width: 480px mx-auto bg-[#11101a] text-white">
        <OrderNotification
          notification={customerNotification}
          onClose={() =>
            setCustomerNotification(null)
          }
        />

        <Menu
          HutsNumber={HutsNumber}
          onBack={handleBackFromMenu}
          cart={cart}
          onAddToCart={addToCart}
          onIncrease={increaseQuantity}
          onDecrease={decreaseQuantity}
          totalItems={totalItems}
          totalPrice={totalPrice}
          onViewCart={() =>
            setShowCart(true)
          }

          // ORDER STATUS
          orderedItems={orderedItems}
          orderedTotalItems={
            orderedTotalItems
          }
          orderedTotalPrice={
            orderedTotalPrice
          }
          showOrderStatus={
            showOrderStatus
          }
          orderExpanded={orderExpanded}
          onToggleOrder={() =>
            setOrderExpanded(
              (previous) => !previous
            )
          }
          orderStatus={
            lastOrderStatusRef.current ||
            "pending"
          }
        />
      </div>
    );
  }

  // =================================
  // WELCOME SCREEN
  // =================================

  return (
    <WelcomeScreen
      onScanQR={() =>
        setShowScanner(true)
      }
      onEvent={() =>
        setEventScreen("portal")
      }
    />
  );
}

export default App;