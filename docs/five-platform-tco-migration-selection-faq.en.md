# Five-platform TCO FAQ: saving4000 monthly can still cost30000 more over18 months

> [中文](five-platform-tco-migration-selection-faq.md) · [H5](enterprise-data-ai-20261225/five-platform-tco-migration/workbench.en.html) · [7-Card](enterprise-data-ai-20261225/five-platform-tco-migration/cards.en.html)
> Enterprise Data+AI cost reference. One observed public query rate is separate from synthetic usage/migration assumptions; not customer quotations, vendor rankings or savings guarantees. Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Quote one business-service contract, not equivalent CU/DBU/credit/slot/RPU numbers**: align data, quality, freshness, identities, concurrency and recovery first. Meters are not equivalent compute. [T1–T7]
- **Value existing customer assets before migration**: native integration may reduce adapters, but redoing semantics, access, apps and dual-run validation costs money.
- **Synthetic migration: old20000/month, new16000,42000 migration,3 months old overlap**: transition102000, monthly difference4000, simple payback25.5 months;18-month old360000 versus migrated390000,30000 higher.
- **Fabric F0/on-demand preview is not free**: categories bill separately, storage persists, rolling spend limits are not invoice caps and F0 lacks provisioned mirror-storage allowances. [T2][T9]
- **Keep unknown quotes null**: only BigQuery Iowa query bytes were priced here; null Databricks effective cost, Snowflake examples and Redshift starting headlines are not contract rates. [T3–T7]

## 🎯 Customer and architect Q&A

### Q1: What must be frozen before asking for the lowest-TCO platform?

Freeze metrics/questions, sources/retention, daily/peak queries, scans/cache, batch/stream freshness, row/column identities, AI document/question scope, recovery and ownership. Build native candidates meeting that contract instead of purchasing identical compute numbers. Compare horizon quotations only after workload, performance and governance gates pass.

### Q2: Which cost categories are often omitted?

Fabric capacity/on-demand/storage/BI/AI; Databricks SKU/cloud/serverless/AI/add-ons; Snowflake warehouse/serverless/cloud services/storage/transfer plus feature charges; BigQuery bytes/slots plus storage/streaming/BI Engine/AI; AWS ingestion/catalog/Redshift/BI/AI components. [T1–T7] Native integration can reduce adapters without making data quality, identity, semantics, evaluation, audit and support zero.

### Q3: Do Fabric smoothing, F0 and spend limits guarantee a hard budget?

Provisioned smoothing spreads consumed compute over future time; carryforward and pause have billing consequences, not free bursts. [T8] On-demand categories run outside shared CUs and bill separately. F0 has no upfront provisioned CUs but preview usage/storage charges remain. [T2] Rolling24-hour limits checked every5 minutes can be exceeded by in-flight operations. Retail meter prices already contain multipliers. [T2][T9] F0 mirrors cannot reuse provisionedF2+ allowances.

### Q4: Can Databricks costs, Snowflake credits and BigQuery slots be converted directly?

Not into equivalent performance. Databricks Beta cost rows include usage/add-ons/corrections; effective_cost can be null for Azure/reseller cases and usage is not immediate. Preserve retractions/restatements. [T3][T10] Snowflake rates depend on contract/region, not overview examples. [T4] BigQuery reservations depend on hierarchy/job/region and baseline/autoscaling; compute pools do not grant data access. [T6] Reconcile actual meters, contract scope and complete usage first.

### Q5: Why is a4000 lower monthly bill still more expensive at18 months?

Synthetic new cost16000×18 plus42000 migration and20000×3 old overlap totals390000. Staying costs20000×18=360000. Transition102000 divided by monthly difference4000 gives25.5-month simple payback from new-platform start. No discounting/growth/tax/FX/risk included. Do not advertise annual48000 savings while omitting transition costs or attribute this example to a vendor.

### Q6: How should public query rates and customer PoCs be combined?

Observed BigQuery Iowa on-demand isUSD6.25/TiB after the account's first1 TiB/month. [T5] Synthetic500 TiB costs499×6.25=3118.75 for that query meter;0.5 TiB costs0 under this assumption, not a free platform. Storage, AI, BI, other meters and query minima differ. Other platform quotes stay unknown. Fill complete worksheets from actual workload/identity/recovery PoCs and contracts, then review migration and lock-in.

## 🧭 Architecture, decision tree and sequence

One business/access/performance contract constrains native designs. Collect platform-specific quotes/usage, add migration/old overlap/recovery, then review horizon TCO. Cost never waives the control plane.

```mermaid
flowchart TD
 A[Data AI platform selection] --> B[Freeze business data identity SLO recovery]
 B --> C[Native candidates and existing assets]
 C --> D{Same-workload PoC/governance pass?}
 D -->|No| H[Exclude from cheapest-path ranking]
 D -->|Yes| Q[Complete meters currency contracts]
 Q --> U{Quote/usage missing?}
 U -->|Yes| X[Unknown HOLD; not zero]
 U -->|No| M[Add migration old overlap exit]
 M --> T{Payback within horizon and acceptable risk?}
 T -->|No| K[Coexist or optimize existing platform]
 T -->|Yes| R[Review migration recovery exit]
```

```mermaid
flowchart LR
 B[Business data identity SLO] --> P[Five native candidates]
 P --> E[Same-workload PoC]
 P --> Q[Native quotes and usage]
 E --> V[Accepted service/cost scope]
 Q --> V
 M[Migration overlap exit recovery] --> T[Horizon TCO]
 V --> T
 T --> D[Reviewed selection or coexistence]
 C[Currency contracts corrections budgets] -.-> Q
 C -.-> T
```

```mermaid
sequenceDiagram
 participant C as Customer architect
 participant P as Platform team
 participant F as FinOps
 C->>P: Same data identity SLO workload
 P-->>C: Native design and PoC evidence
 P->>F: Complete meters quotes scope
 F->>F: Preserve unknowns reconcile usage
 F-->>C: Horizon cost migration overlap
 C->>C: Review performance access recovery exit
 Note over C,F: Cheaper monthly estimates do not approve migration
```

![Five-platform TCO: service contract to horizon](enterprise-data-ai-20261225/five-platform-tco-migration/architecture.en.svg)

**Service contracts and actual meters/usage must align. Missing quotes, unmeasured performance or failed access/recovery cannot approve migration through a single cheap total.**

## 📊 Platform and architecture decision matrix

| Platform | Existing-asset fit | Billing/resource model | Governance/scale boundary | Acceptance | TCO/migration |
| --- | --- | --- | --- | --- | --- |
| Fabric [T1][T2][T8][T9] | Power BI/OneLake integration | Provisioned/OD categories/F0preview/storage | Limits not hard caps; provisioned and OD differ | Peaks/refresh/smoothing/full answers measured in PoC | BI/AI/storage/support; F0 allowances differ |
| Databricks [T3][T10] | UC/engineering/ML | SKU/DBU/usage/cost/add-ons | Beta effective cost may be null; preserve corrections | Jobs/SQL/AI/streaming/recovery | Source/compute/storage/AI/support/migration |
| Snowflake [T4] | SQL/warehouse assets | Warehouse/serverless/cloud services/credits | Scope/region/feature costs separate | Queues/query/refresh/AI/recovery | Storage/transfer/Cortex/apps/support |
| BigQuery [T5][T6] | Google/serverless/LookML | Bytes or slots/storage/other meters | Reservation/job/region is not access | Scans/slots/cache/AI full workload | BI/streaming/AI/support/migration |
| AWS/Redshift [T7] | S3/AWS data/apps | Provisioned/serverless RPU/components | Base/max/reservations/other services differ | Source→gold→BI/AI peaks/recovery | Ingestion/catalog/storage/AI/BI/support |

Narrow by assets and identical service contracts, not incompatible meter units. Vendor performance and contract prices still need customer verification.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N monthly business queries; A=9600+0.2N and B=2400+0.8N illustrate high-fixed/low-variable versus low-fixed/high-variable budgets, not named platforms or measured compute.

`A = 9600 + volume × 0.2; B = 2400 + volume × 0.8`

| Monthly business queries N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 1,000 | 9,800 | 3,200 |
| 12,000 | 12,000 | 12,000 |
| 50,000 | 19,600 | 42,400 |

Synthetic budget crossover: **12,000** monthly business queries. 12000 is assumed arithmetic, not a CU/DBU/slot capacity or migration threshold.

No cloud queries, customer invoices or contract quotes. The public query rate is used only for scoped synthetic usage; migration/monthly models are teaching arithmetic, not vendor outcomes.

### Public rate observations / 公开计费基线

Prices are public list/example observations, not customer quotes or equivalent compute units.

| Platform / 平台 | Meter / 计费项 | Public price / 公开价 | Scope / 范围与来源 |
| --- | --- | --- | --- |
| Google BigQuery | On-demand query bytes | 6.25 USD/TiB | Iowa us-central1; Observed public rate; first1TiB/month/account free; storage/BI/AI/streaming and other meters excluded; [T5] |
| Microsoft Fabric | Capacity/on-demand CU-hour | not verified / 未核价 | Customer-selected region; Dynamic dollar fields not returned; quote must be supplied; preview on-demand/meter multipliers separate; [T1] |
| Databricks | SKU-specific DBU and add-ons | not verified / 未核价 | Customer-selected cloud/region; No account-specific rate queried; list/effective prices and correction rows differ; [T3] |
| Snowflake | Credits/storage/transfer/features | not verified / 未核价 | Customer-selected cloud/region; No contract rate; documentation example is not a quote; feature costs separate; [T4] |
| AWS Redshift | Provisioned/serverless/storage | not verified / 未核价 | Customer-selected region; No selected regional RPU/SKU quote; starting-price headline not a complete bill; [T7] |

| Modeled query bill / 合成查询账单 | Usage / 假设量 | Free / 免费量 | Billed / 计费量 | USD |
| --- | --- | --- | --- | --- |
| Synthetic Iowa query usage below the observed free tier | 0.5 TiB/month | 1 | 0 | 0 |
| Synthetic Iowa query usage500TiB | 500 TiB/month | 1 | 499 | 3,118.75 |

### Migration horizon / 迁移期限

Synthetic assumptions: one-time USD 42,000, old monthly USD 20,000, new monthly USD 16,000, old-platform overlap 3 months.

Transition cost USD **102,000**; steady monthly saving USD **4,000**; simple payback from new-platform start: **25.5 months**. At 18 months: old USD **360,000**, migrated USD **390,000**. No positive savings means no positive payback; discounting, growth, tax and risk excluded.


## 🛠️ Presales and production checklist

- [ ] Freeze same business/data/identity/SLO/recovery
- [ ] Measure daily/peak query refresh streaming AI loads
- [ ] Separate native meters and complete architecture costs
- [ ] Retain contracts regions currencies effective rates corrections
- [ ] Keep missing quotes/usage unknown
- [ ] Budget controls are not hard invoice caps
- [ ] Add migration/old overlap without double-counting new cost
- [ ] Review horizon/payback/sensitivity/exit
- [ ] Exclude failed performance/access/recovery from low-cost ranking
- [ ] Approve quotations and PoC evidence separately

### Daily capability radar (verified vs unverified)

No verified December 25/26 launch. Current Fabric OD/F0 remains preview; retail meter rates include multipliers, spend controls are not hard caps and F0mirroring differs from provisioned allowances. [T2][T9] Databricks cost table is Beta and missing Azure/reseller effective costs remain null. [T3] These are billing contracts, not same-day price reductions or measured savings.

### Sources / 来源

- **[T1] [Microsoft Fabric pricing](https://azure.microsoft.com/en-us/pricing/details/microsoft-fabric/)** — Official page fetched: provisioned/on-demand, OneLake/mirroring/BI categories and pause/storage behavior. Regional dollar fields were not returned; no fabricated rate.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[T2] [Fabric on-demand billing](https://learn.microsoft.com/en-us/fabric/enterprise/on-demand-billing)** — Official page fetched: preview category/F0/hybrid billing; separately billed categories; rolling spend checks and in-flight charges mean limits are not hard invoice caps.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[T3] [Databricks cost system table](https://docs.databricks.com/aws/en/admin/system-tables/cost)** — Official page fetched: Beta cost rows, usage/add-ons/corrections and list/effective prices; effective cost can be null for Azure/reseller cases.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[T4] [Snowflake overall cost](https://docs.snowflake.com/en/user-guide/cost-understanding-overall)** — Official page fetched: warehouse/serverless/cloud services, storage and transfer; feature-specific costs excluded from that overview. Historical example is not today's contract quote.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[T5] [BigQuery pricing](https://cloud.google.com/bigquery/pricing)** — Official page fetched: Iowa on-demand USD6.25/TiB after first1TiB/month/account, scan and slot paths, other meters and per-query minima. Synthetic usage examples here are not cloud runs.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[T6] [BigQuery reservations](https://cloud.google.com/bigquery/docs/reservations-workload-management)** — Official page fetched: baseline/autoscaling/idle sharing, job-type and hierarchy assignments; reserved slots are compute pools, not data-access grants.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[T7] [Amazon Redshift pricing](https://aws.amazon.com/redshift/pricing/)** — Official page fetched: provisioned/serverless RPU-hours, managed storage and reservations; no regional SKU selected or quoted here.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[T8] [Fabric throttling and smoothing](https://learn.microsoft.com/en-us/fabric/enterprise/throttling)** — Official page fetched: provisioned smoothing/carryforward/pause billing; on-demand categories run/bill separately. Smoothing does not mean consumed compute is free.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[T9] [Fabric meter/multiplier mappings](https://learn.microsoft.com/en-us/fabric/enterprise/on-demand-billing-meters-multipliers)** — Official page fetched: operation/category/meter mappings; retail meter rate already includes multiplier; F0 mirroring differs from provisioned-capacity allowances.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[T10] [Databricks billable usage](https://docs.databricks.com/aws/en/admin/system-tables/billing)** — Official page fetched: ORIGINAL/RETRACTION/RESTATEMENT, usage metadata and typically12-hour original-record availability; usage table is not complete immediate net invoice.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> For architects/data/app/FinOps owners. Public rates, synthetic arithmetic and customer contracts remain separate; no migration approval. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
