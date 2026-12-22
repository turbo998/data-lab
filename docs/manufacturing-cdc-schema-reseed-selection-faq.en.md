# Manufacturing CDC FAQ: why can adding a column require reseeding, and why is a green connector not usable inventory?

> [中文](manufacturing-cdc-schema-reseed-selection-faq.md) · [H5](enterprise-data-ai-20261222/manufacturing-cdc-schema-reseed/workbench.en.html) · [7-Card](enterprise-data-ai-20261222/manufacturing-cdc-schema-reseed/cards.en.html)
> Synthetic inventory/schema and constant-rate budgets; no database, slot, production table or real permission changes; no cloud recovery measurement. Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Choose a change contract before a CDC brand**: quantity units, warehouse keys, batches and deletion semantics can change meaning; copied columns do not prove history or readiness.
- **Fabric is source-specific**: Azure SQL and PostgreSQL DDL behavior differs; PostgreSQL changes require stop/start and starting reseeds all tables. Source permissions do not propagate. [P1][P2]
- **Managed connectors retain recovery duties**: Lakeflow PostgreSQL is Public Preview; Openflow renames soft-delete the old column and add a new one. [P3][P4]
- **Kafka does not insure every DDL**: Debezium PostgreSQL emits no DDL events; teams still own schemas, sinks, keys, replay and WAL. [P7]
- **Reset is not universal**: Copy job Reset preserves target rows; the documented Fivetran rename re-sync truncates the target. [P8][P9]
- **300 seconds is synthetic planning**: 1.2M rows /10K per second=120s; 500 incoming/s creates 60K backlog;1500 apply/s leaves 1000 net/s, requiring 60s, plus 120s validation.

## 🎯 Customer and architect Q&A

### Q1: Why review a simple inventory column change?

A nullable comment differs from changing units from items to cases, warehouse keys or lot meaning. Contract each table's types/precision, keys, deletes/truncate, historical backfill, effective versions and consumers. OLTP reservation services remain authoritative for inventory commitments; analytical copies provide only watermarked insight.

### Q2: Why does zero-ETL Mirroring still reseed?

Zero-ETL is not zero transfer, recovery cost or synchronous transactions. Azure SQL DDL can restart the changed table snapshot; stop/start reseeds all tables. Existing source CDC has compatibility restrictions, not an invitation to disable production controls. [P1] Azure PostgreSQL existing-table DDL requires stop/start, starting reseeds all tables and TRUNCATE is unsupported. Both source paths require independent destination access policies. [P2]

### Q3: How do Lakeflow and Openflow differ for PostgreSQL?

Lakeflow PostgreSQL remains Public Preview. Enabled inline DDL handles new/inactive dropped columns; rename/type/key changes require full refresh. Newly selected columns do not automatically backfill history; failover or slot replacement can silently miss changes. [P3] Current Openflow supports primary-key changes while a valid replication key remains, contrary to older blanket restrictions. Rename means soft-delete+add, new columns do not backfill existing rows, and TRUNCATE is ignored. Incompatible types and numeric precision/scale changes stop a table. [P4]

### Q4: Do Google/AWS managed CDC paths handle every DDL?

No. Datastream lists drops, middle-column additions, type/order changes and drop/recreate as possible downstream corruption/failure cases; hot tables can block a shared slot/stream. [P5] DMS's general DDL list is qualified by exact source, target and task settings. Rapid DDL-DML-DDL and custom historical CDC starts spanning DDL can behave unpredictably. Do not generalize one engine's support across every lakehouse target. [P6]

### Q5: When consider Debezium, Fivetran or Copy job?

Debezium suits teams owning multi-consumer replay/retention plus Kafka, connectors, sinks and on-call. PostgreSQL logical decoding emits no DDL; incremental snapshots cannot overlap schema changes and key updates have old-key delete/tombstone/new-key create semantics. [P7] Fivetran reduces connector operations but the documented table rename is a new table/full re-sync that truncates its target. [P9] Periodic copy can suit relaxed latency, but watermark mode misses deletes; Copy job Reset clears checkpoints, not rows, and append reloads can duplicate. Qualified CDC mode is separate. [P8]

### Q6: Why divide backlog by net rather than gross apply rate?

Writes continue while catching up. Assuming CDC application pauses for the 120-second snapshot,500 events/s accumulate 60000 events. Net headroom 1500-500=1000 events/s clears them in 60s, not 40s. Add 120s validation for 300s total. With positive backlog and apply<=incoming, catchup has no finite time and remains null. Constant rates omit skew, retries, network variability, source impact and extra snapshots; this is neither WAL safety nor vendor RTO.

### Q7: What evidence permits downstream promotion?

Record old/new schema, snapshot generation, comparable source checkpoint, watermark, row/control totals, deletes/key changes/nulls, precision and negative rights cases. An incomplete empty snapshot is not zero inventory. Retain the prior published Gold version with an explicit stale state; do not blend generations. Owners approve source-specific reseed/rollback/promotion. LSNs across different sources are not directly comparable, and a reused slot name does not prove continuity.

### Q8: How include recovery in five-platform TCO?

A is a lower-fixed dedicated managed-ingestion budget; B a higher-fixed replayable CDC service, not vendor labels. N=million changes/month; A4000+80N and B12000+40N cross atN 200. Review source load, gateways/slots, snapshot reads, backfills, targets, network, on-call and drills. Provider billing units do not imply equal throughput, and hypothetical budget lines do not identify a cheaper native platform.

## 🧭 Architecture, decision tree and sequence

Separate schema approval/control from replication; retain snapshot/CDC evidence in Bronze, validate generation and continuity in Silver, and publish versioned Gold to approved readers.

```mermaid
flowchart TD
 A[Inventory schema change] --> B{Exact connector handles it online?}
 B -->|Unknown/no| C[Approve maintenance/reseed/old release]
 B -->|Yes| D[Check history/inactive columns/keys/types]
 C --> E[Validate generation and continuity]
 D --> E
 E --> F{Positive backlog and apply no faster than arrivals?}
 F -->|Yes| G[No finite catchup; change plan]
 F -->|No| H[Reconcile rights/deletes/business watermark]
 H --> I[Owner promotion/rollback decision]
```

```mermaid
flowchart LR
 P[ERP/WMS OLTP] --> S[Snapshot and CDC Bronze]
 C[Approved schema/runbook control] --> P
 C --> S
 S --> V[Silver generation/key/delete/type checks]
 O[Offsets plus source/schema identity] --> V
 V --> G[Versioned Gold inventory]
 I[Destination access policies] --> G
 G --> A[BI or Data Agent]
 A --> R[Insight plus watermark]
 T[OLTP reservation service] --> B[Approved business action]
 R --> B
```

```mermaid
sequenceDiagram
 participant O as Change owner
 participant C as Connector
 participant V as Silver verifier
 participant G as Published Gold
 O->>C: Approved DDL and native recovery plan
 C->>V: Snapshot generation and continuous changes
 V-->>O: History/delete/key/type/rights differences
 Note over C,V: Slot names and running status do not prove continuity
 O->>V: Resolve gaps and approve matched cutoff
 V->>G: Promote reconciled version
 G-->>O: Revision/watermark and retained rollback
```

![Inventory schema changes, reseeding and promotion](enterprise-data-ai-20261222/manufacturing-cdc-schema-reseed/architecture.en.svg)

**Running CDC, detected DDL or a finished snapshot does not prove historical completeness, inherited rights or executable inventory commitments.**

## 📊 Platform and architecture decision matrix

| Platform/path | Team fit | DDL/recovery contract | Operations/governance | Latency/concurrency/TCO |
| --- | --- | --- | --- | --- |
| Fabric Mirroring [P1][P2] | Fabric and supported Azure sources | SQL/PG differ; PG stop/start reseeds all | Compatibility, source impact, destination rights, generations | Measure business freshness/reseed; not OLTP SLA |
| Databricks Lakeflow [P3] | UC/Delta; accepts Public Preview | Conditional inline DDL; rename/type/key refresh | Continuous classic gateway, slots/failover/history | Gateway/pipeline/refresh/on-call; matched load |
| Snowflake Openflow [P4] | Snowflake consumers/connector operators | Rename soft-delete+add; valid-key changes supported | Runtime/warehouse/journal/NULL/truncate validation | Runtime/warehouse/retention/recovery; P95 pending |
| GCP Datastream [P5] | Managed source replication to targets | Several PG schema changes can corrupt/fail | Slots/WAL/hot-table isolation/source-target contracts | CDC/backfill/target/network; throughput pending |
| AWS DMS [P6] | AWS migration and ongoing replication | Exact source/target/settings qualify DDL | Ordered changes, target preparation, checkpoints/rollback | Replication/target/logs/drills; no compute equivalence |
| Cross-platform [P7][P8][P9] | Kafka engineering or managed/batch teams | Debezium, Fivetran re-sync and Copy Reset differ | Replay/sink/dedup/delete and target protection | Retention/on-call/reseed/reprocessing cost |

Compare the same source and destination contract before platforms. Never automatically disable CDC, delete slots or clear production targets for an experiment.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month; N=million changes/month. A lower-fixed dedicated managed path, B higher-fixed replayable CDC service. Budgets assume planned compute/operations, not brand prices; quote recovery events, network and drills explicitly.

`A = 4000 + volume × 80; B = 12000 + volume × 40`

| Million changes/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 8,000 | 14,000 |
| 200 | 20,000 | 20,000 |
| 500 | 44,000 | 32,000 |

Synthetic steady-state crossover: **200** million changes/month. N200 is only a budget intersection. Reseeds, long transactions, retention and consumers change total cost; it is not a native throughput threshold.

reseed-budget.cjs checks 120s snapshot+60s net catchup+120s validation=300s under constant assumptions. No cloud replication, DDL, WAL, rights or failover was tested; native latency stays null.


## 🛠️ Presales and production checklist

- [ ] Version source-specific DDL/type/key support
- [ ] Check added history, rename/soft-delete and TRUNCATE
- [ ] Approve restart blast radius and source load
- [ ] Record generation/source/slot/checkpoint identity
- [ ] Monitor WAL/backlog and positive net headroom
- [ ] Distinguish state reset from target-truncating re-sync
- [ ] Revalidate destination rights/deletes/precision/nulls
- [ ] Retain old Gold with stale status; reconcile before promotion

### Daily capability radar (verified vs unverified)

Checked 2026-12-22: the December 3 Lakeflow PG page retains Public Preview and qualified inline DDL. Current Openflow text supports primary-key changes when a valid replication key remains, unlike older search snippets. Fabric Copy job explicitly says Reset preserves destination data. Capability tracking, not a same-day release claim. [P3][P4][P8]

### Sources / 来源

- **[P1] [Fabric Azure SQL Mirroring limitations](https://learn.microsoft.com/en-us/fabric/mirroring/azure-sql-database-limitations)** — DDL can restart a changed table snapshot; stop/start reseeds all tables. Existing source CDC conflicts with this source path. RLS/object permissions/masking are not propagated.; accessed 2026-12-22.
- **[P2] [Fabric Azure PostgreSQL Mirroring limitations](https://learn.microsoft.com/en-us/fabric/mirroring/azure-database-postgresql-limitations)** — Existing-table DDL and TRUNCATE unsupported; DDL requires stop/restart. Starting reseeds all tables. PostgreSQL source permissions are not propagated.; accessed 2026-12-22.
- **[P3] [Databricks PostgreSQL ingestion limitations](https://docs.databricks.com/aws/en/ingestion/lakeflow-connect/postgresql-limits)** — Public Preview. Inline DDL handles new/inactive deleted columns; rename/type/key changes require full refresh. Failover/slot replacement can miss changes without an error.; accessed 2026-12-22.
- **[P4] [Snowflake Openflow PostgreSQL connector](https://docs.snowflake.com/en/user-guide/data-integration/openflow/connectors/postgres/about)** — Current page supports key changes if a valid replication key remains; rename is soft-delete+add, existing rows not backfilled for new columns, TRUNCATE ignored. Incompatible type/precision changes stop a table.; accessed 2026-12-22.
- **[P5] [Google Datastream PostgreSQL source](https://docs.cloud.google.com/datastream/docs/sources-postgresql)** — Source schema changes can corrupt/fail downstream processing; slots retain WAL and high-churn tables can block a shared stream. Source/destination-specific setup required.; accessed 2026-12-22.
- **[P6] [AWS DMS supported DDL](https://docs.aws.amazon.com/dms/latest/userguide/CHAP_Introduction.SupportedDDL.html)** — Generic operation list is qualified by exact source/target support and task settings. Rapid DDL/DML/DDL and historical CDC starts with intervening DDL can behave unpredictably.; accessed 2026-12-22.
- **[P7] [Debezium PostgreSQL connector](https://debezium.io/documentation/reference/stable/connectors/postgresql.html)** — Logical decoding does not emit DDL events. Incremental snapshots do not support concurrent schema changes; key updates emit old-key delete/tombstone and new-key create.; accessed 2026-12-22.
- **[P8] [Fabric Copy job incremental modes and Reset](https://learn.microsoft.com/en-us/fabric/data-factory/incremental-copy-job)** — Watermark mode cannot detect source deletes. Reset clears incremental state, not destination rows; append can duplicate reloads. Connector-qualified CDC is separate.; accessed 2026-12-22.
- **[P9] [Fivetran PostgreSQL table rename with WAL](https://fivetran.com/docs/connectors/databases/postgresql/troubleshooting/table-rename-wal-resync)** — Renamed schema-qualified table is treated as new and requires full re-sync; this re-sync truncates destination. Not the same behavior as Copy job Reset.; accessed 2026-12-22.

> Public ingestion architecture comparison and local synthetic recovery arithmetic; no cloud benchmark, inventory commitment, WAL guarantee or production approval. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
