# Project Map & State Tracking

*Tracking behavioral rules, architectural invariants, and high-level state.*

## Behavioral Rules
1. **Iterative Build**: Start strictly with a web scraper for a single newsletter online. Do not build the full dashboard or database until the scraping payload is verified.
2. **Design Priority**: Dashboard must be gorgeous, interactive, and beautiful.
3. **Data Freshness**: System runs functionally 24/7; only fetch/display articles from the last 24 hours. Refresh appends new, forgets old (unless saved).
4. **State Management**: Saved articles persist across refreshes along with the fetched data. Supabase integration is postponed for later; use local web storage initially to retain data.

## Architectural Invariants
1. **Layer 1 (Architecture)**: Logic changes dictate SOP updates *before* code updates.
2. **Layer 2 (Navigation)**: Deterministic routing of data between SOPs and Tools. No probabilistic execution of business logic.
3. **Layer 3 (Tools)**: Atomic, testable Node.js scripts (Python unavailable on OS). Intermediate operations use `.tmp/`.
