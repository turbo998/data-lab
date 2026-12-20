# Manufacturing inventory CDC FAQ: validate deletes and schema contracts before comparing mirroring, Kafka and managed ingestion

> [中文](inventory-cdc-contracts-selection-faq.md) · [H5](enterprise-data-ai-20261220/inventory-cdc-contracts/workbench.en.html) · [7-Card](enterprise-data-ai-20261220/inventory-cdc-contracts/cards.en.html)
> Synthetic inventory architecture and budget case; no cloud CDC performance/correctness experiment or vendor quote. Verified: 2026-12-20. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Shortlist Fabric Mirroring** for supported sources and a Fabric analytics destination. Database mirroring replicates; metadata mirroring references shortcuts. Do not label both zero-copy.[C1]
- **Shortlist Debezium + Kafka** for multiple consumers, independent replay and transformations, with a team that owns slots, WAL, lag and permissions.[C3]
- **Shortlist Fivetran / ADF** for multi-source or existing enterprise pipelines and explicit refresh windows; CDC, incremental queries and scheduled Copy have different contracts.[C4][C5]
- **Compare native destination ingestion first**: Lakeflow, Openflow, Datastream and AWS zero-ETL against the actual source/version/network/delete/DDL requirements.[C6][C7][C8][C9]
- **Business boundary**: analytical inventory supports collaboration, not atomic reservation or oversell prevention. Show missing watermarks and replication gaps explicitly.

## 🎯 Customer and architect Q&A

### Q1: What fails first in inventory collaboration?

ERP, WMS and channels disagree on on-hand, reserved, in-transit, loss, units and cutoff time. Align keys/units in silver and expose gold inventory with a watermark. Suggestions do not reserve stock; the transactional service must recheck and reserve atomically.

### Q2: Is Mirroring replication or zero-copy?

Database mirroring replicates changes into OneLake Delta; metadata mirroring synchronizes catalogs and references source data through shortcuts. Storage, network and permission reviews differ. Replication benefits do not make capacity, querying, excess storage or source costs free.[C1]

### Q3: Can Fabric mirror every production PostgreSQL table?

No. Check supported primary/version/tier, unsupported Burstable, source permissions not propagated, DDL/TRUNCATE/partition/type limits and possible full reseeding. Exclude sensitive cost columns or enforce target policies explicitly; do not assume source RLS is inherited.[C2]

### Q4: When is Kafka worth operating?

When changes feed analytics, search and event services with independent retention/replay. Debezium snapshots then reads WAL; stalled slots can grow source WAL. Define keys, event identity, source positions and idempotent consumption. Kafka acceptance is not proof of end-to-end exactly-once.[C3]

### Q5: Why test managed-connector deletes and DDL?

Openflow PostgreSQL requires a supported identity key for updates/deletes, ignores TRUNCATE, and treats rename as drop/add. Added columns do not backfill old rows automatically. Assess each connector's contract and isolate downstream commitments when unsupported changes occur.[C7]

### Q6: How do Fivetran and ADF compare?

Fivetran offers initial/incremental replication and private connectivity; verify source, destination, plan and actual price. ADF suits existing orchestration, transformations and private runtimes, but timestamp-based copying can miss physical deletes. Without CDC/tombstones or full reconciliation, do not claim source/target equivalence.[C4][C5]

### Q7: How is freshness demonstrated?

Capture business event time, source commit position, ingestion/merge time, gold publish time and report watermark. Check clock skew and idle-source heartbeats. Low queue lag does not establish source completeness. Reconcile by business key after recovery, DDL, key changes and backfill.

### Q8: What cost denominator is comparable?

Match changes, snapshot size, retention, replay count, consumer paths and required freshness. Include query/capacity, connector/runtime, source logs, network, labor and recovery. The example's million changes/month is a synthetic workload unit, not a vendor billing meter.

## 🧭 Architecture, decision tree and sequence

Inventory starts at the source transaction commit and ends at a reconciled gold watermark. Control-plane responsibilities include connection identity, target permissions, contracts and failure isolation.

```mermaid
flowchart TD
 A[Inventory sync] --> B{Native source/type/DDL contract met?}
 B -->|Yes and Fabric destination| F[Fabric Mirroring]
 B -->|No or multiple replay consumers| K{Kafka operating team?}
 K -->|Yes| D[Debezium + Kafka]
 K -->|No| M[Managed ingestion with explicit refresh SLA]
 M --> L[Lakeflow / Openflow / Datastream / AWS zero-ETL]
 A --> P{Batch-only existing pipelines?}
 P -->|Yes| E[ADF / Fivetran + delete contract]
 F --> T[Test snapshots updates deletes DDL watermarks]
 D --> T
 L --> T
 E --> T
```

```mermaid
flowchart LR
 O[ERP/WMS OLTP] --> M[Managed database replication]
 O --> C[Debezium CDC]
 C --> K[Kafka retention/replay]
 M --> B[Bronze]
 K --> B
 B --> S[Silver keys units deletes reconciliation]
 S --> G[Gold inventory watermark]
 G --> A[Q&A and collaboration BI]
 A --> H[Human review/business service]
 H -.Atomic reservation.-> O
 P[Connection identity target row/column policies contracts] --> M
 P --> C
 P --> G
```

```mermaid
sequenceDiagram
 participant O as WMS OLTP
 participant C as Mirror/CDC
 participant S as Silver reconciliation
 participant G as Gold BI
 participant T as Reservation service
 O->>C: Committed update and source position
 C->>S: Snapshot/update/delete
 S->>S: Deduplicate reconcile verify contract
 S-->>G: Verified stock and watermark
 G->>T: Reservation suggestion only
 T->>O: Recheck and atomically reserve
 O-->>T: Success or insufficient stock
 Note over C,G: Unsupported DDL/delete isolates downstream rather than returning stale success
```

![Inventory CDC compares replication and event-bus paths; reservations stay in OLTP](enterprise-data-ai-20261220/inventory-cdc-contracts/architecture.en.svg)

**Replication success is not a stock promise; missing deletes, watermarks or reconciliation must pause automatic replenishment.**

## 📊 Platform and architecture decision matrix

| Platform/component | Ingestion/buyer boundary | Freshness/correctness acceptance | Build/operate cost | TCO/migration |
| --- | --- | --- | --- | --- |
| Fabric [C1][C2] | Supported-source Mirroring -> OneLake | Validate deletes/DDL/types/target access; no latency measured here | Managed ingestion; governance/reseed still operated | Query/capacity/excess storage/source costs separate |
| Databricks [C6] | Lakeflow Connect -> UC streaming tables | Per-connector release state, gateway and snapshot contract | Managed gateway/staging; source access/network remain | Serverless/gateway/storage plus portable data contracts |
| Snowflake [C7] | Openflow PostgreSQL -> current state + journal | Identity key; ignored TRUNCATE; rename/backfill handling | Runtime and failed-table recovery | Runtime/warehouse/journal storage; no source-policy inheritance claim |
| GCP / AWS [C8][C9] | Datastream -> BigQuery; RDS zero-ETL -> supported target | Actual source/version/region/network/backfill | Managed CDC; target policies separately reviewed | Source/log/network/query costs are not zero |
| Cross-platform [C3][C4][C5] | Debezium/Kafka or Fivetran/ADF | Replay idempotency, deletes, DDL and fail-closed behavior | Kafka on-call vs managed-plan costs | Same retention/replay; scheduled Copy is not automatically CDC |

Near-real-time is not a fixed business SLA. Source compatibility and recovery contracts matter more than a zero-ETL label.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A/B paths with low-fixed/high-variable versus high-fixed/low-variable budgets. Volume is million changes/month, not a vendor meter. Add source WAL, snapshots/replay, queries, network and labor separately.

`A = 500 + volume × 15; B = 2500 + volume × 5`

| Million changes/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 1,250 | 2,750 |
| 200 | 3,500 | 3,500 |
| 800 | 12,500 | 6,500 |

Hypothetical cost crossover: **200** million changes/month. Only compares hypothetical A/B budgets. Delete correctness and freshness are prerequisites, not constraints to bypass for a lower budget.

PoC targets, not measurements: identical snapshots, updates, physical deletes, duplicates, DDL and recovery. Reconcile keys/source positions and measure P95 freshness and source WAL under sustained/peak load.


## 🛠️ Presales and production checklist

- [ ] Define stock semantics, keys, units, source positions and target watermarks
- [ ] Verify source versions/types/partitions/keys/DDL/deletes per table
- [ ] Use least-privilege source identity and separately test target policies
- [ ] Test initial snapshot, replay, idempotency, late updates and deletes
- [ ] Test HA/PITR, gateway outages and WAL-retention alarms
- [ ] Isolate and reconcile unsupported TRUNCATE/rename
- [ ] Account for complete monthly costs, not replication benefits alone
- [ ] Keep final atomic stock reservation in the original OLTP service

### Daily capability radar (verified vs unverified)

Track managed ingestion that reduces operations without hiding contracts. Fabric's Dec 2 overview distinguishes mirroring types; Lakeflow's Dec 15 page distinguishes CDC gateways from query-based ingestion; Openflow documents keys/TRUNCATE/rename.[C1][C6][C7] These are verified current capabilities/document updates, not Dec 20 launches or popularity rankings. Verify AWS/GCP source/region matrices in the customer environment; do not invent additions.[C8][C9][C10]

### Sources / 来源

- **[C1] [Fabric Mirroring overview](https://learn.microsoft.com/en-us/fabric/mirroring/overview)** — Updated 2026-12-02; database mirroring replicates data, metadata mirroring uses shortcuts; near-real-time is workload-dependent; query compute remains charged.; accessed 2026-12-20.
- **[C2] [Fabric PostgreSQL mirroring limitations](https://learn.microsoft.com/en-us/fabric/mirroring/azure-database-postgresql-limitations)** — Official source: primary only, Burstable unsupported, source permissions not propagated, DDL/reseed and unsupported types must be checked.; accessed 2026-12-20.
- **[C3] [Debezium PostgreSQL connector](https://debezium.io/documentation/reference/stable/connectors/postgresql.html)** — Snapshot then committed change events to Kafka; WAL positions, slots, privileges and connector-specific schema/type behavior.; accessed 2026-12-20.
- **[C4] [Fivetran database connectors](https://fivetran.com/docs/connectors/databases)** — Initial sync and incremental batches; supported-source/network and schema handling are connector-specific; no quoted pricing.; accessed 2026-12-20.
- **[C5] [Azure Data Factory Azure SQL connector](https://learn.microsoft.com/en-us/azure/data-factory/connector-azure-sql-database)** — Copy/transformation and managed/private integration runtimes; scheduled copying is not automatically CDC correctness.; accessed 2026-12-20.
- **[C6] [Lakeflow Connect connector concepts](https://docs.databricks.com/aws/en/ingestion/lakeflow-connect/)** — Updated 2026-12-15; managed CDC includes gateway and staging storage; query-based and streaming connectors differ; release states vary.; accessed 2026-12-20.
- **[C7] [Snowflake Openflow PostgreSQL connector](https://docs.snowflake.com/en/user-guide/data-integration/openflow/connectors/postgres/about)** — Replication key required for updates/deletes; TRUNCATE ignored; column rename is drop plus add; journal and current-state tables.; accessed 2026-12-20.
- **[C8] [Google Datastream overview](https://docs.cloud.google.com/datastream/docs/overview)** — Serverless CDC/backfill into BigQuery or change-event streams into Cloud Storage; source and private-network prerequisites.; accessed 2026-12-20.
- **[C9] [Amazon RDS zero-ETL](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/zero-etl.html)** — Fully managed replication to supported Redshift/SageMaker lakehouse targets; region/engine matrix must be verified.; accessed 2026-12-20.
- **[C10] [Databricks December 2026 release notes](https://docs.databricks.com/aws/en/release-notes/product/2026/december)** — Verified recent managed-connector additions and staged releases; not proof of December 20 availability or source compatibility.; accessed 2026-12-20.

> For architecture/PoC review; actual replication correctness, business SLA and vendor billing remain to be validated. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
