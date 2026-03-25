# Constitution

*This document is the absolute source of truth for schemas, payload structure, and long-term maintenance.*

## Data Schemas

### Input Schema (Scraper Task)
```json
{
  "source_name": "string (e.g., 'Bens Bytes')",
  "source_url": "string (URL to scrape)",
  "timeframe_hours": 24
}
```

### Output (Payload) Schema
```json
{
  "metadata": {
    "last_updated": "2026-03-24T21:40:00Z",
    "sources_scraped": ["Bens Bytes"]
  },
  "articles": [
    {
      "id": "string (unique identifier)",
      "title": "string",
      "url": "string",
      "summary": "string",
      "source": "string",
      "published_at": "2026-03-24T20:00:00Z",
      "image_url": "string (optional URL to thumbnail)"
    }
  ]
}
```
*Note: The frontend dashboard will extend this structured payload with custom state tracking (e.g. `saved: boolean`) either locally or via Supabase.*

## Maintenance Log
*(To be updated before completion)*
