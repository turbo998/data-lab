# Subscription retention FAQ:110% NRR and80% GRR coexist; MRR is not accounting revenue

> [中文](saas-subscription-retention-contracts-selection-faq.md) · [H5](enterprise-data-ai-20261226/saas-subscription-retention-contracts/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/saas-subscription-retention-contracts/cards.en.html)
> SaaS recurring-cohort design with sealed normalized USD/synthetic support. No real billing/customers, accounting/tax/collections/churn models or cloud benchmarks. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Freeze customer/monthly definitions**: subscriptions/invoices/payments/currency/discount/trials/status/cutoffs differ.
- **NRR/GRR differ**: synthetic200 opening/220retained/160gross gives110%/80%; new50 excluded.
- **Billing config s/exports differ**: discount/active/usage preview/UTC/account charts require versions. [M1–M3]
- **Cloud ingestion/semantics need business gold**: CRM/formulas/streams/views/Agents are not billing history or accounting. [M4–M10]
- **AI explains approved cohorts only**: unknown/incomplete/immature/empty opening HOLD, no customer actions/churn probabilities.

## 🎯 Customer and architect Q&A

### Q1: What objects must subscription growth distinguish?

Customers can have multiple subscriptions; status/in voice/payment/entitlement/accounting differ. Fix normalized monthly/currency/discount/trial/usage/past due, opening cohort, period/timezone/reactivation/corrections. Active doesn't always mean paid and pause collection isn't paused status. [M1][M2] Approved billing events/CRM → silver keys/periods → gold contracts. Current features use authority, not MRR dashboards.

### Q2: How can110% NRR and80% GRR both hold?

Synthetic A100 → 160/B100 → 60: opening200, retained220, NRR110%. Cap each customer for GRR: min160/100+min60/100=160/200=80%, not cap total to100%. Expansion60/contraction40 coexist. New0 → 50 is excluded from opening retention. Only normalized USD declared cents, noFX/billing/tax/identity validation. Unknown/empty opening/incomplete/immature HOLD; known all churn can be0, no customer actions.

### Q3: Why differ native Stripe MRR and gold?

Configurable discounts/active definitions, default active/past due/excluded tax/free/metered, Usage MRR preview and trials/subscription scope differ. [M3] UTC fixed-schema exports and account timezone filtered charts aren't equivalent. Preserve config/definitions/prices/periods/versions, and explicit enterprise GRR/NRR contracts.MRR does not verify cash/invoices/recognized revenue; finance/tax review separate.

### Q4: Does CRM ingestion reconstruct billing or predict churn?

Fabric Bulk API/SO QL/object/report/copy sinks differ and aren't direct Stripe history. [M4] Lake flow incremental/SCD/UC/formula full snapshot/enhancement/schema scope needs qualification. [M5] Approved Stripe Event Grid/Event Bridge/API paths need verified IDs/versions/late/replay. [M2] Metric views/semantics need correct grains; models need independent labels/PIT/runs, not retention ratios as individual probabilities. [M6][M10]

### Q5: How differ Snowflake/BigQuery/AWS rights?

Semantic View standard SQL/AGG/SEMANTIC_VIEW, ordinary view rights and EXE CU TE AS CALLER table SELECT differ; Cortex physical SQL has its own tool context. [M7] BQ agent/data/log roles/current caller/query cost differ. [M8] AWS zero-ETL has specified sources/targets, self managed DB only Redshift—not all SaaS/Stripe automatic. [M9] Each needs approved billing gold/current tenants/unknown HOLD.

### Q6: How validate business/costs?

Approved tests cover multi-subscription/annual normalization/discount/trial/past due/currency/cohorts/reactivation/late/fan out/timezones/config/roles/cache/export/entitlements. Canonical versioned SQL reconciles scoped reports, not accounting approval. Quote API/CRM/history/compute/storage/BI/AI/review/audits/overlap. Synthetic A4800+60N/B14800+20N cross250thousand support units/19800 each, not MRR benefits or prices.

## 🧭 Architecture, decision tree and sequence

Approved billing events/CRM → raw keys → silver month/currency/config → gold opening cohort → scoped BI/AI; entitlements/accounting/customer actions separate.

```mermaid
flowchart TD
 A[Subscriptionretention] --> D[Month/currency/config/period]
 D --> C[Customers/openingcohort/versions]
 C --> V{Complete mature knownamounts?}
 V -->|No| H[HOLD keepdenominator]
 V -->|Yes| R[NRRexpansion/GRRpercustomer]
 R --> N[NewMRRseparate]
 N --> Q[ScopedBI/AI]
 Q --> F[Finance/entitlements separate]
```

```mermaid
flowchart LR
 B[Approvedbillingevents] --> R[Rawkeys/versions]
 C[CRMrenewals] --> R
 R --> S[Silvermonth/currency]
 S --> G[Goldopening/retained/gross/new]
 G --> M[Versionedmetrics]
 M --> A[ScopedBI/AI]
 E[Entitlementauthority] --> P[Currentaccess]
 F[Accountingauthority] --> X[Revenue/cash]
 A --> N[Nocustomeractions]
```

```mermaid
sequenceDiagram
 participant B as Billingowner
 participant D as Datapipeline
 participant G as Metrics
 participant F as Financereviewer
 B-->>D: Approvedevents/config/period
 D-->>G: Normalizedamounts orHOLD
 G-->>F: Retention/new/configversions
 F->>F: Separateaccounting/cash
 Note over B,F: Retentionisnotindividualchurnprediction
```

![Subscriptions: MRR cohorts, status and accounting](enterprise-data-ai-20261226/saas-subscription-retention-contracts/architecture.en.svg)

**Status/monthly MRR/retention/cash/accounting/features/actions differ. No qualification from percentages.**

## 📊 Platform and architecture decision matrix

| Path | Ingest/semantics | Cohort | Rights/limits | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [M2][M4][M10] | API/SQL/CRM/semantic | Monthly/opening gold | Copy not billing history | Config/timezones/rights | Ingest/CU/BI/AI |
| Databricks [M5][M6] | API/Lake flow/metrics | Delta/UC definitions | Formula/SCD/schema | Units/arrays/cohorts | DBU/state/BI |
| Snowflake [M7] | Streams/semantics | Gold retention/versions | View/caller/physical SQL | Actual query rights | Query/storage/AI |
| Google [M8] | Ingest/SQL/Agent | Gold/current caller | Agent/data/log roles | Source/tenant/log scope | Query/AI/storage |
| AWS [M2][M9] | Events/Glue/lakehouse | Supported sources/gold | Not all SaaS/Stripe | Targets/config/keys | Events/query/AI |

Not MRR accuracy/individual churn/accounting rankings. Native billing/cohorts/semantic rights differ.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N thousand metric-support units.A4800+60N/B14800+20N. Cross250/19800 each, not prices/MRR benefits.

`A = 4800 + volume × 60; B = 14800 + volume × 20`

| Thousand metric-maintenance units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 7,800 | 15,800 |
| 250 | 19,800 | 19,800 |
| 600 | 40,800 | 26,800 |

Synthetic retention-support crossover: **250** thousand metric-maintenance units. 250 is budget, not cohort sample/accounting/native price.

No real billing/CRM/SQL/Agent/actions. Normalization/source/identity/accounting/tax/churn/P95 need approved P oCs.


## 🛠️ Presales and production checklist

- [ ] Separate customers/subscriptions/invoices
- [ ] Month/currency/discount/trial/usage
- [ ] Opening/new/reactivation/versions
- [ ] Events/IDs/late/replay
- [ ] NRR/GRR per customer/new excluded
- [ ] Zero/empty/unknown/fan out
- [ ] UTC/account timezones/config
- [ ] Current tenant/finance/query rights
- [ ] Accounting/features/actions separate
- [ ] Quote API/history/BI/AI/overlap

### Synthetic MRR cohort / 合成MRR群体

Synthetic normalized USD: A100 → 160/B100 → 60/new0 → 50.NRR110%/GRR80%, new50excluded. No billing/FX/tax/accounting/source identity validation. Unknown/empty opening/incomplete/immature HOLD.

| Case | State | Opening cents | NRR fraction | GRR fraction |
| --- | --- | --- | --- | --- |
| Opening200USD, retained220USD, gross160USD, new50USD excluded | descriptive-only | 20000 | 1.1 | 0.8 |
| Unknown retained MRR HOLDs | hold | unknown | unknown | unknown |
| Only new customers has no opening denominator | hold | unknown | unknown | unknown |
| Incomplete monthly input HOLDs | hold | unknown | unknown | unknown |

[Sealed declarations/results](enterprise-data-ai-20261226/saas-subscription-retention-contracts/summary.json)

### Daily capability radar (verified vs unverified)

Fresh Stripe config s/UTC/Usage MRR preview, December 23formulas/SCD, semantic query rights and AWS source/target matrix. [M1–M9] Corrected Fabric doc guess. No December 26/27launch/retention benchmark.

### Sources / 来源

- **[M1] [Stripe subscription lifecycle](https://docs.stripe.com/billing/subscriptions/overview)** — Fresh:subscription/invoice/payment/entitlements separate,collection_method canbeactivebeforepaid,pausecollectionnotpausedstatus. Notallsubscriberspaid oraccountingMRR.; accessed 2026-12-27.
- **[M2] [Stripe subscription events](https://docs.stripe.com/billing/subscriptions/webhooks)** — Fresh:asyncevents/verifiedsource andEventBridge/EventGrid destinations;updated/paused/entitlements/invoice events differ. No sourceendpoint orbillingmutation executed.; accessed 2026-12-27.
- **[M3] [Stripe Billing Analytics](https://docs.stripe.com/billing/subscriptions/analytics)** — Fresh:configurableMRR/discount/active definitions,MRR excludesdefaultmetered/tax/free,UsageMRRPreview,UTCexports vsaccounttimezonecharts,fixedreports vsmetricfilters. NotuniversalGRR/NRRdefinition.; accessed 2026-12-27.
- **[M4] [Fabric Salesforce copy](https://learn.microsoft.com/en-us/fabric/data-factory/connector-salesforce-copy-activity)** — Freshsearch:BulkAPI2/SOQL/object/report/sinkwrite scopes;ingestionnotcompletebillingevents orautomaticMRR. Fullpagequalification required beforedeployment.; accessed 2026-12-27.
- **[M5] [Lakeflow Salesforce connector](https://docs.databricks.com/aws/en/ingestion/lakeflow-connect/salesforce-concepts)** — FreshDecember23:incremental/formuladefaultfullsnapshots withspecificenhancement,SCD2/UC/schema restrictions. NotdirectStripeconnector orcompletebusinesscutoff.; accessed 2026-12-27.
- **[M6] [UC metric views](https://docs.databricks.com/aws/en/uc-semantics/metric-views/basic-modeling)** — Freshsource/joins/filters/measures andarrayfanout;notbusinesscohortdefinition orcausalchurnmodel.; accessed 2026-12-27.
- **[M7] [Snowflake semantic query rights](https://docs.snowflake.com/en/user-guide/views-semantic/querying)** — Fresh:standardSQL/AGGvsSEMANTIC_VIEW,normalviewSELECTnotunderlyingtableSELECT,EXECUTE AS CALLER differs;AgentsphysicalSQLpathseparate. Notallrightsidentical.; accessed 2026-12-27.
- **[M8] [BigQuery data agents](https://docs.cloud.google.com/bigquery/docs/create-data-agents)** — Freshagent/data/logroles,currentcaller,joins/AI querycost scope;noautomaticbillingnormalization/accountingorcustomeraction.; accessed 2026-12-27.
- **[M9] [AWS Glue zero-ETL](https://docs.aws.amazon.com/glue/latest/dg/zero-etl-using.html)** — Fresh:SaaS/DBsource andS3Tables/lakehouse/Redshifttargets,supportedselfmanagedDBonlyRedshifttargets;notallSaaSinclud­ingStripe ormetrictransform.; accessed 2026-12-27.
- **[M10] [Fabric semantic models](https://learn.microsoft.com/en-us/fabric/data-warehouse/semantic-models)** — Freshindependentmodels/defaultlifecycle/mode/metrics,notautomaticbillingtruth/currententitlement.; accessed 2026-12-27.

> For SaaS operations/finance/Data+AI/identity. Public/synthetic, no accounts/taxes/actions. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
