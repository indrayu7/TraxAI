import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Calendar,
  SlidersHorizontal,
  Upload,
  Plus,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import axiosInstance from "../api/axios";
import SummaryCards from "../components/SummaryCards";
import AiInsights from "../components/AiInsights";
import Filters from "../components/Filters";
import TransactionTable from "../components/TransactionTable";
import Charts from "../components/Charts";

const Dashboard = ({ searchQuery = "" }) => {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState(null);
  const [insights, setInsights] = useState(null);
  const [insightsLoading, setInsightsLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    riskLevel: "All",
    category: "All",
    dateFrom: "",
    dateTo: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [txRes, summaryRes] = await Promise.all([
        axiosInstance.get("/transactions?limit=5000&order=desc"),
        axiosInstance.get("/transactions/summary"),
      ]);

      const txData = txRes.data.data?.transactions || [];
      setTransactions(txData);

      const riskCounts = { Normal: 0, Medium: 0, High: 0 };
      txData.forEach((tx) => {
        riskCounts[tx.riskLevel] = (riskCounts[tx.riskLevel] || 0) + 1;
      });

      setSummary({
        ...summaryRes.data.data,
        riskCounts,
      });

      if (txData.length > 0) {
        fetchInsights();
      } else {
        setInsights(null);
      }
    } catch (err) {
      setError("Failed to load data. Check that the backend server is running.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchInsights = async () => {
    setInsightsLoading(true);
    try {
      const res = await axiosInstance.get("/transactions/insights");
      setInsights(res.data.data);
    } catch (err) {
      console.error("Failed to load AI insights:", err);
    } finally {
      setInsightsLoading(false);
    }
  };

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (q) {
        const desc = (tx.description || "").toLowerCase();
        const cat = (tx.category || "").toLowerCase();
        if (!desc.includes(q) && !cat.includes(q)) return false;
      }

      if (filters.riskLevel !== "All" && tx.riskLevel !== filters.riskLevel)
        return false;

      if (filters.category !== "All" && tx.category !== filters.category)
        return false;

      if (filters.dateFrom) {
        const from = new Date(filters.dateFrom);
        if (new Date(tx.date) < from) return false;
      }
      if (filters.dateTo) {
        const to = new Date(filters.dateTo);
        to.setHours(23, 59, 59);
        if (new Date(tx.date) > to) return false;
      }

      return true;
    });
  }, [transactions, filters, searchQuery]);

  const categories = useMemo(() => {
    const cats = new Set(transactions.map((tx) => tx.category).filter(Boolean));
    return [...cats].sort();
  }, [transactions]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA]">
        <div className="text-center">
          <div className="mx-auto mb-3 h-6 w-6 animate-spin rounded-full border-2 border-[#E4E4E7] border-t-[#0F172A]" />
          <p className="text-xs text-[#71717A]">Loading overview...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-[#E4E4E7] bg-[#FFFFFF] px-6">
        <h1 className="text-base font-semibold tracking-tight text-[#09090B]">
          Overview
        </h1>

        <div className="flex flex-wrap items-center gap-2">
          {/* Date Range Picker */}
          <div className="hidden items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1 text-xs text-[#71717A] md:flex">
            <Calendar size={14} strokeWidth={1.75} className="text-[#71717A]" />
            <input
              type="date"
              aria-label="Start date"
              value={filters.dateFrom}
              onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
              className="bg-transparent text-xs tabular-nums text-[#09090B] outline-none"
            />
            <span className="text-[#A1A1AA]">-</span>
            <input
              type="date"
              aria-label="End date"
              value={filters.dateTo}
              onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
              className="bg-transparent text-xs tabular-nums text-[#09090B] outline-none"
            />
          </div>

          {/* Filter Toggle */}
          <button
            id="toggle-filters-btn"
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              showFilters
                ? "border-[#0F172A] bg-[#F4F4F5] text-[#09090B]"
                : "border-[#E4E4E7] bg-[#FFFFFF] text-[#09090B] hover:bg-[#FAFAFA]"
            }`}
          >
            <SlidersHorizontal size={14} strokeWidth={1.75} className="text-[#71717A]" />
            <span>Filter</span>
          </button>

          {/* Refresh */}
          <button
            id="refresh-btn"
            type="button"
            onClick={fetchData}
            title="Refresh data"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#09090B] transition-colors hover:bg-[#FAFAFA]"
          >
            <RefreshCw size={14} strokeWidth={1.75} className="text-[#71717A]" />
          </button>

          {/* Upload receipt */}
          <button
            type="button"
            onClick={() => navigate("/upload")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#09090B] transition-colors hover:bg-[#FAFAFA]"
          >
            <Upload size={14} strokeWidth={1.75} className="text-[#71717A]" />
            <span>Upload receipt</span>
          </button>

          {/* + Add expense */}
          <button
            id="nav-upload"
            type="button"
            onClick={() => navigate("/upload")}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#1E293B]"
          >
            <Plus size={14} strokeWidth={1.75} />
            <span>Add expense</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-6 py-6">
        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs text-[#DC2626]">
            <AlertCircle size={15} strokeWidth={1.75} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* 4 Compact KPI Cards */}
        <SummaryCards summary={summary} transactions={filteredTransactions} />

        {/* 2-Column Chart + Category Progress Bar Row */}
        <Charts transactions={filteredTransactions} />

        {/* AI Insights */}
        <AiInsights
          insights={insights}
          loading={insightsLoading}
          onRegenerate={fetchInsights}
          hasTransactions={transactions.length > 0}
        />

        {/* Expandable Filter Bar */}
        {showFilters && (
          <Filters
            filters={filters}
            onChange={setFilters}
            categories={categories}
          />
        )}

        {/* Dense Recent Transactions Table */}
        <TransactionTable transactions={filteredTransactions} />
      </main>
    </div>
  );
};

export default Dashboard;
