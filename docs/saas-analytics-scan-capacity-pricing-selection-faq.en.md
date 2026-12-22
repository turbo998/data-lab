# SaaS analytics FAQ: why can two serverless services charge for scanned data versus active compute time?

> [中文](saas-analytics-scan-capacity-pricing-selection-faq.md) · [H5](enterprise-data-ai-20261222/saas-analytics-scan-capacity-pricing/workbench.en.html) · [7-Card](enterprise-data-ai-20261222/saas-analytics-scan-capacity-pricing/cards.en.html)
> Public meter observations and hypothetical SaaS demand; no queries or capacity changes. Examples exclude full TCO and do not imply equivalent compute or performance. Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Workload before billing mode**: consider scan pricing for occasional, prunable queries that tolerate queues; test capacity for steady demand or explicit isolation. Name the engine and mode.
- **Separate rates from synthetic budgets**: BigQuery's displayed Iowa rates are $6.25/TiB and Standard $0.04/slot-hour; Athena worked examples use engine 3 $5/TB and $0.30/DPU-hour. These are not matched workload tests. [P1][P2]
- **Fabric is not only provisioned capacity**: F0/category on-demand billing is Preview; enabled categories on hybrid capacities run outside shared CUs and bill separately. Spark configuration differs. [P3]
- **Pause, cancel and limits do not erase consumption**: Fabric settles accumulated work; Snowflake has a 60-second provisioning minimum; canceled scan queries can still bill. [P1][P2][P4][P6]
- **Unknown quotes stay null**: Fabric's dynamic page returned dollar-dash placeholders; Databricks USD/DBU and Snowflake USD/credit were not region/contract quoted.
- **Budget intersection is not sizing**: synthetic A=1000+5N and B=5000+N cross at 1000 thousand queries/month, without vendor mapping.

## 🎯 Customer and architect Q&A

### Q1: Why not choose the smallest serverless option for occasional reporting?

Specify tenant query counts, simultaneous arrivals, columns/partitions scanned, queue tolerance, freshness deadlines and cache invalidation. One tenant scanning all history differs from many reading small aggregates even at identical query counts. Low duty cycle can justify on-demand or auto-suspend hypotheses, but test cold starts, queues, minima and remaining storage/services. User count alone cannot size a SKU.

### Q2: How read BigQuery scan and slot prices?

On-demand charges processed TiB; the displayed Iowa USD rate is 6.25/TiB with the first 1 TiB/month/account free. MB rounding, per-table/query minima, cache and cancellation rules still apply. Standard capacity displays 0.04/slot-hour; default minimum duration differs from opt-in Fluid scaling. Both modes use slots, virtual compute units rather than a fixed CPU exchangeable with CU/DBU. Unassigned projects can default to on-demand unless reservation assignments are inherited. [P1][P8]

### Q3: Is every Athena query still $5/TB?

No. Current per-scan pricing applies to engine v3, which also offers Capacity Reservations. The DuckDB engine is Preview and bills query compute time with separate minima. $5/TB and $0.30/DPU-hour are official worked-example rates, not every-region/every-engine quotes. S3 storage/requests/results, Glue Catalog and federated Lambda can add charges. Canceled queries bill scanned work; uncharged failed queries do not make surrounding services free. [P2]

### Q4: How do Fabric F0 and category billing change the decision?

F0 has no provisioned CUs but charges supported consumption, not free Fabric. F2+ can move enabled categories outside shared capacity into separate meters; avoid double counting operations or omitting the remaining capacity bill. These features are Preview and require source-category, region quota and role checks; Spark has separate configuration. Retail API meter rates already include multipliers. Spend limits evaluate rolling 24-hour usage every 5 minutes and reject new work while running work continues; they are not hard billing caps. [P3]

### Q5: Why might frequent suspension not minimize Databricks/Snowflake cost?

Databricks serverless IWM queues and scales resources; cluster size and cluster count address different constraints. Inspect query-profile spill and queues rather than applying classic/pro guidance universally. [P5] Snowflake bills at least 60 seconds per provisioning, then per second. A61-second run followed by another run under 60 seconds bills 121 seconds. Suspending loses warehouse data cache, so include resumed first-query experience and reads. [P6]

### Q6: What do the public-rate examples calculate?

Hypothetical BigQuery 101 TiB billed-analysis usage with an available account allowance yields 100×6.25=$625. A separate Athena engine 3 example of 100 TB billed scans yields 100×5=$500. TB/TiB and scan/cache/pruning semantics differ. Another BQ assumption uses 100 allocated slots×176 hours×0.04=$704; Athena 8 reserved DPU×176 hours×the example 0.30=$422.40. These are not measured compute equivalents for identical SQL and exclude storage, ingestion, network, BI/AI, operations and tax.

### Q7: How establish a real TCO/performance crossover?

Use identical tenant rights, Gold data/watermark, question mix and arrival curves. Run cold/warm, concurrent refresh/interaction and bursts. Record native billable units, queue time, execution time, end-to-end P95, errors/cancellations and degradation. Include minima, commitments/idle time, storage, ingestion, query/model/network, governance/on-call and exit. Requote the actual region/SKU; this study validates arithmetic and architecture, not a cloud winner.

## 🧭 Architecture, decision tree and sequence

Keep identity and Gold semantics fixed; a routing/control plane chooses native engine/billing modes, while billable units and end-user latency remain separate matched-workload observations.

```mermaid
flowchart TD
 A[SaaS analytics] --> B[Fix tenant/Gold/watermark/arrival curve]
 B --> C{Occasional prunable queries?}
 C -->|Yes| D[Assess native scan/on-demand paths]
 C -->|No or isolation needed| E[Assess active/reserved/autoscaled compute]
 D --> F[Include minima/cold-warm/queue/extras]
 E --> F
 F --> G{Matched SLO and full TCO acceptable?}
 G -->|No| H[Improve Gold/routing/peak isolation]
 G -->|Yes| I[Owner-approved limits and degradation]
```

```mermaid
flowchart LR
 U[Authenticated tenant dashboards] --> R[Trusted query routing]
 G[Governed Gold metrics/watermark] --> R
 C[Engine/mode/region/quota control] --> R
 R --> A[Native scan-priced execution]
 R --> B[Native active/allocated compute]
 A --> M[Queue/runtime/billable usage]
 B --> M
 X[Storage/ingestion/network/BI/AI/labor] --> T[Full matched-workload TCO]
 M --> T
 T --> O[Owner SLO/cost review]
```

```mermaid
sequenceDiagram
 participant U as Tenant user
 participant R as Trusted router
 participant E as Native engine
 participant M as Meter/observability
 U->>R: Question with scope and SLO
 R->>E: Reviewed query in selected mode
 E-->>M: Queue/runtime/billable units
 E-->>U: Result or explicit failure/partial status
 M-->>R: Usage/extras/freshness
 Note over R,M: Allocated capacity is not guessed query CPU time
 R-->>U: Reviewable service and cost evidence
```

![SaaS workload, query routing and native billing](enterprise-data-ai-20261222/saas-analytics-scan-capacity-pricing/architecture.en.svg)

**Serverless is not a billing unit; a low rate, budget intersection, successful pause or spend limit does not certify an SLO or hard invoice cap.**

## 📊 Platform and architecture decision matrix

| Platform | Customer fit | Billing/execution boundary | Operations/ecosystem | Latency/concurrency/TCO |
| --- | --- | --- | --- | --- |
| Fabric [P3][P4][P7] | Power BI/multiple workloads | Shared capacity vs Preview categories/F0 | Category meters/shared work/rights/quotas/licenses | Pause availability/settlement; region rate unknown |
| Databricks SQL [P5] | Existing UC/engineering/SQL apps | Serverless/pro/classic; size vs count | IWM/queues/spill/endpoints/business revisions | DBU/infra contract unknown; matched load pending |
| Snowflake [P6] | Existing warehouse/governed SQL | Active per-cluster credits;60s provisioning floor | Auto-suspend/resume/data cache/concurrency | USD/credit unquoted; cold/warm/storage separate |
| BigQuery [P1][P8] | Elastic scan or slot-based analysis | TiB vs slot-time; assignments select path | Pruning/reservations/billing accounts | Iowa rates not performance; minima/queues measured |
| AWS Athena [P2] | S3 lakehouse/intermittent SQL | Engine 3 scan/reservation; DuckDB Preview differs | Workgroups/catalog/results/engine/quotas | Examples not all-region quotes; S3/Glue/Lambda extra |

No fixed conversion among CU, DBU, credit, slot or DPU. Do not equate TB/TiB or rank unmatched engine examples as price/performance results.

## 🧪 Workload scale, TCO crossover and seven-card report

A/B are synthetic total-budget lines, not vendor rates: A lower-fixed/higher-variable, B higher-fixed/lower-variable; N=thousand matched dashboard queries/month. Public meters and hypothetical native usage examples are listed separately.

`A = 1000 + volume × 5; B = 5000 + volume × 1`

| Thousand matched queries/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 1,500 | 5,100 |
| 1,000 | 6,000 | 6,000 |
| 10,000 | 51,000 | 15,000 |

Synthetic architecture budget crossover: **1,000** thousand matched dashboard queries/month. N1000 applies only to teaching budgets. Real crossover depends on scans, allocation time, peak isolation, minima and full invoices.

No cloud SQL, pause/scale actions or user load tests occurred. Verify native meters/quotes, end-to-end P95 and cold/warm behavior in an approved PoC; absent latency stays null.

### Public rate observations / 公开计费基线

Prices are public list/example observations, not customer quotes or equivalent compute units.

| Platform / 平台 | Meter / 计费项 | Public price / 公开价 | Scope / 范围与来源 |
| --- | --- | --- | --- |
| BigQuery | On-demand query analysis | 6.25 USD/TiB | Iowa us-central1 displayed selection; First 1 TiB/month/account free; billing minima and exclusions apply; public USD list observation, not customer quote; [P1] |
| BigQuery | Standard capacity default PAYG | 0.04 USD/slot-hour | Iowa us-central1 displayed selection; Allocated capacity-time assumption; default minimum duration versus opt-in Fluid scaling must be distinguished; [P1] |
| Athena | Engine v3 scanned data | 5 USD/TB | Official pricing worked example; regional quote not pinned; Only engine v3 per-scan path; not DuckDB Preview or every engine; per-query rounding/minimum and S3/Glue extras; [P2] |
| Athena | Engine v3 Capacity Reservation | 0.3 USD/DPU-hour | Official pricing worked example; regional quote not pinned; Example rate, not regional quote; provisioned DPU duration, not query CPU seconds; [P2] |
| Fabric | Regional SKU/on-demand meter | not verified / 未核价 | Not verified; Dynamic public page returned dollar-dash placeholders; exact SKU/region/category meter not quoted; [P7] |
| Databricks | SQL SKU/cloud/contract | not verified / 未核价 | Not verified; Serverless/pro/classic and contract differ; no normalized compute conversion; [P5] |
| Snowflake | Warehouse credits | not verified / 未核价 | Not verified; Warehouse credit consumption is not the contracted dollar rate; cloud/region/edition remain unquoted; [P6] |

| Modeled query bill / 合成查询账单 | Usage / 假设量 | Free / 免费量 | Billed / 计费量 | USD |
| --- | --- | --- | --- | --- |
| BQ hypothetical 101 TiB monthly billed-analysis workload | 101 TiB | 1 | 100 | 625 |
| Athena engine3 hypothetical 100 TB billed scanned workload | 100 TB | 0 | 100 | 500 |
| BQ Standard hypothetical 100 slots x 176 allocated hours | 17,600 slot-hour | 0 | 17,600 | 704 |
| Athena engine3 hypothetical 8 DPU x 176 reserved hours | 1,408 DPU-hour | 0 | 1,408 | 422.4 |

## 🛠️ Presales and production checklist

- [ ] Fix engine/mode/region/currency/discount scope
- [ ] Match tenants/Gold/watermarks/queries/arrivals
- [ ] Distinguish scanned bytes, allocation time and CPU time
- [ ] Include minima/cancellation/restarts/unsettled work
- [ ] Verify F0/category Preview and engine status
- [ ] Include storage/ingestion/network/BI/AI/labor
- [ ] Measure matched cold/warm/queues/P95
- [ ] Unknown quotes are not zero; limits are not hard bill caps

### Daily capability radar (verified vs unverified)

Current capability checks, not same-day launch claims: Fabric's December 2 docs mark F0/category billing Preview and warn meter rates already include multipliers. Athena's current pricing page includes DuckDB Preview, invalidating a universal $5/TB description. Both BQ modes use slots. [P1][P2][P3][P8] Exact regional Azure prices remain unverified.

### Sources / 来源

- **[P1] [BigQuery public pricing](https://cloud.google.com/bigquery/pricing)** — Displayed Iowa USD analysis and Standard slot-hour rates; account-level free tier, minima, cache/cancel behavior and capacity billing. Not equivalent workload measurements.; accessed 2026-12-23.
- **[P2] [Athena public pricing and engine examples](https://aws.amazon.com/athena/pricing/)** — Engine v3 scan or reservation models, DuckDB Preview compute model, example rates and additional S3/Glue/Lambda costs. Per-engine minima differ.; accessed 2026-12-23.
- **[P3] [Fabric on-demand billing overview](https://learn.microsoft.com/en-us/fabric/enterprise/on-demand-billing)** — Preview F0 or hybrid category billing; regional meter rates already include multipliers. Rolling spend limits reject new work with delay and are not hard bill caps.; accessed 2026-12-23.
- **[P4] [Fabric capacity pause/resume](https://learn.microsoft.com/en-us/fabric/enterprise/pause-resume)** — Pausing can make content unavailable and adds accumulated overages/smoothed work to the bill; it does not erase consumed work.; accessed 2026-12-23.
- **[P5] [Databricks SQL sizing and queues](https://docs.databricks.com/aws/en/compute/sql-warehouse/warehouse-behavior)** — Serverless IWM, cluster size versus cluster count, queuing and scope-specific statement timeout behavior. No public USD rate established here.; accessed 2026-12-23.
- **[P6] [Snowflake warehouse considerations](https://docs.snowflake.com/en/user-guide/warehouses-considerations)** — Per-cluster runtime credits, 60-second minimum per provisioning, subsequent per-second billing, and lost warehouse data cache on suspend.; accessed 2026-12-23.
- **[P7] [Microsoft Fabric public pricing](https://azure.microsoft.com/en-gb/pricing/details/microsoft-fabric/)** — Current page describes provisioned and on-demand models but retrieved numeric SKU prices are placeholders; no guessed regional rate.; accessed 2026-12-23.
- **[P8] [BigQuery slots and reservation assignments](https://docs.cloud.google.com/bigquery/docs/slots)** — Slots are virtual compute units; both pricing modes use them. Unassigned projects default to on-demand unless assignments are inherited/overridden.; accessed 2026-12-23.

> Public billing semantics and hypothetical SaaS budgets; observations are not contract quotes, cloud/model benchmarks or compute equivalence tests. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
