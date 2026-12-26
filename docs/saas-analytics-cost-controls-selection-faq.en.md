# SaaS analytics cost FAQ: attribution, budget alerts, compute limits and business SLAs are four contracts

> [中文](saas-analytics-cost-controls-selection-faq.md) · [H5](enterprise-data-ai-20261226/saas-analytics-cost-controls/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/saas-analytics-cost-controls/cards.en.html)
> Embedded BI and Data Agent operating controls with synthetic support budgets. No real tenant bills, cloud usage, SQL, control actions or measured savings. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Separate tenant identity and attribution.** Query tags, owners and billing metadata support showback, not data isolation or customer invoices.
- **Shared capacity is not a tenant currency cap.** Fabric smoothing, Databricks policies, Snowflake monitors, BigQuery quotas and AWS RPUs have different scopes. [A1–A12]
- **List prices are not final bills.** Reconcile periods, discounts, adjustments, idle/shared resources and every service category.
- **Pausing and rejection have business costs.** Qualify queries, refreshes, licensing, retries and SLAs before control actions.
- **Keep unknown quotes and unallocated costs visible.** Partial query costs and synthetic crossovers cannot rank complete platform bills.

## 🎯 Customer and architect Q&A

### Q1: What must a SaaS analytics cost contract define?

Define tenants, projects, workloads, request/refresh/export/AI identities, trusted attribution keys, billing periods, currencies, SLA owners and action authority. The control plane governs quotes, budgets, queues, quotas, compute settings and approval. The data plane executes authorized work with current tenant rights. Tags do not replace identity or RLS. Keep idle/shared costs, missing tags and unallocated categories explicit. Attribution, alerts, rejection and suspension are separate controls.

### Q2: Can Fabric smoothing and scaling enforce a tenant spending cap?

CU seconds measure capacity consumption, not dollars or tenant invoices. Smoothing, carryforward, consuming-capacity throttling and separately billed on-demand categories differ. Pausing produces a billing event and can make content unavailable. [A1] PAYG resizing, reserved bills, the F256/F512 interruption boundary and licensing delays need separate qualification. [A2] Use workload isolation, schedules and approved runbooks. Utilization or a successful pause is not measured savings.

### Q3: What do Databricks policies actually control?

Public-preview usage policies add billing tags; defaults, existing assets, future runs, job/pipeline inheritance and classic compute coverage differ. [A3][A4] Beta rate limits constrain selected autoscaling, while private-preview compute policies currently govern Lakebase configuration and permissions. Tightening settings does not automatically resize existing resources, and default policies remain relevant. Data privileges are separate. [A5] Usage and dated list prices estimate costs, not negotiated invoices or all cloud charges; the cost table is Beta. [A6]

### Q4: What do Snowflake attribution and monitors omit?

Object and query tags attribute work, not data rights. [A7] Query attribution has lag, weighted compute allocation, special treatment of short queries and adaptive warehouses, and excludes idle and other service categories. [A8] Approve idle allocation and retain residuals. Resource monitors cover warehouse-related scope, not all serverless and AI spending. Notify, suspend and immediate cancellation have different effects; cloud-service adjustments also differ from monitor counters. Budgets are separate. [A9]

### Q5: Are BigQuery and Redshift maximum-spend controls equivalent?

BigQuery maximum bytes billed uses pre-execution estimates for on-demand queries; clustered upper bounds can reject otherwise affordable queries. Daily processed-byte quotas are not all-service dollar caps. Baseline/autoscaled/borrowed slots, commitments and billing differ. [A10][A11] Google evidence here is indexed only. Redshift workgroup versus express capacity, base/max RPUs, RPU-hour limits, regions, storage requirements and slider behavior have separate scope. Capacity changes can cancel queries. [A12] None implies a complete tenant or AWS invoice ceiling.

### Q6: What should the PoC and TCO verify?

Test tenant rights, trusted/missing tags, workload classification, delayed/corrected usage, price-period joins, contracts, currencies, idle allocation, residuals, control scope, rejection and SLA impact. No native costs, savings, P95 or tenant invoices were measured. Azure pricing-tool discovery did not execute a SKU price query. Synthetic A7600+60N and B23200+8N cross at 300 thousand support units and USD25600 each, not native rates or caps. Include compute, storage, ingestion, network, BI, AI, operations, migration and overlap.

## 🧭 Architecture, decision tree and sequence

Tenant rights → controlled work → usage/tags → full costs/allocation → scoped controls → approved actions. Identity, attribution, alerts, caps, invoices and SLAs differ.

```mermaid
flowchart TD
 A[SaaS analytics cost] --> I[Tenant rights/workload/SLA]
 I --> U[Usage/full price/idle/residual]
 U --> C{Control purpose?}
 C -->|Attribution| T[Trusted tags/showback]
 C -->|Awareness| B[Budgets/alerts]
 C -->|Limits| L[Native quota/rate/config]
 T --> V[Reconciliation/scope/rights]
 B --> V
 L --> V
 V --> Q{Full costs/SLA/actions qualified?}
 Q -->|No| H[HOLD no guesses]
 Q -->|Yes| R[Approved operation]
```

```mermaid
flowchart LR
 I[Trusted tenant identity] --> Q[Controlled queries/AI]
 P[Data RLS/CLS] -.-> Q
 Q --> U[Usage/time/tags]
 U --> C[Quotes/contracts/reconciliation]
 C --> B[Budgets/config/scope]
 S[SLA/approval/audit] -.-> B
 B --> R[Approved runbook]
 R -.-> Q
```

```mermaid
sequenceDiagram
 participant T as Tenant
 participant Q as Engine
 participant C as Cost service
 participant O as Owner
 T->>Q: Identity/scoped request
 Q-->>C: Usage/tags/errors
 C->>O: Full cost/residual/evidence
 O-->>C: Approved action/HOLD
 Note over T,O: Tags are not identity; alerts are not all-bill caps
```

![SaaS analytics: attribution, budgets, compute and SLAs](enterprise-data-ai-20261226/saas-analytics-cost-controls/architecture.en.svg)

**Tenant rights, attribution, native controls, full invoices and business SLAs are distinct contracts.**

## 📊 Platform and architecture decision matrix

| Platform | Attribution | Control scope | Gaps/impact | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [A1][A2] | Workload/CU/time | Capacity/on-demand | Carryforward/resize | Consumer/SLA/bill | CU/BI/AI/network |
| Databricks [A3–A6] | Usage/identity/tags | Budget/rate/config | Preview/default/assets | Dated price/full cost | DBU/VM/AI/ops |
| Snowflake [A7–A9] | Query/object/meter | Monitor/budget | Idle/lag/AI/adaptive | Scope/allocation | Credits/all services |
| Google [A10][A11] | Bytes/slots/jobs | Quotas/reservations | Estimates/commitments | Modes/SLA/full bill | Query/store/AI |
| AWS [A12] | RPU hours/other | Workgroup/limits | Express/regions/cancel | Scope/slider/SLA | RPU/store/AI |

Not equivalent-compute or hard-cap rankings. Showback, alerts, rates, settings and all-service invoices differ.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N thousand tenant-workload support units. A7600+60N/B23200+8N cross at 300/25600 each, not native rates, caps or ROI.

`A = 7600 + volume × 60; B = 23200 + volume × 8`

| Thousand tenant-workload support units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 13,600 | 24,000 |
| 300 | 25,600 | 25,600 |
| 1,000 | 67,600 | 31,200 |

Synthetic SaaS operating-support crossover: **300** thousand tenant-workload support units. 300 does not prove savings, invoices, budgets or SLAs.

No tenant bills, usage, prices, SQL or cloud controls measured. Costs, rights, scope, SLAs and action approval require PoCs.


## 🛠️ Presales and production checklist

- [ ] Separate identity/RLS and tags
- [ ] Workload/period/currency/SLA
- [ ] Usage/product/dated prices
- [ ] Complete idle/AI/network/license costs
- [ ] Corrections/missing/residuals
- [ ] Separate alerts/rates/config/caps
- [ ] Preview/default/existing assets
- [ ] Reject/pause/resize impacts
- [ ] Full quotes/migration/overlap
- [ ] Approved actions/audit/no unknown zero

### Daily capability radar (verified vs unverified)

Fresh December16 Fabric and December23 Databricks controls, Snowflake attribution and AWS workgroup contracts. [A1–A12] Google indexed evidence and unknown quotes remain explicit; no day-launch or cost benchmark claims.

### Sources / 来源

- **[A1] [Fabric throttling and smoothing](https://learn.microsoft.com/en-us/fabric/enterprise/throttling)** — FreshDecember16capacity/consumerthrottle/smoothing/overage/carryforward/on-demandcategoriesseparate/pausebilling;notinvoice/savings/tenantcap.; accessed 2026-12-27.
- **[A2] [Fabric capacity scaling](https://learn.microsoft.com/en-us/fabric/enterprise/scale-capacity)** — FreshDecember16PAYGhours/reservations/resizeF256F512jobs/licensingdelay/RBAC;notinstantnoserviceimpactorreservedbillreduction.; accessed 2026-12-27.
- **[A3] [Databricks cost management](https://docs.databricks.com/aws/en/admin/usage/)** — FreshDecember23billingmetadata/tags/usagepolicyPublicPreview/rateBeta/timeout/budgets;rate/budgetnotuniversalhardcurrencycap.; accessed 2026-12-27.
- **[A4] [Databricks usage policies](https://docs.databricks.com/aws/en/admin/usage/budget-policies)** — FreshDecember23tagging/permissions/alphabeticaldefault/futureruns/existingnotauto/pipelinesnotinheritjobs/classicnotcovered;notcostlimit.; accessed 2026-12-27.
- **[A5] [Databricks compute policies](https://docs.databricks.com/aws/en/admin/compute-policies/serverless)** — FreshPrivatePreviewLakebase/configpermissions/limits/defaultpolicy/existingunchanged/databasesrolesseparate;notallserverlessGA/widebudget.; accessed 2026-12-27.
- **[A6] [Databricks billing system tables](https://docs.databricks.com/aws/en/admin/usage/system-tables)** — FreshDecember23resource/identity/tags/product/datedlistprices/costBeta;usage/listprice notcontractinvoice/fullcloudcost.; accessed 2026-12-27.
- **[A7] [Snowflake attribution](https://docs.snowflake.com/en/user-guide/cost-attributing)** — Freshobject/querytags/accountvsorg/queryattribution/idleallocationseparate;querytagnotdataidentityorallbilledcost.; accessed 2026-12-27.
- **[A8] [Query attribution history](https://docs.snowflake.com/en/sql-reference/account-usage/query_attribution_history)** — Fresh8hlag/365days/weightedcompute/gaps/nocoldidle/storage/network/cloudserverlessAI/short<=100msomitted/adaptiveusesothermetering;notpertenantinvoice.; accessed 2026-12-27.
- **[A9] [Snowflake resource monitors](https://docs.snowflake.com/en/user-guide/resource-monitors)** — Freshwarehouseonly/noserverlessAI/budgetseparate/notify-suspendvsimmediate-cancel/cloudadjust/roles;notallbillhardcap.; accessed 2026-12-27.
- **[A10] [BigQuery cost controls](https://docs.cloud.google.com/bigquery/docs/best-practices-costs)** — Officialindexedfreshmaxbytes/on-demand/preflightupperbound/customquotas/slotsbilling/minscale;fullTLSfailed/nopricesverified.; accessed 2026-12-27.
- **[A11] [BigQuery slots](https://docs.cloud.google.com/bigquery/docs/slots)** — Officialindexedfreshbaseline/autoscale/idleborrowing/commitments/expirationtoPAYG;fullpageunverified,nottenantcurrencyhardcap.; accessed 2026-12-27.
- **[A12] [Redshift Serverless capacity](https://docs.aws.amazon.com/redshift/latest/mgmt/serverless-capacity.html)** — Freshworkgroupvsexpress/base/max/RPUhours/regions/storagecapacitylimits/querycancellation/sliderlearning;scope-specificcontrolsnotallAWSinvoice.; accessed 2026-12-27.

> For SaaS architecture, FinOps, Data, BI, AI and identity teams. Public contracts and synthetic budgets; no bills or automatic suspension. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
