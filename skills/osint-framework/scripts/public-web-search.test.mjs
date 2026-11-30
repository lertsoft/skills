import assert from "node:assert/strict"
import test from "node:test"
import { planPublicWebQueries } from "./public-web-queries.mjs"
import { searchPublicWeb } from "./public-web-search.mjs"

test("the offline plan uses fixed publishers and a normalized topic", () => {
  const plan = planPublicWebQueries({ profile: "archives", topic: "  cafe\u0301   maps " })
  assert.equal(plan.topic, "café maps")
  assert.equal(plan.searches.length, 3)
  for (const item of plan.searches) {
    const url = new URL(item.url)
    assert.equal(url.origin, "https://www.google.com")
    assert.equal(url.searchParams.get("q"), item.query)
  }
  assert.throws(() => planPublicWebQueries({ profile: "archives", topic: "https://example.org" }), /plain-language/)
})

test("live search rejects out-of-range limits before fetching", async () => {
  const fetchImpl = () => assert.fail("Invalid input made a request")
  await assert.rejects(searchPublicWeb({ profile: "all", topic: "tree canopy", limit: 11 }, { fetchImpl }), /limit/)
  await assert.rejects(searchPublicWeb({ profile: "unknown", topic: "tree canopy" }, { fetchImpl }), /profile/)
})

test("batch preserves partial outcomes and combines duplicate DOI provenance", async () => {
  const hosts = []
  const fetchImpl = async (url, options) => {
    hosts.push(url.hostname)
    assert.equal(options.redirect, "error")
    switch (url.hostname) {
      case "api.crossref.org":
        assert.equal(url.searchParams.get("query.bibliographic"), "tree canopy")
        return Response.json({ message: { items: [
          { DOI: "10.1234/tree", title: ["Tree canopy"], published: { "date-parts": [[2025, 1, 2]] } },
          { DOI: "10.1234/TREE", title: ["Duplicate"] },
        ] } })
      case "search.worldbank.org":
        return new Response(null, { status: 429, headers: { "Retry-After": "60" } })
      case "api.datacite.org":
        assert.equal(url.searchParams.get("resource-type-id"), "dataset")
        return Response.json({ data: [{ attributes: {
          doi: "10.1234/TREE", titles: [{ title: "Tree canopy" }], types: { resourceTypeGeneral: "Dataset" },
        } }] })
      case "archive.org":
        assert.deepEqual(url.searchParams.getAll("fl[]"), ["identifier", "title", "date", "publisher"])
        return new Response("<html>Unavailable</html>")
      default:
        assert.fail(`Unexpected host ${url.hostname}`)
    }
  }
  const report = await searchPublicWeb({ profile: "all", topic: "tree canopy", limit: 2 }, { fetchImpl })
  assert.deepEqual(hosts, ["api.crossref.org", "search.worldbank.org", "api.datacite.org", "archive.org"])
  assert.deepEqual(report.searches.map(({ status }) => status), ["ok", "rate-limited", "ok", "error"])
  assert.equal(report.searches[1].retryAfter, "60")
  assert.equal(report.results.length, 1)
  assert.equal(report.results[0].date, "2025-01-02")
  assert.deepEqual(report.results[0].sources.map(({ profile }) => profile), ["papers", "datasets"])
})

test("only HTTPS public record links from the selected catalog are returned", async () => {
  const fetchImpl = async () => Response.json({ total: 2, documents: {
    first: { id: "1", display_title: "Public report", url: "http://documents.worldbank.org/curated/en/100/example?tracking=1" },
    second: { id: "2", display_title: "External", url: "https://example.org/curated/en/200/example" },
  } })
  const report = await searchPublicWeb({ profile: "reports", topic: "coastal planning" }, { fetchImpl })
  assert.deepEqual(report.results.map(({ url }) => url), ["https://documents.worldbank.org/curated/en/100/example"])
})

test("an oversized response is reported as an error", async () => {
  const fetchImpl = async () => new Response(" ".repeat(2_000_001))
  const report = await searchPublicWeb({ profile: "archives", topic: "railroad maps" }, { fetchImpl })
  assert.equal(report.searches[0].status, "error")
  assert.match(report.searches[0].error, /exceeded/)
  assert.deepEqual(report.results, [])
})

test("cancelling a request stops the batch", async () => {
  const controller = new AbortController()
  let calls = 0
  const fetchImpl = async (_url, { signal }) => {
    calls += 1
    controller.abort(new Error("Cancelled by the test"))
    signal.throwIfAborted()
  }
  await assert.rejects(searchPublicWeb(
    { profile: "all", topic: "public parks" },
    { fetchImpl, signal: controller.signal },
  ), /Cancelled by the test/)
  assert.equal(calls, 1)
})
