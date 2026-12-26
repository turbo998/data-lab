# Subscription retention FAQ:110% NRR and80% GRR coexist; MRR is not accounting revenue

> [中文](saas-subscription-retention-contracts-selection-faq.md) · [H5](enterprise-data-ai-20261226/saas-subscription-retention-contracts/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/saas-subscription-retention-contracts/cards.en.html)
> SaaS recurring-cohort design with sealed normalized USD/synthetic support. No realbilling/customers, accounting/tax/collections/churnmodels orcloudbenchmarks. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Freeze customer/monthly definitions**: subscriptions/invoices/payments/currency/discount/trials/status/cutoffs differ.
- **NRR/GRR differ**: synthetic200 opening/220retained/160gross gives110%/80%; new50 excluded.
- **Billing configs/exports differ**:discount/active/usagepreview/UTC/accountcharts requireversions. [M1–M3]
- **Cloud ingestion/semantics needbusinessgold**:CRM/formulas/streams/views/Agents are notbillinghistory oraccounting. [M4–M10]
- **AI explains approvedcohorts only**: unknown/incomplete/immature/emptyopeningHOLD, no customeractions/churnprobabilities.

## 🎯 Customer and architect Q&A

### Q1: What objects must subscription growth distinguish?

Customers canhavemultiplesubscriptions; status/invoice/payment/entitlement/accounting differ. Fix normalizedmonthly/currency/discount/trial/usage/pastdue, openingcohort, period/timezone/reactivation/corrections. Active doesn'talwaysmeanpaid andpausecollection isn'tpausedstatus. [M1][M2] Approvedbillingevents/CRM → silverkeys/periods → goldcontracts. Currentfeatures useauthority, notMRR dashboards.

### Q2: How can110% NRR and80% GRR both hold?

SyntheticA100 → 160/B100 → 60:opening200, retained220, NRR110%. Cap eachcustomer forGRR:min160/100+min60/100=160/200=80%, notcaptotalto100%. Expansion60/contraction40 coexist. New0 → 50 isexcludedfromopeningretention. OnlynormalizedUSDdeclaredcents, noFX/billing/tax/identityvalidation. Unknown/emptyopening/incomplete/immatureHOLD; knownallchurncanbe0, nocustomeractions.

### Q3: Why differ native Stripe MRRandgold?

Configurable discounts/active definitions, defaultactive/pastdue/excludedtax/free/metered, UsageMRRpreview andtrials/subscription scope differ. [M3] UTCfixed-schemaexports andaccounttimezonefilteredcharts aren'tequivalent. Preserveconfig/definitions/prices/periods/versions, andexplicitenterpriseGRR/NRR contracts.MRR doesnotverifycash/invoices/recognizedrevenue; finance/taxreview separate.

### Q4: Does CRM ingestion reconstruct billing orpredictchurn?

FabricBulkAPI/SOQL/object/report/copysinks differandaren'tdirectStripehistory. [M4] Lakeflowincremental/SCD/UC/formulafullsnapshot/enhancement/schema scope needsqualification. [M5] ApprovedStripeEventGrid/EventBridge/APIpaths needverifiedIDs/versions/late/replay. [M2] Metricviews/semantics needcorrectgrains; models needindependentlabels/PIT/runs, notretentionratios asindividualprobabilities. [M6][M10]

### Q5: How differ Snowflake/BigQuery/AWS rights?

SemanticViewstandardSQL/AGG/SEMANTIC_VIEW, ordinaryviewrights andEXECUTE AS CALLERtableSELECT differ; CortexphysicalSQL hasitsowntoolcontext. [M7] BQagent/data/logroles/currentcaller/query cost differ. [M8] AWSzero-ETL hasspecifiedsources/targets, selfmanagedDBonlyRedshift—notallSaaS/Stripeautomatic. [M9] Eachneedsapprovedbillinggold/current tenants/unknownHOLD.

### Q6: How validate business/costs?

Approvedtests covermulti-subscription/annualnormalization/discount/trial/pastdue/currency/cohorts/reactivation/late/fanout/timezones/config/roles/cache/export/entitlements. CanonicalversionedSQL reconciles scopedreports, notaccountingapproval. QuoteAPI/CRM/history/compute/storage/BI/AI/review/audits/overlap. SyntheticA4800+60N/B14800+20Ncross250thousandsupportunits/19800 each, notMRRbenefits orprices.

## 🧭 Architecture, decision tree and sequence

Approved billingevents/CRM → rawkeys → silvermonth/currency/config → goldopeningcohort → scopedBI/AI; entitlements/accounting/customeractions separate.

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

![Subscriptions: MRR cohorts, status andaccounting](enterprise-data-ai-20261226/saas-subscription-retention-contracts/architecture.en.svg)

**Status/monthlyMRR/retention/cash/accounting/features/actions differ. No qualificationfrompercentages.**

## 📊 Platform and architecture decision matrix

| Path | Ingest/semantics | Cohort | Rights/limits | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [M2][M4][M10] | API/SQL/CRM/semantic | Monthly/openinggold | Copynotbillinghistory | Config/timezones/rights | Ingest/CU/BI/AI |
| Databricks [M5][M6] | API/Lakeflow/metrics | Delta/UCdefinitions | Formula/SCD/schema | Units/arrays/cohorts | DBU/state/BI |
| Snowflake [M7] | Streams/semantics | Goldretention/versions | View/caller/physicalSQL | Actualqueryrights | Query/storage/AI |
| Google [M8] | Ingest/SQL/Agent | Gold/currentcaller | Agent/data/logroles | Source/tenant/logscope | Query/AI/storage |
| AWS [M2][M9] | Events/Glue/lakehouse | Supportedsources/gold | NotallSaaS/Stripe | Targets/config/keys | Events/query/AI |

NotMRRaccuracy/individualchurn/accounting rankings. Nativebilling/cohorts/semanticrights differ.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month:Nthousandmetric-supportunits.A4800+60N/B14800+20N. Cross250/19800 each, notprices/MRRbenefits.

`A = 4800 + volume × 60; B = 14800 + volume × 20`

| Thousand metric-maintenance units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 7,800 | 15,800 |
| 250 | 19,800 | 19,800 |
| 600 | 40,800 | 26,800 |

Synthetic retention-support crossover: **250** thousand metric-maintenance units. 250 isbudget, notcohortsample/accounting/native price.

No realbilling/CRM/SQL/Agent/actions. Normalization/source/identity/accounting/tax/churn/P95 needapprovedPoCs.


## 🛠️ Presales and production checklist

- [ ] Separatecustomers/subscriptions/invoices
- [ ] Month/currency/discount/trial/usage
- [ ] Opening/new/reactivation/versions
- [ ] Events/IDs/late/replay
- [ ] NRR/GRRpercustomer/newexcluded
- [ ] Zero/empty/unknown/fanout
- [ ] UTC/accounttimezones/config
- [ ] Currenttenant/finance/queryrights
- [ ] Accounting/features/actions separate
- [ ] QuoteAPI/history/BI/AI/overlap

### Synthetic MRR cohort / 合成MRR群体

Synthetic normalizedUSD:A100 → 160/B100 → 60/new0 → 50.NRR110%/GRR80%, new50excluded. No billing/FX/tax/accounting/sourceidentityvalidation. Unknown/emptyopening/incomplete/immature HOLD.

| Case | State | Opening cents | NRR fraction | GRR fraction |
| --- | --- | --- | --- | --- |
| Opening200USD, retained220USD, gross160USD, new50USD excluded | descriptive-only | 20000 | 1.1 | 0.8 |
| Unknown retained MRR HOLDs | hold | unknown | unknown | unknown |
| Only new customers has no opening denominator | hold | unknown | unknown | unknown |
| Incomplete monthly input HOLDs | hold | unknown | unknown | unknown |

[Sealed declarations/results](enterprise-data-ai-20261226/saas-subscription-retention-contracts/summary.json)

### Daily capability radar (verified vs unverified)

Fresh Stripeconfigs/UTC/UsageMRRpreview, December 23formulas/SCD, semanticqueryrights andAWSsource/target matrix. [M1–M9] CorrectedFabricdocguess. No December 26/27launch/retentionbenchmark.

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

> For SaaSoperations/finance/Data+AI/identity. Public/synthetic, noaccounts/taxes/actions. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
