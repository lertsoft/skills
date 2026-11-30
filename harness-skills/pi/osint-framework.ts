import { homedir } from "node:os"
import { join } from "node:path"
import { Type } from "typebox"
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent"

export default async function (pi: ExtensionAPI) {
  const directory = join(homedir(), ".agents", "skills", "osint-framework", "scripts")
  const { formatSources, sourceTool, sourceTopics } = await import(join(directory, "source-catalog.mjs"))
  const { planPublicWebQueries, publicWebProfiles, publicWebTool, topicMaxLength } =
    await import(join(directory, "public-web-queries.mjs"))
  const { maxSearchLimit, publicSearchProfiles, publicSearchTool, searchPublicWeb } =
    await import(join(directory, "public-web-search.mjs"))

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

  pi.registerTool({
    ...publicWebTool,
    label: "Public web queries",
    parameters: Type.Object({
      profile: Type.Union(publicWebProfiles.map((profile: string) => Type.Literal(profile))),
      topic: Type.String({ minLength: 1, maxLength: topicMaxLength }),
    }, { additionalProperties: false }),
    async execute(_toolCallId, args) {
      const text = JSON.stringify(planPublicWebQueries(args), null, 2)
      return { content: [{ type: "text", text }], details: null }
    },
  })

  pi.registerTool({
    ...publicSearchTool,
    label: "Public catalog search",
    parameters: Type.Object({
      profile: Type.Union(publicSearchProfiles.map((profile: string) => Type.Literal(profile))),
      topic: Type.String({ minLength: 1, maxLength: topicMaxLength }),
      limit: Type.Optional(Type.Integer({ minimum: 1, maximum: maxSearchLimit })),
    }, { additionalProperties: false }),
    async execute(_toolCallId, args, signal) {
      const text = JSON.stringify(await searchPublicWeb(args, { signal }), null, 2)
      return { content: [{ type: "text", text }], details: null }
    },
  })
}
