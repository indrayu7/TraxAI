const MerchantCategory = require("../models/MerchantCategory");
const { categorizeWithGemini, categorizeBatchWithGemini } = require("./geminiService");

const allowedCategories = [
  "Food",
  "Transport",
  "Shopping",
  "Utilities",
  "Entertainment",
  "Travel",
  "Healthcare",
  "Education",
  "Groceries",
  "Rent",
  "Others"
];

const categoryRules = {
  Food: [
    "swiggy", "zomato", "eatclub", "restaurant", "restaur", "cafe", "coffee",
    "chai", "tea", "doordash", "kfc", "mcdonald", "starbucks", "burger",
    "popeyes", "truffles", "biryani", "tiffin", "bake", "cake", "juice",
    "food", "dinin", "eat", "chat", "roll", "maddimadugu", "beverages"
  ],
  Transport: [
    "uber", "ola", "metro", "metr", "bmtc", "bmrcl", "rapido", "fuel",
    "petrol", "indian oil", "bpcl", "hpcl", "auto", "transport", "cab"
  ],
  Shopping: [
    "amazon", "amzn", "flipkart", "myntra", "meesho", "zara", "h&m",
    "retail", "max retail", "trendin", "rare and basic", "brand club",
    "store", "shopping"
  ],
  Rent: [
    "colive", "rentdue", "rent", "house rent", "landlord"
  ],
  Utilities: [
    "electricity", "water", "gas", "recharge", "bbps",
    "broadband", "airtel", "jio", "vi", "bescom", "sms alert fee",
    "utility", "utilities"
  ],
  Entertainment: [
    "netflix", "spotify", "youtube", "apple media", "movie", "bookmyshow",
    "pvr", "inox", "district", "entertainment"
  ],
  Travel: [
    "airlines", "flight", "irctc", "makemytrip", "agoda", "booking",
    "hotel", "oyo", "travel"
  ],
  Healthcare: [
    "hospital", "pharmacy", "pharmac", "apollo", "1mg", "clinic",
    "medplus", "health", "healthcare"
  ],
  Education: [
    "school", "college", "university", "universit", "reva", "udemy",
    "coursera", "byjus", "education"
  ],
  Groceries: [
    "blinkit", "zepto", "instamart", "reliance fresh", "supermarket",
    "wholefds", "more supermarket", "grocery", "groceries", "dmart",
    "fru", "nuts"
  ],
  Others: [
    "salary", "zerodha", "groww", "investment", "tax", "loan", "emi",
    "bajaj finserv", "snapmint", "slice", "other", "others"
  ]
};

const RAIL_PREFIXES = new Set([
  "upi", "imps", "neft", "rtgs", "pcd", "pos", "nach", "recd:imps", "recd"
]);

// Extracts merchant from description safely
const extractMerchant = (description) => {
  if (!description) return null;

  const trimmed = description.trim();

  // Handle slash-delimited bank narrations like "UPI/Swiggy/ICIC/..." or "PCD/7334/YOUTUBE CYBS"
  if (trimmed.includes("/")) {
    const parts = trimmed.split("/").map((p) => p.trim()).filter(Boolean);
    for (const part of parts) {
      const lower = part.toLowerCase();
      if (RAIL_PREFIXES.has(lower)) continue;
      if (/^\d+$/.test(part)) continue; // skip numeric card/ref fragments like "7334"
      return part.replace(/\s+/g, " ").substring(0, 50);
    }
  }

  let cleaned = trimmed.split(/[0-9\@\#\$\%\^\&\*\(\)\_\+\=\[\]\{\}\\\|\;\:\'\"\,\.\/\<\>\?]{1,}/)[0].trim();

  if (cleaned.length < 2) {
    cleaned = trimmed.split(/[\-\/]/)[0].trim();
  }

  return cleaned.substring(0, 50);
};

// Rule-based categorization
const matchRuleBased = (merchant) => {
  if (!merchant) return null;
  const lowerDesc = merchant.toLowerCase();

  for (const [category, keywords] of Object.entries(categoryRules)) {
    for (const keyword of keywords) {
      if (lowerDesc.includes(keyword)) {
        return category;
      }
    }
  }
  return null;
};

// The Hybrid Categorization Function
async function getCategory(transaction, mappedCategory) {
  // 1) Keep description unchanged
  // 2) If mappedCategory exists, check for explicit CSV category
  if (mappedCategory && transaction[mappedCategory]) {
    const csvCategoryRaw = transaction[mappedCategory].toString().trim();
    
    // Validate against allowed categories
    const matchedCategory = allowedCategories.find(
      (c) => c.toLowerCase() === csvCategoryRaw.toLowerCase()
    );
    
    if (matchedCategory) {
      return matchedCategory;
    }
  }

  // 3) Extract merchant from description
  const merchantRaw = extractMerchant(transaction.description);
  
  if (!merchantRaw) {
    return "Others";
  }

  const merchantName = merchantRaw.toLowerCase();

  // 4) Check DB Cache First (including 'manual' overrides)
  try {
    const existing = await MerchantCategory.findOne({ merchantName });
    if (existing) {
      return existing.category;
    }
  } catch (error) {
    console.warn("⚠️ Exception while checking DB cache:", error.message);
  }

  // 5) Rule-based match (check extracted merchant, then full description)
  const ruleMatch = matchRuleBased(merchantName) || matchRuleBased(transaction.description);
  if (ruleMatch) {
    try {
      await MerchantCategory.create({
        merchantName,
        category: ruleMatch,
        source: "rule"
      });
    } catch (ignore) {} // Ignore bulk/unique violations during rapid inserts
    
    return ruleMatch;
  }

  // 6) Gemini fallback
  const geminiCategory = await categorizeWithGemini(merchantName);
  
  try {
    await MerchantCategory.create({
      merchantName,
      category: geminiCategory,
      source: "gemini"
    });
  } catch (ignore) {} // Ignore unique violations
  
  return geminiCategory;
}

/**
 * Fast batch categorization: 1 DB cache read + in-memory rules + 1 Gemini batch call.
 */
async function assignCategoriesBatch(transactions, mappedCategory) {
  const cacheMap = new Map();
  try {
    const cached = await MerchantCategory.find({}).lean();
    for (const doc of cached) {
      cacheMap.set(doc.merchantName, doc.category);
    }
  } catch (error) {
    console.warn("⚠️ Exception while preloading DB cache:", error.message);
  }

  const newCacheDocs = [];
  const pendingIndices = [];
  const unknownSet = new Set();

  for (let i = 0; i < transactions.length; i++) {
    const tx = transactions[i];
    const csvRaw = mappedCategory ? tx.metadata?.[mappedCategory] : null;
    if (csvRaw) {
      const matched = allowedCategories.find(
        (c) => c.toLowerCase() === csvRaw.toString().trim().toLowerCase()
      );
      if (matched) {
        tx.category = matched;
        continue;
      }
    }

    const merchantRaw = extractMerchant(tx.description);
    if (!merchantRaw) {
      tx.category = "Others";
      continue;
    }

    const merchantName = merchantRaw.toLowerCase();
    tx._merchantName = merchantName;

    if (cacheMap.has(merchantName)) {
      tx.category = cacheMap.get(merchantName);
      continue;
    }

    const ruleMatch = matchRuleBased(merchantName) || matchRuleBased(tx.description);
    if (ruleMatch) {
      tx.category = ruleMatch;
      cacheMap.set(merchantName, ruleMatch);
      newCacheDocs.push({ merchantName, category: ruleMatch, source: "rule" });
      continue;
    }

    unknownSet.add(merchantName);
    pendingIndices.push(i);
  }

  if (unknownSet.size > 0) {
    const batchResults = await categorizeBatchWithGemini([...unknownSet]);
    for (const [m, cat] of Object.entries(batchResults)) {
      cacheMap.set(m, cat);
      newCacheDocs.push({ merchantName: m, category: cat, source: "gemini" });
    }
    for (const idx of pendingIndices) {
      const tx = transactions[idx];
      tx.category = batchResults[tx._merchantName] || "Others";
    }
  }

  for (const tx of transactions) {
    delete tx._merchantName;
  }

  if (newCacheDocs.length > 0) {
    MerchantCategory.insertMany(newCacheDocs, { ordered: false }).catch(() => {});
  }

  return transactions;
}

module.exports = {
  allowedCategories,
  getCategory,
  assignCategoriesBatch,
  extractMerchant
};
