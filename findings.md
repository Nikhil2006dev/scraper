# Findings

*Log of all research, discoveries, and constraints.*

## Initial Constraints & Discoveries
- **North Star:** Interactive, beautiful dashboard aggregating 24h AI news (Ben's Bytes, AI Rundown, Reddit).
- **Initial Scope:** Build a web scraper for a single newsletter first. No database yet.
- **State Requirement:** Dashboard needs to allow saving articles. Saved articles must not be lost on refresh. Temporary solution: `localStorage` before moving to Supabase.
- **Data Filtering:** Strictly 24-hour timeframe for organic display. Over 24h is ignored unless saved.
