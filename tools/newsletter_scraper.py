import os
import json
import feedparser  # type: ignore
from datetime import datetime, timezone, timedelta
from dateutil import parser as date_parser  # type: ignore
from typing import Any, Dict, List

# Inputs and constraints (refer to architecture/scraper_sop.md)
DEFAULT_TIMEFRAME_HOURS = 24

def fetch_newsletter(url: str, source_name: str, timeframe_hours: int = DEFAULT_TIMEFRAME_HOURS) -> List[Dict[str, Any]]:
    feed = feedparser.parse(url)
    
    cutoff_time = datetime.now(timezone.utc) - timedelta(hours=timeframe_hours)
    articles = []
    
    # Use Any typing to bypass strict class checks on dynamic RSS entries
    entries: List[Any] = getattr(feed, 'entries', [])
    for entry in entries:
        try:
            # Parse published date safely
            pub_date_str = getattr(entry, 'published', None) or getattr(entry, 'updated', None)
            if not pub_date_str:
                continue
                
            pub_date = date_parser.parse(pub_date_str)
                
            # Ensure timezone awareness
            if pub_date.tzinfo is None:
                pub_date = pub_date.replace(tzinfo=timezone.utc)
                
            if pub_date >= cutoff_time:
                # Basic summary extraction (strip HTML tags basically or just grab a snippet)
                summary = getattr(entry, 'summary', '')
                if len(summary) > 200:
                    summary = summary[:197] + '...'
                    
                link = getattr(entry, 'link', '')
                articles.append({
                    "id": getattr(entry, 'id', link),
                    "title": getattr(entry, 'title', 'Unknown Title'),
                    "url": link,
                    "summary": summary,
                    "source": source_name,
                    "published_at": pub_date.isoformat()
                })
        except Exception as e:
            print(f"Error parsing entry: {e}")
            continue
            
    return articles

def main() -> None:
    print("Scraping newsletters for articles within the last 24 hours...")
    
    # We will try the most common known Substack/Beehiiv RSS feed paths
    bens_bytes_urls = [
        "https://bensbytes.beehiiv.com/feed",
        "https://www.bensbytes.com/feed",
        "https://bensbytes.substack.com/feed"
    ]
    
    articles: List[Dict[str, Any]] = []
    for url in bens_bytes_urls:
        print(f"Trying {url}...")
        fetched = fetch_newsletter(url, "Ben's Bytes", 24)
        if fetched:
            articles.extend(fetched)
            print(f"Success! Found {len(fetched)} articles from {url}.")
            break
            
    if not articles:
        print("Note: Ben's Bytes hasn't published in the last 24 hours, or the feed URLs are invalid.")
    
    payload = {
        "metadata": {
            "last_updated": datetime.now(timezone.utc).isoformat(),
            "sources_scraped": ["Ben's Bytes"]
        },
        "articles": articles
    }
    
    # Save payload to .tmp as dictated by Architectural Invariants
    root_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    tmp_dir = os.path.join(root_dir, '.tmp')
    os.makedirs(tmp_dir, exist_ok=True)
    
    out_path = os.path.join(tmp_dir, 'scraped_articles.json')
    with open(out_path, 'w', encoding='utf-8') as f:
        json.dump(payload, f, indent=2)
        
    print(f"Scraper finished. Saved payload to {out_path}")

if __name__ == "__main__":
    main()
