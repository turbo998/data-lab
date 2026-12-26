# Retail Feature Store FAQ: offline point-in-time features and online latest values are different queries

> [中文](retail-online-feature-store-selection-faq.md) · [H5](enterprise-data-ai-20261226/retail-online-feature-store/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/retail-online-feature-store/cards.en.html)
> Retailcandidates/synthetic support. No realprofiles/training/inference/conversion/cloudFSbenchmarks ormarketing/pricing/orders. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Offline:whatwasknownthen**:label/event/availability/version/late/NULL, not today'slatest.
- **Online:whatcanbereadnow**:entity/latest/publish/freshness/expiry/errors/caller, notallwarehouseaggregatesperrequest. [A1–A11]
- **Fabric/AzureMLvsDatabrickscomposition**:gold/specs/ADLSRedis/SparkvsUC/Lakebase/CDF/loggedmodel. [A1–A5]
- **Snowflake/Google/AWScontracts differ**:Postgresrefresh/sync, BQmetadata/views, latestonline/historyoffline/TTL. [A6–A11]
- **Featuresnotquality/eligibilityproof**:model/lift/stock/price/consent/authorityseparate, notbenchmarks.

## 🎯 Customer and architect Q&A

### Q1: Why not query one warehouse profile?

Separate training/batchevaluation fromonlinecandidates. Approvedevents → entity/timequality → versionedgold → PITtrainingandpublishedonlinelookup. Events/availability/materialization/publish/requests differ. Identity/consent/currentcatalog/modelquality independent. Unknownnotzero, candidatesnottransactionauthority. Batchfirstifnoneedonlinekeylookup.

### Q2: How do PIT/history/latest/exact differ?

PITmatchesfeaturesavailablebylabeltime, late/corrections/availabilitycutoffs stillneedcontracts. DatabricksTIMESERIES/lookuptimestampsASOFnotDeltaTime Travel, NULLnot skipped. [A4] Online timeseriesusuallylatest, plainSTRING historicalkeys exact-matchnotASOF/range. [A3][A4] SnowflakeASOF/BQhistory/AWSofflinehistoryneedlabel/versions, timecontractsnotautomatictruth. [A6][A8][A9]

### Q3: How choose Fabric/AzureML vsDatabricks?

FabricgoldplusAzureMLspecs/immutableversions/RBAC/Spark/ADLSRedis—notnativeFabricFS. [A1] Intervalstatus/source_delay/2000limits/runtime/disable-reenable/bootstrap differ, greenjobnotwholewindow. [A2] UCCDF/keys/publish/Lakebase/SDK/conditionalCMK/HA separate. [A3] Loggedmodellookup/credentials/type/payloadoverride requiretrustedcallers, notautomaticquality. [A5] Platformskillsfirst, store/modelcosts/identityseparate.

### Q4: How distinguish Snowflake online fromhybrid/batch?

Managed/externalviews/ASOF/lineage, GAonlinePostgres. [A6] Offline refresh_freq/target_lag/stream/request differ, nottargetSLA. [A7] AWS/Azureonly/nocurrentGCPChinaGov, account roles/auth/network/SDK/RUNNING/table-ready. Continuousbaselinebilling, XSnonHA/resize/autoscale/cold/working-set/peaks/backfillsneedPoC. VendorP50/roughQPSnotourbench/P99promise, hybridnotallstream/REST.

### Q5: What Google/AWS latest/TTL limits matter?

CurrentGoogleindexedheadingAgentPlatformFeature Store, BQoffline/metadata/onlineFeature Viewrefresh. No separateofflinecopynotonlinezero-copy/perrequestBQ. FullTLSfailed, noAPIretirement/modes/regionsinferred. [A8] AWSonline latest/offlineappendonlyS3Athena, eventtime/schema/throughput/rights differ. [A9][A10] TTLeventtime+duration/null/recordoverride/futuregroupdefaults/backgrounddays/offlinehistory—notimmediateerasure/ageSLA. [A11] Applicationqualifiesage/consent/authority.

### Q6: How separate feature, model andbusinessPoCs/TCO?

Approvedcasescoverkeys/label-event-availability/NULL/late/corrections/backfill/versions/consistency/publish/freshness/coverage/identity/SDK/regions/network/HA/resize/working-set/peaks/backgroundjobs. LookupP50/P95/P99, freshness, quality/lift/causality, eligibilityseparateandunknownhere. SyntheticA6200+50N/B23200+16Ncross500 millionretrievalsupportunits/31200each, native prices/QPS/liftnotmeasured. Allgold/materialization/storebaseline/replicas/model/log/audit/network/overlapcosts.

## 🧭 Architecture, decision tree and sequence

Approvedfacts → versionedfeatures → offlinePIT/onlinepublishedlatest → modelcandidates → currentcatalog/consent/authority.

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

![Retail: separateoffline PIT andonline latest](enterprise-data-ai-20261226/retail-online-feature-store/architecture.en.svg)

**PIT/latest/exact/freshness/modelquality/catalog/consent/authority differ.**

## 📊 Platform and architecture decision matrix

| Composition | Offline | Online | Contracts/ops | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric/AzureML [A1][A2] | Specs/PIT/ADLS | Redis/materialize | Intervals/delay/RBAC | Windows/versions | CU/Spark/store/model |
| Databricks [A3–A5] | UC/PIT/labels | Lakebase/latest/exact | CDF/loggedmodel/HA | Keys/NULL/overrides | Lakebase/compute/model |
| Snowflake [A6][A7] | ASOF/views | Postgres/latest/stream | Refresh/sync/regions | Working set/HA/P99 | Baseline/scale/model |
| Google [A8] | BQhistory | Feature Viewrefresh | Metadata/APImodes | Source/regions/roles | BQ/store/model |
| AWS [A9–A11] | AppendonlyS3/Athena | Latest/TTL | Eventtime/throughput | History/expiry/age | Store/compute/model |

No equivalentQPS/latency/lift rankings. Fabriciscomposition, PIT/history/exact/time/rights differ.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month:Nmillionretrievalsupportunits.A6200+50N/B23200+16Ncross500/31200each. Notnative prices/QPS/lift.

`A = 6200 + volume × 50; B = 23200 + volume × 16`

| Million retrieval-support units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 11,200 | 24,800 |
| 500 | 31,200 | 31,200 |
| 1,000 | 56,200 | 39,200 |

Synthetic online-feature support crossover: **500** million retrieval-support units. 500isn'tthroughput/lift/ROI/native price.

No FSqueries/models/customerdata.PIT/lookup/freshness/NULL/rights/regions/HA/P95/lift requirePoCs.


## 🛠️ Presales and production checklist

- [ ] Purpose/consent/sourceowners
- [ ] Keys/label/event/availability
- [ ] Feature/model versions
- [ ] PIT/ASOF/latest/exactseparate
- [ ] NULL/late/corrections
- [ ] Publish/materialize/age/expiry
- [ ] Callers/overrides/roles
- [ ] HA/resize/working set
- [ ] Feature/model/lift tests
- [ ] Catalogauthority/fullquotes

### Daily capability radar (verified vs unverified)

FreshDecember 11Azureintervals/December 23Lakebase/timekeys/SnowflakePostgresregionscosts. GoogleindexedheadingnotAPIretirement. [A1–A11] Notdaylaunch/native/modelbench.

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

> RetailData/ML/recommendations/platform/identity. Public/synthetic, no profiles/training/predictions/actions. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
