export function StatsCards() {
  const stats = [
    {
      label: "Total Invested",
      value: "₹12,45,000",
      sub: "Across 12 active holdings",
    },
    {
      label: "Current Value",
      value: "₹14,82,350",
      sub: "+19.06% overall return",
      trend: "up",
    },
    {
      label: "Net Profit / Loss",
      value: "+₹2,37,350",
      badge: "+19.06%",
      trend: "up",
    },
    {
      label: "Avg Holding Duration",
      value: "45 Days",
      sub: "Short to mid-term focus",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, i) => (
        <div
          key={i}
          className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm hover:shadow-md transition"
        >
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide">
            {stat.label}
          </p>

          <div className="space-y-2">
            <h3 className="text-2xl font-extrabold text-black">{stat.value}</h3>

            {stat.badge ? (
              <span className="inline-block px-2 py-1 rounded-md text-[10px] font-bold bg-emerald-50 text-[#00b383] border border-[#00b383]/20">
                {stat.badge}
              </span>
            ) : (
              <p
                className={`text-[11px] font-medium ${
                  stat.trend === "up" ? "text-[#00b383]" : "text-slate-600"
                }`}
              >
                {stat.sub}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
