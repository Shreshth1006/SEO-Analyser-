# TOI SEO Gap Analyzer

A dashboard that identifies SEO keyword gaps in Times of India articles by comparing them against Google Trends and top-ranking rival articles, powered by Gemini Flash 2.0.

## How it works

1. **Fetches Google Trends RSS** for India (`trends.google.com/trending/rss?geo=IN`) — live trending topics with search volumes
2. **Scans TOI Sitemap** (`timesofindia.indiatimes.com/sitemap/today`) — today's published articles
3. **Matches articles** to the selected trending topic — filters TOI articles relevant to the trend
4. **Fetches top 3 rival articles** from Google News RSS for the same topic
5. **Gemini Flash 2.0 analysis** — compares TOI article vs rivals and returns:
   - Missing keywords (primary, secondary, LSI, entity, long-tail) with priority and suggested placement
   - Missing named entities (full names, organizations, places, events)
   - All rival keywords detected
   - 3 SEO-optimized headline suggestions
   - Urgency score (1–10)
   - Executive summary

## Setup

```bash
npm install
npm start
```

## Deploy to Vercel

```bash
npm install -g vercel
vercel
```

Or connect this repo to Vercel at [vercel.com](https://vercel.com) — it auto-detects Create React App.

## Environment

No environment variables needed. The Gemini API key is entered at runtime in the UI (not stored).

Uses `api.allorigins.win` as a CORS proxy to fetch RSS/sitemap feeds client-side.

## Tech stack

- React 18 (Create React App)
- Gemini Flash 2.0 API (via direct fetch)
- Google Trends RSS (`geo=IN`)
- TOI Sitemap XML
- Google News RSS (for rival articles)
- DM Serif Display + DM Sans fonts
- Pure CSS (no UI library)

## Gemini Prompt

The prompt instructs Gemini to return structured JSON with:
- `missingKeywords[]` — min 8, max 15 keywords with type, priority, reason, and suggested placement
- `missingEntities[]` — every named person (full + short name), org, place, event not in TOI
- `titleSuggestions[]` — 3 publishable, SEO-optimized headlines
- `topKeywordsInRivals[]` — every keyword from rival titles/snippets
- `urgencyScore` — 1 to 10
- `urgencyReason` — brief explanation
- `summary` — 2–3 sentence executive overview
# SEO-Analyser-
