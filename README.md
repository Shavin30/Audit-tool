# AI Website Audit Tool

Lightweight single-page website audit tool that extracts factual metrics and uses AI to generate structured insights and recommendations.

## Features

- Accepts a single URL
- Extracts key metrics (word count, headings, CTAs, links, images, missing alt %)
- Generates AI insights and prioritized recommendations
- Simple dark-mode UI

## Tech Stack

- **Frontend:** React + Vite
- **Backend:** Node.js + Express
- **Scraping:** Axios + Cheerio
- **AI:** Google Gemini (Google AI Studio API)

## Architecture Overview

1. **Frontend** posts a URL to `POST /api/audit`.
2. **Backend** scrapes the page with Cheerio and extracts factual metrics.
3. **Backend** sends those metrics to Gemini and requests structured JSON insights.
4. **Frontend** renders metrics separately from AI insights and recommendations.

Key files:

- `backend/index.js` API entry point
- `backend/scraper.js` metric extraction
- `backend/ai.js` AI prompt + response parsing
- `frontend/src/App.jsx` UI composition
- `frontend/src/components/*` reusable UI components

## API Response Shape

```
{
  "success": true,
  "factualMetrics": {
    "wordCount": 387,
    "headings": { "h1": 0, "h2": 10, "h3": 0 },
    "ctaCount": 40,
    "links": { "internal": 74, "external": 40 },
    "images": { "total": 26, "percentMissingAlt": "61.54" },
    "meta": { "title": "...", "description": "..." }
  },
  "aiAnalysis": {
    "insights": {
      "seo": "...",
      "messaging": "...",
      "ux": "...",
      "content": "...",
      "cta": "..."
    },
    "recommendations": ["rec 1", "rec 2", "rec 3"]
  }
}
```

## Setup Instructions

### 1. Clone the repository

```
git clone <your-repo-url>
cd <your-repo-folder>
```

### 2. Backend

```
cd backend
npm install
```

Create `backend/.env` using the example:

```
PORT=5000
GEMINI_API_KEY=your_google_ai_studio_key
```

Run the backend:

```
npm run start
```

### 3. Frontend

```
cd frontend
npm install
```

Create `frontend/.env` using the example:

```
VITE_API_BASE_URL=http://localhost:5000
```

Run the frontend:

```
npm run dev
```

Open `http://localhost:5173`.

## AI Design Decisions

- The AI prompt is constructed in `backend/ai.js` and includes **only the scraped metrics** to keep the model grounded.
- The model is instructed to return strict JSON with **insights** and **recommendations**.
- The UI enforces separation between factual metrics and AI-generated insights.

## Prompt Logs / Traces

The system prompt is defined in `backend/ai.js`. If you need full prompt logs, you can temporarily add logging there (e.g., `console.log(systemPrompt)` and `console.log(responseText)`) to capture the structured input and raw model output. This keeps the audit flow simple while still allowing traceability during evaluation.

## Trade-offs

- **No JS rendering:** Uses Cheerio on raw HTML; JS-rendered content may be missed.
- **Heuristic CTA detection:** Counts `button` and certain classes only; can be tuned for your component library.
- **Single AI call:** Fast and simple, but no secondary validation pass.

## What I'd Improve With More Time

- Add headless browser rendering (Playwright) for JS-heavy sites.
- Persist prompt logs to files automatically for compliance.
- Add a history view for comparing audits.
- Normalize recommendations into priority tiers using a dedicated schema.
