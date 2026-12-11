const { GoogleGenerativeAI } = require("@google/generative-ai");

const GEMINI_MODEL = "gemini-3.5-flash-lite";

const categorizeWithGemini = async (merchantName) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("⚠️  No GEMINI_API_KEY provided. Falling back to Others.");
    return "Others";
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: GEMINI_MODEL });

    const prompt = `Categorize the following transaction merchant into one of:
Food, Transport, Shopping, Utilities, Entertainment, Travel, Healthcare, Education, Groceries, Others.

Merchant:
"${merchantName}"

Respond with ONLY the category name.`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();

    const allowedCategories = [
      "Food", "Transport", "Shopping", "Utilities", "Entertainment",
      "Travel", "Healthcare", "Education", "Groceries", "Others"
    ];

    const match = allowedCategories.find((c) => text.toLowerCase().includes(c.toLowerCase()));
    return match || "Others";
  } catch (error) {
    console.error("❌ Gemini API Error:", error.message);
    return "Others";
  }
};

/**
 * Deterministic fallback insights when Gemini is unavailable or unconfigured.
 */
const buildFallbackInsights = (stats) => {
  const topCat = stats.topCategories?.[0];
  const net = stats.totalCredit - stats.totalDebit;
  const status = stats.highRiskCount > 0 ? "Attention Needed" : net >= 0 ? "Healthy" : "Moderate";

  const insights = [];
  if (topCat) {
    insights.push({
      title: `Top Spend: ${topCat.category}`,
      detail: `You spent ₹${Math.round(topCat.total).toLocaleString("en-IN")} across ${topCat.count} ${topCat.category} transactions.`,
      type: "spending",
    });
  }
  insights.push({
    title: "Cashflow Balance",
    detail: `Total credits ₹${Math.round(stats.totalCredit).toLocaleString("en-IN")} vs debits ₹${Math.round(stats.totalDebit).toLocaleString("en-IN")} (net ${net >= 0 ? "+" : "-"}₹${Math.abs(Math.round(net)).toLocaleString("en-IN")}).`,
    type: "cashflow",
  });
  if (stats.highRiskCount > 0 || stats.mediumRiskCount > 0) {
    insights.push({
      title: "Flagged Activity",
      detail: `${stats.highRiskCount} high-risk and ${stats.mediumRiskCount} medium-risk transactions detected by anomaly scoring.`,
      type: "anomaly",
    });
  }

  return {
    headline: `Analyzed ${stats.totalTransactions} transactions totaling ₹${Math.round(stats.totalDebit).toLocaleString("en-IN")} in spending.`,
    status,
    insights,
    recommendation: topCat
      ? `Review your ${topCat.category} expenses and any flagged anomalies in the table below.`
      : "Review flagged transactions in the table below.",
    source: "fallback",
  };
};

/**
 * Generate structured AI financial insights from aggregated user transaction stats.
 */
const generateFinancialInsights = async (stats) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return buildFallbackInsights(stats);
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: GEMINI_MODEL,
      generationConfig: { responseMimeType: "application/json" },
    });

    const prompt = `You are a concise personal finance analyst. Analyze the user's bank statement summary (all amounts in INR ₹) and return a JSON object with this exact schema:
{
  "headline": "1 concise sentence summarizing the overall financial picture",
  "status": "Healthy" | "Moderate" | "Attention Needed",
  "insights": [
    {
      "title": "2-4 word title",
      "detail": "1-2 sentence insight citing exact INR numbers or merchants from the data",
      "type": "spending" | "anomaly" | "cashflow" | "saving"
    }
  ],
  "recommendation": "1 specific, actionable next step based on the data"
}

Provide 4 insights in the "insights" array (covering spending patterns, cashflow, anomalies if any, and savings).
Data:
${JSON.stringify(stats, null, 2)}`;

    const result = await model.generateContent(prompt);
    const parsed = JSON.parse(result.response.text());

    if (!parsed.headline || !Array.isArray(parsed.insights)) {
      return buildFallbackInsights(stats);
    }

    return {
      ...parsed,
      source: "gemini",
    };
  } catch (error) {
    console.error("❌ Gemini Insights Error:", error.message);
    return buildFallbackInsights(stats);
  }
};

/**
 * Batch categorize an array of unique merchant names in a single Gemini call.
 * Returns a map of { merchantNameLower: category }.
 */
const categorizeBatchWithGemini = async (merchantNames) => {
  const resultMap = {};
  if (!merchantNames || merchantNames.length === 0) return resultMap;

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    for (const m of merchantNames) resultMap[m] = "Others";
    return resultMap;
  }

  const allowedCategories = [
    "Food", "Transport", "Shopping", "Utilities", "Entertainment",
    "Travel", "Healthcare", "Education", "Groceries", "Rent", "Others"
  ];

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: GEMINI_MODEL,
      generationConfig: { responseMimeType: "application/json" },
    });

    // Process in chunks of 80 to keep prompt/output compact
    for (let i = 0; i < merchantNames.length; i += 80) {
      const chunk = merchantNames.slice(i, i + 80);
      const prompt = `Categorize each merchant/payee below into exactly one of:
Food, Transport, Shopping, Utilities, Entertainment, Travel, Healthcare, Education, Groceries, Rent, Others.
Note: personal names / individual transfers should be "Others".
Return a JSON object mapping each exact input string to its category.

Merchants:
${JSON.stringify(chunk)}`;

      const res = await model.generateContent(prompt);
      const parsed = JSON.parse(res.response.text());
      for (const m of chunk) {
        const raw = (parsed[m] || "Others").toString();
        const match = allowedCategories.find((c) => raw.toLowerCase().includes(c.toLowerCase()));
        resultMap[m] = match || "Others";
      }
    }
  } catch (error) {
    console.error("❌ Gemini Batch Error:", error.message);
    for (const m of merchantNames) {
      if (!resultMap[m]) resultMap[m] = "Others";
    }
  }

  return resultMap;
};

module.exports = { categorizeWithGemini, categorizeBatchWithGemini, generateFinancialInsights };
