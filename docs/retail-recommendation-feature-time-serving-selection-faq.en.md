# Retail recommendation FAQ: why can fast feature reads still return stale or historically unavailable data?

> [中文](retail-recommendation-feature-time-serving-selection-faq.md) · [H5](enterprise-data-ai-20261222/retail-recommendation-feature-time-serving/workbench.en.html) · [7-Card](enterprise-data-ai-20261222/retail-recommendation-feature-time-serving/cards.en.html)
> Feature architecture and synthetic budgets only; no user events, training, inference, online deployments, CTR/conversion measurements or P95. Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Separate lookup latency, feature freshness and historical correctness**. Fast APIs do not prove fresh values, and history does not prove availability at a past decision. [P4–P10]
- **Choose A for mature stream/KV/MLOps teams needing control**: governed custom online features. Choose B for integrated registration, lineage and interfaces: qualified native Feature Stores. Match business/recovery contracts.
- **Do not train on the future**: explicit entity/time joins and late/backfilled availability evidence are separate from storage time travel. [P4][P5][P10]
- **Do not trust latest blindly**: retain event, materialization, online-publication and decision times; define missing/stale/unknown-age behavior.
- **Use current five-platform capabilities**, including Azure ML Redis materialization, Databricks Lakebase online stores, Snowflake Postgres online service and GCP serving-specific lifecycle/null semantics. [P2][P3][P6][P8]
- **Recommendations do not reserve stock or approve prices**; authorized business services validate purpose, eligibility and transactions.

## 🎯 Customer and architect Q&A

### Q1: How do serving latency and freshness differ?

Serving latency measures request-to-response; freshness includes event ingestion, computation, synchronization and actual availability. Millisecond reads can return yesterday's values. Snowflake separates offline refresh_freq and online target_lag for batch paths; a parameter is not every stage's SLA. [P6] Recommendations also include models, eligibility, catalog/price services and networks. Measure both end-to-end and stage timings/age; vendor P50s, refresh settings or summed stage P95s do not establish actual storefront P95.

### Q2: Why is event-time ASOF not all the evidence needed?

Databricks uses explicit time-series/lookup keys, Snowflake spine timestamps, and SageMaker dataset options. [P4][P5][P10] Determine whether the chosen timestamp means event, computation or publication. A late event backfilled to an earlier event time was not necessarily readable during an earlier decision. Reconstructing actual online knowledge requires first-available/publication/revision evidence under the approved contract. This is not a claim of a native defect. Delta/BigQuery storage time travel answers storage-version questions, not all entity-time feature semantics.

### Q3: Does training lookback or TTL automatically prevent stale online features?

No cross-interface assumption is safe. Databricks' time-series page applies lookback_window to training/batch, not automatically to online latest-value reads; qualify native, legacy third-party publishing and feature types separately. [P4] SageMaker latest online and historical offline stores have different roles. [P9] Define maximum age, missing/stale/unknown behavior, version compatibility and publication watermarks. TTL is a retention/eviction contract, not automatically freshness, privacy disposition or deletion of every training copy.

### Q4: Can NULL mean cleared, revoked or zero preference?

Not by default. GCP documents a specific dense=true, Bigtable, scheduled-sync combination for latest values including NULL; other configurations may return a historical latest non-null value. [P8] Unknown, business clear markers, deletion and revocation are distinct. An authorized eligibility service must decide personalization rights rather than a normal feature potentially backfilled from history. Missing/stale features can use only a preapproved limited/nonpersonalized path with an explicit reason, never silent zero, broader access or a false verification claim.

### Q5: How do the five platforms compare without calling every warehouse an online KV?

Fabric RTI provides events/analytics; Azure ML documents versioned/temporal features plus ADLS offline and Redis online materialization. Qualify storefront integration instead of equating BI/Data Agent interfaces with online lookups. [P1][P2] Databricks recommends Feature Views for new projects; teams populate feature tables, while Lakebase powers native online stores. [P3] Snowflake's current Postgres online service differs from hybrid-table paths and has cloud/region/continuous-billing constraints, not just warehouse batch inference. [P6] GCP separates BigQuery offline data from serving/sync; AWS separates online/offline and explicit dataset construction. [P7–P10] Do not infer native equivalence.

### Q6: Why still validate when feature definitions are shared?

Shared definitions/lineage reduce skew but cannot replace checks for events, window boundaries, encodings, backfills, revisions, request context and actual online publication. Snowflake feature groups can align online/training columns, while ordinary materialized tables and immutable Datasets differ. [P5][P6] Retain model/feature/schema revisions, entity keys, watermarks and decision evidence. Test late/out-of-order/duplicate events, NULL, stale values, cold starts, version changes and outages. Honor authorized purposes/audiences; prices and reservations remain with business authorities.

### Q7: How should TCO and PoCs be matched?

Fix entity/feature counts, history, publication freshness, lookup/model/eligibility scope and recovery. Synthetic A custom=1500+15N and B native=7500+3N cross at N=500 million qualified lookups/month, not vendor prices. Include custom development/on-call/reconciliation and managed standing compute/materialization/storage/calls/network/governance. Snowflake begins continuous billing at online-service creation even without traffic. [P6] Measure source-to-publication freshness, reads, full recommendation P95/concurrency/failure and business outcomes separately. No offline replay or vendor latency implies CTR improvement; none was measured here.

## 🧭 Architecture, decision tree and sequence

Shared feature definitions connect offline history and online publication, while historical eligibility, publication age, runtime health and business authority remain separate checks.

```mermaid
flowchart TD
 A[Retail real-time recommendations] --> B[Define purpose entity age time revision recovery]
 B --> C{Mature stream/KV/MLOps team needs control?}
 C -->|Yes| D[Governed custom online features]
 C -->|Integrated lifecycle preferred| E[Cloud/region-qualified Feature Store]
 D --> F[Validate offline PIT and online publication evidence]
 E --> F
 F --> G{Missing stale unknown or ineligible?}
 G -->|Yes| H[Explicit reason and preapproved limited path]
 G -->|No| I[Model and product eligibility checks]
 I --> J[Business services validate price stock and authority]
```

```mermaid
flowchart LR
 E[Purpose-scoped retail events] --> C[Versioned feature computation]
 C --> H[Offline history and availability evidence]
 C --> O[Online publish revision and watermark]
 H --> T[Point-in-time training dataset]
 T --> M[Versioned model]
 O --> A[Feature lookup and freshness checks]
 M --> R[Recommendation application]
 A --> R
 P[Purpose consent and audience authority] --> R
 R --> B[Price inventory and order authority]
 A --> F[Explicit missing/stale/unknown fallback]
 F --> R
 R --> L[Decision and feature revision evidence]
```

```mermaid
sequenceDiagram
 participant E as Retail event
 participant F as Feature pipeline
 participant O as Online store
 participant A as Recommendation app
 participant B as Business authority
 E->>F: Approved event with event/arrival metadata
 F->>F: Apply versioned window and encoding
 F->>O: Publish feature revision and watermark
 A->>O: Scoped entity lookup
 O-->>A: Values plus age/revision evidence
 A->>A: Check missing/stale/unknown and approved fallback
 A->>B: Validate purpose/product/price/stock authority
 B-->>A: Current qualified business response
 Note over E,A: Training reconstruction checks historical availability, not just latest values
```

![Retail features: history, online publication and eligibility](enterprise-data-ai-20261222/retail-recommendation-feature-time-serving/architecture.en.svg)

**Fast is not fresh; event time is not availability; stored history is not all PIT semantics; scores do not approve transactions or access.**

## 📊 Platform and architecture decision matrix

| Platform combination | Customer fit | Training/online boundary | Engineering/governance | Freshness/TCO to test |
| --- | --- | --- | --- | --- |
| Fabric+Azure ML [P1][P2] | Azure events and approved feature lifecycle | RTI analytics; AML ADLS offline/Redis online materialization | Entities/windows/revisions/time; storefront/eligibility integration | Spark/online stores/publishing/network/ops; no inferred read SLO |
| Databricks [P3][P4] | UC/Lakehouse ML teams | Feature Views versus team-populated tables; Lakebase online | Explicit time-series keys; lookback not universal online policy | Materialization/online compute/calls/history; measure age versus reads |
| Snowflake [P5][P6] | Warehouse features plus native Postgres online | Spine/PIT versus batch/stream/request-time paths | Feature groups/revisions/cloud/regions/access/protection | Standing idle service/refresh/sync/storage; vendor P50 is not our result |
| GCP [P7][P8] | BigQuery offline source with qualified serving | Bigtable scheduled/continuous versus Optimized lifecycle | Registry/IDs/NULL semantics and historical versus online contracts | BQ/serving/sync/network/migration; branch sunset is not all-product retirement |
| AWS [P9][P10] | SageMaker/S3/stream-processing teams | Online latest versus offline history; explicit PIT datasets | Entity/event/write semantics/duplicates/deletes/SDK | Ingestion/reads/storage/history/endpoints/ops; full path unmeasured |

Compare feature lifecycles under matched business/governance/recovery contracts, not analytics queries, storage time travel, online lookup and model serving as one interface.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month; N million matched lookups at fixed entity/feature counts, history, freshness, model/eligibility and recovery. A governed custom layer; B qualified native store. Engineering/on-call are included assumptions, not quotes.

`A = 1500 + volume × 15; B = 7500 + volume × 3`

| Million eligible feature lookups/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 2,250 | 7,650 |
| 500 | 9,000 | 9,000 |
| 2,500 | 39,000 | 15,000 |

Synthetic custom/native budget intersection: **500** million matched feature lookups/month. 500 million lookups/month is a hypothetical cost intersection, not throughput, freshness, model quality or a measured cost threshold.

No real behavior, model training, Feature Store deployment, freshness/P95/CTR or conversion tests. Official current capabilities and lifecycle text are distinct from synthetic budgets.


## 🛠️ Presales and production checklist

- [ ] Approve purpose/audience/entity scope
- [ ] Version features/models/schema/windows/encoding
- [ ] Separate event/available/published/decision times
- [ ] Test late backfill without future leakage
- [ ] Specify online age/missing/stale/unknown behavior
- [ ] Qualify NULL/latest-non-null and TTL/deletion contracts
- [ ] Stop paths mismatching region/network/encryption/access
- [ ] Measure publication, reads, full P95/recovery and outcomes separately

### Daily capability radar (verified vs unverified)

Current Snowflake docs describe Postgres Online Feature Store plus stream/request-time views, beyond warehouse batch inference; Azure ML lists Redis online materialization. GCP docs redirect under Gemini Enterprise Agent Platform; Optimized serving entered critical-patch-only status May 17, 2026 and sunsets February 17, 2027, not Bigtable or all Feature Store. [P2][P6][P8] Vendor P50/freshness figures were not reproduced.

### Sources / 来源

- **[P1] [Fabric Real-Time Intelligence](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/overview)** — Event ingestion, transformations, Eventhouse analytics, dashboards and actions support event-driven solutions; this overview does not establish a storefront feature-lookup API or its business SLO.; accessed 2026-12-23.
- **[P2] [Azure ML managed feature store](https://learn.microsoft.com/en-us/azure/machine-learning/concept-what-is-managed-feature-store?view=azureml-api-2)** — Versioned feature sets, temporal retrieval and managed materialization. Current text explicitly supports ADLS offline and Redis online materialization; older offline-only descriptions are incomplete.; accessed 2026-12-23.
- **[P3] [Databricks Feature Store current authoring and serving](https://docs.databricks.com/aws/en/machine-learning/feature-store/)** — Feature Views and feature tables have different pipeline ownership; native online stores are powered by Lakebase. Vendor freshness/latency descriptions are not measured here.; accessed 2026-12-23.
- **[P4] [Databricks time-series feature joins](https://docs.databricks.com/aws/en/machine-learning/feature-store/time-series)** — Time-series designation and lookup timestamps are explicit. lookback_window applies training/batch but is not automatically enforced online; native versus legacy third-party publishing paths must be qualified. This is not Delta storage time travel.; accessed 2026-12-23.
- **[P5] [Snowflake feature training and datasets](https://docs.snowflake.com/en/developer-guide/snowflake-ml/feature-store/modeling)** — Spine timestamps drive point-in-time joins; feature groups can align training and online columns. Ordinary materialized training tables are not immutable by guarantee; Snowflake Datasets are distinct snapshots.; accessed 2026-12-23.
- **[P6] [Snowflake online feature serving](https://docs.snowflake.com/en/developer-guide/snowflake-ml/feature-store/online-feature-store)** — Current Postgres-backed online service has batch/stream/request-time views, feature groups and separate refresh/sync settings. Continuous billing and cloud/region support apply. Vendor P50 figures are not our tests.; accessed 2026-12-23.
- **[P7] [Google feature-store architecture](https://docs.cloud.google.com/gemini-enterprise-agent-platform/machine-learning/featurestore/latest/overview)** — Current docs redirect from Vertex AI to Gemini Enterprise Agent Platform naming. BigQuery is offline source; online resources/synchronization remain separate from storage time travel.; accessed 2026-12-23.
- **[P8] [Google feature online serving types and lifecycle](https://docs.cloud.google.com/gemini-enterprise-agent-platform/machine-learning/featurestore/latest/online-serving-types)** — Bigtable scheduled/continuous sync differs from deprecated Optimized serving. Optimized sunset is February17,2027, not retirement of all Feature Store. Latest-null versus latest-non-null behavior depends on an explicit configuration.; accessed 2026-12-23.
- **[P9] [SageMaker Feature Store online/offline](https://docs.aws.amazon.com/sagemaker/latest/dg/feature-store.html)** — Online retains latest records; offline stores historical records in S3. Ingestion, feature groups, access and feature processing remain explicit responsibilities.; accessed 2026-12-23.
- **[P10] [SageMaker training dataset construction](https://docs.aws.amazon.com/sagemaker/latest/dg/feature-store-create-a-dataset.html)** — SDK/Athena dataset construction includes explicit point-in-time, event-time, duplicates and deletion options. Check actual SDK comparator behavior rather than inferring every historical query is a point-in-time join.; accessed 2026-12-23.

> Retail feature time/publication/serving architecture study; no model benchmark, personal data, individual profiling or transaction execution. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
