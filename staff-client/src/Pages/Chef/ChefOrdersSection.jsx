function ChefOrdersSection({
  activeTab,
  selectedMergeOrders,
  filteredOrders,
  getTabTitle,
  setSelectedMergeOrders,
  mergingOrders,
  handleMergeOrders,
  handleMergeSelection,
  orders,
  handleAcceptOrder,
  handleCompleteOrder,
  handlePayment,
  isWithinThreeDays,
}) {
  const selectedHut = orders.find((order) =>
    selectedMergeOrders.includes(order.mongoId),
  )?.Huts;
  const selectedMergeTotal = orders
    .filter((order) => selectedMergeOrders.includes(order.mongoId))
    .reduce((sum, order) => sum + (Number(order.total) || 0), 0);

  return (
      <section className="mx-auto w-full min-w-0 max-w-[900px]">
        {/* HEADING */}

        <div className="mb-4 flex min-w-0 items-center justify-between gap-3 sm:mb-[15px]">
          <div>
            <h2 className="m-0 break-words text-lg text-[#FFF8F0] sm:text-xl">{getTabTitle()}</h2>

            {activeTab === "successful" && (
              <p className="mt-1 text-[11px] text-[#B8C0CC]">
                Payment history • Last 3 days
              </p>
            )}

            {activeTab === "completed" && selectedMergeOrders.length > 0 && (
              <p className="mt-[6px] text-[13px]">
                {selectedMergeOrders.length} orders selected • Combined total: ₹{selectedMergeTotal.toLocaleString("en-IN")}
              </p>
            )}
          </div>

          <span className="flex h-[27px] min-w-[27px] items-center justify-center rounded-full bg-[#172538] px-[7px] text-[12px] font-bold text-[#FFBD45]">
            {filteredOrders.length}
          </span>
        </div>

        {/* =================================
            MERGE BUTTON
        ================================= */}

        {activeTab === "completed" && selectedMergeOrders.length >= 2 && (
          <button
            onClick={handleMergeOrders}
            disabled={mergingOrders}
            className={`mb-[15px] w-full rounded-xl border-none px-4 py-[13px] text-[14px] font-bold ${
              mergingOrders ? "cursor-not-allowed opacity-70" : "cursor-pointer"
            }`}
          >
            {mergingOrders
              ? "Merging Orders..."
              : `Merge & Pay ₹${selectedMergeTotal.toLocaleString("en-IN")}`}
          </button>
        )}

        {/* =================================
            ORDER LIST
        ================================= */}

        <div className="flex flex-col gap-[15px]">
          {filteredOrders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#293647] px-5 py-[55px] text-center">
              <span className="mb-[10px] block text-[35px]">
                {activeTab === "successful" ? (
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="mx-auto h-9 w-9 text-[#FFBD45]">
                    <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.7"/>
                    <path d="M3 10h18M7 15h4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
                  </svg>
                ) : (
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="mx-auto h-9 w-9 text-[#FFBD45]">
                    <path d="M4 10h16l-2 9H6l-2-9ZM3 7h18M8 4h8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
              </span>

              <p className="m-0 text-[14px] text-[#B8C0CC]">
                {activeTab === "successful"
                  ? "No successful orders in the last 3 days"
                  : "No orders here"}
              </p>
            </div>
          ) : (
            filteredOrders.map((order) => (
              <div
                className={[
                  activeTab === "successful"
                    ? "rounded-2xl border border-[rgba(123,216,154,0.25)] bg-[#111D2C] p-[18px] transition duration-200 hover:border-[rgba(123,216,154,0.5)] max-[700px]:p-[15px]"
                    : "rounded-2xl border border-[#293647] bg-[#111D2C] p-[18px] transition duration-200 hover:border-[#3A4A5F] max-[700px]:p-[15px]",
                  activeTab === "completed" &&
                  selectedHut !== undefined &&
                  String(order.Huts) !== String(selectedHut)
                    ? "opacity-35 blur-[1px]"
                    : "",
                ].join(" ")}
                key={order.mongoId}
              >
                {/* =================================
                    ORDER HEADER
                ================================= */}

                <div className="flex items-center justify-between gap-[10px] border-b border-[#293647] pb-[14px]">
                  <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-[10px]">
                    <span className="break-all text-base font-extrabold text-[#FFBD45] sm:text-lg">
                      #{order.id}
                    </span>

                    <span className="text-xs text-[#B8C0CC] sm:text-[13px]">
                      Huts {order.Huts}
                    </span>
                  </div>

                  <span
                    className={
                      order.status === "pending"
                        ? "rounded-full bg-[rgba(255,189,34,0.12)] px-[10px] py-[6px] text-[11px] font-extrabold uppercase text-[#FFBD45] max-[700px]:px-2 max-[700px]:py-[5px] max-[700px]:text-[9px]"
                        : order.status === "completed"
                          ? "rounded-full bg-[rgba(100,200,130,0.12)] px-[10px] py-[6px] text-[11px] font-extrabold uppercase text-[#7bd89a] max-[700px]:px-2 max-[700px]:py-[5px] max-[700px]:text-[9px]"
                          : "rounded-full bg-[rgba(100,170,255,0.12)] px-[10px] py-[6px] text-[11px] font-extrabold uppercase text-[#7db8ff] max-[700px]:px-2 max-[700px]:py-[5px] max-[700px]:text-[9px]"
                    }
                  >
                    {order.status === "pending" && "Pending"}

                    {order.status === "cooking" && "Cooking"}

                    {order.status === "completed" && "Completed"}
                  </span>
                </div>

                {/* =================================
                    MERGE CHECKBOX
                ================================= */}

                {activeTab === "completed" &&
                  order.status === "completed" &&
                  order.paymentStatus !== "received" && (
                    <label
                      className={`mt-3 flex items-center gap-2 text-[13px] ${
                        selectedHut !== undefined &&
                        String(order.Huts) !== String(selectedHut)
                          ? "cursor-not-allowed opacity-50"
                          : "cursor-pointer"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedMergeOrders.includes(order.mongoId)}
                        disabled={
                          selectedHut !== undefined &&
                          String(order.Huts) !== String(selectedHut)
                        }
                        onChange={() => handleMergeSelection(order)}
                      />
                      Select for merge
                    </label>
                  )}

                {/* =================================
                    ORDER TIME
                ================================= */}

                {activeTab === "successful" && order.completedAt && (
                  <div className="pt-[11px] text-[11px] text-[#B8C0CC]">
                    {new Date(order.completedAt).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}

                    {" • "}

                    {new Date(order.completedAt).toLocaleTimeString("en-IN", {
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: true,
                    })}
                  </div>
                )}

                {/* =================================
                    FOOD ITEMS
                ================================= */}

                <div className="py-[13px]">
                  {order.items.map((item, index) => (
                    <div
                      className="flex min-w-0 items-start justify-between gap-3 py-[5px] text-sm text-[#FFF8F0]"
                      key={index}
                    >
                      <span className="min-w-0 break-words">{item.name}</span>

                      <strong className="text-[13px] text-[#B8C0CC]">
                        × {item.quantity}
                      </strong>
                    </div>
                  ))}
                </div>

                {/* =================================
                    TOTAL
                ================================= */}

                <div className="mt-[10px] flex items-center justify-between gap-3 font-bold">
                  <span>Total</span>

                  <span>₹{order.total}</span>
                </div>

                {/* =================================
                    SUCCESSFUL PAYMENT DETAILS
                ================================= */}

                {activeTab === "successful" && (
                  <div className="mt-[5px] rounded-[11px] border border-[#293647] bg-[#0D1725] p-3 sm:p-[13px]">
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-[7px] text-xs text-[#B8C0CC]">
                      <span>Payment</span>

                      <strong className="text-[12px] text-[#7bd89a]">
                        ✓ Received
                      </strong>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-[7px] text-xs text-[#B8C0CC]">
                      <span>Payment Mode</span>

                      <strong className="text-[12px] text-[#FFF8F0]">
                        {order.paymentMode === "online" ? "Online" : "Offline"}
                      </strong>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-[7px] text-xs text-[#B8C0CC]">
                      <span>Received By</span>

                      <strong className="text-[12px] text-[#FFF8F0]">
                        {order.receivedBy === "chef" ? "Chef" : "Admin"}
                      </strong>
                    </div>
                  </div>
                )}

                {/* =================================
                    PENDING ACTION
                ================================= */}

                {order.status === "pending" && (
                  <button
                    className="mt-3 h-11 w-full cursor-pointer rounded-[10px] border border-[#FFBD45] bg-[#FFBD45] text-[14px] font-bold text-[#20170B] transition duration-200 hover:bg-[#FFD27A]"
                    onClick={() => handleAcceptOrder(order)}
                  >
                    Accept Order
                  </button>
                )}

                {/* =================================
                    COOKING ACTION
                ================================= */}

                {order.status === "cooking" && (
                  <button
                    className="mt-3 h-11 w-full cursor-pointer rounded-[10px] border border-[#4a4654] bg-[#172538] text-[14px] font-bold text-[#FFF8F0] transition duration-200 hover:border-[#FFBD45] hover:text-[#FFBD45]"
                    onClick={() => handleCompleteOrder(order)}
                  >
                    Mark as Completed
                  </button>
                )}

                {/* =================================
                    PAYMENT ACTION
                ================================= */}

                {order.status === "completed" &&
                  order.paymentStatus !== "received" && (
                    <button
                      className="mt-3 h-11 w-full cursor-pointer rounded-[10px] border border-[#FFBD45] bg-transparent text-[14px] font-bold text-[#FFBD45] transition duration-200 hover:bg-[#FFBD45] hover:text-[#20170B]"
                      onClick={() => handlePayment(order)}
                    >
                      Payment
                    </button>
                  )}
              </div>
            ))
          )}
        </div>
      </section>
  );
}

export default ChefOrdersSection;
