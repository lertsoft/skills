import { homedir } from "node:os"
import { join } from "node:path"
import { pathToFileURL } from "node:url"
import { Plugin, Skill } from "@opencode/plugin"

const skillID = Skill.ID.make("osint-framework")

export default Plugin.define({
  id: "local.osint-framework",
  async setup(ctx) {
    const path = join(homedir(), ".agents", "skills", skillID, "scripts", "source-catalog.mjs")
    const { formatSources, sourceTool, sourceTopics } = await import(pathToFileURL(path).href)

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
    })
  },
})
