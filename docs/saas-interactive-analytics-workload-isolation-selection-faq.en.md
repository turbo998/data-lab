# SaaS analytics serving FAQ: isolate dashboards, open-ended questions and batch work before promising SLOs

> [中文](saas-interactive-analytics-workload-isolation-selection-faq.md) · [H5](enterprise-data-ai-20261221/saas-interactive-analytics-workload-isolation/workbench.en.html) · [7-Card](enterprise-data-ai-20261221/saas-interactive-analytics-workload-isolation/cards.en.html)
> Synthetic serving/budget design; no cloud load tests, SQL, warehouse/pool creation, driver upgrades or queue/acceleration changes. Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric** custom pools need appropriate classifiers; two SELECT applications aren't automatically isolated. GPU acceleration is limited Preview with eligibility constraints. [Q1][Q2]
- **Databricks** Dec 16 RT Public Preview has distinct single-query/concurrency settings, protocols, guardrails and metadata freshness. [Q3][Q9]
- **Snowflake** current interactive warehouses support multiple table types; warm-up/minimums/fallback belong in SLOs and costs. [Q4]
- **BigQuery** BI memory acceleration, query-result cache and slot/queue isolation differ; RLS affects eligibility. [Q5][Q6]
- **AWS** current Serverless QMR queues exist, but aren't provisioned Auto WLM priorities. [Q7][Q8]
- **Shared gate**: match tenants, rights, semantics, watermarks, queries, drivers and peak/cold/warm conditions; include failures, queues and fallback.

## 🎯 Customer and architect Q&A

### Q1: Why separate three workload classes?

Repeated selective dashboards, wide open-ended AI queries and batch ingestion/writes have different shapes and priorities. Define freshness, result bounds, admitted query shapes, queue/failure behavior and budgets before selecting shared controls or dedicated compute. Resource isolation doesn't replace tenant authorization or prove fresh source-to-Gold data.

### Q2: Do Fabric pools/GPU solve every noisy neighbor?

Default SELECT/nonSELECT separates reads/writes, not dashboard and ad-hoc SELECT traffic. Application classifiers need correct routing; one workspace uses one classifier type and overlapping regex rules have no priority guarantee. Resource percentages aren't SLOs/authorization. Limited-Preview GPU eligibility/regions/string semantics matter; don't remove business semantics for acceleration, and toggles can cancel active queries. [Q1][Q2]

### Q3: Is Lakehouse RT just renaming an existing warehouse?

No. It is a different type, not an in-place type conversion. Query size bounds single-query compute/minimums, while autoscaling handles concurrency. Supported reads/tables/SQL, guardrail errors and Statement Execution-compatible protocols/drivers matter; forced Thrift fails. Cached metadata can lag latest commits, so RT doesn't imply transactional immediacy. [Q3]

### Q4: Must Snowflake data be copied to special interactive tables first?

Not universally: current guides support standard/dynamic/Iceberg paths; hybrid compatibility isn't the recommended primary serving table. Interactive tables have separate refresh/features. Suspend/resume rebuilds warm caches, minimums differ, and configured fallback transparently reruns timed-out work on another authorized warehouse. Include that path's latency/credits rather than reporting only fast interactive completions. [Q4]

### Q5: How do BI Engine and AWS queues differ?

BI Engine reserves memory and accelerates eligible stages; unsupported stages use regular slots. RLS exclusions don't justify removing policy for benchmarks. Reservation concurrency targets are upper bounds, not guaranteed higher concurrency; on-demand targets are dynamic. AWS provisioned Auto WLM priorities differ from Serverless role/query-group QMR queues, which exclude those priority/manual-resource keys. Enabling Serverless queues is permanent and requires approval. [Q5–Q8]

### Q6: What performance comparison supports a customer decision?

Measure from client request to authorized result, separating source/Gold age, auth/connect, queue, execution/cache, fallback, model and delivery. Match query cohorts, parameters/tenants, tables/rights and peak/cold/warm loads. Report successful latency separately from rejects/timeouts/fallback/correctness, retaining every outcome. This study runs no cloud benchmark.

### Q7: When is dedicated serving worth extra fixed cost?

For stable high concurrency/critical dashboards, verify supported SQL/rights/drivers and freshness before measuring native usage/minimums/warm-up/refresh/fallback/storage/ops. Shared-pool versus dedicated-serving coordination crosses 800 thousand queries/month synthetically, not per-query pricing or latency. Low-frequency/wide-query/Preview-unapproved workloads don't become good fits at that hypothetical threshold.

## 🧭 Architecture, decision tree and sequence

Govern source freshness separately from consumer scheduling. Dashboard, ad-hoc AI and batch classes choose shared/dedicated serving under complete rights and SLO evidence.

```mermaid
flowchart TD
 A[SaaS analytics] --> B[Matched tenants/rights/semantics/watermarks]
 B --> C{Workload?}
 C -->|Selective dashboards| D[Evaluate interactive/cache paths]
 C -->|Wide AI queries| Q[Standard compute/admission/queues]
 C -->|Batch/writes| W[Separate pipeline/compute]
 D --> V[Features/regions/drivers/rights]
 Q --> V
 W --> V
 V --> P[Complete cold-warm/queue/reject/fallback PoC]
 P --> F[Native meters/minimums/warm-up/recovery]
 F --> O[Owner-approved sharing/isolation]
```

```mermaid
flowchart LR
 S[OLTP/events] --> G[Gold/watermarks]
 U[Trusted tenant] --> A[Query-class admission]
 A --> D[Dashboard path]
 A --> Q[Ad-hoc AI path]
 A --> B[Batch path]
 G --> D
 G --> Q
 G --> B
 D --> F[Approved fallback]
 D --> E[Complete query/result evidence]
 Q --> E
 B --> E
 F --> E
 E --> O[Correctness/freshness/client SLO]
 E --> C[Native/warm/refresh/fallback costs]
 P[Data rights] --> G
```

```mermaid
sequenceDiagram
 participant U as Client
 participant A as Classifier/admission
 participant W as Serving
 participant F as Approved fallback
 participant E as Evidence
 U->>A: Identity/query/parameters/deadline
 A->>W: Approved class/supported driver
 W-->>E: Queue/cache/run/reject status
 W->>F: Configured authorized fallback only
 F-->>E: Actual rerun/usage/status
 W-->>U: Authorized result or failure
 E->>E: Full client path/source watermark
 Note over W,E: Fast finished subset isn't the full workload
```

![SaaS serving: three workloads, complete SLOs and fallback evidence](enterprise-data-ai-20261221/saas-interactive-analytics-workload-isolation/architecture.en.svg)

**Resource classifiers aren't tenant authorization, and fast execution isn't fresh data; queues, failures and fallback stay in the end-to-end denominator.**

## 📊 Platform and architecture decision matrix

| Platform/path | Workload | Serving boundary | Engineering/operations | TCO/PoC |
| --- | --- | --- | --- | --- |
| Fabric [Q1][Q2] | Shared BI/ad-hoc | Classifiers/resource bounds/GPU limited Preview | Actual routing/semantics/eligibility | Capacity/OD/aggregation/queues |
| Databricks [Q3][Q9] | Selective high-concurrency reads | RT Preview/protocols/guardrails/metadata | Size/scale-out/drivers/auth/rights | Minimums/scaling/rejects/rework |
| Snowflake [Q4] | Repeated selective serving | Tables/warm-up/timeouts/fallback | Fit/rights/actual reruns | Hot compute/warm/refresh/fallback |
| BigQuery [Q5][Q6] | BQ/BI dashboards | Memory versus slots/queues | RLS/eligibility/preferred tables/concurrency | Memory/slots/fallback/refresh |
| AWS [Q7][Q8] | Redshift workload classes | Provisioned priority versus Serverless QMR | Roles/groups/engine/approval/monitoring | Compute/scale/queues/abort/ops |

Don't rank unreproduced sub-second/QPS claims; compare matched semantics, rights, clients and complete outcomes.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A shared-pool coordination versus B dedicated-serving governance, thousand matched queries/month. Native compute, memory, minimums, warm-up and fallback need separate rates/measurements.

`A = 6000 + volume × 26; B = 22000 + volume × 6`

| Thousand matched queries/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 8,600 | 22,600 |
| 800 | 26,800 | 26,800 |
| 4,000 | 110,000 | 46,000 |

Synthetic serving coordination crossover: **800** thousand matched serving queries/month. 800 thousand queries is budget arithmetic, not verified QPS/latency/minimums/support; unsupported queries don't become eligible by price.

Matched tenants/query cohorts/tables/parameters/rights/watermarks/drivers and cold/warm peaks; retain queues/rejects/timeouts/fallback/results/full costs.


## 🛠️ Presales and production checklist

- [ ] Separate dashboards/ad-hoc/batch SLOs
- [ ] QoS classifiers don't authorize tenants
- [ ] Verify regions/Preview/SQL/tables/drivers
- [ ] Never remove RLS/change semantics for speed
- [ ] Size queries and concurrent scale-out separately
- [ ] Retain cold/warm/queue/error/fallback outcomes
- [ ] Budget warming/minimums/refresh/fallback/storage
- [ ] Approve resource changes with recovery evidence

### Daily capability radar (verified vs unverified)

Recently verified: Dec 16 RT Public Preview with current driver/API/freshness requirements; Snowflake now documents multiple table types/hybrid compatibility; Serverless has QMR queues but no provisioned priorities. Fabric GPU remains limited Preview. No same-day launch or measured performance superiority. [Q2][Q3][Q4][Q8][Q9]

### Sources / 来源

- **[Q1] [Fabric custom SQL pools](https://learn.microsoft.com/en-us/fabric/data-warehouse/custom-sql-pools)** — Workspace resource classification by statement/application/regex; only one classifier type, overlapping regex selection isn't priority. QoS isn't authorization.; accessed 2026-12-22.
- **[Q2] [Fabric query acceleration](https://learn.microsoft.com/en-us/fabric/data-warehouse/query-acceleration)** — Limited Preview, regions/eligibility and active-query cancellation on toggle; don't change business string/collation semantics solely for acceleration.; accessed 2026-12-22.
- **[Q3] [Databricks Lakehouse Real-Time](https://learn.microsoft.com/en-us/azure/databricks/compute/sql-warehouse/real-time)** — Public Preview selective reads, query-size/autoscaling distinction, protocol/driver constraints, guardrail errors, metadata freshness and actual query evidence.; accessed 2026-12-22.
- **[Q4] [Snowflake interactive analytics](https://docs.snowflake.com/en/user-guide/interactive)** — Current standard/dynamic/interactive/Iceberg support plus compatibility-only hybrid path differs from older snippets. Warm-up/minimums and transparent fallback count toward workload outcomes/cost.; accessed 2026-12-22.
- **[Q5] [BigQuery BI Engine](https://docs.cloud.google.com/bigquery/docs/bi-engine-intro)** — Memory acceleration/preferred tables, feature/RLS exclusions and standard-slot fallback. Not a universal query-result cache or concurrency reservation.; accessed 2026-12-22.
- **[Q6] [BigQuery query queues](https://docs.cloud.google.com/bigquery/docs/query-queues)** — Reservation/on-demand dynamic concurrency, reservation maximum target and queue timeout differ; higher target doesn't guarantee more actual concurrent execution.; accessed 2026-12-22.
- **[Q7] [Redshift automatic-WLM priorities](https://docs.aws.amazon.com/redshift/latest/dg/query-priority.html)** — Provisioned queue/query priority semantics; not automatically transferable to Serverless.; accessed 2026-12-22.
- **[Q8] [Redshift Serverless query queues](https://docs.aws.amazon.com/redshift/latest/mgmt/serverless-workgroup-query-queues.html)** — Current Serverless queues have role/query-group monitoring rules, but not provisioned priority/concurrency/memory keys. Enabling queues is a permanent change.; accessed 2026-12-22.
- **[Q9] [Databricks December releases](https://learn.microsoft.com/en-us/azure/databricks/release-notes/product/2026/december)** — Dec16 Lakehouse RT PublicPreview; associated lineage/UDF/driver features have their own scope and maturity.; accessed 2026-12-22.

> Enterprise serving design/public capability verification and synthetic budgets; no cloud tests, queries, resources/drivers/queues/acceleration changes or signed latency SLA. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
