import { Link, Navigate } from "react-router-dom";
import {
  Activity,
  ShieldCheck,
  FileSpreadsheet,
  SlidersHorizontal,
  ArrowRight,
  Lock,
} from "lucide-react";

const features = [
  {
    icon: Activity,
    title: "Statistical anomaly detection",
    desc: "Flags unusually large debits, off-pattern spending spikes, and unexpected charges automatically.",
  },
  {
    icon: FileSpreadsheet,
    title: "Bank-agnostic CSV parsing",
    desc: "Detects columns, skips statement preambles, and normalizes multi-line narrations in seconds.",
  },
  {
    icon: SlidersHorizontal,
    title: "Automated categorization",
    desc: "Extracts merchant names from UPI, IMPS, and card narrations with rule and AI fallback.",
  },
  {
    icon: ShieldCheck,
    title: "Isolated ledger workspace",
    desc: "Each account operates in its own isolated MongoDB ledger with token-authenticated access.",
  },
];

const steps = [
  { num: "01", title: "Create workspace", desc: "Register an account to initialize your private ledger." },
  { num: "02", title: "Upload statement", desc: "Drop any CSV bank export up to 50 MB." },
  { num: "03", title: "Review risk & spend", desc: "Inspect flagged debits, category totals, and AI insights." },
];

const LandingPage = () => {
  const token = localStorage.getItem("token");
  if (token) return <Navigate to="/dashboard" replace />;

  return (
    <div className="min-h-[calc(100vh-56px)] bg-[#FAFAFA] text-[#09090B]">
      {/* Hero */}
      <section className="mx-auto max-w-5xl px-6 pb-16 pt-20">
        <div className="max-w-2xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] px-3 py-1 text-xs font-medium text-[#71717A]">
            <Lock size={14} strokeWidth={1.75} className="text-[#71717A]" />
            <span>Automated bank statement intelligence</span>
          </div>
          <h1 className="text-4xl font-semibold tracking-tight text-[#09090B] sm:text-5xl">
            Clear visibility into every transaction and anomaly.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#71717A]">
            TraxAI parses raw bank statement exports, categorizes expenses, and scores unusual debits so you can audit spending without spreadsheets.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2.5 text-sm font-medium text-white no-underline transition-colors hover:bg-[#1E293B]"
            >
              <span>Create account</span>
              <ArrowRight size={16} strokeWidth={1.75} />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] px-4 py-2.5 text-sm font-medium text-[#09090B] no-underline transition-colors hover:bg-[#F4F4F5]"
            >
              Sign in
            </Link>
          </div>
        </div>

        {/* Restrained metrics strip */}
        <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: "Statement format", value: "CSV up to 50 MB" },
            { label: "Anomaly signals", value: "5 statistical checks" },
            { label: "Categorization", value: "11 spending buckets" },
            { label: "AI summary", value: "Gemini 3.5 Flash" },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] p-4"
            >
              <div className="text-xs font-medium text-[#71717A]">{item.label}</div>
              <div className="mt-1 text-sm font-semibold tabular-nums text-[#09090B]">
                {item.value}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-5xl border-t border-[#E4E4E7] px-6 py-16">
        <div className="mb-8">
          <h2 className="text-xl font-semibold tracking-tight text-[#09090B]">
            Built for accurate financial review
          </h2>
          <p className="mt-1 text-sm text-[#71717A]">
            Deterministic parsing paired with statistical risk scoring.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {features.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] p-5"
            >
              <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg border border-[#E4E4E7] bg-[#FAFAFA]">
                <Icon size={16} strokeWidth={1.75} className="text-[#71717A]" />
              </div>
              <h3 className="text-sm font-semibold text-[#09090B]">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#71717A]">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Workflow */}
      <section className="mx-auto max-w-5xl border-t border-[#E4E4E7] px-6 py-16">
        <h2 className="mb-6 text-xl font-semibold tracking-tight text-[#09090B]">
          How it works
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {steps.map((step) => (
            <div
              key={step.num}
              className="rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] p-5"
            >
              <div className="text-xs font-semibold tabular-nums text-[#059669]">
                {step.num}
              </div>
              <h3 className="mt-2 text-sm font-semibold text-[#09090B]">{step.title}</h3>
              <p className="mt-1 text-sm text-[#71717A]">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E4E4E7] bg-[#FFFFFF] py-6">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 text-xs text-[#71717A]">
          <span>TraxAI</span>
          <span>Personal finance intelligence</span>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
