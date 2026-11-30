import { McpServer } from "@modelcontextprotocol/server"
import { serveStdio } from "@modelcontextprotocol/server/stdio"
import { z } from "zod"
import { formatSources, sourceTool, sourceTopics } from "../scripts/source-catalog.mjs"
import { planPublicWebQueries, publicWebProfiles, publicWebTool, topicMaxLength } from "../scripts/public-web-queries.mjs"
import { maxSearchLimit, publicSearchProfiles, publicSearchTool, searchPublicWeb } from "../scripts/public-web-search.mjs"

function createServer() {
  const server = new McpServer({ name: "osint-framework", version: "1.0.0" })
  server.registerTool(sourceTool.name, {
    description: sourceTool.description,
    inputSchema: z.strictObject({ topic: z.enum(sourceTopics) }),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  }, async ({ topic }) => ({
    content: [{ type: "text", text: formatSources(topic) }],
  }))
  server.registerTool(publicWebTool.name, {
    description: publicWebTool.description,
    inputSchema: z.strictObject({ profile: z.enum(publicWebProfiles), topic: z.string().min(1).max(topicMaxLength) }),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  }, async (args) => ({
    content: [{ type: "text", text: JSON.stringify(planPublicWebQueries(args), null, 2) }],
  }))
  server.registerTool(publicSearchTool.name, {
    description: publicSearchTool.description,
    inputSchema: z.strictObject({
      profile: z.enum(publicSearchProfiles),
      topic: z.string().min(1).max(topicMaxLength),
      limit: z.number().int().min(1).max(maxSearchLimit).optional(),
    }),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
  }, async (args, { signal }) => {
    const result = await searchPublicWeb(args, { signal })
    return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] }
  })
  return server
}

await serveStdio(createServer, {
  onerror: (error) => console.error("OSINT Framework MCP:", error),
})
