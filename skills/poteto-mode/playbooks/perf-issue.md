### Perf issue

**You own the measurement story. Plan, review, verify the numbers.** Tie every fix to a measurement, don't read source instead of measuring.

1. Capture a baseline trace via the matching control skill. Vet the baseline, and each later number, with the **benchmark-checklist** skill.
2. Trace the code to ground hypotheses. Don't claim a perf ceiling without running it first.
   Try the performance mantras in order, cheapest first:
   1. Don't do it. Stop work whose result nothing uses rather than cheapening it.
   2. Do it, but don't do it again.
      Before adding or sizing any cache, pass the **cache viability gate**:
      - **Working set vs. capacity:** estimate active keys over the reuse window (`DAU × key_multiplier`) and heap/memory footprint (`entries × bytes/entry`). If `working_set >> capacity` and reuse intervals exceed the eviction window, capacity overflow equals cache thrashing (near-zero hit rate plus steady memory/GC cost); do not add a bounded local cache.
      - **Multi-instance dilution:** without sticky routing, a per-process cache hit rate is capped at `≤ 1 / pods`. Verify the diluted hit rate still pays for its memory and complexity.
      - **High-cardinality alternatives:** for 10M+ entity-keyed deduplication or counting, prefer direct idempotent writes (when scattered TPS is well below DB limits), probabilistic structures (HyperLogLog/BloomFilter when error bounds are acceptable), or short-window micro-batched writes rather than per-entity local caches or per-entity Redis string keys.
      - **Expiry semantics:** hot-path config caches invalidated over lossy Pub/Sub must use `expireAfterWrite`, never `expireAfterAccess` (steady traffic prevents natural expiry and turns missed invalidations into permanent staleness).
   3. Do it less.
   4. Do it later.
   5. Do it when they're not looking.
   6. Do it concurrently.
   7. Do it cheaper.

   When an earlier mantra meets the target, stop.
3. Plan the fix from the trace. If it crosses a function boundary, `architect` first. Delegate implementation to a subagent using your configured perf-issue model (default `claude-opus-5-5-xhigh-fast`). Pick each subagent's reasoning level for the job, per the Subagents section. Review the diff. Capture a post-fix trace.
   Apply the **sequence-verifiable-units** principle skill, verifying each attempt before trying the next.
4. Parse and compare the artifacts (JSON to sqlite, diff). "Inconclusive" or wrong-surface is not a pass. Flag it.
5. Cite the measurement in the PR.
6. Run **Opening a PR**.

For sustained improvement against a metric rather than a one-off fix, use the Hillclimb playbook (`playbooks/hillclimb.md`).

**Reply:** baseline number, post-fix number, delta, artifact path.
