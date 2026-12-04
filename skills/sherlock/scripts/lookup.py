#!/usr/bin/env python3
"""Run Sherlock and summarize its public username checks."""

import argparse
import csv
import math
import shutil
import subprocess
import sys
import tempfile
import unicodedata
from pathlib import Path


def expand_handle(value):
    handle = value.strip().removeprefix("@").strip()
    # Sherlock substitutes handles into both URLs and CSV filenames.
    base = handle.replace("{?}", "_")
    if not base or base in {".", ".."} or not all(
        char in " ._-" or unicodedata.category(char).startswith(("L", "M", "N"))
        for char in base
    ):
        raise argparse.ArgumentTypeError(
            f"{value!r} is not a supported handle; pass a username instead of a URL"
        )
    if "{?}" in handle:
        variants = [handle.replace("{?}", separator) for separator in "_-."]
        if any(variant in {".", ".."} for variant in variants):
            raise argparse.ArgumentTypeError(f"{value!r} expands to an invalid handle")
        return variants
    return [handle]


def summarize(csv_path, requested_sites):
    candidates = []
    inconclusive = []
    checked_sites = set()
    no_match = invalid = 0
    with csv_path.open(encoding="utf-8", newline="") as report:
        rows = csv.DictReader(report, strict=True)
        fields = {"name", "url_user", "exists", "http_status"}
        if not fields.issubset(rows.fieldnames or []):
            raise ValueError("unexpected Sherlock CSV header")
        for row in rows:
            site = row["name"]
            url = row["url_user"]
            status = row["exists"]
            http = row["http_status"]
            if not site or None in (url, status, http):
                raise ValueError("incomplete row in Sherlock CSV")
            checked_sites.add(site.casefold())
            http_code = int(http) if len(http) == 3 and http.isdecimal() else 0
            if status == "Illegal":
                invalid += 1
            elif http_code in {401, 403, 405, 407, 408, 429, 451} or 500 <= http_code <= 599:
                inconclusive.append(f"{site} (HTTP {http_code})")
            elif status == "Claimed" and url.startswith(("https://", "http://")):
                candidates.append(f"{site} — {url}")
            elif status == "Available":
                no_match += 1
            else:
                inconclusive.append(f"{site} ({status})")

    lines = [
        f"Candidates: {len(candidates)} | Not detected: {no_match} | "
        f"Inconclusive: {len(inconclusive)} | Unsupported handle format: {invalid}"
    ]
    lines.extend(f"  {candidate}" for candidate in candidates)
    if inconclusive:
        lines.append("Inconclusive sites: " + ", ".join(inconclusive))
    missing_sites = [site for site in requested_sites if site.casefold() not in checked_sites]
    if missing_sites:
        lines.append("Requested sites absent from the report: " + ", ".join(missing_sites))
    if not checked_sites:
        lines.append("Sherlock reported no site checks.")
    return lines, bool(checked_sites) and not missing_sites


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("handles", nargs="+", type=expand_handle, metavar="HANDLE")
    parser.add_argument("--site", action="append", default=[], help="Restrict to a site (repeatable)")
    parser.add_argument("--timeout", type=float, default=20, help="Per-request seconds (default: 20)")
    parser.add_argument("--output-dir", type=Path, help="Parent directory for a new run folder")
    args = parser.parse_args()
    if not math.isfinite(args.timeout) or args.timeout <= 0:
        parser.error("--timeout must be a finite positive number")
    sites = list(dict.fromkeys(site.strip() for site in args.site))
    if "" in sites:
        parser.error("--site requires a site name")
    executable = shutil.which("sherlock")
    if executable is None:
        parser.error("Sherlock was not found on PATH: https://sherlockproject.xyz/installation")

    handles = list(dict.fromkeys(handle for group in args.handles for handle in group))
    if args.output_dir:
        args.output_dir.mkdir(parents=True, exist_ok=True)
    run_dir = Path(tempfile.mkdtemp(prefix="sherlock-", dir=args.output_dir)).resolve()
    summary_path = run_dir / "summary.txt"
    print(f"Report: {summary_path}", flush=True)

    command = [
        str(Path(executable).absolute()), "--csv", "--print-all", "--no-color",
        "--timeout", str(args.timeout), *(f"--site={site}" for site in sites), "--",
    ]
    complete = True
    with summary_path.open("w", encoding="utf-8") as summary:
        header = "Sherlock username lookup\nScope: " + (
            ", ".join(sites) if sites else "Sherlock's default site list"
        )
        header += "\nCandidate profiles require verification; a shared handle does not establish ownership."
        print(header, file=summary, flush=True)
        print(header)
        for index, handle in enumerate(handles, start=1):
            handle_dir = run_dir / f"{index:03}"
            handle_dir.mkdir()
            log_path = handle_dir / "sherlock.log"
            lines = [f"\n@{handle} ({handle_dir.name}/)"]
            try:
                # Separate directories prevent filename collisions on case-insensitive filesystems.
                with log_path.open("w", encoding="utf-8") as log:
                    subprocess.run(
                        [*command, handle], cwd=handle_dir, stdout=log,
                        stderr=subprocess.STDOUT, check=True,
                    )
                results, covered = summarize(handle_dir / f"{handle}.csv", sites)
                lines.extend(results)
                complete = complete and covered
            except (OSError, ValueError, csv.Error, subprocess.CalledProcessError) as error:
                lines.append(f"Lookup incomplete: {error}. See {handle_dir.name}/sherlock.log.")
                complete = False
            result = "\n".join(lines)
            print(result, file=summary, flush=True)
            print(result)
    return 0 if complete else 1


if __name__ == "__main__":
    try:
        sys.exit(main())
    except KeyboardInterrupt:
        sys.exit("Sherlock lookup interrupted.")
    except OSError as error:
        sys.exit(f"Could not write Sherlock report: {error}")
