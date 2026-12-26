# Retail Feature Store FAQ: offline point-in-time features and online latest values are different queries

> [中文](retail-online-feature-store-selection-faq.md) · [H5](enterprise-data-ai-20261226/retail-online-feature-store/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/retail-online-feature-store/cards.en.html)
> Retail candidates/synthetic support. No real profiles/training/inference/conversion/cloud FS benchmarks or marketing/pricing/orders. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Offline: what was known then**: label/event/availability/version/late/NULL, not today's latest.
- **Online: what can be read now**: entity/latest/publish/freshness/expiry/errors/caller, not all warehouse aggregates per request. [A1–A11]
- **Fabric/Azure ML vs Databricks composition**: gold/specs/ADLS Redis/Spark vs UC/Lakebase/CDF/logged model. [A1–A5]
- **Snowflake/Google/AWS contracts differ**: Postgres refresh/sync, BQ metadata/views, latest online/history offline/TTL. [A6–A11]
- **Features not quality/eligibility proof**: model/lift/stock/price/consent/authority separate, not benchmarks.

## 🎯 Customer and architect Q&A

### Q1: Why not query one warehouse profile?

Separate training/batch evaluation from online candidates. Approved events → entity/time quality → versioned gold → PIT training and published online lookup. Events/availability/materialization/publish/requests differ. Identity/consent/current catalog/model quality independent. Unknown not zero, candidates not transaction authority. Batch first if no need online key lookup.

### Q2: How do PIT/history/latest/exact differ?

PIT matches features available by label time, late/corrections/availability cutoffs still need contracts. Databricks TIMESERIES/lookup timestamps ASOF not Delta Time Travel, NULL not skipped. [A4] Online time series usually latest, plain STRING historical keys exact-match not ASOF/range. [A3][A4] Snowflake ASOF/BQ history/AWS offline history need label/versions, time contracts not automatic truth. [A6][A8][A9]

### Q3: How choose Fabric/Azure ML vs Databricks?

Fabric gold plus Azure ML specs/immutable versions/R BAC/Spark/ADLS Redis—not native Fabric FS. [A1] Interval status/source_delay/2000limits/runtime/disable-re enable/bootstrap differ, green job not whole window. [A2] UC CDF/keys/publish/Lakebase/SDK/conditional CM K/HA separate. [A3] Logged model lookup/credentials/type/payload override require trusted callers, not automatic quality. [A5] Platform skills first, store/model costs/identity separate.

### Q4: How distinguish Snowflake online from hybrid/batch?

Managed/external views/ASOF/lineage, GA online Postgres. [A6] Offline refresh_freq/target_lag/stream/request differ, not targetS LA. [A7] AWS/Azure only/no current GCP China Gov, account roles/au th/network/SDK/RUNNING/table-ready. Continuous baseline billing, XS non HA/resize/autoscale/cold/working-set/peaks/backfill s need Po C. Vendor P50/rough QPS not our bench/P99promise, hybrid not all stream/REST.

### Q5: What Google/AWS latest/TTL limits matter?

Current Google indexed heading Agent Platform Feature Store, BQ offline/metadata/online Feature View refresh. No separate offline copy not online zero-copy/per request BQ. Full TLS failed, no API retirement/modes/regions inferred. [A8] AWS online latest/offline append only S3Athena, event time/schema/throughput/rights differ. [A9][A10] TTL event time+duration/null/record override/future group defaults/background days/offline history—not immediate erasure/ageS LA. [A11] Application qualifies age/consent/authority.

### Q6: How separate feature, model and business P oCs/TCO?

Approved cases cover keys/label-event-availability/NULL/late/corrections/backfill/versions/consistency/publish/freshness/coverage/identity/SDK/regions/network/HA/resize/working-set/peaks/background jobs. Lookup P50/P95/P99, freshness, quality/lift/causality, eligibility separate and unknown here. Synthetic A6200+50N/B23200+16N cross500 million retrieval support units/31200each, native prices/QPS/lift not measured. All gold/materialization/store baseline/replicas/model/log/audit/network/overlap costs.

## 🧭 Architecture, decision tree and sequence

Approved facts → versioned features → offline PIT/online published latest → model candidates → current catalog/consent/authority.

```mermaid
flowchart TD
 A[Retailfeatures] --> B{Perrequestkeylookup?}
 B -->|No| O[Batch/gold/PIT]
 B -->|Yes| N[Onlinefeatures]
 O --> T[Keys/labels/time/versions]
 N --> T
 T --> P[Publish/NULL/age/rights]
 P --> V{Feature/model/businessPoCs?}
 V -->|No| H[HOLD nozero]
 V -->|Yes| R[Currentcatalog/consent]
 R --> S[Separateauthority]
```

```mermaid
flowchart LR
 E[Approvedevents] --> G[Gold/features]
 G --> O[OfflinePIT/labels]
 G --> N[Publishedfeatures]
 O --> M[Model/evaluation]
 N --> Q[Lookup/model]
 M --> Q
 I[Identity/consent] -.-> Q
 Q --> C[Candidates]
 A[Currentcatalog] --> C
 C --> R[Review/authority]
```

```mermaid
sequenceDiagram
 participant U as User
 participant R as Recommender
 participant F as Features
 participant C as Catalog
 U->>R: Request/identity
 R->>F: Keys/version/lookup
 F-->>R: Features/age/NULL/error
 R->>C: Currenteligibility
 C-->>R: Candidates/HOLD
 R-->>U: Recommendations
 Note over U,C: PIT/quality/authorityseparate
```

![Retail: separate offline PIT and online latest](enterprise-data-ai-20261226/retail-online-feature-store/architecture.en.svg)

**PIT/latest/exact/freshness/model quality/catalog/consent/authority differ.**

## 📊 Platform and architecture decision matrix

| Composition | Offline | Online | Contracts/ops | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric/Azure ML [A1][A2] | Specs/PIT/ADLS | Redis/materialize | Intervals/delay/R BAC | Windows/versions | CU/Spark/store/model |
| Databricks [A3–A5] | UC/PIT/labels | Lakebase/latest/exact | CDF/logged model/HA | Keys/NULL/overrides | Lakebase/compute/model |
| Snowflake [A6][A7] | ASOF/views | Postgres/latest/stream | Refresh/sync/regions | Working set/HA/P99 | Baseline/scale/model |
| Google [A8] | BQ history | Feature View refresh | Metadata/API modes | Source/regions/roles | BQ/store/model |
| AWS [A9–A11] | Append only S3/Athena | Latest/TTL | Event time/throughput | History/expiry/age | Store/compute/model |

No equivalent QPS/latency/lift rankings. Fabric is composition, PIT/history/exact/time/rights differ.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N million retrieval support units.A6200+50N/B23200+16N cross500/31200each. Not native prices/QPS/lift.

`A = 6200 + volume × 50; B = 23200 + volume × 16`

| Million retrieval-support units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 11,200 | 24,800 |
| 500 | 31,200 | 31,200 |
| 1,000 | 56,200 | 39,200 |

Synthetic online-feature support crossover: **500** million retrieval-support units. 500isn't throughput/lift/ROI/native price.

No FS queries/models/customer data.PIT/lookup/freshness/NULL/rights/regions/HA/P95/lift require P oCs.


## 🛠️ Presales and production checklist

- [ ] Purpose/consent/source owners
- [ ] Keys/label/event/availability
- [ ] Feature/model versions
- [ ] PIT/ASOF/latest/exact separate
- [ ] NULL/late/corrections
- [ ] Publish/materialize/age/expiry
- [ ] Callers/overrides/roles
- [ ] HA/resize/working set
- [ ] Feature/model/lift tests
- [ ] Catalog authority/full quotes

### Daily capability radar (verified vs unverified)

Fresh December 11Azure intervals/December 23Lakebase/time keys/Snowflake Postgres regions costs. Google indexed heading not API retirement. [A1–A11] Not day launch/native/model bench.

### Sources / 来源

- **[A1] [Azure ML managed feature store](https://learn.microsoft.com/en-us/azure/machine-learning/concept-what-is-managed-feature-store?view=azureml-api-2)** — FreshOctober19versionedimmutablefeature sets/specs/RBAC/Spark/offlineADLSonlineRedis/PIT/backfill;Fabricgold+AzureMLcompositionnotnativeFabriconlineFS.; accessed 2026-12-27.
- **[A2] [Azure feature materialization](https://learn.microsoft.com/en-us/azure/machine-learning/feature-set-materialization-concepts?view=azureml-api-2)** — FreshDecember11intervalstatuses/2000intervals/Spark3.4+/disable resetsdata/re-enable rematerialize/offlineCompletebootstrap/source delay;jobgreennotwholewindowcomplete.; accessed 2026-12-27.
- **[A3] [Databricks online feature stores](https://docs.databricks.com/aws/en/machine-learning/feature-store/online-feature-store)** — FreshDecember23LakebaseAutoscaling/Runtime16.4ML/serverless/SDK/capacityCMKconditional/HAchanges/online latest vsSTRINGexacthistory/CDFpublish;notallCUs/regionssame.; accessed 2026-12-27.
- **[A4] [Databricks PIT joins](https://docs.databricks.com/aws/en/machine-learning/feature-store/time-series)** — FreshDecember23TIMESERIESkeys/labeltimestamp/ASOF/notDeltaTimeTravel/noNULLskip/exactmatch vsPIT/APIrequirements;notallonlinequeriesASOF.; accessed 2026-12-27.
- **[A5] [Databricks automatic lookup](https://docs.databricks.com/aws/en/machine-learning/feature-store/automatic-feature-lookup)** — FreshDecember23loggedmodelmetadata/types/online-storecredentials/APIpayloadoverrides/inferencelogs;notautomaticcorrectness orclienttrust.; accessed 2026-12-27.
- **[A6] [Snowflake Feature Store](https://docs.snowflake.com/en/developer-guide/snowflake-ml/feature-store/overview)** — Freshmanaged/externalfeatureviews/ASOF/MLlineage/nativeonlineGAPostgres;vendorlatencytypicalnotreproduced.; accessed 2026-12-27.
- **[A7] [Snowflake online serving](https://docs.snowflake.com/en/developer-guide/snowflake-ml/feature-store/online-feature-store)** — FreshPostgres/latest/batch-stream-realtime/refreshfreq vs targetlag/APIroles/PAT-keypair/continuousbilling/AWSAzure-notGCPChinaGov/XSnonHA/resize/autoscalebounds;noP50bench run.; accessed 2026-12-27.
- **[A8] [Google current Feature Store overview](https://docs.cloud.google.com/gemini-enterprise-agent-platform/machine-learning/featurestore/latest/overview)** — OfficialindexedEnglishcurrentheadingAgentPlatform/BQoffline/metadata/onlineFeatureViewrefresh/latest;oldVertexpathnotfullretrieved/newbodyTLSfailed,noAPIretirementorSLAinferred.; accessed 2026-12-27.
- **[A9] [SageMaker Feature Store](https://docs.aws.amazon.com/sagemaker/latest/dg/feature-store.html)** — Freshlatestonline/appendonlyoffline/S3/Athena/featuregroup/eventtime/streambatch/metadataPIIrestrictions;notallfeatureslatestrepresenttraininghistory.; accessed 2026-12-27.
- **[A10] [SageMaker storage configurations](https://docs.aws.amazon.com/sagemaker/latest/dg/feature-store-storage-configurations.html)** — Freshonline/offline/both/throughput/tableformatchoices;notoneuniversalquery/latencyprice.; accessed 2026-12-27.
- **[A11] [Feature Store TTL](https://docs.aws.amazon.com/sagemaker/latest/dg/feature-store-time-to-live.html)** — FreshEventTime+TTL/nulldefault/recordoverride/newrecordsfromgrouppolicy/backgrounddays/deleteofflinehistory/onlineonly;notimmediatedeletionorprivacyerasure.; accessed 2026-12-27.

> Retail Data/ML/recommendations/platform/identity. Public/synthetic, no profiles/training/predictions/actions. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
