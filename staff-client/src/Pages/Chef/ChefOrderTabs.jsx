function ChefOrderTabs({ activeTab, setActiveTab, setSelectedMergeOrders }) {
  return (
      <div className="mx-auto mb-5 grid w-full min-w-0 max-w-[900px] grid-cols-2 gap-2 sm:mb-6 sm:grid-cols-4 sm:gap-2.5">
        <button
          className={
            activeTab === "new"
              ? "min-h-12 cursor-pointer rounded-xl border border-[#FFBD45] bg-[#FFBD45] text-[14px] font-bold text-[#20170B] transition duration-200 min-w-0 px-2 py-2 text-xs sm:text-sm"
              : "min-h-12 cursor-pointer rounded-xl border border-[#293647] bg-[#111D2C] text-[14px] font-bold text-[#B8C0CC] transition duration-200 hover:bg-[#172538] hover:text-[#FFF8F0] min-w-0 px-2 py-2 text-xs sm:text-sm"
          }
          onClick={() => setActiveTab("new")}
        >
          New Orders
        </button>

        <button
          className={
            activeTab === "cooking"
              ? "min-h-12 cursor-pointer rounded-xl border border-[#FFBD45] bg-[#FFBD45] text-[14px] font-bold text-[#20170B] transition duration-200 min-w-0 px-2 py-2 text-xs sm:text-sm"
              : "min-h-12 cursor-pointer rounded-xl border border-[#293647] bg-[#111D2C] text-[14px] font-bold text-[#B8C0CC] transition duration-200 hover:bg-[#172538] hover:text-[#FFF8F0] min-w-0 px-2 py-2 text-xs sm:text-sm"
          }
          onClick={() => setActiveTab("cooking")}
        >
          Cooking
        </button>

        <button
          className={
            activeTab === "completed"
              ? "min-h-12 cursor-pointer rounded-xl border border-[#FFBD45] bg-[#FFBD45] text-[14px] font-bold text-[#20170B] transition duration-200 min-w-0 px-2 py-2 text-xs sm:text-sm"
              : "min-h-12 cursor-pointer rounded-xl border border-[#293647] bg-[#111D2C] text-[14px] font-bold text-[#B8C0CC] transition duration-200 hover:bg-[#172538] hover:text-[#FFF8F0] min-w-0 px-2 py-2 text-xs sm:text-sm"
          }
          onClick={() => {
            setActiveTab("completed");
            setSelectedMergeOrders([]);
          }}
        >
          Completed
        </button>

        <button
          className={
            activeTab === "successful"
              ? "min-h-12 cursor-pointer rounded-xl border border-[#FFBD45] bg-[#FFBD45] text-[14px] font-bold text-[#20170B] transition duration-200 min-w-0 px-2 py-2 text-xs sm:text-sm"
              : "min-h-12 cursor-pointer rounded-xl border border-[#293647] bg-[#111D2C] text-[14px] font-bold text-[#B8C0CC] transition duration-200 hover:bg-[#172538] hover:text-[#FFF8F0] min-w-0 px-2 py-2 text-xs sm:text-sm"
          }
          onClick={() => setActiveTab("successful")}
        >
          Successful
        </button>
      </div>
  );
}

export default ChefOrderTabs;
