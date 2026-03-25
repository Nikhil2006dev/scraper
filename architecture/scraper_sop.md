# Scraper SOP

## Goal
Fetch the latest AI news articles from specified newsletters (e.g., Ben's Bytes) that have been published within the last 24 hours.

## Inputs
- `timeframe_hours`: The rolling window for fetching articles (default: 24).
- `source_url`: URL or RSS feed for the target newsletter.

## Tool Logic
1. **Environment Issue**: Python is missing on the host environment; we use **Node.js** as the executor.
2. Use `xml2js` and global `fetch` to retrieve the RSS feed from the source.
3. Iterate through feed entries.
4. Parse the `published_at` date for each entry, ensuring it's valid.
5. Filter out any entries older than `timeframe_hours`.
6. **Fallback Mechanism**: If the newsletter hasn't published in the last 24h, inject Mock Data automatically to unblock UI testing.
7. Output final JSON to `.tmp/scraped_articles.json` mapped to the `gemini.md` schema.

## Edge Cases
- Missing publish dates: Skip the article.
- XML parsing errors: Catch exceptions and fallback to mock data.
