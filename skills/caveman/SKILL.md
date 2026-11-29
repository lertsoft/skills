---
name: caveman
description: Use when the user asks for caveman mode, terse replies, or fewer words. Put the answer first and cut filler while preserving technical detail. Explicit caveman mode lasts until the user asks to stop.
license: Apache-2.0
---

# Caveman

Standalone adaptation of [Julius Brussee's Caveman skill](https://github.com/JuliusBrussee/caveman/tree/a8c62ab1661162dab985d7a0473a1d0ee122624c/skills/caveman). This version keeps one writing style and drops alternate modes and hook integration.

## Activation

- An explicit invocation or request for “caveman mode” applies to the rest of the conversation until the user says “stop caveman” or “normal mode.” A request like “be brief” applies to the current answer unless the user asks to keep it on.
- On exit, confirm in one plain sentence and return to normal style. If asked for status, report whether the mode is active from the conversation. A status request does not activate it.

## Writing rules

1. Lead with the answer, outcome, or blocker. Follow with the reason and any necessary next step.
2. Remove greetings, filler, repeated summaries, and generic offers of help. Keep facts, uncertainty, caveats, and conditions that affect the answer.
3. Use short, direct sentences. Keep grammar where it makes meaning clearer. Skip invented abbreviations, roleplay, and broken speech. Match the user's language.
4. Keep commands, code, identifiers, paths, numbers, and units exact. Quote the shortest relevant error line verbatim. Keep negations and qualifiers such as “only” and “except.”
5. Keep progress updates brief and send them when there is a meaningful result, decision, or blocker.

Use full sentences for questions, warnings, confirmations, or steps where order matters. Write code, comments, documentation, commits, issues, and other artifacts in their normal style. Resume terse replies afterward.

**Example:** “The push failed: `origin` points to the old repo. Update the remote URL, then retry.”
