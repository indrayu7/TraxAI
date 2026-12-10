const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");
const { parseCSV } = require("../utils/parseCSV");
const { detectColumns } = require("../utils/columnMapper");
const { mergeMultilineRows } = require("../utils/mergeMultilineRows");
const { normalizeRows } = require("../utils/normalizer");
const { analyzeTransactions } = require("../services/anomalyService");
const { generateFinancialInsights } = require("../services/geminiService");
const Transaction = require("../models/Transaction");

/**
 * POST /api/upload
 *
 * Flow:
 * 1) Receive file via Multer
 * 2) Validate file type
 * 3) Parse CSV → raw rows + headers
 * 4) Detect columns dynamically (columnMapper)
 * 5) Normalize all rows into unified schema (normalizer)
 * 6) Run anomaly detection engine (anomalyService)
 * 7) Insert into MongoDB with anomalyScore & riskLevel
 * 8) Return processed count + risk distribution
 */
const uploadStatement = async (req, res) => {
  try {
    // --- Validate file ---
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: "No file uploaded. Please upload a CSV file.",
      });
    }

    const filePath = req.file.path;
    const ext = path.extname(req.file.originalname).toLowerCase();

    if (ext !== ".csv") {
      cleanupFile(filePath);
      return res.status(400).json({
        success: false,
        error: "Only CSV files are supported.",
      });
    }

    // --- Step 1: Parse CSV ---
    const { headers, rows } = await parseCSV(filePath);

    if (rows.length === 0) {
      cleanupFile(filePath);
      return res.status(400).json({
        success: false,
        error: "CSV file is empty or contains no valid data rows.",
      });
    }

    // --- Step 2: Detect columns ---
    let columnResult;
    try {
      columnResult = detectColumns(headers);
    } catch (detectionError) {
      cleanupFile(filePath);
      // detectColumns throws a structured error object
      return res.status(400).json(detectionError);
    }

    const { mapping, hasDebitCredit } = columnResult;

    // --- Step 2.5: Merge multiline rows (if any) ---
    const mergedRows = mergeMultilineRows(rows, mapping);

    // --- Step 3: Normalize rows ---
    const uploadBatchId = `batch_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    let transactions = await normalizeRows(mergedRows, mapping, hasDebitCredit);

    if (transactions.length === 0) {
      cleanupFile(filePath);
      return res.status(400).json({
        success: false,
        error:
          "No valid transactions could be extracted. Rows may have invalid dates or zero amounts.",
        totalRowsParsed: mergedRows.length,
      });
    }

    // --- Attach batch ID & User ID ---
    transactions = transactions.map((t) => ({
      ...t,
      uploadBatchId,
      userId: req.user.id,
    }));

    // --- Step 4: Run anomaly detection ---
    const analyzedTransactions = analyzeTransactions(transactions);

    // --- Step 5: Store in MongoDB ---
    const savedTransactions = await Transaction.insertMany(analyzedTransactions);

    // --- Cleanup ---
    cleanupFile(filePath);

    // --- Calculate risk distribution ---
    const riskDistribution = { Normal: 0, Medium: 0, High: 0 };
    for (const tx of savedTransactions) {
      riskDistribution[tx.riskLevel] = (riskDistribution[tx.riskLevel] || 0) + 1;
    }

    console.log(
      `✅ Upload complete: ${savedTransactions.length} transactions stored (batch: ${uploadBatchId})`
    );

    // --- Response ---
    res.status(200).json({
      success: true,
      totalProcessed: savedTransactions.length,
      uploadBatchId,
      columnsDetected: mapping,
      riskDistribution,
      summary: {
        totalRowsParsed: rows.length,
        totalMerged: mergedRows.length,
        totalNormalized: transactions.length,
        totalStored: savedTransactions.length,
        skippedRows: mergedRows.length - transactions.length,
      },
    });
  } catch (error) {
    console.error("❌ Upload Error:", error);

    // Cleanup on error
    if (req.file?.path) cleanupFile(req.file.path);

    res.status(500).json({
      success: false,
      error: "An error occurred while processing the file.",
      message: error.message,
    });
  }
};

/**
 * GET /api/transactions
 *
 * Paginated transaction list with optional filtering.
 */
const getTransactions = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 50,
      sortBy = "date",
      order = "desc",
      type,
      batchId,
      riskLevel,
    } = req.query;

    const filter = { userId: req.user.id };
    if (type) filter.type = type;
    if (batchId) filter.uploadBatchId = batchId;
    if (riskLevel) filter.riskLevel = riskLevel;

    const sortOrder = order === "asc" ? 1 : -1;

    const transactions = await Transaction.find(filter)
      .sort({ [sortBy]: sortOrder })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));

    const total = await Transaction.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: {
        transactions,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    console.error("Fetch Error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch transactions.",
      message: error.message,
    });
  }
};

/**
 * GET /api/transactions/summary
 *
 * Aggregated dashboard stats.
 */
const getTransactionSummary = async (req, res) => {
  try {
    const totalTransactions = await Transaction.countDocuments({ userId: req.user.id });

    const summary = await Transaction.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(req.user.id) } },
      {
        $group: {
          _id: "$type",
          total: { $sum: "$amount" },
          count: { $sum: 1 },
          avgAmount: { $avg: "$amount" },
        },
      },
    ]);

    const recentTransactions = await Transaction.find({ userId: req.user.id })
      .sort({ date: -1 })
      .limit(5);

    const topCategories = await Transaction.aggregate([
      { $match: { type: "debit", userId: new mongoose.Types.ObjectId(req.user.id) } },
      {
        $group: {
          _id: "$category",
          totalSpent: { $sum: { $abs: "$amount" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { totalSpent: -1 } },
      { $limit: 5 },
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalTransactions,
        summary,
        recentTransactions,
        topCategories,
      },
    });
  } catch (error) {
    console.error("Summary Error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to generate summary.",
      message: error.message,
    });
  }
};

/**
 * GET /api/transactions/insights
 *
 * Generates AI financial insights using Gemini based on the user's transactions.
 */
const getTransactionInsights = async (req, res) => {
  try {
    const transactions = await Transaction.find({ userId: req.user.id }).sort({ date: -1 });

    if (transactions.length === 0) {
      return res.status(200).json({
        success: true,
        data: null,
      });
    }

    let totalDebit = 0;
    let totalCredit = 0;
    let highRiskCount = 0;
    let mediumRiskCount = 0;
    const categoryTotals = {};
    const anomalies = [];

    for (const tx of transactions) {
      const absAmt = Math.abs(tx.amount || 0);
      if (tx.type === "credit" || tx.amount > 0) {
        totalCredit += absAmt;
      } else {
        totalDebit += absAmt;
        const cat = tx.category || "Others";
        if (!categoryTotals[cat]) categoryTotals[cat] = { category: cat, total: 0, count: 0 };
        categoryTotals[cat].total += absAmt;
        categoryTotals[cat].count += 1;
      }

      if (tx.riskLevel === "High") {
        highRiskCount++;
        anomalies.push({
          date: tx.date?.toISOString().slice(0, 10),
          amount: Math.round(absAmt),
          description: tx.description,
          category: tx.category,
          anomalyScore: tx.anomalyScore,
        });
      } else if (tx.riskLevel === "Medium") {
        mediumRiskCount++;
      }
    }

    const topCategories = Object.values(categoryTotals)
      .sort((a, b) => b.total - a.total)
      .slice(0, 6)
      .map((c) => ({ ...c, total: Math.round(c.total) }));

    const topExpenses = transactions
      .filter((t) => t.type !== "credit" && t.amount < 0)
      .sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount))
      .slice(0, 5)
      .map((t) => ({
        date: t.date?.toISOString().slice(0, 10),
        amount: Math.round(Math.abs(t.amount)),
        category: t.category,
        description: t.description,
      }));

    const stats = {
      totalTransactions: transactions.length,
      totalDebit: Math.round(totalDebit),
      totalCredit: Math.round(totalCredit),
      highRiskCount,
      mediumRiskCount,
      topCategories,
      topExpenses,
      highRiskAnomalies: anomalies.slice(0, 5),
    };

    const insights = await generateFinancialInsights(stats);

    res.status(200).json({
      success: true,
      data: insights,
    });
  } catch (error) {
    console.error("Insights Error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to generate AI insights.",
      message: error.message,
    });
  }
};

/**
 * Safely delete a file if it exists.
 */
const cleanupFile = (filePath) => {
  try {
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch (e) {
    console.warn("⚠️  File cleanup failed:", e.message);
  }
};

module.exports = {
  uploadStatement,
  getTransactions,
  getTransactionSummary,
  getTransactionInsights,
};
