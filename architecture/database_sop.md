# Database SOP (Supabase)

## Goal
Provide a persistant cloud data layer for storing user-saved AI articles from the dashboard.

## Schema: `saved_articles`
- `id`: TEXT (Primary Key - derived from article URL/hash)
- `title`: TEXT
- `url`: TEXT
- `summary`: TEXT
- `source`: TEXT
- `published_at`: TIMESTAMPTZ
- `image_url`: TEXT (nullable)
- `created_at`: TIMESTAMPTZ (defaults to NOW())

## Navigation Logic (Layer 2)
1. The frontend isolates database logic in `src/lib/supabase.ts` using credentials from `.env.local`.
2. When a user clicks "Save", the dashboard performs an `upsert` against the `saved_articles` table.
3. When a user clicks to remove a saved item, the app performs a `delete` matching the article `id`.
4. RLS (Row Level Security) is temporarily disabled for MVP to allow anonymous frontend saving. Once user authentication is introduced, RLS policies must be formally applied.
