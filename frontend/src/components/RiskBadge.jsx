const RiskBadge = ({ level, score }) => {
  const config = {
    Normal: {
      label: "Auto-matched",
      classes: "border-[#A7F3D0] bg-[#ECFDF5] text-[#059669]",
      dot: "bg-[#059669]",
    },
    Medium: {
      label: "Review",
      classes: "border-[#FDE68A] bg-[#FFFBEB] text-[#D97706]",
      dot: "bg-[#D97706]",
    },
    High: {
      label: "Flagged",
      classes: "border-[#FECACA] bg-[#FEF2F2] text-[#DC2626]",
      dot: "bg-[#DC2626]",
    },
  };

  const style = config[level] || config.Normal;

  return (
    <div className="flex items-center gap-2">
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium ${style.classes}`}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
        {style.label}
      </span>
      {score > 0 && (
        <span className="text-[11px] tabular-nums text-[#71717A]">{score}</span>
      )}
    </div>
  );
};

export default RiskBadge;
