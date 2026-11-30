import { parseArgs } from "node:util"
import { normalizePublicTopic, planPublicWebQueries } from "./public-web-queries.mjs"
import { defaultSearchLimit, maxSearchLimit, publicSearchProfiles, searchPublicWeb } from "./public-web-search.mjs"

const usage = `Usage: node public-web-cli.mjs [--profile PROFILE] [--limit N] [--format json|urls] [--plan] "topic" ["another topic"...]
Profiles: ${publicSearchProfiles.join(", ")}. Default: all.
Topics: up to five quoted plain-language phrases, such as "urban tree canopy" or "railroad maps".
--limit: ${defaultSearchLimit} results per catalog by default; choose 1–${maxSearchLimit}.
--plan produces publisher search links without making requests.
Live searches allow up to 12 seconds per catalog (about 48 seconds per topic with all).`

try {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      profile: { type: "string", default: "all" },
      limit: { type: "string" },
      format: { type: "string", default: "json" },
      plan: { type: "boolean" },
      help: { type: "boolean", short: "h" },
    },
  })
  if (values.help) {
    console.log(usage)
  } else {
    if (positionals.length < 1 || positionals.length > 5) throw new Error("Provide one to five quoted research topics.")
    if (!["json", "urls"].includes(values.format)) throw new Error("Choose json or urls.")
    if (!publicSearchProfiles.includes(values.profile)) throw new Error(`Unknown profile: ${values.profile}`)
    if (values.plan && values.limit !== undefined) throw new Error("--limit applies only to live searches.")
    const topics = [...new Set(positionals.map(normalizePublicTopic))]
    if (values.plan) {
      const profiles = values.profile === "all" ? publicSearchProfiles.slice(1) : [values.profile]
      const plans = topics.flatMap((topic) => profiles.map((profile) => planPublicWebQueries({ profile, topic })))
      console.log(values.format === "urls"
        ? plans.flatMap((plan) => plan.searches.map(({ url }) => url)).join("\n")
        : JSON.stringify(plans, null, 2))
    } else {
      const limit = values.limit === undefined ? defaultSearchLimit : Number(values.limit)
      if (!Number.isInteger(limit) || limit < 1 || limit > maxSearchLimit) throw new Error(`Choose a limit from 1 to ${maxSearchLimit} per catalog.`)
      const reports = []
      const remainingTopics = [...topics]
      while (remainingTopics.length) {
        const report = await searchPublicWeb({ profile: values.profile, topic: remainingTopics.shift(), limit })
        reports.push(report)
        if (report.searches.some(({ status }) => status === "rate-limited")) break
      }
      if (values.format === "json") {
        console.log(JSON.stringify(topics.length === 1 ? reports[0] : { reports, remainingTopics }, null, 2))
      } else {
        const urls = new Set(reports.flatMap(({ results }) => results.map(({ url }) => url)))
        for (const url of urls) console.log(url)
        for (const report of reports) {
          for (const search of report.searches.filter(({ status }) => status !== "ok")) {
            console.error(`${report.topic} / ${search.catalog}: ${search.status}${search.httpStatus ? ` (${search.httpStatus})` : ""}`)
          }
        }
        if (remainingTopics.length) console.error(`Skipped after rate limiting: ${remainingTopics.join("; ")}`)
      }
      if (reports.some(({ searches }) => searches.some(({ status }) => status !== "ok"))) process.exitCode = 2
    }
  }
} catch (error) {
  console.error(`${error.message}\n${usage}`)
  process.exitCode = 1
}
