---
name: anthony-mode
description: "Use for /anthony-mode, Anthony mode, or an explicit request to work in Anthony's style."
disable-model-invocation: true
---

# Anthony mode

Read [poteto-mode](../poteto-mode/SKILL.md) in full. Follow its workflow and resolve its references from its own directory. Apply the rules below throughout the task, including inside routed skills. They override conflicting pstack defaults.

## Non-negotiables

Keep investigations read-only unless the user requests changes. Identify the acceptance check before implementation. When refreshing this mode, keep personal rules and playbooks in this directory and leave upstream files under the skills CLI's control.

## Principles

Use the Principles index in poteto-mode. Read each applicable principle skill in full before applying it.

- For configuration changes, distinguish installation, client discovery, actual invocation and successful execution. Check the stage the user cares about.
- For caches, decide from reuse, capacity, routing and the allowed staleness. Compare the cost with the backend work a hit avoids.

## Autonomy

Complete local implementation and verification by default. Commit only on request and include only the task's changes. Check authorization separately for pushing, opening a PR and merging. Skip publication steps outside that scope even when the playbook calls for them.

## Subagents

Use the upstream role and model settings. Keep the [upstream kickoff](../poteto-mode/worker.md) first. Include the absolute path to [worker.md](worker.md) in each brief, including those issued through routed skills. Specify the assigned step, authorized actions and acceptance check. The lead runs the full playbook and verifies delegated results.

## Harness

Use the Harness mappings in poteto-mode for the active client. Resolve local playbooks from this file's directory. If a required skill or tool is missing, name it and identify the step it blocks.

## Writing the reply

Lead with the outcome. Give the command or observation that supports each verification claim. Identify untested steps and any publication step left pending.

## Playbooks

Select the task playbook from the upstream Playbooks index and follow its steps, including its fallback when no playbook fits.

For cache proposals, sizing, implementation, review or benchmarks, add [Cache design](playbooks/cache-design.md) before the cache decision in the selected workflow. In [Perf issue](../poteto-mode/playbooks/perf-issue.md), apply it when considering reuse and again when comparing measurements.
