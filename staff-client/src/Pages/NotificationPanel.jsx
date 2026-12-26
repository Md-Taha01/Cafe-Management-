import { useState } from "react";

function NotificationPanel({ onClose }) {
  const [notificationType, setNotificationType] = useState("broadcast");

  const [message, setMessage] = useState("");

  const [title, setTitle] = useState("Owl's Cafe");

  const quickMessages = [
    "Shawarma tayyar hai, tum kahaan?",
    "Owl’s is waiting… come fast!",
    "Nusrat Sahab aa gaye… Aap kahaan ho janaab?",
    "Breaking: Tumhari bhook full volume pe hai… aur Owl’s kitchen ready to respond.",
    "Owl’s Cafe is now open!",
  ];

 const handleSendNotification = async () => {
  if (!message.trim()) {
    alert("Please enter a notification message.");
    return;
  }

  try {
    const response = await fetch(
      "https://cafe-management-of7x.onrender.com/api/notifications/broadcast",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          message,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Failed to send notification"
      );
    }

    alert("Notification sent to customers!");

    setMessage("");
  } catch (error) {
    console.error("Send notification error:", error);

    alert(
      error.message ||
      "Failed to send notification"
    );
  }
};

  return (
    <div className="fixed inset-0 z-[1500] flex justify-start bg-[rgba(0,0,0,0.72)] backdrop-blur-sm">

      <div className="box-border h-screen w-[430px] max-w-[92vw] overflow-y-auto bg-[linear-gradient(180deg,#0D1725_0%,#080F1A_100%)] p-[25px] text-[#FFF8F0] shadow-[10px_0_35px_rgba(0,0,0,0.5)] max-[600px]:w-full max-[600px]:max-w-full max-[600px]:p-5">

        {/* HEADER */}

        <div className="flex items-start justify-start border-b border-[#293647] pb-2 gap-6">

          <button
            className="h-[38px] w-[38px] cursor-pointer rounded-full border-none bg-[#111D2C] text-[25px] text-[#FFF8F0] hover:text-[#FFBD45]"
            onClick={onClose}
          >
            ×
          </button> 
          <div>
            <span className="text-[8px] font-extrabold tracking-[1.5px] text-[#FFBD45]">
              STAFF TO CUSTOMER
            </span>

            <h2 className="mt-[5px] text-[20px] text-[#FFF8F0] max-[600px]:text-[21px]">
              Notifications
            </h2>
          </div>


        </div>

        {/* DESCRIPTION */}

        <p className="my-[15px] mb-[22px] text-[12px] leading-[1.6] text-[#B8C0CC]">
          Send a notification to all customers who have enabled notifications
        </p>

        {/* CUSTOMER / ORDER */}

        {notificationType === "customer" && (

          <div className="mb-[18px]">

            <label className="mb-[7px] block text-[13px] font-bold text-[#FFF8F0]">
              Order Number
            </label>

            <input
              type="text"
              placeholder="Example: #105"
              className="box-border w-full rounded-[10px] border border-[#293647] bg-[#111D2C] p-3 text-[13px] text-[#FFF8F0] outline-none placeholder:text-[#77727f] focus:border-[#FFBD45]"
            />

          </div>

        )}

        {/* TITLE */}

        <div className="mb-[18px]">

          <label className="mb-[7px] block text-[13px] font-bold text-[#FFF8F0]">
            Notification Title
          </label>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Notification title"
            className="box-border w-full rounded-[10px] border border-[#293647] bg-[#111D2C] p-3 text-[13px] text-[#FFF8F0] outline-none placeholder:text-[#77727f] focus:border-[#FFBD45]"
          />

        </div>

        {/* MESSAGE */}

        <div className="mb-[18px]">

          <label className="mb-[7px] block text-[13px] font-bold text-[#FFF8F0]">
            Message
          </label>

          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write your message..."
            rows="4"
            className="box-border min-h-[100px] w-full resize-y rounded-[10px] border border-[#293647] bg-[#111D2C] p-3 font-[inherit] text-[13px] text-[#FFF8F0] outline-none placeholder:text-[#77727f] focus:border-[#FFBD45]"
          />

        </div>

        {/* QUICK MESSAGES */}

        <div className="mt-[5px]">

          <h3 className="mb-[10px] text-[14px] text-[#FFBD45]">
            Quick Messages
          </h3>

          <div className="flex flex-col gap-[7px]">

            {quickMessages.map((quickMessage, index) => (

              <button
                key={index}
                onClick={() => setMessage(quickMessage)}
                className="cursor-pointer rounded-[9px] border border-[#293647] bg-[#111D2C] px-3 py-[10px] text-left text-[12px] text-[#B8C0CC] transition duration-200 hover:border-[#FFBD45] hover:text-[#FFBD45]"
              >
                {quickMessage}
              </button>

            ))}

          </div>

        </div>

        {/* SEND */}

        <button
          className="mt-[25px] h-12 w-full cursor-pointer rounded-[11px] border-none bg-[#FFBD45] text-[14px] font-extrabold text-[#080F1A] transition duration-200 hover:-translate-y-px hover:bg-[#FFD27A]"
          onClick={handleSendNotification}
        >
          Send Notification
        </button>

      </div>

    </div>
  );
}

export default NotificationPanel;