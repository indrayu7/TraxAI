/**
 * parseCSV.js — Raw CSV Parser
 *
 * Reads a CSV file, skips any bank statement metadata/preamble lines before
 * the transaction header, handles repeated page headers in multi-page exports,
 * and reconciles shifted debit/credit/balance columns when PDF-to-CSV exports
 * merge Withdrawal and Deposit into one column.
 */

const fs = require("fs");
const csv = require("csv-parser");
const { hasRequiredColumns } = require("./columnMapper");

/**
 * Find the 0-based line index of the actual CSV header row,
 * skipping any bank statement metadata/preamble lines above it.
 *
 * @param {string} filePath
 * @returns {number}
 */
const findHeaderLineIndex = (filePath) => {
  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split(/\r?\n/);
  const maxScan = Math.min(lines.length, 100);

  for (let i = 0; i < maxScan; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const cells = line.split(",").map((c) => c.replace(/^"|"$/g, "").trim());
    if (cells.filter(Boolean).length >= 2 && hasRequiredColumns(cells)) {
      return i;
    }
  }
  return 0;
};

/**
 * Parse a numeric cell value, returning NaN if not a plain number.
 */
const parseNumericCell = (val) => {
  if (val === undefined || val === null) return NaN;
  const s = val.toString().trim().replace(/,/g, "");
  if (!s || !/^-?\d+(\.\d+)?$/.test(s)) return NaN;
  return parseFloat(s);
};

/**
 * Reconcile rows where a multi-page PDF-to-CSV export merged Debit and Credit
 * into the Debit column and shifted Balance into the Credit column (leaving
 * Balance empty). Uses the running Balance from the previous row to determine
 * whether the amount was a Debit or Credit.
 */
const reconcileShiftedRows = (rows, headers) => {
  const debitKey = headers.find((h) => /withdrawal|debit/i.test(h));
  const creditKey = headers.find((h) => /deposit|credit/i.test(h));
  const balanceKey = headers.find((h) => /^balance$/i.test(h.trim()));

  if (!debitKey || !creditKey || !balanceKey) return rows;

  let prevBalance = NaN;

  for (const row of rows) {
    const balVal = parseNumericCell(row[balanceKey]);
    const drVal = parseNumericCell(row[debitKey]);
    const crVal = parseNumericCell(row[creditKey]);

    if (isNaN(balVal) && !isNaN(drVal) && !isNaN(crVal) && !isNaN(prevBalance)) {
      if (Math.abs(prevBalance - drVal - crVal) < 0.05) {
        // drVal is indeed a withdrawal; crVal is actually Balance
        row[balanceKey] = row[creditKey];
        row[creditKey] = "";
        prevBalance = crVal;
        continue;
      }
      if (Math.abs(prevBalance + drVal - crVal) < 0.05) {
        // drVal is actually a deposit; crVal is actually Balance
        row[balanceKey] = row[creditKey];
        row[creditKey] = row[debitKey];
        row[debitKey] = "";
        prevBalance = crVal;
        continue;
      }
    }

    if (!isNaN(balVal)) {
      prevBalance = balVal;
    }
  }

  return rows;
};

/**
 * Parse a CSV file and return raw rows and detected headers.
 *
 * @param {string} filePath - Absolute path to the CSV file
 * @returns {Promise<{ headers: string[], rows: Object[] }>}
 */
const parseCSV = (filePath) => {
  return new Promise((resolve, reject) => {
    const rawRows = [];
    let primaryHeaders = null;
    let activeHeaders = null;
    const skipLines = findHeaderLineIndex(filePath);

    fs.createReadStream(filePath)
      .pipe(csv({ skipLines, headers: false }))
      .on("data", (rowObj) => {
        const cells = Object.keys(rowObj)
          .sort((a, b) => Number(a) - Number(b))
          .map((k) => (rowObj[k] ?? "").toString().trim());

        const hasData = cells.some((v) => v !== "");
        if (!hasData) return;

        if (!primaryHeaders) {
          primaryHeaders = cells;
          activeHeaders = cells;
          return;
        }

        // Skip repeated page headers and update active column layout
        if (cells.filter(Boolean).length >= 2 && hasRequiredColumns(cells)) {
          activeHeaders = cells;
          return;
        }

        const mappedRow = {};
        for (let i = 0; i < activeHeaders.length; i++) {
          const headerName = activeHeaders[i];
          if (headerName) {
            mappedRow[headerName] = cells[i] ?? "";
          }
        }
        rawRows.push(mappedRow);
      })
      .on("end", () => {
        const headers = (primaryHeaders || []).filter(Boolean);
        const rows = reconcileShiftedRows(rawRows, headers);
        console.log(`📄 CSV parsed: ${rows.length} rows, ${headers.length} columns`);
        console.log(`   Headers: [${headers.join(", ")}]`);
        resolve({ headers, rows });
      })
      .on("error", (error) => {
        reject(new Error(`Failed to parse CSV: ${error.message}`));
      });
  });
};

module.exports = { parseCSV };
