# SaaS active-user FAQ: two daily users plus two daily users can mean three or four unique users

> [中文](saas-active-users-merge-contract-selection-faq.md) · [H5](enterprise-data-ai-20261223/saas-active-users-merge-contract/workbench.en.html) · [7-Card](enterprise-data-ai-20261223/saas-active-users-merge-contract/cards.en.html)
> Public official sources, hand-authored non-personal IDs and synthetic budgets. Exact JavaScript sets only; no HLL/sketch, cloud SQL, model, real-user, error-rate, performance or billing evaluation. Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Pin metric and identity first**: active users, devices, accounts and paid seats are different units. Merge only the same tenant, identity version, activity definition and window contract. Missing source data is not zero users.
- **Choose A, native exact DISTINCT**, when contracts require exactness, scope is modest or row-level explanation is needed. A synthetic cost comparison cannot authorize approximation.
- **Choose B, compatible same-engine approximate state**, for large operational trends that explicitly accept approximation. Merge native state before final estimation, never SUM daily estimates. [U2–U8]
- **Synthetic counterexample**: {u1,u2} and {u2,u3} have union 3; replacing day 2 with {u3,u4} gives 4. Both have daily counts 2,2, so scalar counts lost the overlap information.
- **Five platforms do not share one binary contract**: Fabric T-SQL bigint, Eventhouse state, Databricks buffers, Snowflake HLL, BigQuery BYTES and Redshift HLLSKETCH require specific adapters and compatibility checks. [U1–U8]

## 🎯 Customer and architect Q&A

### Q1: Is summing DAU into MAU merely a duplicate-event problem?

No. Even exactly-once event delivery leaves the same user active on different days. Daily distinct scalars discard cross-day overlap. The worksheet shows daily 2,2 producing union 3 or 4. A possible size range 2–4 is elementary set arithmetic, not a confidence interval, prediction or actual MAU. The metric still needs event eligibility, identity, tenant, business timezone, window coverage and source watermark.

### Q2: How do exact counts, finalized estimates and mergeable sketches differ?

Exact DISTINCT deduplicates selected input values. A finalized approximate count is a scalar estimate. A mergeable sketch is engine-specific intermediate state that can be combined under a supported contract before estimation. Fabric Warehouse APPROX_COUNT_DISTINCT returns bigint, not Eventhouse hll/hll_merge state. [U1][U2] Databricks hll_sketch_agg/hll_union_agg and approx_count_distinct also expose different contracts. [U3][U4] Wrapping an approximate integer does not recover mergeable information.

### Q3: How compare Snowflake, BigQuery and AWS without a fictional accuracy ranking?

Snowflake separates ACCUMULATE, COMBINE and ESTIMATE; average relative error is not a deterministic guarantee for every query. [U5] BigQuery INIT creates BYTES, MERGE returns a count and MERGE_PARTIAL returns state; check underlying type and precision. This shift verified official search excerpts, not a full direct fetch or cloud PoC. [U6][U7] Redshift has its own persistent HLLSKETCH and sparse/dense representations. [U8] Compare data location, native-state lifecycle, identity/metric versions and rebuild work, not percentages with different statistical meanings.

### Q4: Why can states from the same tenant still be incompatible?

Switching login IDs to device IDs, changing qualifying events or altering string normalization changes what unique means. Bind states to tenant, identity namespace/version, metric, time window, watermark, input type, state/algorithm version and precision. Kusto requires matching accuracy; Databricks rejects differing lgConfigK by default; BigQuery has its own precision behavior. [U2][U4][U7] Scope rights before aggregation. A merged all-tenant state is not a recoverable per-tenant authorization result.

### Q5: Can deleting a user or correcting identity be implemented by subtracting one?

Subtracting 1 from an estimate does not remove that user's contribution from state. BigQuery explicitly says HLL++ sketch values cannot be deleted, so use a reviewed retention/rebuild policy for affected windows. [U6] Check other engines rather than generalizing one vendor's contract. A sketch is not automatically an anonymity certificate. Raw events, derived state, caches and published results have separate governance obligations. Exact billing/seat contracts require their own authorized metering and reconciliation; operational MAU grants no charging authority.

### Q6: What should the PoC and budget actually establish?

Use authorized, human-checked reference sets covering overlap, new users, empty/missing partitions, anonymous/login changes, tenant conflicts and late corrections, then compare selected native exact/approximate paths. Record the error definition/distribution, memory/scans/compute, rebuild cost and end-to-end P95 separately. This study ran only hand-authored set arithmetic, not sketches or performance experiments. Synthetic A=800+3N and B=3200+N intersect at 1200 tenant-report windows. That is a teaching budget, not a quote, quota or business permission to approximate.

## 🧭 Architecture, decision tree and sequence

Bronze retains authorized events and identity contracts. Silver scopes native exact aggregation or supported state by tenant/window. Compatibility and source review precede a gold metric labeled exact/approx for embedded BI and agents.

```mermaid
flowchart TD
 A[SaaS cross-day active users] --> B{Exactness required?}
 B -->|Yes| C[Native exact DISTINCT over approved scope]
 B -->|Approximation explicitly acceptable| D{Compatible native state retained?}
 D -->|No; scalars only| E[Overlap unknown; return to authorized source/rebuild]
 D -->|Yes| F[Check tenant identity metric type state version precision]
 C --> G[Independent source/audience review]
 F --> G
 G --> H[Label exact/approx; no automatic billing]
```

```mermaid
flowchart LR
 E[Authorized tenant events] --> B[Bronze event and identity lineage]
 C[Control plane: metric identity window and precision contracts] --> S[Silver scoped partitions]
 B --> S
 S --> X[Native exact DISTINCT]
 S --> K[Native mergeable states]
 K --> V[Compatibility and scope check]
 V --> M[Native merge then estimate]
 X --> R[Independent source and audience review]
 M --> R
 R --> G[Gold metric method/version/watermark]
 G --> A[Embedded BI and data agent]
 G --> N[Not a billing or anonymity certificate]
```

```mermaid
sequenceDiagram
 participant E as Tenant event pipeline
 participant P as Native aggregation path
 participant V as Metric reviewer
 participant A as BI or data agent
 E->>P: Approved identity definition and scoped partitions
 P->>P: Exact DISTINCT or native state accumulation
 P->>P: Compatible state merge before final estimate when applicable
 P-->>V: Value, method, contract, window and source coverage
 V-->>A: Approved exact/approx metric or explicit hold
 Note over E,A: One write per event does not remove cross-day user overlap
```

![Active users: retain mergeable information instead of summing scalars](enterprise-data-ai-20261223/saas-active-users-merge-contract/architecture.en.svg)

**Exactly-once events do not mean a user appears on only one day. Summed daily distinct counts are not MAU. Merging state proves neither identity, rights, completeness nor billing approval.**

## 📊 Platform and architecture decision matrix

| Platform/path | Customer fit | Final count versus state | Governance/portability | Cost/performance to validate |
| --- | --- | --- | --- | --- |
| Fabric Warehouse / Eventhouse [U1][U2] | Existing Power BI/real-time operations | T-SQL approximate bigint differs from KQL state | Match KQL accuracy; binary form may change | Capacity/scans/retention/rebuild; no measured ranking |
| Databricks [U3][U4] | Delta analytics and native SQL pipelines | Sketch buffer→union→estimate, not scalar addition | Check types/config/version, not assumed vendor interchange | SQL/jobs/state/rebuild; native PoC required |
| Snowflake [U5] | Central warehouse/Cortex metrics | ACCUMULATE/COMBINE/ESTIMATE separated | Average relative error is not a per-query guarantee | Warehouse/state/refresh/review; comparable quotes |
| BigQuery [U6][U7] | BigQuery tenant analytics | MERGE returns count; MERGE_PARTIAL returns state | Type/precision and deletion/rebuild policy | Scans/slots/state/rebuild; search-excerpt evidence |
| AWS Redshift + lakehouse [U8] | S3/Redshift analytical composition | Persist and combine HLLSKETCH state | Sparse/dense export is not a universal cloud format | Compute/state/replay/governance; not all AWS engines |

Error definitions, parameters and lifecycle differ; this is not a numerical accuracy contest. Migration needs native compatibility checks or reconstruction from authorized inputs, not merely matching BINARY/BYTES types.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N tenant-report calculation windows. A native exact recomputation budget 800+3N; B native state/approximate merge budget 3200+N. Assumed processing/operations only, not quotes or measured speedups. A business requirement for exactness cannot be traded for B's budget.

`A = 800 + volume × 3; B = 3200 + volume × 1`

| Tenant-report windows/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 1,100 | 3,300 |
| 1,200 | 4,400 | 4,400 |
| 10,000 | 30,800 | 13,200 |

Synthetic budget crossover: **1,200** tenant-report windows/month. 1200 only equates these assumptions. It is not a quota or approval for approximation. Price and validate deletion, identity corrections, retention and full-window rebuild separately.

active-union.cjs uses synthetic IDs and JavaScript Set to illustrate exact unions and scalar information loss. Large decimal tests do not generate that many users. No HLL/sketch implementation, native execution, cloud error/throughput/token/latency measurements or billing/completeness certification.


## 🛠️ Presales and production checklist

- [ ] Define users/devices/accounts/seats and qualifying events
- [ ] Pin tenant, identity, metric, business day and window versions
- [ ] Separate raw input, native state and finalized estimates
- [ ] Check actual engine type/precision/state compatibility
- [ ] Apply rights and tenant scope before aggregation
- [ ] Distinguish empty partitions, absent partitions and null IDs
- [ ] Review deletion/identity correction/rebuild/retention
- [ ] Label exact/approx with source watermark in BI/agents
- [ ] Keep exact metering/billing contracts separate from operational MAU

### Daily capability radar (verified vs unverified)

Same-day first-party tracking: Databricks Dec 23 release notes announce Zerobus Ingest persistent streams in Beta, with scoped exactly-once semantics and failure resume, while documenting staged rollout. [U9] The SA action is to separate delivery semantics from cross-day user metrics, not SUM DAU. No Zerobus/native sketch or business-effect test was run, and Beta is not represented as GA.

### Sources / 来源

- **[U1] [Fabric Warehouse APPROX_COUNT_DISTINCT](https://learn.microsoft.com/en-us/sql/t-sql/functions/approx-count-distinct-transact-sql?view=fabric)** — Official page fetched; explicitly applies to Fabric Warehouse/SQL analytics endpoint. Returns a finalized bigint estimate of unique non-null values, not an exposed mergeable sketch.; accessed 2026-12-24.
- **[U2] [Fabric Eventhouse/Kusto hll_merge](https://learn.microsoft.com/en-us/kusto/query/hll-merge-aggregation-function?view=microsoft-fabric)** — Official page fetched. Same accuracy is required for merging Kusto HLL states; binary representation may change. This is a different engine/path from Warehouse T-SQL.; accessed 2026-12-24.
- **[U3] [Databricks hll_sketch_agg](https://docs.databricks.com/aws/en/sql/language-manual/functions/hll_sketch_agg)** — Official page fetched. Produces a persistent binary sketch through Apache DataSketches. Do not equate it with the finalized approx_count_distinct result or other vendors' formats.; accessed 2026-12-24.
- **[U4] [Databricks hll_union_agg](https://docs.databricks.com/aws/en/sql/language-manual/functions/hll_union_agg)** — Official page fetched. Merges compatible native buffers; differing lgConfigK values are rejected by default unless explicitly allowed, in which case smaller configuration is used.; accessed 2026-12-24.
- **[U5] [Snowflake approximate cardinality functions](https://docs.snowflake.com/en/user-guide/querying-approximate-cardinality)** — Official page fetched. HLL_ACCUMULATE, HLL_COMBINE and HLL_ESTIMATE separate stored state, merging and final estimation. Average relative error is not a per-query deterministic guarantee.; accessed 2026-12-24.
- **[U6] [BigQuery HLL++ functions and sketches](https://docs.cloud.google.com/bigquery/docs/sketches)** — Official search excerpts verified. Sketches support re-aggregation; finalized approximate aggregates do not expose stored state in the same way. HLL++ values cannot be deleted from a sketch.; accessed 2026-12-24.
- **[U7] [BigQuery HLL_COUNT functions](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/hll_functions)** — Official search excerpts verified. INIT creates BYTES state; MERGE returns a count while MERGE_PARTIAL returns state. Merge requires the same underlying type and can downgrade precision.; accessed 2026-12-24.
- **[U8] [Amazon Redshift HyperLogLog sketches](https://docs.aws.amazon.com/redshift/latest/dg/hyperloglog-overview.html)** — Official page fetched. HLLSKETCH can be stored and combined; sparse/dense export representations differ. This is Redshift's contract, not every AWS lakehouse engine.; accessed 2026-12-24.
- **[U9] [Databricks December2026 product releases](https://docs.databricks.com/aws/en/release-notes/product/2026/december)** — Official page fetched. Dec23 Zerobus persistent streams Beta; Dec22 AI Functions Async API GA. Staged rollout and feature scope remain separate from business-metric correctness.; accessed 2026-12-24.

> SaaS operational metric/native aggregation reference design. Synthetic non-personal IDs; AI-assisted synthesis requiring product/data/privacy review, not a model benchmark, real MAU or billing certificate. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
