# Cosmos order analytics FAQ: why do repeated IDs, TTL and mirroring need different contracts from relational rows?

> [中文](ecommerce-cosmos-mirror-identity-ttl-selection-faq.md) · [H5](enterprise-data-ai-20261222/ecommerce-cosmos-mirror-identity-ttl/workbench.en.html) · [7-Card](enterprise-data-ai-20261222/ecommerce-cosmos-mirror-identity-ttl/cards.en.html)
> Synthetic orders/ingestion budgets; no databases, key rotation, backup/mirror changes, protection weakening or deletion. Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Preserve full identity**: partition key plus id identifies an item; two partitions may contain legitimate order-one items. Downstream id-only deduplication can lose data. [P1]
- **Choose A for qualified current-state analytics**: native Mirror plus separate approved history when required. Choose B for complex replay/transformation/multiple targets with explicit feed modes.
- **Current state is not every transition**: LatestVersion can omit intermediate states/deletes; AllVersionsAndDeletes has separate backup/retention/start rules. [P2][P3]
- **TTL is component-specific**: all-versions feed can capture purge events while current Mirror restrictions explicitly exclude TTL soft-delete. [P2][P3]
- **Current text beats cached snippets**: the December 21 page supports Workspace identity/Entra RBAC; that does not imply every managed identity is supported. [P2]
- **Do not conflate source families**: Cosmos NoSQL, Mongo-compatible Azure DocumentDB and DynamoDB are different sources. Target JSON ingestion or zero-ETL is not direct source capture. [P5–P8]

## 🎯 Customer and architect Q&A

### Q1: Why are repeated order IDs not necessarily duplicates?

Item IDs are unique inside logical partitions; retain partition, source/container and generation. [P1] Synthetic A/order-one=$100 and B/order-one=$200 total $300; id-only Silver deduplication incorrectly drops one. This is a downstream counterexample, not a claim that Fabric's native mirror overwrites items. Tenant and partition key need not be identical.

### Q2: What do current mirrors and the feed modes preserve?

Current analytics is not an authoritative transition ledger. LatestVersion can omit intermediate changes/deletes. AllVersionsAndDeletes retains types/intermediate changes only within continuous-backup retention and has different start/checkpoint rules. [P3] Current Created/Paid/Cancelled state cannot reconstruct authoritative payments/refunds. Govern history/retention explicitly rather than assuming permanent capture or complete multi-copy erasure from source TTL.

### Q3: Why does the feed capture TTL but the mirror excludes it?

Different paths have different contracts. AllVersionsAndDeletes reports TTL deletions when purged, not necessarily at the expiration instant. Current Mirror limitations separately exclude TTL soft-delete. [P2][P3] Test normal deletes, business markers, expiration, purge and downstream-copy disposition independently. Analytics retention, privacy disposal and business history have separate owners.

### Q4: What are Fabric identity/protection gates?

Current December 21 text lists read-write keys, Entra ID and Fabric Workspace identity with readMetadata/readAnalytics RBAC; read-only keys are unsupported. Older summaries cannot override this, nor can Workspace support be generalized to arbitrary MIs. This source path also has backup, multi-write, protection/network, viewer and failover limits. [P2] If required controls do not match, stop or choose an approved alternative; do not lower encryption/network protections to make mirroring fit.

### Q5: Does automatic schema discovery fix analytics semantics?

No. New properties, missing properties and incompatible types can change columns/NULLs. Do not turn unknown money into zero. Nested JSON may need reviewed expansion without multiplying order values. Preserve source keys, schema/generation and field existence/types, then create typed Silver values/currencies/lines. Recreated containers and reseeds need explicit continuity/reconciliation rather than assumed historical identity. [P2]

### Q6: How compare platforms without inventing equivalent connectors?

Existing Cosmos NoSQL/Fabric customers can qualify Mirror; Spark teams can evaluate the native Cosmos connector with explicit mode/SDK/checkpoints. Existing bookmarks override startFrom. [P4] Snowpipe and BigQuery Write API ingest targets rather than capture Cosmos. Datastream's Azure DocumentDB support is Mongo-compatible, not NoSQL API. DynamoDB-to-Redshift uses another source engine. Unverified direct support stays unverified rather than being declared absent, and a source-engine migration includes application costs. [P5–P8]

### Q7: What is a fair TCO and PoC scope?

For current views plus approved change archives, synthetic A includes Mirror and independent history; B maintains both in a unified feed pipeline. A2000+100N and B8000+40N use million matched changes and cross at N100. Include backup/source reads/checkpoints/history/current compute/network/protection/reconciliation/on-call. Test repeated IDs, rapid updates, deletes/TTL, type drift, recreated containers, expired checkpoints, failover, rights/controls and business watermarks.

## 🧭 Architecture, decision tree and sequence

Full source identity and schema/delete contracts feed Bronze; current state and approved history remain separate, with typed/generation checks before scoped Gold.

```mermaid
flowchart TD
 A[Cosmos order analytics] --> B[Verify source API/identity/protection/backup]
 B --> C{Current view only and Mirror fits?}
 C -->|Yes| D[Native Mirror; validate types/TTL/rights]
 C -->|History/transforms| E[Explicit feed/checkpoints/approved archive]
 D --> F[Add independent history if required]
 E --> G[Reconcile current/history separately]
 F --> G
 G --> H{Source/target/controls/business contract accepted?}
 H -->|No| I[Show gaps; do not release]
 H -->|Yes| J[Owner-approved Gold/audiences]
```

```mermaid
flowchart LR
 O[Cosmos NoSQL orders] --> M[Qualified Mirror current view]
 O --> F[Explicit feed mode/checkpoints]
 F --> B[Approved Bronze archive]
 M --> S[Silver current product]
 B --> S
 K[Source/container/generation/partition/id] --> S
 T[Schema/delete/TTL/retention/access contract] --> S
 S --> G[Gold metrics/scoped history]
 G --> A[Authorized BI/Data Agent]
 P[OLTP order/payment services] --> W[Separate business authority]
```

```mermaid
sequenceDiagram
 participant O as Source order
 participant C as Capture path
 participant S as Silver verifier
 participant G as Gold consumer
 O->>C: Changes under full source identity
 C-->>S: Current and/or mode-qualified evidence
 S->>S: Check types/generation/TTL/delete/continuity
 S-->>G: Scoped values/history/watermark/unknowns
 Note over O,G: Support does not automatically transfer across components
```

![Cosmos orders: identity, current views and change evidence](enterprise-data-ai-20261222/ecommerce-cosmos-mirror-identity-ttl/architecture.en.svg)

**Same id does not imply the same item; JSON writes do not prove source capture, and Mirror, feed mode, TTL and disposition are separate contracts.**

## 📊 Platform and architecture decision matrix

| Platform path | Customer fit | Source/history boundary | Engineering/governance | Performance/TCO |
| --- | --- | --- | --- | --- |
| Fabric Mirror [P2] | Existing Cosmos NoSQL/Fabric | Source API/backup/identity/TTL/schema limits | Current/history/target rights/controls/generations | Source/backup/archive/capacity/reconciliation; latency pending |
| Databricks/Spark [P3][P4] | Spark/transforms/replay teams | Cosmos mode/SDK/checkpoints, not only Delta CDF | Full keys/deletes/bookmarks/current/history | Reads/compute/state/history/on-call; matched tests |
| Snowflake landing [P5] | Warehouse/approved source delivery | File Snowpipe is not Cosmos capture | Bridge/file schemas/deletes/current views | Capture/transport/load/warehouse/history; direct support unverified |
| GCP landing [P6][P7] | BigQuery/approved bridges | Mongo Azure DocumentDB differs from Cosmos NoSQL | Source SDK versus target streams/offsets | Source/network/write/SQL/history/governance |
| AWS/Redshift [P8] | AWS consumers or explicit source migration | DynamoDB zero-ETL is a different source | Bridge or application migration/delete/history contracts | Source/delivery/target/migration/on-call; no brand equivalence |

Verify source API and target-ingestion responsibilities first. Unverified does not mean absent, and replacing a source engine is not merely replacing a connector.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: A native current views plus independent approved archives, B unified feeds with matched scope; N=million changes. History is included in A assumptions, not omitted to favor Mirror.

`A = 2000 + volume × 100; B = 8000 + volume × 40`

| Million matched changes/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 3,000 | 8,400 |
| 100 | 12,000 | 12,000 |
| 500 | 52,000 | 28,000 |

Synthetic steady-state crossover: **100** million matched changes/month. N100 applies only to these budgets; backup/history/types/deletes/controls/source APIs alter TCO. Not native throughput.

100+200=300 is a synthetic downstream-key example, not a Fabric defect reproduction. No Mirror/feed/TTL/rights/keys/cloud ingestion ran; no completeness/latency/savings claim.


## 🛠️ Presales and production checklist

- [ ] Identify the complete source API/family
- [ ] Preserve account/container/generation/partition/id
- [ ] Separate current states/business ledgers/history
- [ ] Qualify mode/backup/retention/start/checkpoint
- [ ] Test normal delete/markers/TTL/purge/copies separately
- [ ] Do not replace missing/type-drift NULLs with zero
- [ ] Use current identity docs; stop on protection mismatch
- [ ] Reconcile recreated/failover/reseeded generations and freshness

### Daily capability radar (verified vs unverified)

The current December 21 Mirror text adds Workspace identity and readMetadata/readAnalytics compared with older cached summaries; do not generalize to arbitrary MIs. Feed TTL capture is not Mirror TTL support. Google's Azure DocumentDB source is explicitly vCore Mongo-compatible, distinct from Cosmos NoSQL. Current contracts, not same-day launch or tenant-test claims. [P2][P3][P6]

### Sources / 来源

- **[P1] [Cosmos DB item identity and partitioning](https://learn.microsoft.com/en-us/azure/cosmos-db/partitioning)** — Partition key plus item ID identifies an item; ID alone is not globally unique across partitions. This is a downstream business-key requirement, not evidence of a mirroring defect.; accessed 2026-12-23.
- **[P2] [Fabric Cosmos Mirroring current limitations](https://learn.microsoft.com/en-us/fabric/mirroring/azure-cosmos-db-limitations)** — Current December21 text covers NoSQL-only source family, continuous backup, Workspace identity/Entra/read-write key authentication, TTL/schema/reseed and source-specific protection constraints. Older cached summaries differ.; accessed 2026-12-23.
- **[P3] [Cosmos change-feed modes](https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-modes)** — LatestVersion omits deletes/intermediate states; AllVersionsAndDeletes includes TTL purge changes within continuous-backup retention and has different starting/checkpoint semantics.; accessed 2026-12-23.
- **[P4] [Cosmos change feed with Spark](https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-spark)** — Spark connector pull/checkpoint responsibilities and explicit modes. Existing checkpoint bookmarks override startFrom; validate actual connector/SDK compatibility.; accessed 2026-12-23.
- **[P5] [Snowpipe file-ingestion scope](https://docs.snowflake.com/en/user-guide/data-load-snowpipe-intro)** — File-stage ingestion is not Cosmos NoSQL change capture. Source bridge, JSON/Parquet contracts, deletes and current-state transformations remain separate.; accessed 2026-12-23.
- **[P6] [Datastream MongoDB-compatible source families](https://docs.cloud.google.com/datastream/docs/configure-mongodb)** — Azure DocumentDB/vCore MongoDB-compatible support is not Cosmos NoSQL API support. Do not treat similarly named sources as interchangeable.; accessed 2026-12-23.
- **[P7] [BigQuery Storage Write API](https://docs.cloud.google.com/bigquery/docs/write-api-grpc)** — Target ingestion differs from source capture; default stream is at-least-once, application-created offset streams have separate guarantees.; accessed 2026-12-23.
- **[P8] [DynamoDB zero-ETL to Redshift](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/RedshiftforDynamoDB-zero-etl.md)** — The source is DynamoDB, with initial/incremental exports and prerequisites—not an equivalent Cosmos NoSQL connector. A source-engine migration changes the application contract.; accessed 2026-12-23.

> E-commerce source contracts and assumed budgets; no database access, protection weakening, real TTL disposition, model benchmark or cloud interoperability certification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
