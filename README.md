# Agent Skills

Versioned catalog of my installed agent skills. `skills/` contains shared skills; `harness-skills/` contains snapshots of skills installed for a specific harness. Tool-bundled skills are managed by their harness.

## Hosted here

| Skill | Source |
| --- | --- |
| [`anatomy`](skills/anatomy/) | [Ryan's Anatomy skill](https://github.com/wheresryan22/anatomy/tree/1482e8469b0a9e0d8cc18ea2740a01423d29ae80) for interactive isometric figures, mirrored with its rendering kit, examples, and verification tools. |
| [`audit-state-machines`](skills/audit-state-machines/) | Architecture and correctness audit using state-machine inventories, TLA+/TLC and Python BFS model checking, and linter/type guardrails. |
| [`caveman`](skills/caveman/) | Standalone terse writing mode adapted from [Julius Brussee's Caveman skill](https://github.com/JuliusBrussee/caveman/tree/a8c62ab1661162dab985d7a0473a1d0ee122624c/skills/caveman). |
| [Cloudflare skills](skills/cloudflare/) | All 24 skills from [Cloudflare's official collection](https://github.com/cloudflare/skills/tree/47dfc2ce969bf62acf8bc231198ade4bb02712e0#skills), including Workers, Wrangler, the Agents SDK, and Cloudflare One. The [upstream Apache 2.0 license](skills/cloudflare/LICENSE) covers the full collection. |
| [`defuddle`](skills/defuddle/) | Obsidian skill for extracting clean Markdown from web pages. |
| [`explain-diff`](skills/explain-diff/) | HTML and Notion walkthroughs inspired by [Geoffrey Litt's Explain Diff prompts](https://gist.github.com/geoffreylitt/a29df1b5f9865506e8952488eac3d524). |
| [`impeccable`](skills/impeccable/) | [pbakaus/Impeccable v4.13.2](https://github.com/pbakaus/impeccable/tree/179c3919db60d1b097268e241c96cd198698a929/.agents/skills/impeccable) for frontend design, critique, and polish. OpenCode also has an [`/impeccable` command](harness-skills/opencode/impeccable/impeccable.md); copy it to `~/.config/opencode/commands/` and run `/impeccable init` from a project to get started. |
| [`json-canvas`](skills/json-canvas/) | Obsidian skill for creating and editing `.canvas` files. |
| [`knap`](skills/knap/) | Obsidian skill for rendering Markdown templates from structured data. |
| [`obsidian-bases`](skills/obsidian-bases/) | Create `.base` files with views, filters, and formulas. |
| [`obsidian-cli`](skills/obsidian-cli/) | Work with vaults through the Obsidian desktop CLI. |
| [`obsidian-headless`](skills/obsidian-headless/) | Use Obsidian Sync and Publish from the command line. |
| [`obsidian-markdown`](skills/obsidian-markdown/) | Edit Obsidian-flavored Markdown with wikilinks, embeds, callouts, and properties. |
| [`open-pr`](skills/open-pr/) | Original skill for opening thorough GitHub pull requests with before-and-after screenshots/GIFs for visual changes, Mermaid diagrams and rationale for non-visual changes, and verification tables. OpenCode also has an [`/open-pr` command](harness-skills/opencode/open-pr/open-pr.md); copy it to `~/.config/opencode/commands/`. |
| [`osint-evidence`](skills/osint-evidence/) | Corroborate public-source findings and write cited reports. |
| [`osint-framework`](skills/osint-framework/) | Public-source research with a curated OSINT Framework catalog. [Setup for OpenCode, Pi, and MCP clients](skills/osint-framework/README.md). |
| [`public-dataset-review`](skills/public-dataset-review/) | Compare public datasets by provenance, coverage, documentation, and reuse terms. |
| [`public-web-research`](skills/public-web-research/) | Batch-search public publication catalogs and verify citation leads. [Tool and CLI setup](skills/osint-framework/README.md#public-catalog-search-and-exports). |
| [`security-audit`](skills/security-audit/) | Read-only source review adapted from Cloudflare's `security-audit-skill`. |
| [`sherlock`](skills/sherlock/) | Batch-check public usernames with [Sherlock](https://github.com/sherlock-project/sherlock), filter by site, and summarize candidate profile links and coverage gaps. |
| [`socratic-tutor`](skills/socratic-tutor/) | [Jane Street's Socratic Tutor](https://github.com/janestreet/agent_skills/tree/master/socratic-tutor). |
| [`theharvester`](skills/theharvester/) | Use [theHarvester](https://github.com/laramies/theHarvester) from any directory for bounded public certificate-log lookups and automate reporting from saved evidence. |
| [`visual-explainer`](skills/visual-explainer/) | Original skill for explanatory charts and model-driven visual stories, inspired by [Ryan’s Anatomy](https://github.com/wheresryan22/anatomy/tree/1482e8469b0a9e0d8cc18ea2740a01423d29ae80). Includes an interactive, offline example. |
| [`pdf`](harness-skills/codex/pdf/) | [OpenAI's PDF skill](https://github.com/openai/skills/tree/main/skills/.curated/pdf), installed in Codex. |
| [`yeet`](harness-skills/codex/yeet/) | [OpenAI's Yeet skill](https://github.com/openai/skills/tree/8766dfebfe2eafb3740e5f084b08682b299590ce/skills/.curated/yeet), installed in Codex. |

The four `obsidian-*` skills, `defuddle`, `json-canvas`, and `knap` are from [Obsidian's official skill collection](https://github.com/obsidianmd/obsidian-skills/tree/9c9560a870fd490b0e1a847f2c8401a50e2d931d/plugins/obsidian/skills).

To use a hosted skill, copy its whole directory into your harness's skills directory, keeping `SKILL.md` and any supporting files together. For a harness that reads shared Agent Skills, use `~/.agents/skills/`. Third-party copies retain their respective license notices.

## Installed from upstream

These skills are tracked by source rather than copied here. The linked revisions identify the installed version where available.

| Skill | Source |
| --- | --- |
| `find-skills` | [Vercel Labs](https://github.com/vercel-labs/skills/tree/66a7b901aad3b30f541f646199ff0df3050b764b/skills/find-skills). The [current upstream version](https://github.com/vercel-labs/skills/tree/main/skills/find-skills) is distributed under MIT. |
| `frontend-design` | [Anthropic's Claude Code plugin](https://github.com/anthropics/claude-code/tree/62c3cbc47147ddbf666b210be13a91133e7d449e/plugins/frontend-design/skills/frontend-design). |
| `remotion-best-practices` | [Remotion Agent Skills](https://github.com/remotion-dev/skills/tree/bcddbb086a15c0a43c78b8dc23f2e3f961100625/skills/remotion). |
| `miyo-parse` | Installed and updated by [Miyo](https://miyo.md/). |
| `miyo-search` | Installed and updated by [Miyo](https://miyo.md/). |
