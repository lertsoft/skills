# OSINT Framework setup

Install both `osint-framework` and `osint-evidence` in your agent's skills directory. Agents that discover `~/.agents/skills/` can use the shared copies directly. For Claude Code, put the skill directories or symlinks in `~/.claude/skills/`.

The `osint_sources` tool filters a local snapshot of selected [OSINT Framework](https://osintframework.com/) entries. It returns source links and advice on when to use them. It does not look up subjects or contact the listed sites. The skills also work without a tool by reading `references/catalog.json`.

## OpenCode

With the skills in `~/.agents/skills/`, copy [`harness-skills/opencode/osint-framework`](../../harness-skills/opencode/osint-framework/) into `~/.config/opencode/plugins/` and install its dependencies:

```sh
npm ci --ignore-scripts --prefix "$HOME/.config/opencode/plugins/osint-framework"
```

Use `/osint Verify when a public museum opened` or ask for the `osint-framework` skill.

## Pi

With the skills in `~/.agents/skills/`, copy [`harness-skills/pi/osint-framework.ts`](../../harness-skills/pi/osint-framework.ts) to `~/.pi/agent/extensions/`. The extension registers `osint_sources`; start a new session or use `/reload`. Invoke the research skill with `/skill:osint-framework`.

## Codex CLI, Gemini CLI, Claude Code, Cursor, and other MCP clients

Requires Node.js 20 or later. Install dependencies beside the server:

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
