# Tukuk Wiki

An independent public knowledge base for the Wiki section of Tukuk-OS. It does not import, edit, or publish `tukuk-os` Blog posts.

## Automated publishing

GitHub Actions runs daily and can also be started with **Actions → Tukuk Wiki CI and scheduled build → Run workflow**. Each run requests one topic summary from the English Wikipedia REST API, checks its length and source URL, writes one attributed Markdown article, rebuilds `catalog.json`, runs validation, and commits only generated Wiki files. The generator sends a descriptive User-Agent and does not crawl arbitrary websites.

Generated pages link to the source article and its revision history, identify the adaptation, and carry the source's CC BY-SA 4.0 attribution. These are source-based summaries, not human-written research or AI-generated facts. A topic that fails validation does not get published.

## Local commands

- `npm test` — run generator tests without network access.
- `npm run generate` — fetch the next topic and create/update one article.
- `npm run catalog` — rebuild the small public catalog.
- `npm run validate` — check article metadata, length, source links, and attribution.
- `npm run generate -- --topic=internet` — build one named topic.

The public website can read `catalog.json` and `content/articles/<slug>.md` from this repository. Large local generated folders are not copied into this repository; the catalog is capped at 500 articles.