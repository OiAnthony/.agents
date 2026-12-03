---
name: pstack-update
description: "Manually sync upstream backnotprop/pstack skills into ~/.agents/skills while preserving local customizations. Invoke only when the user explicitly triggers /pstack-update."
disable-model-invocation: true
---

# pstack-update

Manually pull updates from `https://github.com/backnotprop/pstack.git` into `~/.agents/skills/` without clobbering local customizations.

> `backnotprop/pstack` skills are intentionally untracked in `~/.agents/.skill-lock.json` so `npx skills update` never overwrites local edits. Never re-add them to `.skill-lock.json`.

## Procedure

1. **Load baseline state.** Read `upstream-state.json` in this skill's directory (`~/.agents/skills/pstack-update/upstream-state.json`) to get `sourceUrl` and each skill's baseline `commit` and `skillPath`.
2. **Fetch upstream into a temporary directory.**
   ```bash
   TMP_DIR=$(mktemp -d)
   git clone --filter=blob:none https://github.com/backnotprop/pstack.git "$TMP_DIR"
   UPSTREAM_HEAD=$(git -C "$TMP_DIR" rev-parse HEAD)
   ```
   Always remove `$TMP_DIR` when finished.
3. **Classify every skill (3-way check against baseline commit, local `~/.agents/skills/<name>`, and `$UPSTREAM_HEAD`).**
   For each tracked skill in `upstream-state.json` (plus any new directories under `$TMP_DIR/skills/`):
   - Compare local `~/.agents/skills/<name>` against baseline commit's `skills/<name>` (`git -C "$TMP_DIR" archive <baseline_commit> skills/<name>`) to detect **local customizations**.
   - Compare baseline commit's `skills/<name>` against `$UPSTREAM_HEAD`'s `skills/<name>` to detect **upstream changes**.
   - Classify into:
     - **Fast-forward** (upstream changed, local unchanged): safe to replace from `$TMP_DIR/skills/<name>`.
     - **Local-only** (local changed, upstream unchanged): keep local untouched.
     - **Both changed (merge required)**: run a 3-way merge (`git merge-file`) per changed file using `(local, baseline, upstream)`; show the merged diff and any conflict markers to the user before finalizing.
     - **Added / removed upstream**: list new or deleted skills and ask the user before copying new ones or deleting local ones.
4. **Pause for confirmation before writing** if there are merge conflicts, added skills, or removed skills. Present a compact summary table (Fast-forward count, Local-only list, Conflict list, Added/Removed list).
5. **Apply approved updates & refresh `upstream-state.json`.**
   - Apply approved fast-forwards and merged files into `~/.agents/skills/<name>`.
   - Update `upstream-state.json` with the new `commit` (`$UPSTREAM_HEAD`) for every synced skill.
   - Verify `~/.agents/.skill-lock.json` still contains zero `backnotprop/pstack` entries.
6. **Commit & report.**
   - If any skills were synced, stage only the synced skill paths and `skills/pstack-update/upstream-state.json`, then commit in `~/.agents` using Conventional Commits (e.g. `chore(skills): sync pstack skills @ <short_sha>`). Never stage unrelated changes and never push.
   - Print `git -C ~/.agents log -1 --stat` and `git -C ~/.agents status -sb`.
