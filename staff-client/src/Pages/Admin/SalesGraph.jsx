import React from "react";

function SalesGraph({
  salesRange,
  setSalesRange,
  getRangeTitle,
  currentSales = [],
  maxSale = 0,
  totalSales = 0,
  averageSale = 0,
}) {
  // Safely format sales amounts in Indian currency format
  const formatAmount = (value) => {
    const amount = Number(value) || 0;
    return amount.toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    });
  };

  // Ensure graph values are valid and never negative
  const salesData = Array.isArray(currentSales)
    ? currentSales.map((item) => ({
        ...item,
        value: Math.max(0, Number(item?.value) || 0),
        label: item?.label ?? "",
      }))
    : [];

  // Prevent division by zero
  const safeMaxSale = Math.max(Number(maxSale) || 0, 0);

  return (
    <div>
      <section className="box-border mx-auto mb-[25px] w-full max-w-[1100px] rounded-[17px] border border-[#293647] bg-[#111D2C] p-5">
        <div className="mb-[18px] flex items-center justify-between gap-[15px] max-[750px]:items-start max-[750px]:flex-col">
          <div>
            <p className="mb-1 text-[10px] font-extrabold tracking-[1.5px] text-[#FFBD45]">
              SALES ANALYTICS
            </p>

            <h2 className="m-0 text-[20px]">
              {typeof getRangeTitle === "function"
                ? getRangeTitle()
                : "Sales Overview"}
            </h2>
          </div>

          {/* RANGE SELECTOR */}

          <div className="flex flex-wrap gap-[5px] max-[750px]:w-full">
            <button
              type="button"
              className={
                salesRange === "threeDays"
                  ? "cursor-pointer rounded-[8px] border border-[#FFBD45] bg-[#FFBD45] px-[11px] py-2 text-[11px] font-bold text-[#0D1725] max-[750px]:flex-1"
                  : "cursor-pointer rounded-[8px] border border-[#293647] bg-[#111D2C] px-[11px] py-2 text-[11px] font-bold text-[#B8C0CC] max-[750px]:flex-1"
              }
              onClick={() => setSalesRange("threeDays")}
            >
              3 Days
            </button>

            <button
              type="button"
              className={
                salesRange === "week"
                  ? "cursor-pointer rounded-[8px] border border-[#FFBD45] bg-[#FFBD45] px-[11px] py-2 text-[11px] font-bold text-[#0D1725] max-[750px]:flex-1"
                  : "cursor-pointer rounded-[8px] border border-[#293647] bg-[#111D2C] px-[11px] py-2 text-[11px] font-bold text-[#B8C0CC] max-[750px]:flex-1"
              }
              onClick={() => setSalesRange("week")}
            >
              1 Week
            </button>

            <button
              type="button"
              className={
                salesRange === "month"
                  ? "cursor-pointer rounded-[8px] border border-[#FFBD45] bg-[#FFBD45] px-[11px] py-2 text-[11px] font-bold text-[#0D1725] max-[750px]:flex-1"
                  : "cursor-pointer rounded-[8px] border border-[#293647] bg-[#111D2C] px-[11px] py-2 text-[11px] font-bold text-[#B8C0CC] max-[750px]:flex-1"
              }
              onClick={() => setSalesRange("month")}
            >
              1 Month
            </button>

            <button
              type="button"
              className={
                salesRange === "year"
                  ? "cursor-pointer rounded-[8px] border border-[#FFBD45] bg-[#FFBD45] px-[11px] py-2 text-[11px] font-bold text-[#0D1725] max-[750px]:flex-1"
                  : "cursor-pointer rounded-[8px] border border-[#293647] bg-[#111D2C] px-[11px] py-2 text-[11px] font-bold text-[#B8C0CC] max-[750px]:flex-1"
              }
              onClick={() => setSalesRange("year")}
            >
              1 Year
            </button>
          </div>
        </div>

        {/* GRAPH */}

        <div className="box-border flex min-h-[280px] rounded-xl bg-[#111D2C] px-[15px] pb-[10px] pt-5 max-[750px]:px-[5px]">
          <div className="mr-[10px] text-[11px] text-[#B8C0CC]">
            ₹
          </div>

          <div className="flex w-full items-stretch justify-around gap-2">
            {salesData.length > 0 ? (
              salesData.map((item, index) => {
                const height =
                  safeMaxSale > 0
                    ? Math.min(
                        (item.value / safeMaxSale) * 100,
                        100
                      )
                    : 0;

                return (
                  <div
                    className="flex min-w-0 flex-1 flex-col items-center justify-end"
                    key={`${item.label}-${index}`}
                  >
                    <div className="mb-[7px] whitespace-nowrap text-[9px] text-[#B8C0CC] max-[750px]:text-[8px]">
                      ₹{formatAmount(item.value)}
                    </div>

                    <div className="flex h-[190px] w-full items-end justify-center border-b border-[#293647]">
                      <div
                        className="min-h-[4px] w-[min(35px,70%)] rounded-[7px_7px_2px_2px] bg-[#FFBD45] transition-[height] duration-300 ease-in-out max-[750px]:w-[65%]"
                        style={{
                          height: `${height}%`,
                          opacity: item.value > 0 ? 1 : 0.25,
                        }}
                        title={`${item.label}: ₹${formatAmount(
                          item.value
                        )}`}
                      />
                    </div>

                    <span className="mt-[9px] whitespace-nowrap text-[9px] text-[#B8C0CC] max-[750px]:text-[8px]">
                      {item.label}
                    </span>
                  </div>
                );
              })
            ) : (
              <div className="flex min-h-[240px] w-full flex-col items-center justify-center text-center">
                <p className="mb-2 text-[14px] font-semibold text-[#B8C0CC]">
                  No sales data available
                </p>

                <p className="text-[11px] text-[#B8C0CC]">
                  Sales will appear here when paid orders are recorded.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* SALES SUMMARY */}

        <div className="mt-3 grid grid-cols-2 gap-[10px]">
          <div className="rounded-[11px] bg-[#111D2C] p-[14px]">
            <span className="mb-[5px] block text-[11px] text-[#B8C0CC]">
              Total Sale
            </span>

            <strong className="text-[18px] text-[#FFF8F0]">
              ₹{formatAmount(totalSales)}
            </strong>
          </div>

          <div className="rounded-[11px] bg-[#111D2C] p-[14px]">
            <span className="mb-[5px] block text-[11px] text-[#B8C0CC]">
              Average
            </span>

            <strong className="text-[18px] text-[#FFF8F0]">
              ₹{formatAmount(averageSale)}
            </strong>
          </div>
        </div>
      </section>
    </div>
  );
}

export default SalesGraph;