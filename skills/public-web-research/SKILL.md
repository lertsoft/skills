---
name: public-web-research
description: Find interesting public papers, official reports, open datasets, and historical records through focused web searches and publisher catalogs. Use when the user asks for public research leads, hard-to-find publications, or a search across multiple reputable sources.
---

# Public Web Research

Find material that a publisher intentionally made public. Look for records that answer the question, add useful context, or challenge an assumption.

1. **Frame the search.** Turn the question into a short plain-language topic. Select `papers`, `reports`, `datasets`, `archives`, or `all` for a cross-category pass. Use the requested date range or geography to judge results. If there is no topic, suggest a few public topics to explore.
2. **Run a first pass.** Call `public_web_search` with `{profile, topic, limit}` (`limit` is optional, 1–10 per catalog). The host may prefix the tool name. It searches a fixed set of official catalogs and returns citation leads, provenance, and an outcome for each catalog. A failed or rate-limited catalog is a coverage gap, not a zero-result search. The CLI under the sibling `osint-framework` skill provides the same search and export formats.
3. **Broaden selectively.** Use `public_web_queries` with `{profile, topic}` to get three publisher-specific search links for one category. It does not run them. If no catalog tool is available, use the harness's web search or the publishers' search pages. The publisher list is in `references/public-publishers.json` in the `osint-framework` skill. If an exact phrase misses, try shorter terms in the same public catalog. Stay within intentionally published material; do not look for exposed secrets, vulnerable systems, access points, or accidental disclosures. If you can only produce links, say the searches were not run.
4. **Check and report.** Open the primary record, note its publisher, date, and stable identifier, and explain why it is worth reading. Deduplicate by DOI, report number, catalog ID, or canonical URL. Use `osint-evidence` when corroboration is needed and `public-dataset-review` when selecting data for reuse. Summarize the best findings first, with direct citations and any useful gaps. Export Markdown, JSON, or a URL list if requested. Distinguish verified records from unchecked leads.

## Commands and search terms

In OpenCode, use `/public-research Find papers and datasets about urban tree canopy`. In Pi, use `/skill:public-web-research`; in an MCP-enabled agent, ask it to run `public_web_search` using the selected profile.

For direct CLI use:

```sh
CLI="$HOME/.agents/skills/osint-framework/scripts/public-web-cli.mjs"
node "$CLI" --help
node "$CLI" --profile papers --limit 3 "urban tree canopy"
node "$CLI" --profile datasets --format urls "urban tree canopy" > urls.txt
node "$CLI" --profile archives --plan "railroad maps"
```

Pass each topic as a quoted, plain-language phrase of up to 100 characters. Start with a distinct subject: `urban tree canopy` for papers, `coastal flood adaptation` for reports, `public transit ridership` for datasets, or `railroad maps` for archives. If results are sparse, shorten the phrase or try a synonym such as `railway maps`. If results are broad, add a useful place, era, or dataset name. Keep colons, URLs, and search operators out of the topic field; the offline planner adds its own publisher scope.

Search and verification can take time. Before a broad pass, tell the user what is being searched and why it may take longer. The live tool checks catalogs sequentially, allowing up to 12 seconds per catalog (about 48 seconds for `all` before follow-up). An offline plan returns links without waiting for catalogs. Allow time to open and verify relevant records. If nothing turns up, say which terms and catalogs were tried and distinguish no matches from timeouts or rate limits.
