# Open PR Templates & Media Guide

Use these templates to keep PR descriptions consistent across visual, non-visual, and hybrid changes.

---

## Template A: Visual / UI Change PR

```markdown
## Summary

<1–2 sentence overview of the user-facing improvement.>

### Problems Fixed
- **<Problem 1>**: <What happened before and why it hurt UX.>
- **<Problem 2>**: <What happened before and why it hurt UX.>

---

## Before & After

### Animated Flow Comparison

| Before (<key failure mode>) | After (<key improvement>) |
| :---: | :---: |
| <img src="https://gist.githubusercontent.com/<owner>/<gist_id>/raw/<sha>/before-flow.gif" width="280" alt="Before flow" /> | <img src="https://gist.githubusercontent.com/<owner>/<gist_id>/raw/<sha>/after-flow.gif" width="280" alt="After flow" /> |

### Screen-by-Screen Comparison

| State | Before | After |
| --- | :---: | :---: |
| **<State 1>** *(<short caption>)* | <img src="https://gist.githubusercontent.com/<owner>/<gist_id>/raw/<sha>/before-01.png" width="260" alt="Before state 1" /> | <img src="https://gist.githubusercontent.com/<owner>/<gist_id>/raw/<sha>/after-01.png" width="260" alt="After state 1" /> |
| **<State 2>** *(<short caption>)* | <img src="https://gist.githubusercontent.com/<owner>/<gist_id>/raw/<sha>/before-02.png" width="260" alt="Before state 2" /> | <img src="https://gist.githubusercontent.com/<owner>/<gist_id>/raw/<sha>/after-02.png" width="260" alt="After state 2" /> |

<details>
<summary><strong>Additional screenshots</strong></summary>

<p align="center">
  <img src="https://gist.githubusercontent.com/<owner>/<gist_id>/raw/<sha>/after-extra.png" width="280" alt="Additional state" />
</p>

</details>

---

## Key Changes

### 1. <Capability / Area 1> (`FileA.swift`, `FileB.swift`)
- <Concrete behavior change citing exact symbols.>

### 2. <Capability / Area 2> (`FileC.swift`)
- <Concrete behavior change citing exact symbols.>

---

## Verification

| Check | Environment | Result |
| --- | --- | --- |
| `<unit test suite>` | <device/OS/runtime> | **X passed, 0 failed** |
| `<UI / integration suite>` | <device/OS/runtime> | **Y passed, 0 failed** |

### Manual / Device Checks Recommended
- <Checks outside simulator/CI boundaries.>
```

---

## Template B: Non-Visual Change PR (Architecture, Backend, Concurrency, Perf, Refactor, Bug Fix)

```markdown
## Summary

<1–2 sentence overview of the behavioral, architectural, or performance change.>

### Motivation / Problems Fixed
- **<Problem 1>**: <Concrete defect, bottleneck, race, or limitation before this PR.>
- **<Problem 2>**: <Concrete impact on reliability, latency, memory, or maintainability.>

---

## Before & After

### Execution / Data Flow Visualization

#### Before
```mermaid
flowchart LR
    A["Incoming Request"] --> B["Unbounded Scan O(n^2)"]
    B --> C["Main Thread / Shared Mutable State"]
    C --> D["Stale Overwrite or Timeout"]
```

#### After
```mermaid
flowchart LR
    A["Incoming Request"] --> B["Indexed Lookup O(n)"]
    B --> C["Serialized Queue / Actor"]
    C --> D["Deterministic Ordered Commit"]
```

*(Swap `flowchart LR` for `sequenceDiagram` on concurrency/async timing fixes, `stateDiagram-v2` on lifecycle/state-machine changes, or `xychart-beta` on measured benchmark curves.)*

### Behavioral & Metric Comparison

| Dimension | Before | After |
| --- | --- | --- |
| **<Failure mode / Race / Edge case>** | <Concrete failure or wrong output> | <Guaranteed invariant or safe outcome> |
| **<Complexity / Latency / Memory>** | <Measured or algorithmic baseline> | <Measured or algorithmic improvement> |
| **<Concrete example input>** | <What input X produced before> | <What input X produces now> |

### Why This Is Better
- **<Concrete win 1>**: <Tie mechanism directly to reliability, speed, safety, or developer ergonomics.>
- **<Concrete win 2>**: <Explain what class of bugs or regressions is now structurally prevented.>
- **Trade-offs / Non-goals**: <Call out any deliberate scope limits or compatibility considerations honestly.>

---

## Key Changes

### 1. <Subsystem / Responsibility 1> (`path/to/file.ext`)
- <Exact change and invariant enforced.>

### 2. <Subsystem / Responsibility 2> (`path/to/other.ext`)
- <Exact change and invariant enforced.>

---

## Verification

| Check | Environment | Result |
| --- | --- | --- |
| `<test command / suite>` | <environment> | **X passed, 0 failed** |
| `<benchmark / lint / typecheck>` | <environment> | **<exact measured result>** |

### Residual Risks / Follow-Up Checks
- <Anything not covered by automated checks.>
```

---

## Media Preparation & Secret Gist Hosting Recipes

### Extract PNG Keyframes & Trim Crisp GIFs (`ffmpeg`)

```sh
# Uniform 590px PNG screenshot
ffmpeg -y -i input.png -vf "scale=590:-1" out.png -loglevel error

# Keyframe from a recording at timestamp 28.0s
ffmpeg -y -ss 28.0 -i recording.mp4 -frames:v 1 -vf "scale=590:-1" before.png -loglevel error

# Palette-optimized 320px @ 8fps GIF (single clip)
ffmpeg -y -ss 25.0 -t 8.5 -i recording.mp4 \
  -vf "fps=8,scale=320:-1:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=128[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3" \
  before-flow.gif -loglevel error

# Concatenate active segments (trim out dead air) into one crisp GIF
ffmpeg -y -i after.mp4 -filter_complex \
  "[0:v]trim=start=1.5:end=7.5,setpts=PTS-STARTPTS[v0]; \
   [0:v]trim=start=59.7:end=64.5,setpts=PTS-STARTPTS[v1]; \
   [v0][v1]concat=n=2:v=1:a=0,fps=8,scale=320:-1:flags=lanczos,split[s0][s1]; \
   [s0]palettegen=max_colors=128[p]; \
   [s1][p]paletteuse=dither=bayer:bayer_scale=3" \
  after-flow.gif -loglevel error
```

### Upload Media to a Secret GitHub Gist (No Binary Repo Bloat)

```sh
set -e
# 1. Create a secret gist with a placeholder README
echo "PR media assets" > /tmp/pr-media-readme.md
GIST_URL=$(gh gist create /tmp/pr-media-readme.md -d "PR before/after media" | tail -n 1)
GIST_ID=$(basename "$GIST_URL")
OWNER=$(gh api user --jq .login)

# 2. Clone via HTTPS using gh credentials (avoids interactive SSH prompts), add assets, push
rm -rf /tmp/pr-gist-repo
git -c credential.helper='!gh auth git-credential' clone "https://gist.github.com/${GIST_ID}.git" /tmp/pr-gist-repo
cp /path/to/upload/* /tmp/pr-gist-repo/
cd /tmp/pr-gist-repo
git add -A
git commit -m "Add PR before/after screenshots and GIFs"
git -c credential.helper='!gh auth git-credential' push
SHA=$(git rev-parse HEAD)

# 3. Verify raw URL returns HTTP 200
RAW_BASE="https://gist.githubusercontent.com/${OWNER}/${GIST_ID}/raw/${SHA}"
echo "RAW_BASE=$RAW_BASE"
curl -sI "${RAW_BASE}/after-flow.gif" | head -n 5
```
