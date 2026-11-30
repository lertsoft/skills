import { McpServer } from "@modelcontextprotocol/server"
import { serveStdio } from "@modelcontextprotocol/server/stdio"
import { z } from "zod"
import { formatSources, sourceTool, sourceTopics } from "../scripts/source-catalog.mjs"

function createServer() {
  const server = new McpServer({ name: "osint-framework", version: "1.0.0" })
  server.registerTool(sourceTool.name, {
    description: sourceTool.description,
    inputSchema: z.strictObject({ topic: z.enum(sourceTopics) }),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  }, async ({ topic }) => ({
    content: [{ type: "text", text: formatSources(topic) }],
  }))
  return server
}

await serveStdio(createServer, {
  onerror: (error) => console.error("OSINT Framework MCP:", error),
})
