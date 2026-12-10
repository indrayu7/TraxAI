# TraxAI

## About This Project

TraxAI is a personal finance intelligence web app built to turn raw, messy bank statement CSVs into clear, actionable insights without manual spreadsheet work.

- **Bank-Agnostic CSV Parsing:** Automatically skips statement preambles, detects columns dynamically, merges multi-line narrations, and reconciles multi-page PDF-to-CSV column shifts.
- **Smart Categorization:** Extracts merchant names from UPI, IMPS, and card narrations using rule-based matching with a Gemini AI fallback.
- **Debit-Only Anomaly Detection:** Scores outgoing spending against statistical baselines (amount Z-score, category spikes, frequency, and timing) while keeping credits and fixed rent payments (`Rent`) unflagged.
- **AI Financial Insights:** Generates a concise summary, health status, and actionable recommendations using Google Gemini (`gemini-3.5-flash-lite`).

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, Recharts, Lucide React
- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT, Multer, `csv-parser`
- **AI:** Google Gemini (`gemini-3.5-flash-lite`)

## Setup & Run

### 1. Backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
PORT=5000
```

Start the server:

```bash
npm start
```

### 2. Frontend

```bash
cd frontend
npm install
```

Set `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the dev server:

```bash
npm run dev
```

## Key Endpoints

- `POST /api/auth/register` — Create account
- `POST /api/auth/login` — Sign in
- `POST /api/upload` — Upload and analyze CSV statement
- `GET /api/transactions` — List transactions
- `GET /api/transactions/summary` — Aggregated summary
- `GET /api/transactions/insights` — Gemini AI financial insights
