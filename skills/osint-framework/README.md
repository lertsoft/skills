# OSINT Framework setup

Install `osint-framework`, `osint-evidence`, `public-web-research`, and `public-dataset-review` in your agent's skills directory. Agents that discover `~/.agents/skills/` can use the shared copies directly. For Claude Code, put the skill directories or symlinks in `~/.claude/skills/`.

The `osint_sources` tool filters a local snapshot of selected [OSINT Framework](https://osintframework.com/) entries. It returns source links and advice on when to use them. It does not look up subjects or contact the listed sites. The skills also work without a tool by reading `references/catalog.json`.

## OpenCode

With the skills in `~/.agents/skills/`, copy [`harness-skills/opencode/osint-framework`](../../harness-skills/opencode/osint-framework/) into `~/.config/opencode/plugins/` and install its dependencies:

```sh
npm ci --ignore-scripts --prefix "$HOME/.config/opencode/plugins/osint-framework"
```

Use `/osint Verify when a public museum opened` or ask for the `osint-framework` skill.
Use `/public-research Find studies and datasets about urban tree canopy` for a public catalog search.

## Pi

With the skills in `~/.agents/skills/`, copy [`harness-skills/pi/osint-framework.ts`](../../harness-skills/pi/osint-framework.ts) to `~/.pi/agent/extensions/`; start a new session or use `/reload`. Invoke `/skill:public-web-research` for catalog searches or `/skill:osint-framework` for source discovery.

## Codex CLI, Gemini CLI, Claude Code, Cursor, and other MCP clients

Requires Node.js 20.3 or later. Install dependencies beside the server:

```sh
MCP_DIR="$HOME/.agents/skills/osint-framework/mcp"
npm ci --ignore-scripts --prefix "$MCP_DIR"
NODE="$(command -v node)"
```

Register the local stdio server for the harness you use:

```sh
codex mcp add osint-framework -- "$NODE" "$MCP_DIR/server.mjs"
gemini mcp add --scope user osint-framework "$NODE" "$MCP_DIR/server.mjs"
claude mcp add --scope user --transport stdio osint-framework -- "$NODE" "$MCP_DIR/server.mjs"
```

For Cursor or clients using `mcpServers` JSON, merge this entry into the client configuration (`~/.cursor/mcp.json` for Cursor). Substitute absolute paths:

```json
{
  "mcpServers": {
    "osint-framework": {
      "type": "stdio",
      "command": "/absolute/path/to/node",
      "args": ["/absolute/path/to/osint-framework/mcp/server.mjs"]
    }
  }
}
```

Ask the agent to use the `osint-framework` skill, or ask it to call `osint_sources` with `topic: "archives"`. The client may prefix the tool name with the server name.

## Public catalog search and exports

The same tools are available in OpenCode, Pi, and MCP:

- `public_web_search` queries Crossref (`papers`), World Bank Documents & Reports (`reports`), DataCite (`datasets`), or Internet Archive (`archives`). Use `all` to query all four. The tool sends the topic to the selected catalog APIs and makes one bounded request per catalog. It returns catalog metadata, deduplicates exact record identifiers, and reports errors and rate limits per catalog without retrying. Distinct versions or copies can have different identifiers.
- `public_web_queries` produces three publisher-specific search links for one category. It makes no network requests. Use it to plan a search or broaden coverage beyond the live APIs.

This is the public-catalog workflow inspired by Pagodo. The commands below run the included `public-web-cli.mjs`; they do not require an upstream `pagodo.py` installation.

You can also run the search without an agent. JSON includes the queries sent, timestamps, per-catalog outcomes, and citation leads. URL-only output is useful for follow-up, but does not include source metadata.

```sh
CLI="$HOME/.agents/skills/osint-framework/scripts/public-web-cli.mjs"
node "$CLI" --help
node "$CLI" --profile all --limit 5 "urban tree canopy" > results.json
node "$CLI" --profile datasets --format urls "urban tree canopy" > urls.txt
node "$CLI" --profile papers --limit 3 "urban tree canopy" "rain gardens"
node "$CLI" --profile archives --plan "railroad maps"
```

The CLI accepts up to five topics per run. For multiple topics, JSON contains a `reports` array and `remainingTopics` skipped after a rate limit. URL-only output deduplicates links across topics. The CLI exits `0` for a completed run or offline plan, `1` for invalid input, and `2` if any catalog could not be searched. A partial run still emits its available results. Catalog responses are leads; verify the original record and reuse terms before citing or downloading.

### Search terms and timing

| Profile | Example topic |
| --- | --- |
| `papers` | `urban tree canopy` |
| `reports` | `coastal flood adaptation` |
| `datasets` | `public transit ridership` |
| `archives` | `railroad maps` |
| `all` | `rain gardens` |

Use one quoted argument per topic, up to 100 characters each. Use plain-language terms rather than URLs or search operators. Start short. Try a synonym if you get few results, or add a place or research subject if the search is too broad.

An offline plan makes no network requests. A live search waits up to 12 seconds per catalog, one catalog at a time: allow about 48 seconds for one topic with `all`, or about four minutes for five topics if every catalog request times out. Those figures cover the catalog requests; opening records, trying alternate terms, or confirming citations can take longer.
