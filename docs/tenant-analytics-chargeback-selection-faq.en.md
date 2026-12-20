# Tenant analytics FinOps FAQ: query attribution is not a customer invoice; budget alerts are not total-bill caps

> [中文](tenant-analytics-chargeback-selection-faq.md) · [H5](enterprise-data-ai-20261220/tenant-analytics-chargeback/workbench.en.html) · [7-Card](enterprise-data-ai-20261220/tenant-analytics-chargeback/cards.en.html)
> Synthetic SaaS architecture/integer-cent ledger; no real customer invoices, cloud usage reads or billing changes. Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric** reuses embedded BI capacity and application traces, not customer invoices. Metrics and separately billed on-demand Preview categories have different scopes/cap behavior.[F1][F2]
- **Databricks** usage/cost Beta tables connect resources/SKUs/tags, but add-ons/corrections are one-to-many, Azure/reseller effective costs can be null and totals exclude invoice adjustments.[F3][F4]
- **Snowflake / BigQuery** query credits/bytes/slot-ms aid analysis, not complete cash bills. Idle/AI/discounts/unknowns and project-attribution Preview remain separate.[F5][F6][F7][F8][F9]
- **AWS** workgroups support server-side routing; per-query cancellation differs from aggregate alerts and can charge. DuckDB Preview and engine3 use different models.[F10][F11][F12]
- **Common rule**: server-bind tenant/request/query/price scope, keep signed adjustments/unknown prices/unmapped rows and never automatically label residuals idle.

## 🎯 Customer and architect Q&A

### Q1: Showback or commercial chargeback?

Showback explains usage; chargeback needs disputable/reconcilable commercial rules. Define contracts/period/timezone/currency/compute-storage-AI-network/fixed allocation before shared/dedicated routing. Platform invoices, product COGS and customer prices are different ledgers; low CU/credits do not directly determine ARPU.

### Q2: How map requests to tenants?

Authorized server identity/contracts determine tenant. Link request/trace/query-job IDs to resources/usage/effective prices. Editable client tags and shared principals/warehouse owners do not prove commercial responsibility or access. Missing mappings stay reviewable, not a default tenant.[F3][F7][F10]

### Q3: Why not multiply Fabric metrics by one rate?

CU/resource use, capacity prices and on-demand meters differ. Metrics v3 has a GA default plus Preview redesign; AI Functions taxonomy is not customer identity/cash. Enabled categories bill outside shared CUs; five-minute/in-progress exceptions allow overshoot. Never double-apply included meter multipliers.[F1][F2]

### Q4: Is the cost table the final Databricks invoice?

No. Join cost/add-ons/corrections by related_usage_record_id, retain signed retractions and don't assume one row per usage. Azure/reseller effective amounts can be null; list estimates remain labeled. SUM can cover only known subsets. Credits/support/amortization/taxes are excluded; Beta/original-record timing differs.[F3][F4]

### Q5: How estimate Snowflake idle correctly?

Query attribution excludes idle/AI/tokens/storage/transfer and has short-query/Adaptive gaps. Metering fields differ in latency/adjustments; align scope/UTC/complete windows before idle estimates. Whole USD invoice minus query subtotal is not idle, and missing queries are not automatically free.[F5][F6]

### Q6: Does zero spend in a BigQuery query project mean free?

Default slot attribution is informational; capacity charges remain in admin projects. Billed attribution is Preview, same-billing-account only, with unused baseline retained centrally. Slot-ms is not cash; RLS bytes/stages can be empty and dry runs0. On-demand byte controls differ from capacity settings and total-SKU invoices.[F7][F8][F9]

### Q7: Should online admission wait for billing data?

Delayed meters reconcile, not independently control bursts. Applications enforce contract-based tenant rate/queue/scope/resource limits alongside applicable quotas. Fabric limits overshoot; Athena canceled queries can charge, aggregate alerts don't stop; BigQuery byte caps are not total-SKU cash caps. Alarms/automatic shutdown need separate authorization; none configured.[F2][F8][F11]

### Q8: What does the local example prove?

Explicit synthetic USD integer-cent records preserve refunds/unpriced null/unmapped tenants and derive assigned/unmapped/unclassified residuals. Duplicate IDs/missing amounts/unsafe integers fail; overassignment stays reviewable, not clamped. Arithmetic only, not identity/contracts/taxes/native high-precision conversion. Never force raw provider microcharges to cents per row.

### Q9: How compare shared/dedicated TCO?

Match customers/bursts/concurrency/query complexity/peaks/SLA/isolation. Shared pools lower baseline but need noisy-neighbor control/trusted allocation; dedicated resources ease ownership but incur idle/operations. Include storage/AI tokens/egress/prices/discounts/corrections/residuals/people. CU/DBU/credit/slot-ms/TB/DPU aren't equivalent compute.

## 🧭 Architecture, decision tree and sequence

Trusted tenant/contract admission precedes SQL/BI/AI execution. Platform meters and traces feed a separate versioned ledger, reconcile scoped prices/periods/unknowns, and only then inform approved commercial billing.

```mermaid
flowchart TD
 A[SaaS analytics cost] --> B{Existing estate?}
 B -->|Embedded Microsoft BI| F[Capacity/application ledger]
 B -->|Databricks| D[Usage/cost Beta linkage]
 B -->|SQL warehouse| S[Snowflake credits / BigQuery jobs]
 B -->|AWS| W[Athena workgroup/engine]
 F --> C[Trusted tenant/query/price/period scope]
 D --> C
 S --> C
 W --> C
 C --> R[Signed adjustments/unpriced/unmapped/residual]
 R --> H[Showback / approved commercial billing]
 A --> P[Admission separate from delayed meters]
```

```mermaid
flowchart LR
 U[Authorized request] --> A[Tenant/contract/purpose admission]
 A --> R[Shared/dedicated routing]
 R --> Q[SQL/BI/AI execution]
 Q --> T[Request-query trace]
 Q --> M[Platform meter/history]
 T --> L[Trusted mapping ledger]
 M --> L
 P[Prices/discounts/corrections/period] --> L
 L --> C[Assigned/unpriced/unmapped/residual]
 C --> H[Billing owner approval]
 C --> S[Internal showback]
 A --> B[Rate/queue/applicable resource quotas]
```

```mermaid
sequenceDiagram
 participant A as Admission
 participant Q as Execution
 participant M as Meter
 participant L as Ledger
 participant H as Billing
 A->>Q: Trusted tenant/request/resource limits
 Q-->>L: Query/job ID state trace
 M-->>L: Delayed usage/prices/signed corrections
 L->>L: Verify scope/period/unknown records
 L-->>H: Assigned plus review items, not auto-invoice
 Note over A,L: Online admission cannot wait only for billing
```

![Tenant FinOps separates admission, usage, reconciliation and commercial billing](enterprise-data-ai-20261220/tenant-analytics-chargeback/architecture.en.svg)

**Usage is not customer pricing; residuals aren't idle proof, unknown prices aren't zero, and alerts don't create total-bill caps.**

## 📊 Platform and architecture decision matrix

| Platform/architecture | Buyer/attribution entry | Billing/coverage limits | Build/operate cost | TCO/admission limits |
| --- | --- | --- | --- | --- |
| Fabric [F1][F2] | Embedded shared capacity/trace | CU/shared/on-demand differ; Preview/in-progress exceptions | Map resources/operations to app tenant | Capacity/categories/storage/AI/network, no total cap |
| Databricks [F3][F4] | Usage/cost Beta/resources/tags | Add-ons/corrections/nulls, not final invoice | Joins/effective prices/delays/trusted mappings | DBU/product meters/discounts/corrections/unmapped |
| Snowflake [F5][F6] | Query attribution/warehouse meters | Idle/AI/short queries/Adaptive/delays | App trace/tags/meter/daily bill scope | Credits not full cash; unknown/residual separate |
| BigQuery [F7][F8][F9] | Jobs/reservations/project attribution | RLS missing metrics, slot-ms not cash; Preview | Project-tenant/admin residual/price/period | Scan/capacity differ; byte quotas not all-SKU cap |
| Athena [F10][F11][F12] | Workgroup/IAM/tags/query metrics | Cancel can charge; aggregate alerts don't stop; engine differs | Server config/trace/Cost Usage linkage | Scan/DPU/reservation plus S3/Glue/network |

Match scope/timezone/period/currency/contracts. Tenant bindings, usage interpretation, actual platform bills and commercial pricing need separate acceptance.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A shared versus B dedicated optimized path, thousand requests/month, identical authorization/admission/SLA. Not provider prices, actual ARPU or isolation proof; independent synthetic ledger included.

`A = 1500 + volume × 8; B = 4500 + volume × 2`

| Thousand analytics requests/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 2,300 | 4,700 |
| 500 | 5,500 | 5,500 |
| 2,000 | 17,500 | 8,500 |

Synthetic shared/dedicated crossover: **500** thousand analytics requests/month. Add idle/storage/AI/network/unmapped/reconciliation; not customer margin or hard-cash-cap proof.

PoC targets, not measurements: trusted request-query mappings/signed corrections/duplicates/null prices/meter timing/scope/currency/period/residual/burst admission. Local cents only, no real bills/charges/limit changes.

### Local synthetic reconciliation / 本地合成对账

Local synthetic integer-cent ledger, not a cloud invoice: invoice $1,000, assigned $750, residual $250 (unclassified, not automatically idle), known unmapped $50; unpriced rows 1, unmapped rows 1. Status: review. No identity verification, taxes or native high-precision billing conversion.

| Record / 记录 | Mapped tenant / 租户映射 | Signed USD / 有符号金额 |
| --- | --- | --- |
| a-charge | tenant-a | 500 |
| a-adjustment | tenant-a | -100 |
| b-charge | tenant-b | 350 |
| unmapped-charge | unmapped / 未映射 | 50 |
| unpriced | tenant-b | unpriced / 未定价 |

| Tenant / 租户 | Known assigned USD / 已知归属 |
| --- | --- |
| tenant-a | 400 |
| tenant-b | 350 |


## 🛠️ Presales and production checklist

- [ ] Separate showback/platform invoice/customer contract price
- [ ] Server-bind tenant/request/query, not client tags
- [ ] Align meter/SKU/region/effective price/period
- [ ] Keep signed corrections/add-ons, never drop negatives
- [ ] Separate null price/identity from known zero
- [ ] Review residual scope, not automatic idle/customer assignment
- [ ] Separate online queues/quotas/budget alarms
- [ ] Budget storage/AI/network/operations and approve commercial bills

### Daily capability radar (verified vs unverified)

Verified cost visibility: Fabric Dec16 metrics v3 GA default/Preview and AI Functions taxonomy; Databricks cost table Beta with Azure/reseller null effective amounts; BigQuery billed project attribution Preview with same-account/admin-unused limits; Athena DuckDB SQL Preview uses compute, not engine3 scan pricing. No same-day GA or real customer invoice claimed.[F1][F4][F9][F12]

### Sources / 来源

- **[F1] [Fabric Capacity Metrics app](https://learn.microsoft.com/en-us/fabric/enterprise/metrics-app)** — Dec 16: v3 default GA report plus separate Preview report; capacity/workspace/item/operation usage, AI Functions taxonomy, not end-customer invoices.; accessed 2026-12-21.
- **[F2] [Fabric on-demand billing](https://learn.microsoft.com/en-us/fabric/enterprise/on-demand-billing)** — Preview, category meters outside shared capacity; five-minute rolling evaluations/in-progress exceptions mean spend limit is not hard billing cap.; accessed 2026-12-21.
- **[F3] [Databricks billable usage](https://docs.databricks.com/aws/en/admin/system-tables/billing)** — Dec 18: original rows typically within12h, corrections differ; nullable product-specific metadata, identity not end-customer tenant proof.; accessed 2026-12-21.
- **[F4] [Databricks cost table](https://docs.databricks.com/aws/en/admin/system-tables/cost)** — Beta: cost rows/add-ons/corrections join related_usage_record_id; effective_cost can be null for Azure/reseller; invoice-level adjustments excluded.; accessed 2026-12-21.
- **[F5] [Snowflake query attribution](https://docs.snowflake.com/en/sql-reference/account-usage/query_attribution_history)** — Up to8h; excludes idle, several charge types and short queries; Adaptive Warehouses use a different view. Credits are not a complete monetary invoice.; accessed 2026-12-21.
- **[F6] [Snowflake warehouse metering](https://docs.snowflake.com/en/sql-reference/account-usage/warehouse_metering_history)** — Compute/cloud-services/query-attribution timing and adjustments differ; some columns null for Adaptive Warehouses; aligned scope needed for idle estimates.; accessed 2026-12-21.
- **[F7] [BigQuery JOBS metadata](https://docs.cloud.google.com/bigquery/docs/information-schema-jobs)** — Bytes billed versus slot-ms, script parent/child IDs; RLS query bytes/stages can be empty, not free workload proof.; accessed 2026-12-21.
- **[F8] [BigQuery cost controls](https://docs.cloud.google.com/bigquery/docs/best-practices-costs)** — On-demand daily quotas/maximum bytes differ from capacity billing; RLS dry runs return0 bytes; exact per-query capacity cost cannot be predicted.; accessed 2026-12-21.
- **[F9] [BigQuery reservation attribution](https://docs.cloud.google.com/bigquery/docs/reservations-monitoring)** — Default informational slot attribution does not shift bill; billed project attribution Preview requires same billing account, retains unused baseline/admin charges.; accessed 2026-12-21.
- **[F10] [Athena workgroups](https://docs.aws.amazon.com/athena/latest/ug/workgroups-manage-queries-control-costs.html)** — Separate IAM/workload/configuration/metrics/tags; server-side workgroup settings can override clients.; accessed 2026-12-21.
- **[F11] [Athena data usage controls](https://docs.aws.amazon.com/athena/latest/ug/workgroups-setting-control-limits-cloudwatch.html)** — Per-query threshold cancels and may charge; aggregate workgroup alert does not automatically cancel; no actual alarms configured.; accessed 2026-12-21.
- **[F12] [Athena pricing](https://aws.amazon.com/athena/pricing/)** — DuckDB engine Preview bills compute, engine3 scan/capacity models differ; canceled scans/S3/Glue/egress costs remain, vendor examples not reproduced.; accessed 2026-12-21.

> SaaS analytics/commercial billing architecture; all monetary examples synthetic, not real customer invoices or tax/accounting advice. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
