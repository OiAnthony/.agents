---
name: harness-health
description: "Audit unstructured agent-facing text (AGENTS.md, CLAUDE.md, skills, cursor rules, architecture/spec markdown docs), replace enforceable prose with code, types, lints, and tests, and prove empirically via blinded ablation eval what text earns its context window."
disable-model-invocation: true
---

# Harness Health

Audit all unstructured agent-facing text in this repo (`AGENTS.md`, `CLAUDE.md`, skills, cursor rules, architecture/spec markdown docs) and replace as much of it as possible with executable code, types, lints, and tests. Then prove empirically what text actually earns its context window.

## 1. Inventory

List every doc, rule, and skill file with its byte size, and classify each claim into:

- **Restates code or types** — delete.
- **Mechanically enforceable** — convert into a linter, compiler check, typed API, or test, then delete the prose.
- **Irreducible judgment call** — candidate to keep, only if concise.

## 2. Prune and Enforce

1. Move enforceable rules into CI, lints, types, or tests first.
2. Delete the dead prose.
3. Shrink root instructions to only what automated checks cannot catch.

## 3. Blinded Ablation Eval

Before keeping any remaining instructions or skills, run a blinded ablation eval:

1. Pick 1 to 2 representative real tasks from this repo with an objective rubric and stress tests.
2. Pre-register a prune rule before running (for example: drop the larger text set unless its median beats the smaller set by at least 2 points).
3. Run 3 fresh isolated replicates per condition on clean commits that differ **only** in the text under test:
   - **A**: full current instructions/skills
   - **B**: domain-only instructions
   - **C**: minimal root instructions only (0 skills/extra docs)
4. Audit transcripts for leaks: verify which files were actually opened vs just sitting in the system prompt.
5. Grade blinded diffs and built artifacts only (strip branch names, SHAs, and notes) using a separate judge model and automated probe tests.

## 4. Report and Cut

1. Report the scorecard, which docs/skills were never opened, and where extra text hurt or helped.
2. Delete everything that fails the pre-registered prune rule.
3. Turn any recurring failure modes into tests or lints, not new prose.
