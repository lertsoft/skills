import { readFile } from "node:fs/promises"

const catalog = JSON.parse(await readFile(new URL("../references/catalog.json", import.meta.url), "utf8"))
const { framework, snapshot, topics } = catalog

export const sourceTool = {
  name: "osint_sources",
  description: "List curated OSINT Framework resources for public-source research. Returns links and their uses without contacting the sites or looking up a subject.",
}

export const sourceTopics = ["all", ...Object.keys(topics)]

export function formatSources(topic) {
  if (!sourceTopics.includes(topic)) {
    throw new Error(`Choose one of: ${sourceTopics.join(", ")}.`)
  }
  const resources = topic === "all" ? topics : { [topic]: topics[topic] }
  return JSON.stringify({ framework, snapshot, resources }, null, 2)
}
