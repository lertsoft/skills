import { homedir } from "node:os"
import { join } from "node:path"
import { Type } from "typebox"
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent"

export default async function (pi: ExtensionAPI) {
  const path = join(homedir(), ".agents", "skills", "osint-framework", "scripts", "source-catalog.mjs")
  const { formatSources, sourceTool, sourceTopics } = await import(path)

  pi.registerTool({
    ...sourceTool,
    label: "OSINT sources",
    parameters: Type.Object({
      topic: Type.Union(sourceTopics.map((topic: string) => Type.Literal(topic))),
    }, { additionalProperties: false }),
    async execute(_toolCallId, { topic }) {
      return { content: [{ type: "text", text: formatSources(topic) }], details: null }
    },
  })
}
