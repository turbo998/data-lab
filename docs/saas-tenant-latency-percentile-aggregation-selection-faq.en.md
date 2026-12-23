# SaaS tenant-experience FAQ: why is mean tenant P95 not the P95 of all requests?

> [中文](saas-tenant-latency-percentile-aggregation-selection-faq.md) · [H5](enterprise-data-ai-20261223/saas-tenant-latency-percentile-aggregation/workbench.en.html) · [7-Card](enterprise-data-ai-20261223/saas-tenant-latency-percentile-aggregation/cards.en.html)
> Synthetic distributions and budgets; no customer telemetry, cloud/model query or SLA certification. No sketch or research algorithm is implemented. Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Define the population**: request P95, mean tenant P95 and tenants meeting a target are different business measures.
- **Synthetic counterexample**: tenant A has one 10000 ms request; B has 99 requests at 100 ms. Pooled P95 is 100 ms, mean tenant P95 is 5050 ms and count-weighted scalar P95 is 199 ms—not pooled P95.
- **Choose A for qualified raw recomputation**, or B for an approved native distribution-aggregation path with method/error/version/scope contracts. Scalar P95 cannot be directly merged.
- **Native functions differ**: Fabric KQL estimates nearest rank; continuous interpolation and approximate boundaries have different contracts; Athena engine 3 approximation outputs can change across versions. [P1–P6]
- **A pooled target does not certify every tenant**: inspect tenant scope/sample sizes and missing/timeout records instead of zero-filling.

## 🎯 Customer and architect Q&A

### Q1: Why clarify the denominator before building an all-customer experience card?

For a random request, compute P95 over eligible requests. For tenant experience, retain per-tenant metrics and state the aggregation. Contract targets require tenant-specific scope/windows/sample review. Mean tenant P95 can be legitimate, but is not request-population P95. One unqualified traffic light can falsely suggest every customer meets its target. No real SLA or compensation is determined here.

### Q2: Where do100/5050/199 ms come from?

One synthetic tenant has one 10000 ms request; another has 99 at 100 ms. Their P95s are 10000/100. Their arithmetic mean is 5050; request-count weighting gives 199. Pooled nearest-rank P95 is 100, as is continuous interpolation for this specific set. Local standard sorting/statistics verified these values, not any cloud/model. The example shows scalar percentiles omit distribution information, not real tenant/vendor performance.

### Q3: Can hourly P95 plus counts reconstruct an exact daily P95?

Generally no: scalar summaries discarded within-hour distributions. Retain authorized raw requests or qualified native distribution state with engine/version/scope, then use the supported path before extracting a percentile. No sketch is designed or implemented, and no cross-vendor state/API compatibility is claimed. If only P95/count remains, label hourly P95 and the reconstruction gap rather than invent a daily exact result.

### Q4: Why not replace function names across Fabric, Databricks and Snowflake?

KQL estimates nearest-rank percentiles with 0–100 arguments; rank error is not an equal percentage of milliseconds. [P1] Databricks percentile_cont uses 0–1 and continuous interpolation, while percentile_approx has a separate approximate contract. [P2][P3] Snowflake CONT interpolates, ignores NULLs and returns a lone value for a one-row group without proving sample sufficiency. [P4] Validate types/order/nulls/distinct/windows/runtime and never pass 95 to an interface expecting 0.95.

### Q5: What additional BigQuery and Athena boundaries matter?

The official BigQuery catalog distinguishes linearly interpolated PERCENTILE_CONT and approximate APPROX_QUANTILES boundaries; only official indexed evidence was available, so detailed NULL/type settings remain unverified. [P5] This AWS path pins Athena engine 3, whose official guide warns approximate results change with versions and must not be relied on for critical applications. [P6] A changed estimate after upgrade does not establish a faster/slower service. Version method/parameters and compare matched populations; qualified owners decide SLO suitability.

### Q6: How do sampling, timeouts, duplicates and permissions affect the dashboard?

Define logical request versus retry attempt versus trace span. Keep actual recorded durations/status; separately count timeouts, unfinished and missing observations without zero-filling or inventing completion times. Sampling, gaps, tenant scope, windows, versions and filters alter populations. Restrict cross-tenant operational views; customer drilldowns retain tenant authorization. A global scalar grants no access to another tenant's raw records.

### Q7: How compare TCO without retaining only P95 to reduce scans?

First satisfy reproducibility, retention, access and intended SLO review. Retain needed raw observations/lineage at manageable scale; evaluate native aggregation for larger dashboards with method/version/scope and validation samples. Synthetic A=2500+400N versus B=9700+100N intersect at 24 million matched requests/month, not rates, throughput or accuracy. Include ingestion/sampling/raw/aggregate retention/query/merge/filter/recovery/on-call. No measured vendor latency chart is justified.

## 🧭 Architecture, decision tree and sequence

Bronze identifies requests/attempts/spans and status; silver defines eligible tenant/window/method populations. Gold publishes request P95 and tenant-experience measures separately with method versions and counts.

```mermaid
flowchart TD
 A[SaaS experience] --> B{Request or tenant question?}
 B -->|Requests| C[Define eligible population scope and window]
 B -->|Tenants| D[Per-tenant scope count target]
 C --> E{Raw distribution retained?}
 E -->|Yes| F[Recompute under selected definition]
 E -->|Qualified native state| G[Native versioned merge then percentile]
 E -->|Only scalar/count| H[Explicit reconstruction gap]
 D --> I[Publish named tenant metric]
 F --> J[Method count access and caveats]
 G --> J
```

```mermaid
flowchart LR
 T[Authorized telemetry] --> B[Request/attempt/span provenance]
 B --> S[Eligible tenant/window/status population]
 S --> R[Qualified raw retention]
 S --> D[Selected native aggregation contract]
 R --> Q[Method-specific percentile]
 D --> Q
 Q --> P[Request P95 plus count/method]
 S --> C[Per-tenant experience and counts]
 P --> V[Authorized dashboard/data agent]
 C --> V
 M[Method units sampling scope engine versions] --> V
 X[Scalar P95/count only] --> H[Reconstruction gap]
```

```mermaid
sequenceDiagram
 participant O as Product owner
 participant D as Data pipeline
 participant E as Selected engine
 participant B as Authorized BI/agent
 O->>D: Population tenant scope window and method
 D->>D: Preserve inputs and missing/timeout counts
 D->>E: Qualified versioned method inputs
 E-->>D: Percentile and population metadata
 D->>D: Distinguish request and tenant measures
 D-->>B: Permitted metrics counts method caveats
 Note over O,B: No cloud query, native sketch or real SLA test
```

![SaaS experience: define the population before percentile publication](enterprise-data-ai-20261223/saas-tenant-latency-percentile-aggregation/architecture.en.svg)

**Scalar P95 is not additive; counts do not restore distributions. Pooled P95 certifies neither every tenant nor an SLA; estimator/version changes are not measured service changes.**

## 📊 Platform and architecture decision matrix

| Platform path | Customer fit | Percentile contract | Engineering/governance | TCO/PoC focus |
| --- | --- | --- | --- | --- |
| Fabric Eventhouse/KQL [P1] | Streaming experience/operations | Estimated nearest rank;95 not 0.95 | Population/count/method; rank differs from value error | Ingestion/retention/query; not certified exact SLO |
| Databricks SQL [P2][P3] | Delta telemetry engineering | Continuous and approximate functions differ | Runtime/accuracy/order/scope versions | Scans/retention/preaggregation; no averaging P95 |
| Snowflake SQL [P4] | Warehouse/embedded SaaS analytics | CONT interpolation; ignored NULLs/single-value behavior | Counts/windows/access/publication separately | Warehouse/retention/method qualification |
| BigQuery [P5] | BigQuery telemetry dashboards | Interpolated CONT versus approximate boundaries | Detailed syntax/null/types require verification | Scans/slots/raw or aggregate retention |
| AWS Athena engine 3 [P6] | S3 telemetry/on-demand analysis | Approximation outputs may vary by version | Respect critical-use warning; pin method/version | Scans/partitions/validation/upgrade regression |

Function contracts are not vendor latency rankings. Matching names do not prove population/definition/error equivalence; native state is not declared cross-engine compatible.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month; N million matched requests. A raw-recomputation engineering 2500+400N; B qualified-native-aggregation engineering 9700+100N. Not service rates or permission to weaken requirements.

`A = 2500 + volume × 400; B = 9700 + volume × 100`

| Million eligible requests/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 1 | 2,900 | 9,800 |
| 24 | 12,100 | 12,100 |
| 60 | 26,500 | 15,700 |

Synthetic dashboard-engineering crossover: **24** million matched eligible requests/month. 24 million equates assumptions only, not capacity, sampling, accuracy or vendor performance.

The 100-request example uses local standard sorting/statistics only. No native percentile/sketch, cloud/model, customer trace or SLA test. The H5 provides guidance/budget arithmetic, not a live percentile engine.


## 🛠️ Presales and production checklist

- [ ] Name request/tenant/target-coverage measures distinctly
- [ ] Fix request/attempt/span, units and half-open windows
- [ ] Retain counts/timeouts/missing/sampling/filter evidence
- [ ] Do not average/weight P95 scalars into pooled P95
- [ ] Trace raw or qualified state and method versions
- [ ] Distinguish nearest-rank/continuous/approximate and argument units
- [ ] Review small/empty/single-value groups separately
- [ ] Separate platform-wide and customer drilldown access
- [ ] Regress upgrades on matched populations before performance claims
- [ ] Obtain qualified retention/contract/SLA decisions

### Daily capability radar (verified vs unverified)

Current contracts: KQL distinguishes rank and value error; Athena engine 3 explicitly warns approximations can change across versions and against critical dependencies. [P1][P6] Continuous interpolation differs from approximate entry points. [P2–P4] These are not same-day releases or measured gains.

### Sources / 来源

- **[P1] [Fabric KQL percentile and percentiles](https://learn.microsoft.com/en-us/kusto/query/percentiles-aggregation-function?view=microsoft-fabric)** — Full official page read. KQL returns estimated nearest-rank percentiles, uses0–100 percentile arguments and distinguishes rank error from value error. Not equivalent to continuous SQL interpolation; no estimator algorithm implemented or measured.; accessed 2026-12-24.
- **[P2] [Databricks percentile_cont](https://docs.databricks.com/aws/en/sql/language-manual/functions/percentile_cont)** — Full official function sections read. Continuous interpolated percentile with0–1 argument, numeric scalar/array forms and defined ordering. Native runtime/type/workload remain untested.; accessed 2026-12-24.
- **[P3] [Databricks percentile_approx](https://docs.databricks.com/aws/en/sql/language-manual/functions/percentile_approx)** — Relevant official function sections read. Approximate aggregate and configurable accuracy have a distinct contract from continuous interpolation. No internal state/math or native outputs reproduced.; accessed 2026-12-24.
- **[P4] [Snowflake PERCENTILE_CONT](https://docs.snowflake.com/en/sql-reference/functions/percentile_cont)** — Full official page read. Continuous interpolation, ignored NULLs, constant0–1 argument, single-value groups and DISTINCT/window restrictions. A percentile result is not a request-weight or mergeable distribution.; accessed 2026-12-24.
- **[P5] [BigQuery percentile function catalog](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/aggregate_functions)** — Official indexed catalog independently verified: PERCENTILE_CONT uses linear interpolation; APPROX_QUANTILES returns approximate boundaries. Full navigation-function retrieval failed; exact syntax/null/type configurations require native documentation/PoC rather than assuming cross-engine equivalence.; accessed 2026-12-24.
- **[P6] [Athena engine3 percentile compatibility](https://docs.aws.amazon.com/athena/latest/ug/engine-versions-reference-0003.html)** — Official engine3 approximate-percentile and breaking-change sections read. Approximation outputs can change across versions; AWS warns against relying on approx_percentile for critical applications. No sketch implementation, reverse engineering or vendor latency comparison.; accessed 2026-12-24.

> SaaS metrics/selection reference with synthetic distributions/budgets, not a model benchmark, customer SLA or cloud ranking. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
