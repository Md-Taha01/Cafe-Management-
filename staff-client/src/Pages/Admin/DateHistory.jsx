import React from "react";

function DateHistory({
  setSelectedDate,
  setSelectedOrder,
  historyOrders,
  historyEvents = [],
  historyEventsLoading = false,
  historyEventsError = "",
  selectedDate,
}) {
  return (
    <div>
      <section className="box-border mx-auto mb-[25px] w-full max-w-[1100px] rounded-[17px] border border-[#293647] bg-[#111D2C] p-5">
        <div className="mb-[18px] flex items-center justify-between gap-[15px]">
          <div>
            <p className="mb-1 text-[10px] font-extrabold tracking-[1.5px] text-[#FFBD45]">
              ORDER HISTORY
            </p>

            <h2 className="m-0 text-[20px]">Search by Date</h2>
          </div>
        </div>

        {/* DATE PICKER */}

        <div className="flex items-end gap-[10px] max-[750px]:flex-col max-[750px]:items-stretch">
          <div>
            <label className="mb-[7px] block text-[12px] text-[#B8C0CC]">
              Select Date
            </label>

            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="box-border h-[45px] rounded-[10px] border border-[#293647] bg-[#111D2C] px-3 font-[inherit] text-[#FFF8F0] outline-none focus:border-[#FFBD45] max-[750px]:w-full"
            />
          </div>

          {selectedDate && (
            <button
              className="h-[45px] cursor-pointer rounded-[10px] border border-[#293647] bg-[#111D2C] px-[15px] text-[#B8C0CC] max-[750px]:w-full"
              onClick={() => setSelectedDate("")}
            >
              Clear
            </button>
          )}
        </div>

        {/* HISTORY RESULT */}

        {selectedDate && (
          <div className="mt-5 border-t border-[#293647] pt-5">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <span className="font-extrabold text-[9px] tracking-[1px] text-[#FFBD45]">
                  HISTORY
                </span>

                <h3 className="mt-[3px] text-[17px]">
                  {new Date(selectedDate + "T00:00:00").toLocaleDateString(
                    "en-IN",
                    {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    },
                  )}
                </h3>
              </div>

              <strong className="text-right text-[12px] text-[#B8C0CC]">
                {historyOrders.length} Orders · {historyEvents.length} Events
              </strong>
            </div>

            {historyOrders.length === 0 ? (
              <div className="px-[15px] py-[35px] text-center text-[#B8C0CC]">
                <span className="mb-2 block text-[30px]">📅</span>

                <p className="m-0 text-[12px]">
                  No orders found for this date.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {historyOrders.map((order) => (
                  <button
                    className="flex w-full cursor-pointer items-center justify-between rounded-[11px] border border-[#293647] bg-[#111D2C] p-[13px] text-left font-[inherit] text-[#FFF8F0] hover:border-[#FFBD45] max-[750px]:px-[10px] max-[750px]:py-3"
                    key={order.id}
                    onClick={() => setSelectedOrder(order)}
                  >
                    <div className="flex flex-col gap-1">
                      <strong className="text-[14px] text-[#FFBD45]">
                        #{order.id}
                      </strong>

                      <span className="text-[11px] text-[#B8C0CC]">
                        Huts {order.Huts}
                      </span>
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      <span className="text-[11px] text-[#B8C0CC]">
                        {order.items.length} items
                      </span>

                      <strong className="text-[14px] text-[#FFBD45]">
                        ₹{order.total.toLocaleString("en-IN")}
                      </strong>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* EVENTS ON THE SELECTED DATE */}
            <div className="mt-6 border-t border-[#293647] pt-5">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <span className="font-extrabold text-[9px] tracking-[1px] text-[#FFBD45]">
                    EVENT HISTORY
                  </span>
                  <h3 className="mt-[3px] text-[17px]">Events on this date</h3>
                </div>
                <strong className="text-[12px] text-[#B8C0CC]">
                  {historyEvents.length} {historyEvents.length === 1 ? "Event" : "Events"}
                </strong>
              </div>

              {historyEventsLoading ? (
                <p className="rounded-xl border border-[#293647] p-4 text-sm text-[#B8C0CC]">
                  Loading events…
                </p>
              ) : historyEventsError ? (
                <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
                  {historyEventsError}
                </p>
              ) : historyEvents.length === 0 ? (
                <div className="rounded-xl border border-[#293647] px-[15px] py-6 text-center text-[#B8C0CC]">
                  <span className="mb-2 block text-[25px]">📅</span>
                  <p className="m-0 text-[12px]">No event bookings found for this date.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {historyEvents.map((event) => (
                    <div
                      key={event._id || event.bookingId}
                      className="flex flex-col gap-3 rounded-[11px] border border-[#293647] bg-[#111D2C] p-[13px] sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex flex-col gap-1">
                        <strong className="text-[14px] text-[#FFBD45]">
                          {event.bookingId || "Event Booking"}
                        </strong>
                        <span className="text-[13px] font-semibold text-[#FFF8F0]">
                          {event.eventType || "Event"} · Handler: {event.handlerName || "Unassigned"}
                        </span>
                        <span className="text-[11px] capitalize text-[#B8C0CC]">
                          {event.eventTime || "Time not specified"} · {event.guests ?? "—"} guests · {event.status || "pending"}
                        </span>
                      </div>
                      <strong className="text-[15px] text-[#FFBD45]">
                        ₹{Number(event.estimatedAmount || 0).toLocaleString("en-IN")}
                      </strong>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default DateHistory;

