# Manufacturing inventory CDC selection FAQ: a fresh mirror is not available-to-promise inventory

> [中文](manufacturing-inventory-cdc-medallion-selection-faq.md) · [H5](enterprise-data-ai-20261225/manufacturing-inventory-cdc-medallion/workbench.en.html) · [7-Card](enterprise-data-ai-20261225/manufacturing-inventory-cdc-medallion/cards.en.html)
> Manufacturing/supply-chain reference architecture; public connector contracts, synthetic inventory declarations and support budgets, not a real-time SLA, full ATP or reservation approval. Verified: 2026-12-25. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **For supported operational sources consumed mainly in Fabric, evaluate native mirroring first**: database mirroring replicates data; metadata mirroring/shortcuts reference source data. Do not call all three zero-copy. [M1]
- **For replay, multiple consumers and an existing Kafka team, evaluate Debezium+Kafka**: own logs, snapshots/offsets, topics, consumers, target idempotency and operations. Self-managed is not automatically cheaper. [M6]
- **For heterogeneous sources and a small integration team, evaluate Fivetran or existing ADF assets**: distinguish logical replication, Query-Based, native CDC and watermark extraction, including delete/DDL contracts. [M7][M8]
- **Curate bronze/silver/gold and review inventory/reservation watermarks independently**: successful refresh does not certify simultaneous ERP/WMS arrival. Daily planning can remain batch; minute-scale risk analytics may need streaming.
- **Keep promises/reservations in authoritative OLTP applications**: fast replication or Delta ACID does not give an analytical copy business-command authority.

## 🎯 Customer and architect Q&A

### Q1: Why do an inventory dashboard and order promises have different SLAs?

A dashboard explains quantities and reservations at known versions. A promise requires current transactions, concurrent reservations, inbound/quality/safety stock and approved rule versions. Separate analytical copies from authoritative ERP/WMS command services. Classify daily planning, minute-scale risk signals and transaction decisions before choosing CDC latency targets.

### Q2: What must be checked for four Fabric mirroring source families?

Azure SQL with source CDC enabled cannot currently use mirroring; RLS, object privileges and masking are not automatically propagated to OneLake. [M2] PostgreSQL requires version/tier/writable-primary/HA preflight, with DDL/TRUNCATE and reseeding constraints; source policies do not propagate. [M3] Cosmos API/backup prerequisites and explicit-delete versus TTL behavior differ. [M4] Snowflake managed tables replicate data; Iceberg uses metadata/storage connections; views currently synchronize every 12 hours and source warehouse/cloud-services costs remain. [M5] Database-name support is not full source-feature support.

### Q3: When are Debezium, Fivetran or ADF preferable, and what happens to deletes/DDL?

Debezium PostgreSQL transitions from a consistent snapshot to WAL positions and table topics; logical decoding does not provide DDL events. Own retention, schema changes and consumer replay. [M6] Fivetran distinguishes logical replication from Query-Based, with optional delete capture and destination/type transformations. [M7] ADF factory CDC can run continuously while ordinary pipelines are batch. Native mapping CDC, incremental columns and custom watermarks differ; pipeline/activity renames can reset checkpoints. [M8] An updated_at batch is not proof of delete capture or business uniqueness.

### Q4: How should medallion layers and Lambda/Kappa be selected?

Bronze retains source snapshots/change evidence; silver handles keys, units, sequencing, deletes and corrections; gold publishes inventory-contract metrics. [M9] Use batch for daily planning. Consider Kappa for immutable-stream replay through one transformation path, or Lambda for a genuine low-latency risk path plus independent authoritative batch reconciliation, with aligned metric/version/correction contracts. Lakeflow AUTO CDC and unified snapshot/feed modes have explicit key/ordering/mode constraints, not arbitrary cross-system transactions. [M10] Snowflake Streams is an offset, not an event archive; dynamic-table target lag is best-effort staleness, not an interval or guarantee. [M11][M12]

### Q5: Can stock120, reservations35, pending10 and safety15 authorize a promise of60?

Synthetic snapshot arithmetic gives an availability indicator of60, not full ATP. With reservations45 seconds old under a synthetic30-second policy, HOLD even if inventory is20 seconds old. Unknown reservations stay null. Stock50, reservations45, pending10 and safety15 produce−20; do not clip the deficit. The local function checks declared quantities, age and completeness only; it neither validates source arrival nor grants reservations or executes WMS commands.

### Q6: How should five platforms and workload economics be compared?

Fabric emphasizes integrated supported-source analytics; Databricks existing engineering/streaming; Snowflake in-warehouse incremental metrics; Google Datastream BigQuery/object storage; AWS DMS a native analytical composition. Check effective source/target access and connector contracts. [M1][M10–M14] DMS explicitly has no CDC latency SLA, so no invented low-latency ranking. [M14] Budget initial load/reseed, source compute/log retention, network, storage, transforms, queries, BI, support and overlap. Synthetic A=2400+45N and B=8700+15N model support only; N is source tables and210 is arithmetic, not a connector limit or vendor TCO finding.

## 🧭 Architecture, decision tree and sequence

ERP/WMS snapshots and CDC enter bronze; silver handles business keys, sequencing, deletes and units; gold reviews inventory/reservation watermarks before analytical publication. Authoritative OLTP handles promises and reservations independently.

```mermaid
flowchart TD
 A[Manufacturing inventory collaboration] --> B{Current order reservation?}
 B -->|Yes| O[Authoritative OLTP; analytics separately]
 B -->|No| C{Supported source mainly consumed in Fabric?}
 C -->|Yes| F[Preflight mirroring source/target policies]
 C -->|No| D{Replay/multiple consumers and Kafka team?}
 D -->|Yes| K[Debezium Kafka with explicit ownership]
 D -->|No| M[Fivetran or native CDC/existing ADF]
 F --> L[Medallion and delete/correction contracts]
 K --> L
 M --> L
 L --> V{Both watermarks/completeness reviewed?}
 V -->|Unknown or stale| H[HOLD with missing evidence]
 V -->|Yes| P[Publish analytics only; no reservations]
```

```mermaid
flowchart LR
 E[ERP inventory] --> C[Snapshot and CDC]
 W[WMS reservations] --> C
 C --> B[Bronze source evidence]
 B --> S[Silver keys ordering units deletes]
 S --> G[Gold inventory contract]
 G --> V[Dual-watermark publication review]
 V --> A[Dashboard and read-only questions]
 O[Authoritative OLTP service] --> R[Order promise and reservation]
 I[Source/target identity native policies] -.-> C
 I -.-> A
 P[Versions budgets monitoring recovery] -.-> V
```

```mermaid
sequenceDiagram
 participant E as ERP/WMS
 participant C as CDC and lakehouse
 participant V as Publication reviewer
 participant U as Planner
 participant O as Authoritative business service
 E->>C: Snapshot and ordered source changes
 C->>C: Apply keys units deletes corrections
 C->>V: Inventory/reservation versions and watermarks
 V->>V: Review both sources and completeness
 V-->>U: Analytical version or HOLD
 U->>O: Separate authorized reservation request
 Note over C,O: Analytics never replaces an OLTP reservation transaction
```

![Manufacturing: five CDC-to-planning paths](enterprise-data-ai-20261225/manufacturing-inventory-cdc-medallion/architecture.en.svg)

**Freshness, completeness, coherent cross-table versions, target access and command authority are five independent gates. Analytical copies are not authoritative inventory transactions.**

## 📊 Platform and architecture decision matrix

| Platform | Business/team fit | Source/transformation path | Access/source contract | Latency/recovery acceptance | TCO/migration |
| --- | --- | --- | --- | --- | --- |
| Microsoft Fabric [M1–M5][M9] | Fabric/Power BI-first supported-source analytics | Mirroring/ADF→OneLake medallion | Source policy not propagated; type/DDL/delete preflight | Measure both watermarks; rehearse reseed/pause | Source+query/storage/BI/support; not universally free |
| Databricks [M10][M15] | Existing streaming/Unity Catalog engineers | Lakeflow or CDC feed→AUTO CDC | Keys/sequencing/edition/mode constraints | Measure backfill/order/deletes/recovery | Ingestion/stream compute/SQL/AI/operations |
| Snowflake [M11][M12] | In-warehouse incremental metrics | Partner ingest→Streams/Tasks or DT | Stream offset and coordinated-pipeline boundaries | Best-effort target lag; measure source to answer | Ingestion/warehouse/refresh/BI/support |
| Google BigQuery [M13] | Google-native CDC analytics | Datastream→BigQuery/object storage | Sources/backfill/private connectivity/target policy | Measure source→gold→BI; no SLA result here | CDC/target/transform/query/BI/network/support |
| AWS Lakehouse [M14] | AWS/DMS/data-platform engineers | DMS→S3/Redshift composition | Full-load+CDC/start position/source logs | No DMS CDC latency SLA; rehearse recovery | DMS+source/target/network/transforms/BI/support |

These analytical paths are not one interchangeable CDC product. End-to-end design owns business versions and both watermarks. Connector throughput, configured target lag or query success is not a business SLA.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N source tables; managed-native support A=2400+45N, self-managed event support B=8700+15N. Teaching assumptions only, not cloud prices, total TCO, throughput or measured team efficiency.

`A = 2400 + volume × 45; B = 8700 + volume × 15`

| Source tables N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 20 | 3,300 | 9,000 |
| 210 | 11,850 | 11,850 |
| 600 | 29,400 | 17,700 |

Synthetic support-budget crossover: **210** source tables. 210 is a linear teaching-budget crossover, not a recommendation to move210 tables to Kafka or a substitute for support/recovery/quotation evidence.

No Mirroring, Kafka, Fivetran, ADF, DMS or cloud query executed. The local function demonstrates declared dual freshness, unknown values and signed quantities; it is not CDC, source-completeness validation or full ATP.


## 🛠️ Presales and production checklist

- [ ] Separate planning/dashboard needs from authoritative promises
- [ ] Preflight each source version/tier/type/key/DDL
- [ ] Distinguish replication, metadata shortcuts and open mirroring
- [ ] Define snapshot/order/delete/correction/replay contracts
- [ ] Test TTL/TRUNCATE/schema change/reseeding
- [ ] Validate target row/column controls separately from source
- [ ] Display inventory/reservation watermarks and business versions
- [ ] HOLD missing data; retain negative availability
- [ ] Rehearse log retention/disconnect/HA/backfill
- [ ] Complete source/target/query/network/support/migration-overlap quotes

### Daily capability radar (verified vs unverified)

No verified December 25 launch. Recent dated evidence: Oracle integrated CDC GA December 22 and Zerobus persistent streams Beta December 23, with staged rollout. [M15] Current Fivetran docs warn that provider-specific PostgreSQL create-connection service IDs cease acceptance February 1,2027; this is not a same-day launch. [M7] The Cosmos limitations page was updated December 21; review TTL/delete/access without treating an update timestamp as feature GA. [M4]

### Sources / 来源

- **[M1] [Fabric Mirroring overview](https://learn.microsoft.com/en-us/fabric/mirroring/overview)** — Official page fetched: database replication, metadata shortcuts and open mirroring are distinct; freshness depends on source/region/change/network factors. Provisioned-capacity mirroring benefits do not make querying, storage and all source costs free.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M2] [Azure SQL mirroring limitations](https://learn.microsoft.com/en-us/fabric/mirroring/azure-sql-database-limitations)** — Official page fetched: existing source CDC prevents mirroring; source RLS/object permissions/masking are not propagated; DDL can reseed; source feature/type restrictions need preflight.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M3] [PostgreSQL mirroring limitations](https://learn.microsoft.com/en-us/fabric/mirroring/azure-database-postgresql-limitations)** — Official page fetched: writable primary, version/tier/HA constraints, no source permission propagation; existing-table DDL and TRUNCATE restrictions; stop/start reseeds.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M4] [Cosmos DB mirroring limitations](https://learn.microsoft.com/en-us/fabric/mirroring/azure-cosmos-db-limitations)** — Official page fetched: API for NoSQL/account backup prerequisites; explicit delete and TTL soft-delete are different; stop/start reseeds. Current page updated December 21, not a verified December 25 release.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M5] [Snowflake mirroring](https://learn.microsoft.com/en-us/fabric/mirroring/snowflake)** — Official page fetched: managed-table replication versus Iceberg metadata/storage connection; views sync every 12 hours; source granular security reconfigured; source warehouse/cloud-services costs remain.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M6] [Debezium PostgreSQL connector](https://debezium.io/documentation/reference/stable/connectors/postgresql.html)** — Official connector page fetched: initial consistent snapshot and WAL-position continuation, table topics, inserts/updates/deletes; PostgreSQL logical decoding does not emit DDL events. Snapshot/offset/retention/consumer behavior are separate contracts.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M7] [Fivetran PostgreSQL connector](https://fivetran.com/docs/connectors/databases/postgresql)** — Official page fetched: logical replication versus Query-Based incremental sync, optional delete capture for Query-Based, type transformations and re-sync. Provider-specific create-connection service IDs are deprecated until February 1, 2027.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M8] [Change data capture in Azure Data Factory](https://learn.microsoft.com/en-us/azure/data-factory/concepts-change-data-capture)** — Official page fetched: factory CDC resource, native mapping data-flow CDC, auto incremental and customer-managed watermark paths differ; pipeline/activity name changes can reset checkpoints.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M9] [Fabric medallion lakehouse architecture](https://learn.microsoft.com/en-us/fabric/onelake/onelake-medallion-lakehouse-architecture)** — Official page fetched: bronze raw, silver enrichment and gold curated data; layer-specific lakehouses/warehouse options and materialized lake-view orchestration. Layer names are not a source-completeness certificate.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M10] [Lakeflow AUTO CDC APIs](https://docs.databricks.com/aws/en/ldp/cdc)** — Official page fetched: keys/sequencing, CDC feed versus snapshots, SCD choices and edition requirements. The documented unified snapshot/feed pattern has explicit ordering and mode constraints; not a generic cross-system transaction.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M11] [Snowflake streams](https://docs.snowflake.com/en/user-guide/streams-intro)** — Official page fetched: transactional change offsets and consumption; a stream is an offset, not a Kafka-style event archive; plain SELECT does not advance it.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M12] [Snowflake dynamic-table target lag](https://docs.snowflake.com/en/user-guide/dynamic-tables-target-lag)** — Official page fetched: staleness target, not refresh interval or guarantee; coordinated pipeline snapshot consistency does not certify external source arrival.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M13] [Google Datastream overview](https://cloud.google.com/datastream/docs/overview)** — Official page fetched: CDC/backfill, BigQuery or Cloud Storage targets and private connectivity; no end-to-end inventory SLA measured here.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M14] [AWS DMS ongoing replication](https://docs.aws.amazon.com/dms/latest/userguide/CHAP_Task.CDC.html)** — Official page fetched: full-load+CDC versus CDC-only; native start positions; explicitly no CDC latency SLA and not real-time replication.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M15] [December 2026 Azure Databricks releases](https://learn.microsoft.com/en-us/azure/databricks/release-notes/product/2026/december)** — Official dated page fetched: Oracle integrated CDC GA December 22 and Zerobus persistent streams Beta December 23; staged rollout. These do not make all connectors or downstream publication exactly-once.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> For manufacturing/supply-chain data, application and identity owners. Analytical collaboration remains separate from inventory commands; public contracts and synthetic budgets differ. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
