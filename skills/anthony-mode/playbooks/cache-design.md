### Cache design

#### Decide whether to cache

Name the work a hit avoids, the allowed staleness and the target latency or backend load. Compare with the uncached path.

- Estimate distinct active keys over the reuse window. For user keys, start with active users in that window times keys per user. Include key, value and eviction metadata in bytes per entry. Check resident memory per instance and across replicas.
- Compare reuse intervals with expiry and eviction. If the working set exceeds capacity, check whether a hot subset fits. Reject a bounded local cache when most keys leave before reuse and the saved work cannot justify allocation and GC.
- Model routing per key. With uniform independent routing across N replicas, the next request hits a specific replica with probability 1/N. A key resident on k replicas can hit on k/N of requests while those copies remain valid. Measure traffic skew, affinity, cold starts and replica churn before estimating savings.
- For millions of distinct keys, compare direct idempotent writes against database headroom and short-window batches against the latency budget. For approximate distinct counts consider HyperLogLog. For membership checks use a Bloom filter only if false positives are acceptable or confirmed against an authoritative store. Account for per-key overhead before choosing Redis strings.

#### Bound stale reads

For hot configuration with lossy Pub/Sub invalidation, set a write-based deadline such as `expireAfterWrite` within the staleness budget. `expireAfterAccess` alone lets continuous reads keep stale values alive. Verify a missed invalidation under sustained traffic and check what readers see when refresh fails.

#### Measure the result

Use [benchmark-checklist](../../benchmark-checklist/SKILL.md). When scaling down the workload, scale capacity to preserve the production working-set-to-capacity ratio per instance. Preserve key popularity, reuse intervals, routing and concurrency. Compare cold and warm runs with the uncached baseline. Report hit rate, evictions, backend requests, memory, GC and end-to-end latency. Label estimates and note where the test differs from production.
