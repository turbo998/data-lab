# Retail recommendation FAQ: offline features, online lookup and transaction eligibility are independent contracts

> [中文](retail-recommendation-online-features-selection-faq.md) · [H5](enterprise-data-ai-20261225/retail-recommendation-online-features/workbench.en.html) · [7-Card](enterprise-data-ai-20261225/retail-recommendation-online-features/cards.en.html)
> Retail Data+AI reference/synthetic support budgets.No real profiles, training, conversion tests or orders.Public capabilities are not our measured latency/freshness. Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Start with gold batch candidates and controlled caches when hourly/daily updates suffice**: define UX, freshness, missing fallback, stock/purpose before buying an online store.
- **Separate offline/PIT, lookup, models and eligibility**: ranking does not prove stock, saleability, region/purpose or order/marketing authority.
- **Databricks native Lakebase-backed stores have distinct historical lookups**: time-series/latest publishing differs from non-designated exact-string history, not as-of ranges.HA/CMK/endpoints differ. [F3]
- **Snowflake GA Postgres online differs from hybrid-table defaults**: AWS/Azure regional roles, offline refresh/online sync and continuous billing need review. [F4][F5]
- **Qualify Azure migration, GCP names, AWS TTL and Feast versions independently**: Redis substitution, feature-service objects and background TTL are not instant safe/free deployment. [F2][F6][F8][F9]

## 🎯 Customer and architect Q&A

### Q1: Does retail personalization require a real-time Feature Store immediately?

Define whether requests must reflect just-arrived clicks/transactions.Hourly/daily gold candidates, business ranking and caches can be enough, still subject to current product/stock/purpose checks.New users can use approved popular/contextual fallback;unknown features must not become fabricated complete profiles.Evaluate lookup, endpoints, sync/operations only when needed.Feature stores are not recommendation models or conversion guarantees.

### Q2: How do lakehouse training and serving connect without ranking replacing stock eligibility?

Training uses features visible at prediction time and fixed versions, excluding later-generated values.Online requests use correct entities/keys, feature/model versions and freshness. [F1][F3][F7][F9] Candidate retrieval, lookup, ranking, current SKU/price/stock/purpose checks and responses have separate contracts.Product RAG explains approved facts, not inventory/activation rights.Declare missing/error fallback;orders are separately authorized commands, not direct model/Data Agent actions.

### Q3: What Databricks Online Feature Store boundaries are easy to misread?

Current stores use Lakebase Autoscaling and DBR 16.4 LTS ML+/serverless. [F3] Time-series-designated tables publish latest per entity;non-designated history can use exact string keys, not as-of/PIT ranges.Test training PIT and online latest/exact history separately.CMK needs workspace keys, correct backend and region creation timing;enabling later keys doesn't prove old project encryption.Disabling HA breaks associated endpoint connections;blue/green stores/publication/new endpoints require validation.

### Q4: Does warehouse-free Snowflake lookup mean idle-free or universal regions?

GA online uses managed Postgres, available only in AWS/Azure Postgres regions, not GCP/publicsector/China. [F4][F5] Explicit POSTGRES differs from HYBRID_TABLE default.Offline refresh_freq and online target_lag differ;stream/request features have separate semantics.Account producer/consumer roles are supported, not DBroles.Service creation starts continuous compute billing, default S, even without traffic.Public P50 is not recommendation P95 or our measurement.

### Q5: Which teams fit Azure, GCP, AWS or Feast, and which tutorials need care?

Fabric gold/AzureML can reuse features/PIT, but stores/endpoints are additional.AzureML tutorial still uses retiring Azure Cache for Redis;it does not prove Azure Managed Redis drop-in SDK/identity/network/target compatibility. [F1][F2] Current Google name is GeminiEnterpriseAgentPlatform Feature Store;BigQuery/onlineviews verified via search, but full API/region/Legacy compatibility unverified after retrieval failures. [F6] AWSonline latest differs from S3history. [F7] Feast needs registry/offline/online/sync/endpoints/governance ownership.FeatureService objects do not deploy services;current version-qualified online reads are SQLite/config-limited. [F9]

### Q6: How should TTL, caches and TCO respect business/privacy boundaries?

AWS expiry uses EventTime+TTL;background deletion typically takes days.New group defaults don't update old records;online deletion adds offline deletion records, not immediate whole-history erasure. [F8] Check explicit expiry, current purpose/audience/eligibility before returning results, not only background TTL.Unknown consent/stock/features must not silently pass.Include transforms/materialization, online compute/replicas/sync, inference, retrieval, network, monitoring/versions/migration/fallback.The150-million-request crossover is synthetic support, not measured cost, conversion or SLA.

## 🧭 Architecture, decision tree and sequence

Authorized transactions/clicks feed governed offline gold and stream features.Training PIT differs from online latest lookup.After model ranking,the application checks current product/stock/purpose;recommendations and authorized orders differ.

```mermaid
flowchart TD
 A[Retail recommendations] --> B[Freeze freshness entity eligibility purpose]
 B --> C{Batch candidates sufficient?}
 C -->|Yes| O[Gold batch/rules/controlled cache]
 C -->|No| F[Qualify offline PIT/online publication]
 F --> V[Feature/model/key versions sync HA CMK]
 O --> R[Candidate ranking]
 V --> R
 R --> E{Current known SKU/stock/purpose approved?}
 E -->|No| H[Bounded fallback/HOLD;no order]
 E -->|Yes| S[Suggestions/approved explanations]
 S --> X[Separately authorized order/activation]
 X --> P[Full-path freshness/SLA/TCO PoC]
```

```mermaid
flowchart LR
 O[Authorized OLTP/clickstream] --> G[Medallion/offline versions]
 G --> T[Point-in-time training/model]
 G --> N[Online publication/sync]
 N --> L[Entity feature lookup]
 Q[Request context/caller] --> L
 T --> M[Versioned model endpoint]
 L --> M
 M --> E[Current SKU stock purpose]
 D[Approved product RAG] --> E
 E --> R[Read-only suggestions/explanations]
 R --> X[Authorized order/activation service]
 C[Keys expiry tenant HA CMK drift] -.-> N
 C -.-> E
```

```mermaid
sequenceDiagram
 participant U as Shopper app
 participant L as Online features
 participant M as Model endpoint
 participant E as Eligibility service
 participant O as Order service
 U->>L: Authorized entity/context/version
 L-->>M: Fresh known features or explicit missing/error
 M-->>E: Ranked candidates;not stock/purpose proof
 E-->>U: Eligible suggestions or bounded fallback
 U->>O: Separately authorized order
 Note over U,O: Features/ranking/TTL do not authorize purchases/marketing
```

![Retail recommendations: training PIT,online lookup,current eligibility](enterprise-data-ai-20261225/retail-recommendation-online-features/architecture.en.svg)

**Training PIT, online latest/exact history, model versions, SKU/stock/purpose and order authorization differ.Maintain current tenant/read scope.**

## 📊 Platform and architecture decision matrix

| Platform path | Customer/data mode | Online contract | Identity/version | Production review | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric+AzureML [F1][F2] | M365/gold reuse;batch/PIT+serving | ADLS/Redis materialize;migration target review | Feature/endpoint identity/tenant | Redis lifecycle/compatibility/PIT/missing | Spark/cache/model/network/operations |
| Databricks [F3] | UC/ML teams;native lookup | LakebaseAutoscale;latest/exacthistory | DBR/keys/CDF/publish/CMK conditions | HA bluegreen/sync/PIT versus lookup | Online CU/replicas/publish/model/governance |
| Snowflake [F4][F5] | Native features/ModelRegistry | Explicit Postgres;refresh/sync differ | Account not DBroles;regional qualification | NoGCP/Gov/China;continuous service cost | Offline+online compute/model/network |
| BigQuery+GCP [F6] | BQoffline/onlineviews | CurrentAgentPlatform name;full review pending | Entity/timestamp/metadata/API qualification | Legacy/region/sync PoC pending | BQ/online/inference/network/operations |
| AWS [F7][F8] | S3offlinehistory+online latest | Put/Get/TTL/history differ | Entity/EventTime/noPII metadata | DelayedTTL/nonretroactive/current eligibility | Online/offline/processing/model/network |

Feast is covered in FAQ.Native/Redis/Postgres/views/SDKs do not establish identical PIT, authorization or SLAs.Lookup latency is not full recommendation latency.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month:N million lookup/recommendation requests.Custom sync support A=4200+120N;integrated online support B=16200+40N.Supplied engineering assumptions, not vendor/inference prices.

`A = 4200 + volume × 120; B = 16200 + volume × 40`

| Million monthly requests N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 5,400 | 16,600 |
| 150 | 22,200 | 22,200 |
| 500 | 64,200 | 36,200 |

Synthetic support/lookup crossover: **150** million monthly requests. 150 reflects only synthetic assumptions, not conversion, freshness, P95 or real SKU thresholds.

No models/stores/customer recommendations or experiments executed.No lookup/P95, conversion, stock, consent or regional qualification verified.


## 🛠️ Presales and production checklist

- [ ] Choose batch/realtime UX and permitted fallback
- [ ] Separate training PIT/online latest/exacthistory
- [ ] Fix entity/key/feature/model/schema versions
- [ ] Do not zero-fill missing/stale/errors
- [ ] Check current SKU/price/stock/purpose separately
- [ ] Distinguish TTL/expiry/revocation/offline retention
- [ ] Qualify HA/CMK/region/runtime
- [ ] Validate Redis migration/GCP/Feast compatibility
- [ ] Separate recommendations/RAG from orders/activation
- [ ] Quote offline/online/replicas/sync/model/governance

### Daily capability radar (verified vs unverified)

Databricks December 23 docs clarify Lakebase Autoscaling/history lookup/HA/CMK;Snowflake GA Postgresonline and regional scope verified. [F3–F5] AzureML December 11 tutorial warns of Redis retirement;Google current name has search-only evidence. [F2][F6] No December 25/26 launch or measured research performance breakthrough.

### Sources / 来源

- **[F1] [Azure ML managed feature store](https://learn.microsoft.com/en-us/azure/machine-learning/concept-what-is-managed-feature-store?view=azureml-api-2)** — Fetched:versioned feature sets,point-in-time offline retrieval,ADLS/Redis materialization and managed Spark;online serving is not a Fabric Data Agent feature.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F2] [Azure ML online materialization tutorial](https://learn.microsoft.com/en-us/azure/machine-learning/tutorial-online-materialization-inference?view=azureml-api-2)** — Fetched current December11 page:uses Azure Cache for Redis and has retirement/migration warning;attached store/materialization identity/endpoint permissions separate. Tutorial is not proof of drop-in Azure Managed Redis compatibility.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F3] [Databricks Online Feature Stores](https://docs.databricks.com/aws/en/machine-learning/feature-store/online-feature-store)** — Fetched,updatedDecember23:Lakebase Autoscaling,DBR16.4 LTS ML+/serverless;time-series designation latest publishing versus non-designated exact historical lookup,not as-of range. CMK prerequisites/region creation timing and HA/blue-green endpoint changes differ.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F4] [Snowflake Feature Store](https://docs.snowflake.com/en/developer-guide/snowflake-ml/feature-store/overview)** — Fetched:GA Postgres-backed online store,batch/stream/real-time feature views and Model Registry integration;reported latency is not our measurement.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F5] [Snowflake online feature serving](https://docs.snowflake.com/en/developer-guide/snowflake-ml/feature-store/online-feature-store)** — Fetched:AWS/Azure Postgres regions,notGCP/publicsector/China;refresh_freq versus online target_lag separate,POSTGRES must be explicit versus HYBRID_TABLE default. Producer/consumer account roles,not DBroles;continuous billing starts at creation,default S.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F6] [Google Feature Store current overview](https://docs.cloud.google.com/gemini-enterprise-agent-platform/machine-learning/featurestore/latest/overview)** — Official search verified current Gemini Enterprise Agent Platform name,BigQuery offline tables/views and online feature views/materialization. Direct old/new Google URL fetches failed;full API/region/Legacy compatibility unverified.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F7] [SageMaker Feature Store](https://docs.aws.amazon.com/sagemaker/latest/dg/feature-store.html)** — Fetched:online latest records versus offline append-only S3 history,feature groups/entities/eventtime,stream/batch ingestion;metadata/tags must exclude PII/confidential information.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F8] [SageMaker Feature Store TTL](https://docs.aws.amazon.com/sagemaker/latest/dg/feature-store-time-to-live.html)** — Fetched:expiration=EventTime+TTL,background deletion typically within days;new group default not retroactive;online hard delete adds offline deletion record. TTL is not instant consent revocation or all-history erasure.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F9] [Feast feature retrieval](https://docs.feast.dev/getting-started/concepts/feature-retrieval)** — Fetched:historical/online retrieval,model-version feature services do not deploy services;precompute opt-in with visible missing/stale errors;version-qualified online reads currently SQLite-only/config-qualified.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> For retail product/member, Data/ML, application, privacy and SRE owners.Public reference/synthetic budgets, not individual activation, order or SLA approval. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
