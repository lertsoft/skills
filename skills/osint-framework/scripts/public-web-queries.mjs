import { readFile } from "node:fs/promises"

const publishers = JSON.parse(await readFile(new URL("../references/public-publishers.json", import.meta.url), "utf8"))

export const publicWebTool = {
  name: "public_web_queries",
  description: 'Plan a search for papers, reports, datasets, or archives with a plain-language topic such as "public transit ridership". Returns three publisher search links without making network requests.',
}

export const publicWebProfiles = Object.keys(publishers)
export const topicMaxLength = 100

export function normalizePublicTopic(topic) {
  if (typeof topic !== "string" || topic.length > topicMaxLength || !/^[\p{L}\p{M}\p{N} ’'-]+$/u.test(topic)) {
    throw new Error(`Use a plain-language topic of at most ${topicMaxLength} characters, without URLs or search operators.`)
  }
  const cleanTopic = topic.trim().replace(/ +/g, " ").normalize("NFC")
  if (!/[\p{L}\p{N}]/u.test(cleanTopic)) {
    throw new Error("The topic must contain at least one letter or number.")
  }
  return cleanTopic
}

export function planPublicWebQueries({ profile, topic }) {
  if (!publicWebProfiles.includes(profile)) {
    throw new Error(`Choose one profile: ${publicWebProfiles.join(", ")}.`)
  }
  const cleanTopic = normalizePublicTopic(topic)
  return {
    profile,
    topic: cleanTopic,
    searches: publishers[profile].map(({ publisher, site, use }) => {
      const query = `site:${site} "${cleanTopic}"`
      const searchUrl = new URL("https://www.google.com/search")
      searchUrl.searchParams.set("q", query)
      return { publisher, site, use, query, url: searchUrl.href }
    }),
  }
}
