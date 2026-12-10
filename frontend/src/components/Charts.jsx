import { useMemo } from "react";
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const Charts = ({ transactions }) => {
  // 1. Daily spend trend (debits)
  const { spendingTrend, peakDate } = useMemo(() => {
    const dailyMap = {};
    for (const tx of transactions) {
      if (tx.type === "credit" || tx.amount > 0) continue;
      const day = new Date(tx.date).toISOString().split("T")[0];
      dailyMap[day] = (dailyMap[day] || 0) + Math.abs(tx.amount);
    }

    let maxVal = -1;
    let maxLabel = "";
    const data = Object.entries(dailyMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, amount]) => {
        const rounded = Math.round(amount);
        const label = new Date(date).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
        });
        if (rounded > maxVal) {
          maxVal = rounded;
          maxLabel = label;
        }
        return { date: label, amount: rounded };
      });

    return { spendingTrend: data, peakDate: maxLabel };
  }, [transactions]);

  // 2. Category breakdown (debits) for horizontal progress bars
  const { categoryData, totalSpend } = useMemo(() => {
    const catMap = {};
    let total = 0;
    for (const tx of transactions) {
      if (tx.type === "credit" || tx.amount > 0) continue;
      const cat = tx.category || "Others";
      const amt = Math.abs(tx.amount || 0);
      catMap[cat] = (catMap[cat] || 0) + amt;
      total += amt;
    }

    const sorted = Object.entries(catMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, value]) => ({
        name,
        value: Math.round(value),
        pct: total > 0 ? Math.round((value / total) * 100) : 0,
      }));

    return { categoryData: sorted, totalSpend: Math.round(total) };
  }, [transactions]);

  const formatINR = (n) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(n);

  if (transactions.length === 0) return null;

  return (
    <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* Left: Spending Trend Bar Chart */}
      <div className="rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[#09090B]">Daily spend</h2>
            <p className="text-xs text-[#71717A]">Outgoing debits over time</p>
          </div>
          {peakDate && (
            <span className="rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-2 py-0.5 text-[11px] font-medium tabular-nums text-[#059669]">
              Peak: {peakDate}
            </span>
          )}
        </div>

        <ResponsiveContainer width="100%" height={230}>
          <BarChart data={spendingTrend} margin={{ top: 4, right: 4, left: -12, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4E4E7" />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={{ stroke: "#E4E4E7" }}
              interval="preserveStartEnd"
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : v)}
            />
            <Tooltip
              cursor={{ fill: "#F4F4F5" }}
              contentStyle={{
                backgroundColor: "#FFFFFF",
                border: "1px solid #E4E4E7",
                borderRadius: "8px",
                fontSize: "12px",
                color: "#09090B",
                boxShadow: "none",
              }}
              formatter={(value) => [formatINR(value), "Spend"]}
            />
            <Bar dataKey="amount" radius={[4, 4, 0, 0]} maxBarSize={24}>
              {spendingTrend.map((entry) => (
                <Cell
                  key={entry.date}
                  fill={entry.date === peakDate ? "#059669" : "#0F172A"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Right: Category Progress Bars */}
      <div className="rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[#09090B]">Category breakdown</h2>
            <p className="text-xs text-[#71717A]">Share of total debit spend</p>
          </div>
          <span className="text-xs font-medium tabular-nums text-[#71717A]">
            {formatINR(totalSpend)}
          </span>
        </div>

        <div className="space-y-3.5">
          {categoryData.map((cat, idx) => (
            <div key={cat.name}>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-medium text-[#09090B]">{cat.name}</span>
                <span className="tabular-nums text-[#71717A]">
                  <span className="font-medium text-[#09090B]">
                    {formatINR(cat.value)}
                  </span>{" "}
                  ({cat.pct}%)
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#F4F4F5]">
                <div
                  className={`h-full rounded-full ${
                    idx === 0 ? "bg-[#059669]" : "bg-[#0F172A]"
                  }`}
                  style={{ width: `${Math.max(cat.pct, 2)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Charts;
