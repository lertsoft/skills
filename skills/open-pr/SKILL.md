---
name: open-pr
description: >-
  Open thorough, consistent GitHub pull requests with structured summaries,
  before-and-after evidence, and honest verification tables. Use whenever the
  user asks to "open pr", open a pull request, or publish branch changes—captures
  screenshots/GIFs for visual changes and builds before-and-after diagrams,
  comparisons, and concrete rationale explaining why non-visual changes are better.
---

# Open PR

Create review-ready GitHub pull requests that make the before-and-after difference unmistakable—visually for UI changes, and structurally/analytically for non-visual changes.

For full Markdown skeletons, Mermaid patterns, and Gist media hosting commands, read [references/pr-template.md](./references/pr-template.md).

## 1. Inspect Scope & Prepare a Clean Branch

1. Run `git status -sb`, `git remote -v`, and inspect the diff against the target base branch (`main`/`master` or user-specified base).
2. **Preserve unrelated local work**: never commit pre-existing unrelated edits, build-version bumps, or untracked scratch files.
3. If currently on the default branch, create a descriptive feature branch (`feat/<slug>`, `fix/<slug>`, `perf/<slug>`, `refactor/<slug>`), stage only the intended files, and commit with a clear conventional commit message (`<type>(<scope>): <concise summary>`).
4. Classify the PR as:
   - **Visual**: UI, layout, interaction, animation, or visual polish changes.
   - **Non-Visual**: architecture, backend/API, state machine, concurrency, persistence, performance, algorithm, refactor, or bug-fix changes.
   - **Hybrid**: both UI and meaningful architectural/behavioral changes.

## 2. Build Before & After Evidence

Every PR MUST show what changed **before vs. after** and **why the new version is better**.

### Visual Changes (Screenshots & GIFs/Video)
- **Before**: extract crisp keyframes and/or a short trimmed GIF from user-provided recordings, prior baselines, or a clean base checkout when needed.
- **After**: capture matching screenshots (same theme/appearance and comparable state) and—whenever scrolling, streaming, transitions, or gestures matter—a short trimmed GIF/video using the harness's native device or browser tools.
- **Keep media crisp and lightweight**:
  - Resize comparison PNGs to a uniform width (`~590px`) so Markdown tables align cleanly.
  - Trim idle dead air from recordings and encode GIFs at `~320px` width, `8fps`, palette-optimized (`palettegen` + `paletteuse`), targeting `< 2–3 MB`.
- **Host PR media outside the code repo**:
  - Do not commit binary PR screenshots/GIFs into the application repository.
  - Upload them to a secret GitHub Gist via HTTPS + `gh auth git-credential`, verify `HTTP 200` on raw URLs (`https://gist.githubusercontent.com/<owner>/<gist_id>/raw/<sha>/<file>`), and embed them with `<img src="..." width="260" alt="..." />` in a Markdown table. (Raw Gist URLs render reliably in both public and private GitHub repositories.)

### Non-Visual Changes (Explanations & Visualizations)
Never omit Before & After for non-visual PRs. Instead, make the behavioral or structural improvement immediately scannable:
1. **Before & After Visualization (GitHub-native Mermaid)**:
   - Choose the diagram type that matches the mechanism:
     - `flowchart LR` / `flowchart TD` for pipelines, module boundaries, caching, or control/data flow.
     - `sequenceDiagram` for concurrency, async ordering, retries, locks, or request/response lifecycles.
     - `stateDiagram-v2` for state transitions and eliminated invalid states.
     - `xychart-beta` (or a Gist-hosted PNG chart) for measured latency, throughput, or memory benchmarks.
   - Quote Mermaid node labels containing special characters (`()`, `[]`, `:`) and avoid HTML tags inside labels so GitHub renders cleanly.
2. **Concrete Before vs. After Table**:
   - Compare concrete dimensions side-by-side (e.g., failure mode, complexity/allocations, concurrency safety, query count, latency/memory, edge cases, API contract).
   - Walk through one small concrete input/scenario (with real values or failure trace) showing what happened before vs. what happens now.
3. **Why This Is Better**:
   - Explicitly explain the concrete payoff (race eliminated, invariant guaranteed, latency/memory reduced, blast radius narrowed, maintenance simplified) and note any deliberate trade-offs or non-goals.

### Hybrid Changes
Include **both** the Before & After UI screenshots/GIFs **and** a concise Mermaid diagram or behavior table for the underlying non-visual mechanism.

## 3. Write the PR Description

Follow the exact section order in [references/pr-template.md](./references/pr-template.md):

1. **`## Summary`** — 1 short paragraph explaining the change, followed by **`### Problems Fixed`** (or **`### Motivation`**) bullets.
2. **`## Before & After`** — Side-by-side GIFs/screenshots for visual PRs; Before/After Mermaid diagrams + comparison table + **`### Why This Is Better`** for non-visual PRs (both for hybrid PRs). Use `<details>` for supplementary screenshots or deep-dive traces so the PR stays easy to scan.
3. **`## Key Changes`** — Numbered groups organized by behavior/responsibility (not a flat file list), citing exact files and key symbols.
4. **`## Verification`** — Table of exact commands/suites run, environment, and exact pass/fail/skip counts (never inflate or fabricate results), plus **`### Manual / Device Checks Recommended`** for boundaries automated tests do not prove.

## 4. Push, Open & Link the PR

1. Push the feature branch to the remote (`git push -u origin <branch>`). Use `git -c credential.helper='!gh auth git-credential'` if SSH prompts interactively for a passphrase.
2. Open the PR using the harness's PR creation tool if available, or `gh pr create -R <owner/repo> --base <base> --head <branch> --title "<title>" --body-file <path>`.
3. If your harness has a PR-linking tool (e.g., `link_pull_request`), immediately link the full PR URL after creating it via CLI.
4. Confirm `git status -sb` shows no unintended files committed and report the PR URL, branch/commit SHA, media/visualization summary, and exact verification status.
