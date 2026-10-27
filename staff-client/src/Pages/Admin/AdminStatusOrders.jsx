
import React from 'react';

function AdminStatusOrders({
  selectedStatus,
  setSelectedStatus,
  orders,
  setSelectedOrder,
  acceptOrder,
  completeOrder,
  handlePayment,
  selectedMergeOrders = [],
  handleMergeSelection,
  handleMergeOrders,
  mergingOrders = false,
}) {
  const selectedHut = orders.find((order) =>
    selectedMergeOrders.includes(order.mongoId),
  )?.Huts;
  const selectedMergeTotal = orders
    .filter((order) => selectedMergeOrders.includes(order.mongoId))
    .reduce((sum, order) => sum + (Number(order.total) || 0), 0);

  const visibleOrders = orders.filter((order) => {
    if (selectedStatus === "pending") return order.status === "pending";
    if (selectedStatus === "cooking") return order.status === "cooking";
    if (selectedStatus === "completed") {
      return order.status === "completed" && order.paymentStatus !== "received";
    }
    if (selectedStatus === "paid") {
      return order.status === "completed" && order.paymentStatus === "received";
    }
    return false;
  });

  return (
    <div>
      {selectedStatus && (
        <div className="mt-[18px] border-t border-[#293647] pt-[18px]">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <span className="font-extrabold text-[9px] tracking-[1.5px] text-[#FFBD45]">
                {selectedStatus === "pending" && "PENDING ORDERS"}

                {selectedStatus === "cooking" && "COOKING ORDERS"}

                {selectedStatus === "completed" && "COMPLETED ORDERS"}

                {selectedStatus === "paid" && "PAID ORDERS"}
              </span>

              <h3 className="mt-1 text-[17px]">Orders</h3>
            </div>

            <button
              className="h-[34px] w-[34px] cursor-pointer rounded-full border border-[#293647] bg-[#111D2C] text-[21px] text-[#B8C0CC] hover:border-[#FFBD45] hover:text-[#FFBD45]"
              onClick={() => setSelectedStatus(null)}
            >
              ×
            </button>
          </div>

          {selectedStatus === "completed" && selectedMergeOrders.length > 0 && (
            <div className="mb-3 rounded-xl border border-[#293647] bg-[#0D1725] p-3">
              <p className="mb-2 text-xs text-[#B8C0CC]">
                {selectedMergeOrders.length} orders selected
                {selectedHut !== undefined ? ` • Hut ${selectedHut}` : ""}
                {` • Combined total: ₹${selectedMergeTotal.toLocaleString("en-IN")}`}
              </p>
              {selectedMergeOrders.length >= 2 && (
                <button
                  type="button"
                  onClick={handleMergeOrders}
                  disabled={mergingOrders}
                  className="w-full rounded-lg border border-[#FFBD45] bg-[#FFBD45] px-3 py-2.5 text-sm font-bold text-[#20170B] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {mergingOrders ? "Merging Orders..." : `Merge & Pay ₹${selectedMergeTotal.toLocaleString("en-IN")}`}
                </button>
              )}
            </div>
          )}

          <div className="flex flex-col gap-[9px]">
            {visibleOrders
              .sort((a, b) => String(b.id).localeCompare(String(a.id)))
              .map((order) => (
                <div
                  className={`rounded-xl border border-[#293647] bg-[#111D2C] p-[14px] transition duration-200 hover:border-[#293647] ${
                    selectedStatus === "completed" &&
                    selectedHut !== undefined &&
                    String(order.Huts) !== String(selectedHut)
                      ? "opacity-35 blur-[1px]"
                      : ""
                  }` }
                  key={order.id}
                >
                  {/* BASIC INFORMATION */}

                  <div className="mb-3 flex items-center justify-between gap-[15px]">
                    <div className="flex items-center gap-3">
                      <strong className="text-[17px] text-[#FFBD45]">
                        #{order.id}
                      </strong>

                      <span className="text-[12px] text-[#B8C0CC]">
                        Huts {order.Huts}
                      </span>
                    </div>

                    <strong className="text-[16px] text-[#FFF8F0]">
                      ₹{order.total.toLocaleString("en-IN")}
                    </strong>
                  </div>

                  {selectedStatus === "completed" && (
                    <label
                      className={`mb-3 flex items-center gap-2 text-[12px] ${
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
                        onChange={() => handleMergeSelection?.(order)}
                      />
                      Select for merge
                    </label>
                  )}

                  {/* ACTIONS */}

                  <div className="grid grid-cols-2 gap-2 max-[500px]:grid-cols-1">
                    <button
                      className="flex h-auto min-h-[40px] w-full cursor-pointer items-center justify-center gap-2 rounded-[9px] border border-[#293647] bg-[#111D2C] font-[inherit] text-[12px] font-bold text-[#B8C0CC] transition duration-200 ease-in-out hover:border-[#FFBD45] hover:bg-[#FFBD45] hover:text-[#0D1725]"
                      onClick={() => setSelectedOrder(order)}
                    >
                      View Details
                      <span className="text-[17px]">→</span>
                    </button>

                    {/* PENDING → COOKING */}

                    {selectedStatus === "pending" && (
                      <button
                        className="min-h-[40px] w-full cursor-pointer rounded-[9px] border border-[#FFBD45] bg-transparent font-[inherit] text-[12px] font-bold text-[#FFBD45] transition duration-200 ease-in-out hover:bg-[#FFBD45] hover:text-[#0D1725]"
                        onClick={() => acceptOrder(order.id)}
                      >
                        ✓ Accept Order
                      </button>
                    )}

                    {/* COOKING → COMPLETED */}

                    {selectedStatus === "cooking" && (
                      <button
                        className="min-h-[40px] w-full cursor-pointer rounded-[9px] border border-[#7bd89a] bg-transparent font-[inherit] text-[12px] font-bold text-[#7bd89a] transition duration-200 ease-in-out hover:bg-[#7bd89a] hover:text-[#0D1725]"
                        onClick={() => completeOrder(order.id)}
                      >
                        ✓ Mark Completed
                      </button>
                    )}

                    {/* COMPLETED → PAYMENT */}

                    {selectedStatus === "completed" && (
                      <button
                        className="min-h-[40px] w-full cursor-pointer rounded-[9px] border border-[#FFBD45] bg-transparent font-[inherit] text-[12px] font-bold text-[#FFBD45] transition duration-200 ease-in-out hover:bg-[#FFBD45] hover:text-[#0D1725]"
                        onClick={() => handlePayment(order)}
                      >
                        💳 Payment
                      </button>
                    )}
                  </div>
                </div>
              ))}

            {/* NO ORDERS */}

            {orders.filter((order) => {
              if (selectedStatus === "pending") {
                return order.status === "pending";
              }

              if (selectedStatus === "cooking") {
                return order.status === "cooking";
              }

              if (selectedStatus === "completed") {
                return (
                  order.status === "completed" &&
                  order.paymentStatus !== "received"
                );
              }

              if (selectedStatus === "paid") {
                return (
                  order.status === "completed" &&
                  order.paymentStatus === "received"
                );
              }

              return false;
            }).length === 0 && (
              <div className="rounded-[11px] border border-dashed border-[#293647] p-[30px] text-center text-[12px] text-[#B8C0CC]">
                No orders in this category.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminStatusOrders;
