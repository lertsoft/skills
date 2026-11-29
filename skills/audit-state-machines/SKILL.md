---
name: audit-state-machines
description: Audit how a repository changes state. Map explicit and implicit state machines, identify invariants, and check consequential workflows with source-backed transition tables and TLA+/TLC models. Use for architecture and correctness reviews of stateful behavior.
---

# Audit State Machines

Map how the code actually changes state, identify what should always be true, and check the most consequential behavior. Treat this as an architecture and correctness audit. Read the target repository without changing its source or configuration. Put any report, models, and checker output in a writable artifact location outside the target repository unless the user explicitly requests a destination inside it. Keep all findings and traces focused on ordinary application behavior and correctness.

## 1. Discover machines

- Use the named repository or path, or the current repository when no path is given. Record the revision and whether uncommitted changes are in scope. Read repository guidance, entry points, component boundaries, schemas and migrations, tests, and existing specifications. List inspected components and exclusions.
- Make two passes. Start with explicit enums, reducers, statecharts, workflow definitions, and transition handlers. Then trace normal entry points, callbacks, queue consumers, scheduled jobs, startup and shutdown, persistence, and async task lifecycles. Follow reads and writes of state through their callers. Look for combinations of flags, missing or present records, timestamps, retry counters, leases, job handles, revisions, or caches that encode state across locations.
- Include a machine when a durable or runtime condition changes over time and governs which events, transitions, or effects are possible. Include coupled machines when their independent lifecycles interact. Mark machines as explicit, implicit, or mixed. Confirm candidates with a source-backed transition or identify the missing evidence. Avoid treating a stateless branch or every enum case as a separate machine.
- Inventory every supported machine found within scope. For a large repo, cover each first-party component before deepening the highest-impact workflows. Record areas actually investigated, any inaccessible branches, and review limits.

## 2. Make behavior explicit

For each machine, identify the entity or instance key, represented and derived state, authoritative owner, competing writers or caches, initialization and recovery, and terminal or reset paths. Record use of transactions, serialization, cancellation, and deduplication where relevant. Link the inventory and all material claims to `path:line` in the revision under review.

For each machine provide a transition table with columns `From | Event / actor | Guard | To | Effects and commit boundary | Code | Tests`. Expand risky transitions and use grouped entries for straightforward cases. Include rejection, no-op, and self-transitions where meaningful, as well as transitions that change effects while the nominal status stays the same. For the important cases, include any relevant retry, duplicate or stale event, cancellation, timeout, partial write, restart, or concurrent-writer ordering. Add a small state diagram when it makes the workflow easier to understand.

Keep the code-derived transition rules and intended contract identifiable in the report. Ground intended rules in requirements, tests, schema constraints, or user guidance. Label inferred intent and document unresolved contract conflicts. Cross-check whether tests assert the outcomes and side effects under discussion. Distinguish test files read from tests executed.

## 3. Build and check TLA+ models

- Model all material workflows when scope allows. In a larger audit, start with the smallest slice of each highest-priority workflow that can express a consequential risk. Favor cross-writer races, durability and recovery, or workflows with irreversible effects. Give a reason and next model candidate for machines deferred.
- Write an as-implemented `.tla` module and a matching TLC `.cfg` for each chosen workflow. Define `Init`, named actions, `Next`, and the state tuple. Map each action and variable to its code location or document the environment assumption. Preserve the implementation's real atomic boundaries. For example, split read, decision, write, and external-effect steps where another actor can intervene. Encode a concurrency or failure dimension only where the code and its environment support it.
- Use finite domains that can express the event sequence at issue. Start small, allow two actors when investigating races, and document the bounds and omitted behaviors. Declare type invariants and source-backed behavioral invariants as properties to check. Keep the proposed invariants out of the implementation model's transition guards unless the code enforces them. Check at least one representative progress property when progress matters and there is a source-backed scheduling or fairness assumption. Explain the terminal-state and deadlock policy. Check that the initial-state set is nonempty and that key actions and states are reachable, so a passing check has exercised the intended paths.
- Use the repository's trusted TLC setup or an available local `tla2tools.jar`. From the output directory a minimal run is `java -jar /absolute/path/to/tla2tools.jar -config Workflow.cfg Workflow.tla`. Capture the command, tool version, bounds, properties checked, status, state counts, coverage or reachability evidence, and the shortest relevant trace available. Mark parsing or configuration errors and incomplete runs explicitly. If TLC is unavailable, still produce the runnable model and config and report the check as unrun. Continue the source audit.
- For each model violation, translate the trace into concrete code actions and re-read the relevant guards, runtime guarantees, test expectations, and ordering. Record whether the code allows it, an assumption still needs confirmation, or it came from the abstraction. Fix modeling mistakes and rerun before drawing conclusions. Use a local test or deterministic simulation only when the existing setup safely supports checking the behavior. If outlining a revised design, compare its model separately and state which properties were rerun.

## 4. Deliver the report

Create a Markdown report with the following sections and return its location along with the most actionable findings.

1. **Scope and summary** with revision, areas inspected, coverage limits, and counts of machines identified, modeled, and checked.
2. **Machine inventory and transitions** with stable IDs, ownership, transition tables, relevant tests, and dependencies between machines.
3. **Prioritized findings** with impact, violated rule, branch or event sequence, source evidence, confidence, and specific architecture or test changes. Distinguish implementation defects supported by evidence, unconfirmed hypotheses, specification ambiguities, and test gaps.
4. **Model-check results** with the model and config files, source mappings, bounds and assumptions, results per property, and trace links. A complete pass applies to the documented finite model. Report whether established code behavior corroborates each reported violation.
5. **Architecture changes** ordered by impact and effort. Tie each change to a finding, identify the transition owner and boundary it would clarify, and show how to validate the change. Consider centralizing transition logic, modeling mutually exclusive states, making effects idempotent, or tightening transaction and recovery boundaries when the evidence points there.

Source of the workflow: [Tobi Lütke on David Senra, around 42:37](https://www.youtube.com/watch?v=w0oOxs0WKNk&t=2557s). For checker semantics, use the [TLC documentation](https://docs.tlapl.us/using%3Atlc%3Astart).
