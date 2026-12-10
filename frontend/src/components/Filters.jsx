import { SlidersHorizontal, X } from "lucide-react";

const Filters = ({ filters, onChange, categories }) => {
  const riskLevels = ["All", "Normal", "Medium", "High"];

  const hasActiveFilters =
    filters.riskLevel !== "All" ||
    filters.category !== "All" ||
    filters.dateFrom ||
    filters.dateTo;

  const riskLabel = (level) => {
    if (level === "All") return "All statuses";
    if (level === "Normal") return "Auto-matched";
    if (level === "Medium") return "Review";
    return "Flagged";
  };

  return (
    <div className="mb-4 flex flex-wrap items-center gap-2.5 rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] px-4 py-3">
      <div className="mr-1 flex items-center gap-1.5 text-xs font-medium text-[#71717A]">
        <SlidersHorizontal size={14} strokeWidth={1.75} />
        <span>Filters</span>
      </div>

      <select
        id="filter-risk"
        value={filters.riskLevel}
        onChange={(e) => onChange({ ...filters, riskLevel: e.target.value })}
        className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1.5 text-xs text-[#09090B] outline-none transition-colors focus:border-[#0F172A]"
      >
        {riskLevels.map((level) => (
          <option key={level} value={level}>
            {riskLabel(level)}
          </option>
        ))}
      </select>

      <select
        id="filter-category"
        value={filters.category}
        onChange={(e) => onChange({ ...filters, category: e.target.value })}
        className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1.5 text-xs text-[#09090B] outline-none transition-colors focus:border-[#0F172A]"
      >
        <option value="All">All categories</option>
        {categories.map((cat) => (
          <option key={cat} value={cat}>
            {cat}
          </option>
        ))}
      </select>

      <input
        id="filter-date-from"
        type="date"
        value={filters.dateFrom}
        onChange={(e) => onChange({ ...filters, dateFrom: e.target.value })}
        className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1.5 text-xs tabular-nums text-[#09090B] outline-none transition-colors focus:border-[#0F172A]"
      />

      <input
        id="filter-date-to"
        type="date"
        value={filters.dateTo}
        onChange={(e) => onChange({ ...filters, dateTo: e.target.value })}
        className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1.5 text-xs tabular-nums text-[#09090B] outline-none transition-colors focus:border-[#0F172A]"
      />

      {hasActiveFilters && (
        <button
          id="filter-clear"
          type="button"
          onClick={() =>
            onChange({
              riskLevel: "All",
              category: "All",
              dateFrom: "",
              dateTo: "",
            })
          }
          className="inline-flex items-center gap-1 rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#71717A] transition-colors hover:bg-[#FAFAFA] hover:text-[#09090B]"
        >
          <X size={13} strokeWidth={1.75} />
          <span>Clear</span>
        </button>
      )}
    </div>
  );
};

export default Filters;
