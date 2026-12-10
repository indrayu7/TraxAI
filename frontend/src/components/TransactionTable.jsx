import { useState } from "react";
import {
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  FileText,
} from "lucide-react";
import RiskBadge from "./RiskBadge";

const ROWS_PER_PAGE = 15;

const TransactionTable = ({ transactions }) => {
  const [sortKey, setSortKey] = useState("date");
  const [sortOrder, setSortOrder] = useState("desc");
  const [page, setPage] = useState(1);

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortOrder((o) => (o === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortOrder("desc");
    }
    setPage(1);
  };

  const sorted = [...transactions].sort((a, b) => {
    let aVal = a[sortKey];
    let bVal = b[sortKey];

    if (sortKey === "date") {
      aVal = new Date(aVal).getTime();
      bVal = new Date(bVal).getTime();
    }
    if (sortKey === "amount") {
      aVal = Math.abs(aVal);
      bVal = Math.abs(bVal);
    }
    if (sortKey === "riskLevel") {
      const order = { High: 3, Medium: 2, Normal: 1 };
      aVal = order[aVal] || 0;
      bVal = order[bVal] || 0;
    }

    if (aVal < bVal) return sortOrder === "asc" ? -1 : 1;
    if (aVal > bVal) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  const totalPages = Math.max(1, Math.ceil(sorted.length / ROWS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const paginated = sorted.slice(
    (safePage - 1) * ROWS_PER_PAGE,
    safePage * ROWS_PER_PAGE
  );

  const formatDate = (d) =>
    new Date(d).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const formatCurrency = (n) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Math.abs(n));

  const SortIcon = ({ active, order }) => {
    if (!active) {
      return <ArrowUpDown size={12} strokeWidth={1.75} className="text-[#A1A1AA]" />;
    }
    return order === "asc" ? (
      <ArrowUp size={12} strokeWidth={1.75} className="text-[#09090B]" />
    ) : (
      <ArrowDown size={12} strokeWidth={1.75} className="text-[#09090B]" />
    );
  };

  if (transactions.length === 0) {
    return (
      <div className="rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] px-6 py-14 text-center">
        <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4E4E7] bg-[#FAFAFA]">
          <FileText size={18} strokeWidth={1.75} className="text-[#71717A]" />
        </div>
        <p className="text-sm font-medium text-[#09090B]">No transactions found</p>
        <p className="mt-1 text-xs text-[#71717A]">
          Upload a CSV statement or clear your active filters.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-[#E4E4E7] bg-[#FFFFFF]">
      {/* Table Top Header */}
      <div className="flex items-center justify-between border-b border-[#E4E4E7] px-4 py-3">
        <h2 className="text-sm font-semibold text-[#09090B]">Recent transactions</h2>
        <span className="text-xs tabular-nums text-[#71717A]">
          {transactions.length.toLocaleString("en-IN")} entries
        </span>
      </div>

      {/* Column Headers */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[#E4E4E7] bg-[#FAFAFA] text-xs font-medium text-[#71717A]">
              <th
                onClick={() => handleSort("date")}
                className="cursor-pointer select-none px-4 py-2.5 font-medium hover:text-[#09090B]"
              >
                <span className="inline-flex items-center gap-1">
                  Date <SortIcon active={sortKey === "date"} order={sortOrder} />
                </span>
              </th>
              <th className="px-4 py-2.5 font-medium">Description</th>
              <th
                onClick={() => handleSort("category")}
                className="cursor-pointer select-none px-4 py-2.5 font-medium hover:text-[#09090B]"
              >
                <span className="inline-flex items-center gap-1">
                  Category <SortIcon active={sortKey === "category"} order={sortOrder} />
                </span>
              </th>
              <th
                onClick={() => handleSort("amount")}
                className="cursor-pointer select-none px-4 py-2.5 text-right font-medium hover:text-[#09090B]"
              >
                <span className="inline-flex items-center justify-end gap-1">
                  Amount <SortIcon active={sortKey === "amount"} order={sortOrder} />
                </span>
              </th>
              <th
                onClick={() => handleSort("riskLevel")}
                className="cursor-pointer select-none px-4 py-2.5 font-medium hover:text-[#09090B]"
              >
                <span className="inline-flex items-center gap-1">
                  Status <SortIcon active={sortKey === "riskLevel"} order={sortOrder} />
                </span>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#E4E4E7] text-[13px]">
            {paginated.map((tx) => {
              const isCredit = tx.type === "credit" || tx.amount > 0;
              return (
                <tr
                  key={tx._id}
                  className="transition-colors hover:bg-[#FAFAFA]"
                >
                  <td className="whitespace-nowrap px-4 py-2.5 tabular-nums text-[#71717A]">
                    {formatDate(tx.date)}
                  </td>
                  <td className="max-w-[360px] truncate px-4 py-2.5 font-medium text-[#09090B]">
                    {tx.description || "Transaction"}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5">
                    <span className="inline-block rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-0.5 text-xs text-[#71717A]">
                      {tx.category || "Others"}
                    </span>
                  </td>
                  <td
                    className={`whitespace-nowrap px-4 py-2.5 text-right font-medium tabular-nums ${
                      isCredit ? "text-[#059669]" : "text-[#09090B]"
                    }`}
                  >
                    {isCredit ? "+" : "-"}
                    {formatCurrency(tx.amount)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5">
                    <RiskBadge level={tx.riskLevel} score={tx.anomalyScore} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-[#E4E4E7] px-4 py-2.5 text-xs text-[#71717A]">
          <span className="tabular-nums">
            Page {safePage} of {totalPages}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#09090B] transition-colors hover:bg-[#FAFAFA] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={14} strokeWidth={1.75} />
              <span>Prev</span>
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#09090B] transition-colors hover:bg-[#FAFAFA] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span>Next</span>
              <ChevronRight size={14} strokeWidth={1.75} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TransactionTable;
