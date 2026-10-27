function Cart({
  cart,
  onIncrease,
  onDecrease,
  onClose,
  onPlaceOrder,
  onCancelAll,
}) {
  const totalItems = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const totalPrice = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  return (
    <div className="min-h-screen w-full bg-[#FAF3E8] text-[#3B2115]">
      <div className="mx-auto min-h-screen w-full pb-8">

        {/* HEADER */}
        <header className="sticky top-0 z-10 flex min-h-[76px] items-center gap-4 border-b border-[#E8D7C3] bg-[#FAF3E8]/95 px-4 py-3 backdrop-blur sm:px-6 lg:px-10">
          <button
            type="button"
            aria-label="Back to menu"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#B95018] bg-transparent text-2xl text-[#B95018] transition hover:bg-[#F3E4D2] active:scale-95"
            onClick={onClose}
          >
            ←
          </button>

          <h2 className="text-2xl font-bold text-[#B95018] sm:text-3xl">
            Your Cart
          </h2>
        </header>

        {/* CART CONTENT */}
        <main className="mx-auto w-full max-w-[1600px] px-3 py-4 sm:px-6 sm:py-6 lg:px-10">

          {/* EMPTY CART */}
          {cart.length === 0 ? (
            <div className="mx-auto flex min-h-[55vh] max-w-xl flex-col items-center justify-center text-center">
              <div className="mb-4 text-6xl" aria-hidden="true">
                🛒
              </div>

              <h3 className="mb-2 text-xl font-bold text-[#B95018]">
                Your cart is empty
              </h3>

              <p className="text-sm text-[#806B5D] sm:text-base">
                Add something delicious!
              </p>
            </div>
          ) : (
            <div className="mx-auto w-full">

              {/* CART ITEMS */}
              <section className="w-full space-y-2.5">
                {cart.map((item) => (
                  <div
                    key={
                      item._id ||
                      item.menuItem ||
                      `${item.category}-${item.name}-${item.type || ""}-${item.size || ""}`
                    }
                    className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-3 rounded-xl border border-[#E8D7C3] bg-[#FFFDF9] px-3 py-3 shadow-sm sm:grid-cols-[minmax(0,1fr)_auto_auto_auto] sm:gap-4 sm:px-5"
                  >
                    {/* ITEM NAME */}
                    <div className="min-w-0">
                      <p className="break-words text-sm font-bold leading-snug text-[#3B2115] sm:text-base">
                        {item.name}
                      </p>

                      {/* Mobile unit price */}
                      <p className="mt-1 text-xs text-[#806B5D] sm:hidden">
                        ₹{item.price} × {item.quantity}
                      </p>
                    </div>

                    {/* UNIT PRICE — DESKTOP */}
                    <div className="hidden whitespace-nowrap border-l border-[#E8D7C3] pl-4 text-sm text-[#806B5D] sm:block">
                      ₹{item.price} × {item.quantity}
                    </div>

                    {/* ITEM TOTAL */}
                    <div className="whitespace-nowrap text-right text-sm font-extrabold text-[#B95018] sm:min-w-[90px] sm:border-l sm:border-[#E8D7C3] sm:pl-4 sm:text-base">
                      ₹{item.price * item.quantity}
                    </div>

                    {/* QUANTITY CONTROLS */}
                    <div className="col-span-2 flex items-center justify-between border-t border-[#E8D7C3] pt-2.5 sm:col-span-1 sm:justify-end sm:border-0 sm:pt-0">
                      <span className="text-xs text-[#806B5D] sm:hidden">
                        Quantity
                      </span>

                      <div className="flex shrink-0 items-center gap-3">
                        <button
                          type="button"
                          aria-label={`Decrease ${item.name} quantity`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#B95018] bg-transparent text-xl font-bold text-[#B95018] transition hover:bg-[#F3E4D2] active:scale-95"
                          onClick={() =>
                            onDecrease(
                              item._id || item.menuItem || item
                            )
                          }
                        >
                          −
                        </button>

                        <span className="min-w-5 text-center text-sm font-bold text-[#3B2115]">
                          {item.quantity}
                        </span>

                        <button
                          type="button"
                          aria-label={`Increase ${item.name} quantity`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#B95018] bg-transparent text-xl font-bold text-[#B95018] transition hover:bg-[#F3E4D2] active:scale-95"
                          onClick={() =>
                            onIncrease(
                              item._id || item.menuItem || item
                            )
                          }
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </section>

              {/* SUMMARY */}
              <section className="mt-5 w-full rounded-xl border border-[#E8D7C3] bg-[#FFFDF9] p-4 sm:mt-6 sm:p-6">

                <div className="flex items-center justify-between gap-4 border-b border-[#E8D7C3] pb-3 text-sm sm:text-base">
                  <span className="text-[#806B5D]">
                    Total Items
                  </span>

                  <span className="font-bold text-[#3B2115]">
                    {totalItems}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4 py-4">
                  <span className="text-lg font-bold text-[#3B2115] sm:text-xl">
                    Total
                  </span>

                  <span className="text-xl font-extrabold text-[#B95018] sm:text-2xl">
                    ₹{totalPrice}
                  </span>
                </div>

                {/* CANCEL ALL */}
                <button
                  type="button"
                  className="min-h-11 w-full rounded-lg border border-[#a95348] bg-transparent px-4 py-2.5 text-sm font-bold text-[#ef9387] transition hover:bg-[#512b25] active:scale-[0.99]"
                  onClick={onCancelAll}
                >
                  Cancel All
                </button>

                {/* PLACE ORDER */}
                <button
                  type="button"
                  className="mt-3 min-h-12 w-full rounded-lg border border-[#B95018] bg-[#B95018] px-4 py-3 text-base font-extrabold text-[#FAF3E8] transition hover:bg-[#dbb16e] active:scale-[0.99] sm:text-lg"
                  onClick={onPlaceOrder}
                >
                  Place Order
                </button>
              </section>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default Cart;