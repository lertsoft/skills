# Offline reporting and automation

Use these commands on saved evidence. They do not query providers, perform DNS lookups, or submit new runs.

## Inspect a JSONL export

Set `REPORT` to the absolute path of one `.jsonl` export. The first line is the run summary. Subsequent lines contain normalized findings.

```sh
# Run status, counts, and per-source outcomes.
jq -e 'select(.type == "summary") | {run_id, target, evidence_status, counts, source_executions}' "$REPORT"

# Hostname records as JSONL, retaining their provenance.
jq -c 'select(.type == "hostname") | {value, sources, actions}' "$REPORT"
```

Keep the summary with any filtered output. For unattended processing, treat a missing or unreadable export and invalid JSON as errors. An empty filtered stream can be valid; check the summary before reporting no findings. Source contributions and hostname comparisons are derived from SQLite and are not included in JSONL.

## Query saved SQLite evidence

Set `DB` to the absolute path of an existing theHarvester evidence database; the normal local path is `~/.local/share/theHarvester/stash.sqlite`. Use `targets` to find the exact saved target when the user hasn't supplied it.

```sh
harvest-report targets --database "$DB" --format json
harvest-report contributions --database "$DB" --run-id "$RUN_ID" --format json
harvest-report hostname-changes --database "$DB" --target "$TARGET" --format json
```

Use `contributions --target "$TARGET"` to aggregate per-source counts across the runs for one target. With `hostname-changes`, use `--run-id "$RUN_ID"` instead of `--target` for a single comparison. The tool chooses the latest earlier finalized run with the same canonical target and exact source list. Keep limits and release versions consistent across the saved runs for meaningful comparisons. `no_longer_reported` describes saved evidence; it does not establish that a hostname disappeared. A one-sided result can be `uncertain` when a relevant source did not complete in the other run. A first run has no previous comparable run.

## Refresh a local report on demand or on a schedule

Use this read-only recipe for a recurring digest of evidence already on disk. Set `DB` and `TARGET` explicitly. Set `REPORT_DIR` to an existing private directory and `HARVEST_REPORT` to the absolute path of an installed `harvest-report` command when running with a scheduler's minimal `PATH`. Configure recurrence only when the user asks for it.

```sh
(
  set -eu
  umask 077
  tmp=$(mktemp "${REPORT_DIR:?Set a private output directory}/.hostname-changes.XXXXXX")
  trap 'rm -f "$tmp"' 0
  "${HARVEST_REPORT:-harvest-report}" hostname-changes \
    --database "${DB:?Set the saved database path}" \
    --target "${TARGET:?Set the exact saved target}" \
    --format json > "$tmp"
  mv -f "$tmp" "$REPORT_DIR/hostname-changes.json"
)
```

The output is replaced only after a successful report. Use one output directory per database and target. To summarize changes, keep `uncertain` separate from reliably newly or no-longer-reported results and include the run IDs.
