import {
  Sparkles,
  RefreshCw,
  TrendingUp,
  AlertTriangle,
  Wallet,
  PiggyBank,
} from "lucide-react";

const TYPE_ICONS = {
  spending: TrendingUp,
  anomaly: AlertTriangle,
  cashflow: Wallet,
  saving: PiggyBank,
};

const STATUS_STYLES = {
  Healthy: "border-[#A7F3D0] bg-[#ECFDF5] text-[#059669]",
  Moderate: "border-[#FDE68A] bg-[#FFFBEB] text-[#D97706]",
  "Attention Needed": "border-[#FECACA] bg-[#FEF2F2] text-[#DC2626]",
};

const AiInsights = ({ insights, loading, onRegenerate, hasTransactions }) => {
  if (!hasTransactions) return null;

  const statusClasses =
    STATUS_STYLES[insights?.status] || STATUS_STYLES.Moderate;

  const statusLabel =
    insights?.status === "Attention Needed"
      ? "Attention needed"
      : insights?.status;

  return (
    <div className="mb-4 rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] p-5">
      {/* Header */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles size={16} strokeWidth={1.75} className="text-[#71717A]" />
          <h2 className="text-sm font-semibold text-[#09090B]">AI insights</h2>
          {statusLabel && !loading && (
            <span
              className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${statusClasses}`}
            >
              {statusLabel}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onRegenerate}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#09090B] transition-colors hover:bg-[#FAFAFA] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={13}
            strokeWidth={1.75}
            className={`text-[#71717A] ${loading ? "animate-spin" : ""}`}
          />
          <span>{loading ? "Analyzing..." : "Regenerate"}</span>
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="py-6 text-center text-xs text-[#71717A]">
          Generating financial insights...
        </div>
      )}

      {/* Content */}
      {!loading && insights && (
        <>
          <p className="mb-4 text-sm text-[#09090B]">{insights.headline}</p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {insights.insights?.map((item, idx) => {
              const Icon = TYPE_ICONS[item.type] || TrendingUp;
              return (
                <div
                  key={idx}
                  className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-3.5"
                >
                  <div className="mb-1.5 flex items-center gap-2">
                    <Icon size={15} strokeWidth={1.75} className="shrink-0 text-[#71717A]" />
                    <span className="text-xs font-semibold text-[#09090B]">
                      {item.title}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#71717A]">{item.detail}</p>
                </div>
              );
            })}
          </div>

          {insights.recommendation && (
            <div className="mt-3 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-2.5 text-xs text-[#71717A]">
              <span className="font-medium text-[#09090B]">Next step: </span>
              {insights.recommendation}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AiInsights;
