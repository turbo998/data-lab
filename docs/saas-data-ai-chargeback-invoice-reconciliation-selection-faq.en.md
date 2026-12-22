# SaaS Data+AI chargeback FAQ: why is query attribution neither an invoice nor authority to bill tenants?

> [中文](saas-data-ai-chargeback-invoice-reconciliation-selection-faq.md) · [H5](enterprise-data-ai-20261222/saas-data-ai-chargeback-invoice-reconciliation/workbench.en.html) · [7-Card](enterprise-data-ai-20261222/saas-data-ai-chargeback-invoice-reconciliation/cards.en.html)
> Enterprise FinOps architecture and synthetic integer-cent ledger only; no real invoices, customer financial records, billing queries, Preview enablement, charging, fund operations or model benchmark. Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Usage attribution, qualified cost, supplier invoice and customer billing are four contracts**: scope, units, prices, period, currency and approved allocation must match.
- **Choose A for native detail with controlled manual close**, or B for a governed cross-platform ledger when corrections/shared costs/mapping changes justify its operations. Both preserve unknowns and residuals.
- **Keep signed corrections and missing prices**: Databricks cost Beta includes add-ons and independent repricing; Azure/reseller list-only records may have null effective_cost, not free or verified paid cost. [P3][P4]
- **BigQuery has more than DIY attribution**: default slot attribution is informational, while opt-in billed attribution is Preview with account/capacity/storage boundaries. Neither is automatically an application tenant invoice. [P5]
- **Synthetic invoice 1000 has only 750 assigned and 250 to review**, including a -100 correction, known unmapped 50 and one unpriced row. The residual is not automatically idle or the unknown row's price.
- **Expose only approved tenant aggregates**: projects, service identities, query tags and application tenants are not interchangeable. Do not expose raw contracts or other tenants through an agent.

## 🎯 Customer and architect Q&A

### Q1: Why is query cost not a customer invoice?

Usage explains resource consumption; qualified prices/contracts establish scoped cost; the supplier invoice has period/currency/service/adjustment coverage; customer charging needs a business contract and approved allocation. Snowflake query attribution excludes warehouse idle and other costs and does not cover Adaptive Warehouse jobs. [P2] Fabric capacity/operation metrics are not automatically customer dollars. [P1] Preserve coverage, cutoffs/freshness, source revisions and omissions instead of distributing unexplained residuals until totals appear to match.

### Q2: Why not simply multiply Databricks usage by list price?

The current cost Beta supplies list/effective cost and add-ons. related_usage_record_id joins usage.record_id with potentially multiple cost rows, so summing usage_quantity after that join can duplicate usage. [P3][P4] Aggregate each native grain correctly, retain signed RETRACTION/RESTATEMENT records and do not keep only ORIGINAL or take ABS. Cost repricing need not have a matching usage correction. Azure/reseller list-only effective_cost can be null: an explicitly labeled list estimate is a different basis, not actual invoiced cost produced by a silent COALESCE. The table excludes credits, support, commitment amortization, taxes and other invoice adjustments, so effective totals still do not match invoices. The synthetic -100 illustrates a signed correction, not a claim that this table includes refunds. No Beta or account access was enabled.

### Q3: Does zero spend on a BigQuery query project mean free tenant usage?

No. Default editions compute charges sit in the administration project; Analysis Slots Attribution is a non-chargeable informational line. [P5] Opt-in billed attribution Preview can shift compute charges to consumption projects, but requires the same Cloud Billing account. Unused baseline/commitment and some unused autoscaler charges can remain with administration; storage remains with dataset projects. Qualify billing-day/freshness behavior and existing reports. Project attribution still does not resolve several SaaS tenants in one project or authorize customer charging. Nothing was enabled.

### Q4: Can Redshift or Fabric monitoring fill the invoice gap?

They can explain workloads, not automatically reconcile an invoice. Redshift SYS_SERVERLESS_USAGE is Serverless-specific; compute_seconds differs from charged_seconds, which can remain zero while transactions are active. [P6] Use qualified billing exports such as CUR 2.0 for their appropriate scope and distinguish legacy CUR schemas. [P7] Fabric's default GA and redesigned Preview reports differ; capacity, on-demand/AI categories, units and windows require billing-source qualification. [P1] Query counts, CU seconds, slot-ms, DBU and RPU seconds cannot simply be summed as dollars.

### Q5: How should shared cost, refunds and mapping changes be retained?

Preserve source record IDs/native grain, resource/SKU/unit, period/currency, qualified price basis and correction relationships. Apply a trusted effective tenant-mapping revision and approved shared-cost policy. Keep shared/idle/unmapped/unpriced/scope differences distinct; interpret null per field contract. Native high-precision cost requires approved precision/rounding/FX policy: this integer-cent toy is not a provider parser or tax engine. Customer contracts may authorize allocation, but cannot turn unexplained residual into observed idle, invent unknown prices or silently equal-split the gap.

### Q6: What do the synthetic 750 and 250 prove?

The fixed local teaching sample assigns tenant-a 500 plus -100 = 400 and tenant-b known 350: assigned 750. Synthetic invoice 1000 minus assigned 750 leaves residual 250. Another 50 has no tenant mapping and one tenant-b amount is null, so status is review. Residual includes unassigned/unexplained scope and is neither the unknown row's amount nor proven idle. The fixed sample is independent of editable A/B implementation budgets and tenant count. It checks signed synthetic arithmetic, not identities, native rates, taxes, contracts, complete invoices or charging authority.

### Q7: What must match for five-platform PoC and TCO?

Fix period/currency/price basis, included services, shared/idle policy, signed corrections, trusted tenant mapping, isolation/retention and close SLO. Synthetic A native detail plus controlled manual close = 1800 + 180N and B governed ledger = 7800 + 60N, with N active chargeback tenants/month, intersect at 50 tenants. These are implementation assumptions, not vendor prices or cost-accuracy thresholds. Both must meet the same coverage/review contract. Include extraction/query, pricing/contracts, storage, reconciliation, mapping approval, evidence, disputes and on-call costs. Qualify negative corrections, one-to-many add-ons, late/cross-period data, list-only nulls, missing mappings and isolation in an authorized synthetic/sandbox PoC; no cloud close was performed.

## 🧭 Architecture, decision tree and sequence

Ingest native usage and qualified signed costs at their own grains; preserve period/currency/corrections. Trusted tenant mapping and shared policy produce candidate allocations, then invoice-residual review approves only scoped tenant aggregates.

```mermaid
flowchart TD
 A[SaaS Data+AI allocation] --> B[Fix period currency services and contract]
 B --> C[Native meters plus qualified costs and invoice]
 C --> D{Coverage price corrections and mapping known?}
 D -->|No| E[Explicit unpriced unmapped or unexplained state]
 D -->|Yes| F[Trusted tenant mapping and policy revision]
 E --> G[Owner review; no zero fill or forced split]
 F --> H{Stable small tenant set and controlled manual close?}
 H -->|Yes| I[Native detail plus qualified manual close]
 H -->|No| J[Governed ledger and automated checks]
 I --> K[Invoice scope residual and isolation review]
 J --> K
 K --> L[Approved showback; separate charging contract]
```

```mermaid
flowchart LR
 U[Native usage at source grain] --> N[Governed normalized usage]
 C[Qualified cost and billing sources] --> P[Signed costs and correction history]
 N --> M[Trusted tenant-mapping revision]
 P --> M
 M --> A[Approved shared-cost policy]
 A --> R[Invoice scope and residual reconciliation]
 I[Matched invoice period currency scope] --> R
 R --> E[Explicit unpriced unmapped unexplained state]
 R --> V[Owner-approved versioned showback]
 V --> T[Tenant-isolated permitted aggregates]
 T --> B[Separate customer charging contract]
```

```mermaid
sequenceDiagram
 participant F as FinOps owner
 participant S as Native source
 participant L as Governed ledger
 participant T as Tenant view
 F->>L: Approved period currency scope mapping policy
 S-->>L: Usage costs signed corrections missing states
 L->>L: Preserve grain and signs; never null-to-zero
 L->>L: Reconcile qualified invoice and explain residual
 L-->>F: Candidate allocations and unresolved evidence
 F->>L: Approve qualified scope or retain review
 L-->>T: Only permitted approved tenant aggregates
 Note over F,T: No accounts, actual invoices, customer records or charging used
```

![SaaS chargeback: meters, price, mapping and invoice](enterprise-data-ai-20261222/saas-data-ai-chargeback-invoice-reconciliation/architecture.en.svg)

**Usage is not dollars; query attribution is not a full invoice; projects are not application tenants; residual is not automatically idle; customer charging needs a separate contract.**

## 📊 Platform and architecture decision matrix

| Platform | Good fit | Meter/cost entry | Required boundary | TCO/PoC focus |
| --- | --- | --- | --- | --- |
| Fabric [P1] | Capacity/operation plus tenant products | Metrics app plus qualified billing/contracts | Default GA vs Preview; CU/AI categories are not dollars | Scope/windows/price/shared policy/trusted mapping/isolation |
| Databricks [P3][P4] | Cross-SKU usage and available cost detail | Usage and cost Beta at correct keys/grains | One-to-many add-ons/signed corrections; Azure/reseller list-only | Contracts/nulls/repricing/late periods/native cost row rules |
| Snowflake [P2] | Query explanation plus complete cost sources | QAH and qualified other meter/billing sources | Idle/other services separate; Adaptive Warehouse not QAH | Coverage/freshness/multiple meters/shared idle/price |
| BigQuery [P5][P8] | Capacity project attribution plus tenant mapping | Default information or billed attribution Preview | Same billing account/admin residual/storage; project is not tenant | Enablement/period/unused capacity/corrections/multitenancy |
| AWS Redshift [P6][P7] | Serverless workload plus AWS cost sources | SYS_SERVERLESS_USAGE plus qualified CUR 2.0 etc. | Compute vs charged timing; not a provisioned universal view | Billing scope/schema/transaction completion/shared policy |

Compare explainable allocation and close ownership, not incomparable meter quantities or customer billing authority inferred from native cost fields.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month; N active chargeback tenants with matched scope/currency/prices/review/protection/close SLO. A native detail plus controlled manual close; B governed ledger. Independent of the fixed local invoice teaching sample; not vendor prices.

`A = 1800 + volume × 180; B = 7800 + volume × 60`

| Active chargeback tenants/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 3,600 | 8,400 |
| 50 | 10,800 | 10,800 |
| 200 | 37,800 | 19,800 |

Synthetic allocation implementation crossover: **50** active chargeback tenants/month. 50 tenants follows only the explicit budget lines, not vendor rates, invoice value or an inevitable automation threshold.

Local signed-cent example preserves correction/unmapped/unpriced states and must remain review. No native billing parser, contract/tax verification, account queries, Preview enablement or charging. JOBS is indexed official evidence; relevant P5 sections fully read.

### Local synthetic reconciliation / 本地合成对账

Local synthetic integer-cent ledger, not a cloud invoice: invoice $1,000, assigned $750, residual $250 (unclassified, not automatically idle), known unmapped $50; unpriced rows 1, unmapped rows 1. Status: review. No identity verification, taxes or native high-precision billing conversion.

| Record / 记录 | Mapped tenant / 租户映射 | Signed USD / 有符号金额 |
| --- | --- | --- |
| a-compute | tenant-a | 500 |
| a-correction | tenant-a | -100 |
| b-compute | tenant-b | 350 |
| unmapped-cost | unmapped / 未映射 | 50 |
| unpriced-usage | tenant-b | unpriced / 未定价 |

| Tenant / 租户 | Known assigned USD / 已知归属 |
| --- | --- |
| tenant-a | 400 |
| tenant-b | 350 |


## 🛠️ Presales and production checklist

- [ ] Match invoice period/currency/services/price basis/scope
- [ ] Define native grain and cost-to-usage cardinality
- [ ] Preserve signed corrections/add-ons/late periods
- [ ] Never silently zero-fill list-only/unpriced/unmapped
- [ ] Separate projects/service identities from trusted application tenants
- [ ] Explain and approve shared/idle/unknown/scope residuals
- [ ] Do not expose raw contracts or other tenants through agents
- [ ] Separate residual review, showback approval and charging contracts

### Daily capability radar (verified vs unverified)

Databricks cost system table Beta now provides list/effective costs, add-ons and independent repricing, not just usage multiplied by public list price. [P4] BigQuery billed attribution Preview can shift actual compute to consumption projects with same-account/admin-residual/storage conditions; default information remains non-chargeable. [P5] Neither capability was enabled or queried.

### Sources / 来源

- **[P1] [Fabric capacity metrics app](https://learn.microsoft.com/en-us/fabric/enterprise/metrics-app)** — The default 3.0 report and redesigned Preview report differ. Capacity/operation metrics, including distinct on-demand/AI categories, are not automatically a customer-dollar invoice or a complete billing-period ledger. No app or billing data was accessed.; accessed 2026-12-23.
- **[P2] [Snowflake QUERY_ATTRIBUTION_HISTORY](https://docs.snowflake.com/en/sql-reference/account-usage/query_attribution_history)** — Query compute attribution excludes idle warehouse time and other service/storage/transfer/AI costs; query acceleration is separate. This view does not cover Adaptive Warehouse jobs: the documented QUERY_METERING_HISTORY path must be considered instead. Field-specific null semantics and freshness matter.; accessed 2026-12-23.
- **[P3] [Databricks billable usage system table](https://docs.databricks.com/aws/en/admin/system-tables/billing)** — Usage has units, SKU, available metadata/tags and ORIGINAL/RETRACTION/RESTATEMENT records. Preserve corrections and qualify populated fields rather than assuming every principal/job supplies a customer tenant.; accessed 2026-12-23.
- **[P4] [Databricks billing cost system table Beta](https://docs.databricks.com/aws/en/admin/system-tables/cost)** — Beta cost table includes list/effective costs and add-on rows; join related_usage_record_id to usage.record_id with one-to-many awareness. Corrections can reprice cost without a matching usage correction. Azure usage/reseller list-only records can have null effective_cost. It excludes credits, support, commitment amortization, taxes and other invoice adjustments, so totals do not match an invoice. No Preview was enabled.; accessed 2026-12-23.
- **[P5] [BigQuery reservation monitoring and billed attribution Preview](https://docs.cloud.google.com/bigquery/docs/reservations-monitoring)** — Default informational Analysis Slots Attribution is non-chargeable while compute is billed centrally. Opt-in billed cost attribution is Preview with same-billing-account and allocation rules; unused capacity can remain with administration, storage remains with dataset projects. Full relevant sections were retrieved; nothing enabled.; accessed 2026-12-23.
- **[P6] [Amazon Redshift SYS_SERVERLESS_USAGE](https://docs.aws.amazon.com/redshift/latest/dg/SYS_SERVERLESS_USAGE.html)** — Serverless scope only. compute_seconds and charged_seconds differ; charged values are finalized after transactions and can be zero while work is still active. Query/runtime observations are not complete invoices.; accessed 2026-12-23.
- **[P7] [AWS Data Exports overview](https://docs.aws.amazon.com/cur/latest/userguide/what-is-data-exports.html)** — CUR 2.0 is a detailed billing-export option, distinct from legacy CUR and other supported export formats. No billing export, account access or customer cost data was created or retrieved.; accessed 2026-12-23.
- **[P8] [BigQuery JOBS view](https://docs.cloud.google.com/bigquery/docs/information-schema-jobs)** — Official indexed examples expose billed bytes and slot time and exclude parent SCRIPT records in usage sums. Direct retrieval failed. No third-party rate formula or public price is used; capacity billing is grounded in the fully read monitoring page P5.; accessed 2026-12-23.

> SaaS FinOps/tenant allocation architecture and local synthetic arithmetic, not financial records, supplier invoice certification, charging authority or cloud/model benchmark. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
