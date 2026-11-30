import { homedir } from "node:os"
import { join } from "node:path"
import { pathToFileURL } from "node:url"
import { Plugin, Skill } from "@opencode/plugin"

const skillID = Skill.ID.make("osint-framework")
const researchSkillID = Skill.ID.make("public-web-research")

export default Plugin.define({
  id: "local.osint-framework",
  async setup(ctx) {
    const scripts = join(homedir(), ".agents", "skills", skillID, "scripts")
    const { formatSources, sourceTool, sourceTopics } = await import(pathToFileURL(join(scripts, "source-catalog.mjs")).href)
    const { planPublicWebQueries, publicWebProfiles, publicWebTool, topicMaxLength } =
      await import(pathToFileURL(join(scripts, "public-web-queries.mjs")).href)
    const { maxSearchLimit, publicSearchProfiles, publicSearchTool, searchPublicWeb } =
      await import(pathToFileURL(join(scripts, "public-web-search.mjs")).href)

    await ctx.tool.transform((editor) => {
      editor.add({
        ...sourceTool,
        input: {
          type: "object",
          properties: { topic: { type: "string", enum: sourceTopics } },
          required: ["topic"],
          additionalProperties: false,
        },
        options: { codemode: true },
        async execute(input) {
          const { topic } = input as { topic: string }
          return { content: formatSources(topic) }
        },
      })
      editor.add({
        ...publicWebTool,
        input: {
          type: "object",
          properties: {
            profile: { type: "string", enum: publicWebProfiles },
            topic: { type: "string", minLength: 1, maxLength: topicMaxLength },
          },
          required: ["profile", "topic"],
          additionalProperties: false,
        },
        options: { codemode: true },
        async execute(input) {
          return { content: JSON.stringify(planPublicWebQueries(input), null, 2) }
        },
      })
      editor.add({
        ...publicSearchTool,
        input: {
          type: "object",
          properties: {
            profile: { type: "string", enum: publicSearchProfiles },
            topic: { type: "string", minLength: 1, maxLength: topicMaxLength },
            limit: { type: "integer", minimum: 1, maximum: maxSearchLimit },
          },
          required: ["profile", "topic"],
          additionalProperties: false,
        },
        options: { codemode: true },
        async execute(input, { signal }) {
          return { content: JSON.stringify(await searchPublicWeb(input, { signal }), null, 2) }
        },
      })
    })

    await ctx.command.transform((editor) => {
      editor.add({
        name: "osint",
        description: "Research a public question using the OSINT Framework",
        async execute({ sessionID, prompt, delivery }) {
          await ctx.session.prompt({
            ...prompt,
            sessionID,
            delivery,
            text: prompt.text?.trim() ? prompt.text : "Ask me what public question I want to research.",
            skills: [...(prompt.skills ?? []), { id: skillID }],
          })
        },
      })
      editor.add({
        name: "public-research",
        description: "Find public research. Example: /public-research urban tree canopy. Catalogs can take time to respond.",
        async execute({ sessionID, prompt, delivery }) {
          await ctx.session.prompt({
            ...prompt,
            sessionID,
            delivery,
            text: prompt.text?.trim() ? prompt.text
              : "Show me how to use this command and the CLI, with example search terms and expected timing. Then ask what topic I want to research.",
            skills: [...(prompt.skills ?? []), { id: researchSkillID }],
          })
        },
      })
    })
  },
})
