import { ArrowDownRight, ArrowUpRight, Receipt, ShieldAlert } from "lucide-react";

const SummaryCards = ({ summary, transactions = [] }) => {
  if (!summary) return null;

  const { totalTransactions } = summary;

  let totalSpend = 0;
  let totalCredits = 0;
  for (const tx of transactions) {
    const abs = Math.abs(tx.amount || 0);
    if (tx.type === "credit" || tx.amount > 0) {
      totalCredits += abs;
    } else {
      totalSpend += abs;
    }
  }

  const avgValue = totalTransactions > 0 ? totalSpend / totalTransactions : 0;
  const highRisk = summary.riskCounts?.High || 0;
  const mediumRisk = summary.riskCounts?.Medium || 0;
  const flaggedCount = highRisk + mediumRisk;

  const formatINR = (n) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(n);

  const cards = [
    {
      label: "Total spend",
      value: formatINR(totalSpend),
      sub: `Avg ${formatINR(avgValue)} per entry`,
      icon: ArrowUpRight,
      valueClass: "text-[#09090B]",
    },
    {
      label: "Total credits",
      value: formatINR(totalCredits),
      sub: "Incoming deposits",
      icon: ArrowDownRight,
      valueClass: "text-[#059669]",
    },
    {
      label: "Transactions",
      value: (totalTransactions || 0).toLocaleString("en-IN"),
      sub: "Parsed ledger entries",
      icon: Receipt,
      valueClass: "text-[#09090B]",
    },
    {
      label: "Flagged debits",
      value: flaggedCount.toLocaleString("en-IN"),
      sub: `${highRisk} high, ${mediumRisk} medium`,
      icon: ShieldAlert,
      valueClass: highRisk > 0 ? "text-[#DC2626]" : "text-[#09090B]",
    },
  ];

  return (
    <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map(({ label, value, sub, icon: Icon, valueClass }) => (
        <div
          key={label}
          className="rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] p-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#71717A]">{label}</span>
            <Icon size={16} strokeWidth={1.75} className="text-[#71717A]" />
          </div>
          <div className={`mt-2 text-2xl font-semibold tracking-tight tabular-nums ${valueClass}`}>
            {value}
          </div>
          <div className="mt-1 text-xs tabular-nums text-[#71717A]">{sub}</div>
        </div>
      ))}
    </div>
  );
};

export default SummaryCards;
