# Retail model-input FAQ: historical point-in-time, online latest and exact-time lookups are different contracts

> [中文](retail-feature-availability-online-offline-selection-faq.md) · [H5](enterprise-data-ai-20261221/retail-feature-availability-online-offline/workbench.en.html) · [7-Card](enterprise-data-ai-20261221/retail-feature-availability-online-offline/cards.en.html)
> Synthetic feature architecture/offline temporal demo; no member/transaction data, model training/scoring, cloud lookups, stores/endpoints or feature publishing. Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Times and versions first**: event, actual prediction-path availability, offline visibility and online publishing differ. Today's latest isn't yesterday's input.
- **Fabric composition** combines governed offline work with a separately authorized retrieval/online service—not an asserted native one-click feature-store product. [F1][F2]
- **Databricks** PIT/time-series and current Lakebase publishing differ; historical exact keys aren't general online as-of queries. [F3][F4]
- **Snowflake** Postgres online services differ from hybrid tables, offline refresh and online/stream/request computation. [F5]
- **GCP/AWS** latest/null policies, announced retirements and event/write/queryable clocks matter. [F6–F9]
- **Shared gate**: bind entities/tenants/features/models/policies, rights and actual lookup receipts; fast reads don't prove freshness or accuracy.

## 🎯 Customer and architect Q&A

### Q1: What inputs need a contract?

Define approved user/session/product keys, purposes, observation times, windows and feature versions. Distinguish historical observations, request context and future-known calendars. Don't leak later refunds/settlements into earlier inputs. Version zero/unknown/missing/stale/imputation policies consistently across training/serving. No personal risk decisions or real models run here.

### Q2: Why isn't event_at before prediction sufficient?

An earlier event can be processed or corrected later. Availability must mean genuinely usable by that prediction path, not an arbitrary source commit/file-write time. Offline/online watermarks differ. Historical reconstruction also needs versions and actual serving policy; prefer approved actual-input receipts for auditing. The reference checks supplied metadata, not source truth, transform/label leakage or actual served values.

### Q3: What extra work does Fabric/Azure ML composition require?

OneLake preparation, training/MLflow and scoring don't automatically create this design's separate online feature service. Azure ML retrieval specs bind registered feature-set versions to model artifacts, with separate training/online execution and permissions. Validate entity/tenant mappings, materialization/sync, locations, online identity, missingness and cost rather than table existence as endpoint readiness. [F1][F2]

### Q4: Does Databricks online always mean latest only?

The current guide distinguishes latest publication from timeseries tables and a plain string-key historical exact-match path. Exact history isn't automatic ASOF/range lookup. Training needs proper time-series/timestamp lookup, not Delta time travel. Lakebase TRIGGERED/CONTINUOUS/SNAPSHOT modes and actual sync state differ. Don't represent an old latest snapshot as historical request input. [F3][F4]

### Q5: Which Snowflake/GCP tutorials need rechecking?

Snowflake Postgres stream/real-time/REST features aren't the same as the hybrid-table path; store types, regions, roles and continuous billing matter. Offline refresh and online sync are separate. Google Optimized serving is deprecated with Feb 17, 2027 sunset. Its latest-null behavior requires specific dense/Bigtable/scheduled settings; other setups may retrieve older nonnull values. That's different from this demo's strict-unknown policy and must match training/serving definitions. [F5–F7]

### Q6: Does SageMaker offline history reproduce any past request?

Online keeps latest event-time records while offline keeps history, but EventTime is supplied by the caller. API invocation, S3 write and queryable times differ, with asynchronous Iceberg commits/non-write-order visibility. Verify arrivals, deletion, revisions, snapshots and actual lookups; history alone doesn't prove what a model received or that values are correct. [F8][F9]

### Q7: What does the local example demonstrate?

The [sealed fixture/result](enterprise-data-ai-20261221/retail-feature-availability-online-offline/feature-evidence.json) selects v1 purchases 3 for the declared tenant/entity/time, excluding late correction 9, future events and other scopes. Zero refunds, unknown pending and missing values stay distinct. It is numeric, single-view-version, UTC-second metadata with strict unknown/no-fallback semantics—not cloud defaults, authentication, TTL, full leakage audits or training. Tenant-key matching isn't production authorization.

### Q8: When pay for an online store?

Batch/BI can start with offline materialization/scoring. Online requests need matched entities/features/models/policies/freshness and tests for actual lookups, source-to-serve lag, missing/stale values, sync failures and recovery. Warehouse-input versus dedicated-online governance crosses 500 thousand checks/month synthetically; quote actual compute/sync/storage/queries/endpoints/ops separately. No quality or latency advantage follows.

## 🧭 Architecture, decision tree and sequence

Historical as-of reconstruction and online lookup share definitions but not identical time queries; sources, computation, visibility, publishing and predictions need separate evidence.

```mermaid
flowchart TD
 A[Retail model-input contract] --> B[Entity/tenant/version/event/available/policy]
 B --> C{Consumer?}
 C -->|Training/batch history| H[Auditable PIT/label windows]
 C -->|Online prediction| O[Publish/lookup/actual receipts]
 H --> V[Matched semantics/rights/missingness]
 O --> V
 V --> F[Fabric+separate service]
 V --> D[DB PIT/Lakebase modes]
 V --> S[Snowflake Postgres/Hybrid]
 V --> G[Vertex/Bigtable/null policies]
 V --> W[SageMaker history/visibility]
 F --> R[Owner-approved PoC/full TCO]
 D --> R
 S --> R
 G --> R
 W --> R
```

```mermaid
flowchart LR
 E[Approved events] --> T[Entity/tenant/time contracts]
 T --> F[Versioned feature computation]
 F --> H[Offline history]
 H --> J[As-of training dataset]
 L[Separately timed labels] --> J
 H --> P[Online materialization]
 C[Approved request context] --> O[Online lookup]
 P --> O
 O --> M[Actual model-input receipt]
 V[Feature/model/null-policy revisions] --> J
 V --> M
 W[Event/availability/visibility/publish watermarks] --> J
 W --> M
 M --> R[Independent model/business review]
```

```mermaid
sequenceDiagram
 participant E as Events
 participant F as Features
 participant H as History
 participant O as Online store
 participant M as Model request
 E->>F: Events and actual availability
 F->>H: Versioned observations
 H->>H: Declared cutoff/policy
 F->>O: Approved publish/sync evidence
 M->>O: Entity/version/context
 O-->>M: Actual values/policy/watermark
 Note over H,M: Rebuilt as-of isn't actual-serving proof
```

![Retail features: event, availability, offline and online watermarks](enterprise-data-ai-20261221/retail-feature-availability-online-offline/architecture.en.svg)

**PIT, online latest, exact-time keys and actually served features differ; low fetch latency proves neither freshness, past availability nor accuracy.**

## 📊 Platform and architecture decision matrix

| Platform/path | Buyer | Temporal/online boundary | Engineering/operations | TCO/checks |
| --- | --- | --- | --- | --- |
| Fabric composition [F1][F2] | OneLake/ML services | Offline versus separate online services | Retrieval/model specs/identity/materialization | Compute/query/online/sync/governance |
| Databricks [F3][F4] | UC/Lakebase/models | PIT/latest/exact/publish modes differ | Time-series/keys/CDF/sync/receipts | Lakebase/serving/refresh/storage |
| Snowflake [F5] | Warehouse features | Postgres versus hybrid/offline/online | Types/regions/roles/groups/null policies | Continuous compute/sync/stream/query |
| GCP [F6][F7] | BQ/Vertex | History/direct latest/null policies | Bigtable/retirements/source/region/sync | Online/BQ/sync/migration |
| AWS [F8][F9] | Feature groups | Event/history/write/queryable differ | Keys/clocks/deletion/snapshots/receipts | Reads/writes/S3/queries/governance |

PIT, online and low-latency labels don't imply equal lookup/availability/null semantics; name specific compositions without unverified product-absence claims.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A warehouse-input coordination versus B dedicated-online governance, thousand matched checks/month. Actual rates/performance unmeasured; not model-training or prediction-benefit budgets.

`A = 5000 + volume × 33; B = 19000 + volume × 5`

| Thousand model-input checks/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 8,300 | 19,500 |
| 500 | 21,500 | 21,500 |
| 2,000 | 71,000 | 29,000 |

Synthetic feature coordination crossover: **500** thousand matched feature checks/month. 500 thousand checks is governance arithmetic, not verified support, lookup/sync performance or model quality.

Matched feature/entity/tenant/model/version/policies and prediction/availability clocks; verify actual PIT/online values, null/stale/missing, late corrections and recovery. This study checks offline metadata only.


## 🛠️ Presales and production checklist

- [ ] Separate event/available/queryable/publish/prediction
- [ ] Bind feature/entity/tenant/model/null-policy revisions
- [ ] Keep future knowledge out of training/labels
- [ ] Separate latest/exact/as-of lookups
- [ ] Don't silently exchange unknown/missing/zero/stale
- [ ] Verify store types/regions/roles/lifecycles
- [ ] Retain actual model inputs, not only reconstructed tables
- [ ] Validate read latency, values and model outcomes separately

### Daily capability radar (verified vs unverified)

Current evidence: DB historical exact keys aren't ASOF; Snowflake has a Postgres online path beyond hybrid; Google Optimized sunsets Feb 17, 2027 with configuration-specific null behavior; SageMaker write times don't establish query visibility. No same-day launch or cloud model benchmark. [F4][F5][F7][F9]

### Sources / 来源

- **[F1] [Fabric Data Science workflows](https://learn.microsoft.com/en-us/fabric/data-science/data-science-overview)** — Governed OneLake preparation/training/scoring workflows; this study's separate online lookup/feature-store composition isn't asserted as a native Fabric feature-store product.; accessed 2026-12-22.
- **[F2] [Azure ML feature retrieval specification](https://learn.microsoft.com/en-us/azure/machine-learning/feature-retrieval-concepts?view=azureml-api-2)** — Separate service with versioned feature dependencies, point-in-time retrieval and model-artifact packaging; not interchangeable with Fabric Lakehouse tables.; accessed 2026-12-22.
- **[F3] [Databricks point-in-time joins](https://learn.microsoft.com/en-us/azure/databricks/machine-learning/feature-store/time-series)** — Timeseries designation and timestamp lookup differ from plain exact keys and Delta time travel. Interpret alongside current online-store guide.; accessed 2026-12-22.
- **[F4] [Current Databricks online stores](https://learn.microsoft.com/en-us/azure/databricks/machine-learning/feature-store/online-feature-store)** — Lakebase Autoscaling, publish modes/keys/CDF; latest publication versus historical exact-string-key lookup isn't general online as-of querying.; accessed 2026-12-22.
- **[F5] [Snowflake online feature serving](https://docs.snowflake.com/en/developer-guide/snowflake-ml/feature-store/online-feature-store)** — Current Postgres online service versus hybrid-table path; offline refresh and online sync differ, continuous billing and regional scope matter. Vendor latency claims not reproduced.; accessed 2026-12-22.
- **[F6] [Vertex Feature Store BigQuery source preparation](https://docs.cloud.google.com/gemini-enterprise-agent-platform/machine-learning/featurestore/latest/prepare-data-source)** — Registered time-series versus direct latest-only inputs, region/schema/sync requirements; no extra offline import doesn't mean no online materialization.; accessed 2026-12-22.
- **[F7] [Feature Store serving types and null policy](https://docs.cloud.google.com/gemini-enterprise-agent-platform/machine-learning/featurestore/latest/online-serving-types)** — Bigtable versus deprecated Optimized serving; sunsetFeb17,2027. Latest-null versus latest-nonnull behavior depends on explicit source/serving/sync configuration.; accessed 2026-12-22.
- **[F8] [SageMaker Feature Store concepts](https://docs.aws.amazon.com/sagemaker/latest/dg/feature-store-concepts.html)** — Online latest event-time record versus offline historical records; event time is caller-supplied.; accessed 2026-12-22.
- **[F9] [SageMaker offline visibility and timestamps](https://docs.aws.amazon.com/sagemaker/latest/dg/feature-store-offline.html)** — api_invocation_time/write_time/queryability differ; Iceberg asynchronous commit and snapshot progress shouldn't be collapsed to write-time order.; accessed 2026-12-22.

> Enterprise feature architecture/local synthetic temporal contract; no personal records, training/scoring or cloud stores. Local code tests aren't model-performance, interoperability or leakage certification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
