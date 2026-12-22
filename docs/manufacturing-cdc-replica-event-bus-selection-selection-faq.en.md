# Manufacturing CDC FAQ: why are analytical replicas and business event buses not interchangeable real-time sync?

> [中文](manufacturing-cdc-replica-event-bus-selection-selection-faq.md) · [H5](enterprise-data-ai-20261222/manufacturing-cdc-replica-event-bus-selection/workbench.en.html) · [7-Card](enterprise-data-ai-20261222/manufacturing-cdc-replica-event-bus-selection/cards.en.html)
> Architecture/synthetic budgets only; no CDC/publications/slots/topics, method switches, protection changes or production connections. Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Define consumers first**: governed current analytics differs from subscription/replay/business effects; both can coexist without being one Mirror button.
- **Choose A for qualified managed analytical replication**, or B for event routing/multiple consumers/replay with teams owning brokers/sinks/consumers. Low latency alone is insufficient.
- **Row changes are not business intent**; qualified outbox/domain contracts and business authority remain separate. [P4][P5]
- **Mirror has distinct database, metadata and open paths**, plus source/object-specific behavior. [P1][P3]
- **Fivetran and ADF are not single semantics**: logical/query-based switches and CDC-resource/native/watermark paths differ. [P6–P9]
- **Compare five-platform source/target/responsibility contracts**, not copied rows as copied policies or approved effects.

## 🎯 Customer and architect Q&A

### Q1: Why do inventory dashboards and procurement services need different delivery?

Dashboards need reconciled current/period facts and watermarks; subscribers need event types/entity keys/ordering scope/replay/retries/effects. Row changes are technical facts, not business commands or authorization for reservations/payments. Define separate owners/scope/retention/recovery for analytical products and domain events. They may share approved capture, but current tables/journals/distribution/domain intent are not the same.

### Q2: When choose Mirror versus Debezium+Kafka?

Fabric-qualified sources and mainly OneLake analytics can start with Mirror, not assumed generic consumer-group/retention/replay interfaces. [P1] Explicit routing/multiple consumers/open sinks/replay can justify Debezium+Kafka plus analytical/consumer engineering. Debezium Server/embedded Engine are alternatives, so Kafka is not universal. [P4] Approved outbox routing provides deliberate domain events, still requiring IDs/duplicates/effects contracts. [P5] Component names do not prove end-to-end exactly-once or unlimited history; analytics-only and operational scopes must match before price comparisons.

### Q3: Which Fabric Snowflake/PG conditions cannot transfer between sources?

The PG page is specifically Azure Flexible Server, GA with qualified private/gateway paths and tier/HA/version conditions, not every hosted PG. [P2] Snowflake managed tables replicate, Iceberg uses metadata/shortcuts and views have documented periodic sync, not identical freshness. Source granular controls must be configured in Fabric. [P3] Current restricted-unload environments can use approved storage integration staging rather than disabling restrictions; staging still exists. Qualify authentication/network/protection per source, not Cosmos identity support generalized to Snowflake.

### Q4: How do Fivetran methods and ADF watermark/native CDC differ?

Official Fivetran excerpts list Logical/Query-Based, replaced Teleport and historical sync on method switches. Direct pages returned 406, so exact delete/version/connection limits remain project checks. [P6][P7] ADF distinguishes continuous CDC factory resources, connector-qualified native mapping-flow CDC and auto-incremental/customer-watermark pipelines. Timestamp/key watermarks select modified ranges, not magically deleted rows; Change Tracking/native CDC have separate support. [P8][P9] Do not call ADF polling-only or unable to capture deletes. Choose methods/sources/targets/retention together without bypassing authorization or reconciliation.

### Q5: Which operational edits affect recovery or history?

ADF's default checkpoint binds to pipeline/activity names; renames/debug behavior can alter starting points, requiring qualified keys/publication tests. [P8] Lakeflow separates continuous gateways/staging/apply, so paused apply is not paused/free capture. [P10] Openflow PG separates current/journal/identity/source-operation contracts; updates/deletes need eligible keys and TRUNCATE is not propagated as row deletes. [P11] Approved synthetic/sandbox PoCs cover restarts/expiration/order/duplicates/snapshot/schema/source maintenance, not exploratory changes on live business tables.

### Q6: How do five platforms and cross-platform components fit?

Fabric qualifies source mirrors/target rights; Lakeflow gateways/staging/apply/Delta products; Openflow current/journal/keys/operations; Datastream BigQuery replication versus Cloud Storage changes/downstream integration; DMS endpoints and AWS requirements. [P1][P3][P10–P13] Debezium/Fivetran/ADF are capture/delivery dimensions that can combine with analytical platforms, not five more semantic engines. Evidence source/capture/landing/consumer/end-user rights separately. Low per-table lag is not cross-system transactional consistency; Gold still needs keys/deletes/types/scope/business reconciliation.

### Q7: How can TCO avoid comparing a table mirror with a whole Kafka platform?

This model compares analytics-only delivery at matched source sizes/change rates/retention/freshness/protection/recovery. Synthetic A managed=1800+180N and B engineered CDC plus equal analytical sinks=8100+75N cross at N=60 sources, not connector tariffs. If operational events are mandatory, Mirror-only is ineligible; add a qualified event path and re-scope/re-quote A before comparison. Include source/log retention, initial/reseed, network/gateways, brokers/staging/apply/query/history/replay/access/audit/on-call/recovery. Fivetran row billing, Fabric capacity, continuous gateways and Kafka resources are not equivalent units. No CDC ran, so no native performance or real bill was measured.

## 🧭 Architecture, decision tree and sequence

Separate current analytical products from business events. Qualified capture feeds Silver/Gold or approved message paths; outbox intent and consumer effects retain business authority.

```mermaid
flowchart TD
 A[Inventory/procurement delivery] --> B[Define analytics products and operational events]
 B --> C{Analytics-only and native source qualifies?}
 C -->|Yes| D[Qualify managed mirror/replication]
 C -->|Routing consumers or replay| E[Qualify engineered CDC/event output]
 D --> F[Validate source target protection freshness recovery]
 E --> G[Validate topics consumers sinks retention effects]
 F --> H[Silver/Gold keys deletes types reconciliation]
 G --> H
 B --> I{Domain events required?}
 I -->|Yes| J[Approved app outbox/intent; not guessed row meaning]
 J --> G
 H --> K{Matched scope and hard gates pass?}
 K -->|No| L[Explicit gap/stop; price cannot compensate]
 K -->|Yes| M[Compare full TCO and approve consumers]
```

```mermaid
flowchart LR
 O[Approved OLTP table changes] --> M[Qualified managed analytical replica]
 O --> C[Engineered source-qualified CDC]
 C --> T[Change topics with retention and offsets]
 T --> S[Qualified analytical sink]
 M --> G[Silver/Gold current and approved history]
 S --> G
 A[Authorized application transaction] --> B[Approved business outbox]
 B --> D[Domain-event routing]
 D --> E[Authorized operational consumers]
 G --> Q[BI/Data Agent with watermark]
 P[Source/capture/target/consumer policy contracts] --> M
 P --> T
 P --> E
```

```mermaid
sequenceDiagram
 participant O as Source owner
 participant C as Capture path
 participant A as Analytical sink
 participant E as Event consumer
 O->>C: Approved snapshot/change scope and recovery
 C-->>A: Source-qualified changes with keys/revisions
 A->>A: Reconcile types deletes current/history watermark
 C-->>E: Only approved event delivery when configured
 E->>E: Validate identity replay and business effects
 Note over O,E: Domain intent requires explicit app/outbox semantics
 Note over C,A: No CDC, configurations, topics or sink calls executed
```

![Manufacturing CDC: current state, changes and business intent](enterprise-data-ai-20261222/manufacturing-cdc-replica-event-bus-selection/architecture.en.svg)

**Replicas are not buses; row changes are not commands; low lag is not complete consistency; source/target/consumer controls differ.**

## 📊 Platform and architecture decision matrix

| Path | Customer fit | Delivery semantics | Responsibility/governance | TCO/PoC focus |
| --- | --- | --- | --- | --- |
| Fabric Mirror [P1–P3] | Qualified sources with Fabric analytics | Database/metadata/open paths; object freshness/target policies | Sources/network/protection/snapshots; Snowflake controls/staging | Source/queries/capacity/gateways/reseed; not generic event bus |
| Debezium+Kafka [P4][P5] | Teams operating events/consumers/sinks | Capture→topics→sinks; outbox intent separate | Offsets/retention/keys/schema/effects/access | Brokers/Connect/sinks/network/history/on-call; other deployments separate |
| Fivetran [P6][P7] | Qualified managed methods/connectors | Logical/Query-Based differ; switches need historical sync | Official excerpts; direct 406; source/deletes/versions/recovery to verify | Rows/licenses/initial/history/targets/ops, not per-source vendor quote |
| ADF [P8][P9] | Existing orchestration and qualified native CDC | Continuous resource/native mapping/watermark differ | Checkpoint identity/source/transforms/target deletes | Dataflows/activities/scans/sources/recovery; not blanket batch-only |
| Databricks Lakeflow [P10] | Lakehouse database ingestion | Continuous gateway/staging versus apply | Classic gateway/source logs/serverless apply/targets | Idle gateway still bills; staging/apply/query/on-call |
| Snowflake Openflow [P11] | PG→Snowflake current/journal reporting | Keys/source operations/journals versus current state | Identity/TRUNCATE/recovery/schema contracts | Runtime/warehouse/source/history/reconciliation; not all-event guarantee |
| GCP Datastream [P12] | GCP replication or qualified changes | BQ replica versus Cloud Storage events/integration | Source families/versions/Preview/private paths/backfills | Capture/targets/Dataflow/network/history; source-specific |
| AWS DMS [P13] | Qualified endpoints with AWS involvement | Source/target replication, not unrestricted bus | Described AWS endpoint requirement/source retention/target semantics | Replication/targets/network/recovery/on-call; match scope |

Platforms, capture components, buses and domain events are different dimensions. Compose approved delivery contracts rather than infer equivalence from brands.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month, analytics-only matched delivery; N fixed-size/rate/freshness/retention/protection sources. A managed replica, B engineered CDC+equal analytical sinks. Operational-event requirements need re-scoping/repricing.

`A = 1800 + volume × 180; B = 8100 + volume × 75`

| Eligible matched sources/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 3,600 | 8,850 |
| 60 | 12,600 | 12,600 |
| 200 | 37,800 | 23,100 |

Synthetic analytical-delivery budget intersection: **60** matched analytical sources/month. 60 sources is hypothetical, not connector limits, CDC throughput or operational-event-platform pricing.

No sources/CDC/slots/publications/topics/method switches/live pipeline restarts/DML. No throughput/latency/retention recovery or real bills. Fivetran evidence is official indexed excerpts after direct 406 responses.


## 🛠️ Presales and production checklist

- [ ] Separate analytical state/history and operational/domain events
- [ ] Qualify exact source family/version/object/method/protection
- [ ] Fix source/table generation/keys/deletes/operations
- [ ] Separate capture/staging/apply/sinks/consumers
- [ ] Approve checkpoints/offsets/retention/restarts/method switches
- [ ] Rows are not business commands or automatic exactly-once
- [ ] Validate source/target/consumer rights without weakening protection
- [ ] Include initial/reseed/history/network/ops/recovery under matched scope

### Daily capability radar (verified vs unverified)

Current Fabric PG Flexible Server docs are GA with qualified networking/HA/tiers; Snowflake mirror docs separate data/metadata paths, target controls and storage-integration staging for restricted sources. [P2][P3] Fivetran official excerpts replace Teleport with Query-Based and require historical sync on switching; direct 406 remains explicit. [P6][P7] ADF separates continuous CDC resources from batch pipelines. [P8]

### Sources / 来源

- **[P1] [Fabric mirroring approaches](https://learn.microsoft.com/en-us/fabric/mirroring/overview)** — Database mirroring replicates data, metadata mirroring references data through shortcuts, and open mirroring accepts qualified change data. Source methods/freshness/billing differ; a current analytical replica is not a generic operational event bus.; accessed 2026-12-23.
- **[P2] [Mirroring Azure PostgreSQL flexible server](https://learn.microsoft.com/en-us/fabric/mirroring/azure-database-postgresql)** — This specific Azure source is GA, supports qualified private-network paths and excludes Burstable tier; source snapshot/log pressure and HA/version limits still matter. Not arbitrary hosted PostgreSQL equivalence.; accessed 2026-12-23.
- **[P3] [Fabric mirroring from Snowflake](https://learn.microsoft.com/en-us/fabric/mirroring/snowflake)** — Managed-table replication, Iceberg metadata shortcuts and periodic view sync differ. Source granular security must be configured at the target. Storage integration supports restricted staging without disabling inline-unload restrictions; staging remains.; accessed 2026-12-23.
- **[P4] [Debezium architecture](https://debezium.io/documentation/reference/stable/architecture.html)** — Kafka Connect source/sink roles, change topics and alternative Server/Engine deployments are explicit. Do not claim Debezium always requires Kafka or that capture alone implements analytical sinks/business effects.; accessed 2026-12-23.
- **[P5] [Debezium outbox event router](https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html)** — Application outbox events and connector routing provide a deliberate business-event pattern, distinct from inferring domain intent from arbitrary changed rows. Consumers still need event identity and effect/replay contracts.; accessed 2026-12-23.
- **[P6] [Fivetran PostgreSQL methods](https://fivetran.com/docs/connectors/databases/postgresql)** — Official indexed excerpts list Logical versus Query-Based and state Teleport was replaced. Full direct retrieval returned 406, so specific method/deletion/version restrictions require project verification.; accessed 2026-12-23.
- **[P7] [Fivetran PostgreSQL method switch](https://fivetran.com/docs/connectors/databases/postgresql/troubleshooting/switch-query-based-logical-replication)** — Official indexed FAQ says switching Query-Based/logical methods requires historical sync; direct page returned 406. No switch or source access was attempted.; accessed 2026-12-23.
- **[P8] [Azure Data Factory CDC approaches](https://learn.microsoft.com/en-us/azure/data-factory/concepts-change-data-capture)** — Continuous CDC factory resources, connector-qualified native mapping-flow CDC and auto-incremental/customer watermark patterns differ. Pipeline/activity names affect default checkpoint identity.; accessed 2026-12-23.
- **[P9] [ADF watermark versus Change Tracking](https://learn.microsoft.com/en-us/azure/data-factory/tutorial-incremental-copy-overview)** — Timestamp/key watermark queries and SQL Change Tracking have different change/delete semantics. Do not call all ADF replication timestamp polling or say ADF cannot capture deletes.; accessed 2026-12-23.
- **[P10] [Lakeflow managed database ingestion](https://docs.databricks.com/aws/en/ingestion/lakeflow-connect/cdc-overview)** — Continuous classic-compute gateway, staging and serverless apply pipeline have separate ownership/costs. An idle scheduled apply stage does not make the continuously running gateway free.; accessed 2026-12-23.
- **[P11] [Openflow PostgreSQL connector](https://docs.snowflake.com/en/user-guide/data-integration/openflow/connectors/postgres/about)** — Current state plus journal, supported replication identity and source operations differ. TRUNCATE is ignored and not equivalent to propagated row deletes. No database or runtime was changed.; accessed 2026-12-23.
- **[P12] [Google Datastream overview](https://docs.cloud.google.com/datastream/docs/overview)** — BigQuery replication differs from change-event output to Cloud Storage and downstream Dataflow/PubSub integrations. Source families/versions/Preview and target paths must be qualified.; accessed 2026-12-23.
- **[P13] [AWS DMS concepts](https://docs.aws.amazon.com/dms/latest/userguide/CHAP_Introduction.html)** — Source/target endpoint replication has explicit constraints, including an AWS endpoint requirement for the described DMS path. It is not an unrestricted any-platform message bus.; accessed 2026-12-23.

> Enterprise CDC/replica/event-bus selection, not source configuration, migration, message delivery, transactions, storage-engine source research or cloud benchmarks. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
