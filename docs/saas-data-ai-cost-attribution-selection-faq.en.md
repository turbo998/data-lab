# SaaS Data+AI cost FAQ: resource usage, tenant attribution and customer invoices are different records

> [中文](saas-data-ai-cost-attribution-selection-faq.md) · [H5](enterprise-data-ai-20261225/saas-data-ai-cost-attribution/workbench.en.html) · [7-Card](enterprise-data-ai-20261225/saas-data-ai-cost-attribution/cards.en.html)
> SaaS FinOps reference/local synthetic integer-cent ledger.No real usage/invoices or billing.USD 100 is a teaching input, not native high-precision conversion or cloud invoice. Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Use trusted application tenant/request/query/job context, not client tags alone**: resources/users/workspaces aren't SaaS tenants and attribution metadata isn't RLS/billing authority.
- **Reconcile usage, list/effective cost and invoices separately**: units/price time, add-ons, corrections, taxes/network/storage/shared scope do not automatically merge;null isn't zero. [B1–B8]
- **Synthetic USD 100 has45assigned,55residual,15known-unmapped andoneunpriced**:retainrefund-5, tenant-a25, tenant-bknown20.Residual isn't automatically idle/customer fees.
- **Native grain/delay differs**: CU/DBU/credits/bytes/slots/RPUs aren't equivalent currency and query attribution excludes whole-invoice scope. [B1–B8]
- **Start with reviewed showback/disputes before contractual chargeback**: retain scope/rules/shared/unknown pools;Agents do not guess unclassified bills or invoice customers.

## 🎯 Customer and architect Q&A

### Q1: Can query tags alone identify each SaaS customer's cost?

Generate tenant/request/job/query mappings server-side from verified identity/business context, and retain traces/rules across retries, async jobs and pools.Client tags are not identity or customer ownership.User/serviceprincipal/workspace/warehouse aren't tenants.Govern opaque mappings without personal/sensitive global tags/logs.Separate attribution, current tenant access and contractual billing authority.

### Q2: Why does a synthetic USD 100 invoice have45assigned and55residual, not55idle?

Tenant-a30, tenant-b20 andtenant-a refund-5 total45assigned;100-45=55.There is15known-unmapped andone tenant-b amount=null;knownnettenant-a25/tenant-b20.Refunds remain signed, unknown prices aren't zero.Residual can contain unmapped/unpriced, scope, tax/discount/period/missing records, not certified idle.This is prepared integer-cent teaching data, not native decimal usage, prices, invoices or verified identities.

### Q3: How do Fabric/Databricks metadata help and where can they duplicate/miss?

Fabric Metrics show item/workspace/user/operations/CU-time over14 days;averages exclude paused/unreported periods, carryforward/billed overage differ, not tenant invoices. [B1] Databricks usage has IDs/SKUs/units/metadata/tags/identities/correction types;ORIGINAL typically12 hours. [B2] BetaCost Table joins related_usage_record_id to usage.record_id, with several usage/add-on/correction rows;list/effective differ and effective cannull. [B3] Avoid multiplying usage with one-to-many joins or zero-filling unpriced/unmatured periods.

### Q4: Why not invoice customers from summed Snowflake/BigQuery/Redshift queries?

Snowflake weights query compute, including some intra-minute gaps butnot allidle, storage/transfer/cloudservices/serverless/AI.Short/Adaptive queries have separate scope andup8hdelay. [B4] Tags assist attribution, not tenant/invoice certification. [B5] BigQuery regionjobs can double-count SCRIPTparents/children andbytes don't determineSKU;search-only evidence, no costingrun. [B6] RedshiftRPU summaries can showzerocharged seconds before transactionend;querysuccess isn'tcommit.Regularusers seeownqueries, not fullaccount invoices. [B7][B8]

### Q5: How should shared capacity, idle, AI and operations be shown fairly?

Separate exclusive/shared/unmapped/unpriced pools and choose explainable approved allocation rules, not business decisions disguised as platform facts.Querycompute, AI/tokens/answers, BI sessions, storage, network, refresh/SRE differ.Retain units/price periods, versions, replay evidence;test retries/refunds/cache, parent-child/corrections/async ownership.Unknown pools remain review.Agents explain approved showback/provenance, not guessed tenants or billing.

### Q6: What belongs in production/TCO selection?

Choose existing platforms/trusted mappings/native grain, delays/retention/access andpricing contracts, not bare CU/DBU/credit/RPU comparisons.Dedicated deployments simplify attribution with higherfixedcost;shared adds policy/audit/disputes without sacrificing isolation.PoC signed/unmapped/unpriced/corrections/period/timezones/visibility/shared pools/invoice residuals, null prices stayunknown.The200-tenant crossover is synthetic support;quote query/BI/AI/storage/network/operations/migration separately.

## 🧭 Architecture, decision tree and sequence

Trusted SaaS identity/request mapping differs from native usage/cost. Normalize units/corrections,illustrate signed attribution/residual review,then approved showback;billing and RLS remain separate.

```mermaid
flowchart TD
 A[SaaS DataAI cost attribution] --> B[Trustedtenant/request/query/job map]
 B --> C[Nativeunit scope delay]
 C --> P{Price/period/corrections complete?}
 P -->|No| U[Unpriced/unmatured reviewpool]
 P -->|Yes| S[Signedknowncost/trustedmapping]
 U --> R[Invoice/shared/unmapped residual]
 S --> R
 R --> V{Residual/identity/contract reviewed?}
 V -->|No| H[Review;noguessedidle/customerfees]
 V -->|Yes| K[Approvedshowback/version]
 K --> X[Independentchargeback/invoiceapproval]
```

```mermaid
flowchart LR
 I[Verified SaaSidentity/request] --> M[Tenantquery/job mapping]
 U[Nativeusage/cost] --> N[Unitspricesperiodcorrections]
 M --> A[Signedallocation/sharedpolicy]
 N --> A
 A --> R[Unknown/unmapped/invoiceresidual review]
 R --> S[Approvedshowback/provenance]
 S --> B[BI/Agent explanations]
 B --> C[Authorizedbilling service]
 P[Currenttenantaccess/privacy/audit] -.-> M
 P -.-> S
```

```mermaid
sequenceDiagram
 participant A as SaaS app
 participant P as Data platform
 participant F as FinOps normalizer
 participant R as Billing reviewer
 participant U as Tenant reader
 A->>P: Verifiedcontext/opaquequery mapping
 P-->>F: Usagecostunitcorrection undernative timing
 F-->>R: Signedallocation/unknown/residual
 R-->>U: Approvedshowback orreview
 U->>R: Dispute/contractualbilling request
 Note over A,U: Tagsaren'tidentity;residualisn'tidle;showbackisn'tbillingauthority
```

![SaaS costs: trusted mapping→usage/price→allocation→review](enterprise-data-ai-20261225/saas-data-ai-cost-attribution/architecture.en.svg)

**Units/prices/invoices, trusted tenants, shared policies and billing authority differ.Retain unknown, signed and residual values.**

## 📊 Platform and architecture decision matrix

| Platform | Native grain | Price/invoice boundary | Mapping/access | PoC/delay | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [B1] | CUtime/items/workspaces/users | Carryforward/billed overage;nottenantinvoice | Trustedapptrace/currentreads | 14days/missing/paused/background | Capacity/BI/AI/storage/network/support |
| Databricks [B2][B3] | Usageunits/CostBeta | Manycost/add-on/corrections;effectiveNULL | Recordjoins/tags/identity | Original12h/partialviews/duplicatejoins | DBU/VM/add-ons/AI/network/support |
| Snowflake [B4][B5] | Tags/querycredits | Excludedidle/AI/storage/network | Querytagsnotidentity/rolevisibility | 8h/short/Adaptive/parent | Credits/AI/storage/shared/SRE |
| BigQuery [B6] | Regionjobs/bytes/slots/labels | SCRIPTduplicates/SKUunknown | Trustedrequest/labels/currentreads | Region/parent/partial/cache/scope | Queries/slots/AI/storage/network |
| AWS [B7][B8] | RPUusage/querylabels/txn | Charged/compute;nottenantinvoice | Admin/ownrows/IDfamilies | Transactionend/7days/aggregation | RPU/storage/ML/network/support |

Not actual per-platform unitcost rankings.Views/tags help butdo not establish identity, whole invoice orfairpolicy.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month:N supported SaaS tenants.Custommapping support A=4400+100N;integratedshowback support B=16400+40N.SeparateUSD100ledger.Notreal cloud invoices/customer billing.

`A = 4400 + volume × 100; B = 16400 + volume × 40`

| Supported tenants N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 40 | 8,400 | 18,000 |
| 200 | 24,400 | 24,400 |
| 400 | 44,400 | 32,400 |

Synthetic showback support crossover: **200** supported SaaS tenants. 200 is maintenance arithmetic, not isolation, billing precision orreal prices.

Preparedsyntheticcents only.No real usage/invoices, identity/taxes/native decimalconversion verified.Unknownremainsreview.

### Local synthetic reconciliation / 本地合成对账

Local synthetic integer-cent ledger, not a cloud invoice: invoice $100, assigned $45, residual $55 (unclassified, not automatically idle), known unmapped $15; unpriced rows 1, unmapped rows 1. Status: review. No identity verification, taxes or native high-precision billing conversion.

| Record / 记录 | Mapped tenant / 租户映射 | Signed USD / 有符号金额 |
| --- | --- | --- |
| usage-a | tenant-a | 30 |
| usage-b | tenant-b | 20 |
| refund-a | tenant-a | -5 |
| unmapped | unmapped / 未映射 | 15 |
| unpriced-b | tenant-b | unpriced / 未定价 |

| Tenant / 租户 | Known assigned USD / 已知归属 |
| --- | --- |
| tenant-a | 25 |
| tenant-b | 20 |


## 🛠️ Presales and production checklist

- [ ] Map verifiedtenant/request/job/query
- [ ] Tags/logs no PII/notidentity
- [ ] Declare unit/SKU/price period/currency
- [ ] Separate corrections/add-ons
- [ ] Reconcile parents/retries/cache/async
- [ ] Keep refunds/unknown prices signed/null
- [ ] Define exclusive/shared/unknownpools
- [ ] Do not infer idle/customerfees fromresidual
- [ ] Version/audit/current reads/disputes
- [ ] Separatecontract/invoiceapproval/fullquote

### Daily capability radar (verified vs unverified)

DatabricksDecember 23 BetaCost Table separateslist/effective/add-ons/corrections, not usage×price aswhole bill. [B2][B3] FabricDecember 18 carryforward/billedoverage andSnowflakeattributionscope/delay verified. [B1][B4] No December 25/26launch/customer savings claimed.

### Sources / 来源

- **[B1] [Fabric Capacity Metrics compute](https://learn.microsoft.com/en-us/fabric/enterprise/metrics-app-compute-page)** — Fetched currentDecember18:14-day view,item/workspace/user/CU-time/operations,missing reporting andpaused intervals excluded from averages;carryforward andbilled overage differ. Not application-tenant invoice.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[B2] [Databricks billable usage](https://docs.databricks.com/aws/en/admin/system-tables/billing)** — Fetched December23:system.billing.usage hasrecordID/SKU/unit/metadata/tags/identity andcorrectiontypes;original records typically12h;scoped systemviews/runtime requirements differ. Global usage metadata isn't customer tenant authority.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[B3] [Databricks cost system table](https://docs.databricks.com/aws/en/admin/system-tables/cost)** — Fetched December23:Beta;cost-to-usage related_usage_record_id join,oneusage manycost/add-on/correctionrows,list/effectivecost anddiscounts;effective_cost cannull. Not no-cost or entirecloud invoice.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[B4] [Snowflake query attribution](https://docs.snowflake.com/en/sql-reference/account-usage/query_attribution_history)** — Fetched:weighted querycompute including intra-minute gaps butnot allidle;up8hdelay;excludes storage/transfer/cloudservices/serverless/AItokens,shortqueries andAdaptiveWarehouses require different views.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[B5] [Snowflake cost attribution](https://docs.snowflake.com/en/user-guide/cost-attributing)** — Fetched:object/user/querytags forexclusive/shared/application resources,includingSCIM tagmanagement;tagging is attribution metadata,not proof of source identity or application customerbill.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[B6] [BigQuery JOBS view](https://docs.cloud.google.com/bigquery/docs/information-schema-jobs)** — Current official search:region-qualifiedjobs,bytes/slots/labels;SCRIPT parent exclusion avoidsdoublecount;total_bytes_billed doesn't identifySKU. DirectGoogleretrieval unavailable;fullscope/pricing nottested.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[B7] [Redshift Serverless usage](https://docs.aws.amazon.com/redshift/latest/dg/SYS_SERVERLESS_USAGE.html)** — Fetched:serverless-only,1-minute summary/7dayretention/superusers;chargedseconds aftertransactionend may0while running,compute/chargedseconds differ;aggregate beforecosting.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[B8] [Redshift query history](https://docs.aws.amazon.com/redshift/latest/dg/SYS_QUERY_HISTORY.html)** — Fetched:querylabels/IDs/transactions andregularuserownrows versusadminall;queryID notsameasSTL family andsuccess nottransactioncommit. No native application tenant cost guarantee.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> For SaaS/gaming, Data+AI, FinOps, identity/finance owners.Public/synthetic ledger, not tenantbilling/tax/savings certification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
