import { normalizePublicTopic, publicWebProfiles } from "./public-web-queries.mjs"

export const publicSearchTool = {
  name: "public_web_search",
  description: 'Search public catalogs using a plain-language topic such as "urban tree canopy" or "railroad maps". Returns citation leads and per-catalog outcomes. Allows up to 12 seconds per catalog (about 48 seconds for all).',
}

export const publicSearchProfiles = ["all", ...publicWebProfiles]
export const defaultSearchLimit = 5
export const maxSearchLimit = 10

function text(value) {
  return typeof value === "string" ? value.trim().replace(/\s+/gu, " ").slice(0, 500) : ""
}

function isoDate(value) {
  return /^(?:1\d{3}|2\d{3})(?:-\d{2}(?:-\d{2})?)?$/u.test(value) ? value : null
}

function recordDate(value) {
  return typeof value === "string" ? isoDate(value.slice(0, 10)) : null
}

function doiRecord(doi, title, publisher, date) {
  if (typeof doi !== "string" || !/^10\.\d{4,}\/\S+$/u.test(doi)) return null
  return {
    id: `doi:${doi.toLowerCase()}`,
    title,
    publisher,
    date,
    url: `https://doi.org/${doi.split("/").map(encodeURIComponent).join("/")}`,
  }
}

const catalogs = {
  papers: {
    name: "Crossref",
    endpoint: "https://api.crossref.org/works",
    params: (topic, limit) => ({
      "query.bibliographic": topic,
      rows: limit,
      select: "DOI,title,published,publisher",
    }),
    records: (body) => body.message.items.map((entry) => {
      const parts = entry.published?.["date-parts"]?.[0]
      const date = parts?.map((value, i) => i ? String(value).padStart(2, "0") : value).join("-")
      return doiRecord(entry.DOI, entry.title?.[0], entry.publisher, isoDate(date))
    }),
  },
  reports: {
    name: "World Bank Documents & Reports",
    endpoint: "https://search.worldbank.org/api/v2/wds",
    params: (topic, limit) => ({ format: "json", qterm: topic, rows: limit }),
    records(body) {
      if (Number(body.total) === 0) return []
      return Object.values(body.documents).flatMap((entry) => {
        if (!entry || typeof entry !== "object" || !/^\d+$/u.test(entry.id)) return []
        const url = URL.canParse(entry.url) ? new URL(entry.url) : null
        if (!url || url.hostname !== "documents.worldbank.org" || !/^\/curated\/[a-z-]+\/\d+(?:\/|$)/u.test(url.pathname)) return []
        return [{
          id: `world-bank:${entry.id}`,
          title: entry.display_title,
          publisher: "World Bank",
          date: recordDate(entry.docdt),
          url: `https://documents.worldbank.org${url.pathname}`,
        }]
      })
    },
  },
  datasets: {
    name: "DataCite",
    endpoint: "https://api.datacite.org/dois",
    params: (topic, limit) => ({
      query: `"${topic}"`,
      "resource-type-id": "dataset",
      "page[size]": limit,
    }),
    records: (body) => body.data
      .map(({ attributes }) => attributes)
      .filter((entry) => entry.types?.resourceTypeGeneral === "Dataset")
      .map((entry) => doiRecord(
        entry.doi, entry.titles?.[0]?.title, entry.publisher, isoDate(String(entry.publicationYear)),
      )),
  },
  archives: {
    name: "Internet Archive",
    endpoint: "https://archive.org/advancedsearch.php",
    params: (topic, limit) => ({
      q: `title:"${topic}" AND mediatype:(texts OR image)`,
      "fl[]": ["identifier", "title", "date", "publisher"],
      rows: limit,
      output: "json",
    }),
    records: (body) => body.response.docs
      .filter((entry) => /^[a-z0-9][a-z0-9._-]*$/iu.test(entry.identifier))
      .map((entry) => ({
        id: `archive.org:${entry.identifier}`,
        title: entry.title,
        publisher: Array.isArray(entry.publisher) ? entry.publisher[0] : entry.publisher,
        date: recordDate(entry.date),
        url: `https://archive.org/details/${entry.identifier}`,
      })),
  },
}

async function readCatalogResponse(response) {
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let bytes = 0
  let json = ""
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      bytes += value.byteLength
      if (bytes > 2_000_000) {
        await reader.cancel()
        throw new Error("Catalog response exceeded 2 MB.")
      }
      json += decoder.decode(value, { stream: true })
    }
    return JSON.parse(json + decoder.decode())
  } finally {
    reader.releaseLock()
  }
}

export async function searchPublicWeb({ profile, topic, limit = defaultSearchLimit }, { signal, fetchImpl = fetch } = {}) {
  if (!publicSearchProfiles.includes(profile)) {
    throw new Error(`Choose one profile: ${publicSearchProfiles.join(", ")}.`)
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > maxSearchLimit) {
    throw new Error(`Choose a limit from 1 to ${maxSearchLimit} per catalog.`)
  }
  const cleanTopic = normalizePublicTopic(topic)
  const startedAt = new Date().toISOString()
  const profiles = profile === "all" ? publicWebProfiles : [profile]
  const searches = []
  const results = new Map()
  for (const category of profiles) {
    signal?.throwIfAborted()
    const catalog = catalogs[category]
    const url = new URL(catalog.endpoint)
    for (const [key, value] of Object.entries(catalog.params(cleanTopic, limit))) {
      for (const item of [value].flat()) url.searchParams.append(key, String(item))
    }

    const provenance = { profile: category, catalog: catalog.name, url: url.href }
    const timeout = AbortSignal.timeout(12_000)
    const requestSignal = signal ? AbortSignal.any([signal, timeout]) : timeout
    try {
      const response = await fetchImpl(url, {
        signal: requestSignal,
        redirect: "error",
        headers: { Accept: "application/json", "User-Agent": "public-web-research/1.0 (public catalog search)" },
      })
      if (!response.ok) {
        await response.body?.cancel()
        const status = response.status === 429 ? "rate-limited" : "error"
        searches.push({ ...provenance, status, httpStatus: response.status, retryAfter: response.headers.get("retry-after") })
        continue
      }
      const records = catalog.records(await readCatalogResponse(response))
      const ids = new Set()
      for (const record of records.slice(0, limit)) {
        if (!record || !text(record.title) || ids.has(record.id)) continue
        ids.add(record.id)
        const existing = results.get(record.id)
        if (existing) {
          existing.sources.push(provenance)
        } else {
          results.set(record.id, {
            ...record,
            title: text(record.title),
            publisher: text(record.publisher) || null,
            sources: [provenance],
          })
        }
      }
      searches.push({ ...provenance, status: "ok", recordCount: ids.size })
    } catch (error) {
      signal?.throwIfAborted()
      searches.push({
        ...provenance,
        status: timeout.aborted ? "timeout" : "error",
        error: error instanceof SyntaxError ? "Catalog returned invalid JSON." : String(error.message ?? error),
      })
    }
  }

  return {
    topic: cleanTopic,
    profile,
    limitPerCatalog: limit,
    startedAt,
    completedAt: new Date().toISOString(),
    searches,
    results: [...results.values()],
  }
}
