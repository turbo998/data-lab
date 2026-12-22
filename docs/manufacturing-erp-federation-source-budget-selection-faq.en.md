# ERP analytics selection FAQ: why can zero-copy federation still consume production database capacity?

> [中文](manufacturing-erp-federation-source-budget-selection-faq.md) · [H5](enterprise-data-ai-20261222/manufacturing-erp-federation-source-budget/workbench.en.html) · [7-Card](enterprise-data-ai-20261222/manufacturing-erp-federation-source-budget/cards.en.html)
> Synthetic read-demand/budget worksheets; no ERP connections, SQL, permission changes, weakened protection or production approval. Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Choose A for occasional exploration with approved source headroom**: qualify federation and optional read replicas. Zero-copy does not mean zero source CPU, I/O, connections or network. [P1][P2]
- **Choose B for sustained dashboards and governed analytics**: qualify CDC/database mirroring into an analytical replica. Capture still has source costs. [P4]
- **Pass requirements before comparing prices**: match scope, freshness, identity, peak transaction windows, recovery and consistency; an ineligible cheap path cannot win.
- **Separate three access contracts**: federation sends queries remotely; database mirroring copies data; object/table shortcuts reference supported paths, not arbitrary ERP JDBC. [P1][P4][P5]
- **Compare connector-qualified paths across five platforms**, not identical native connectivity inferred from branding.
- **Worksheet arithmetic is synthetic**: 100 users × 6 visuals × 12 refreshes/h = 7200 logical requests; 50% assumed cache and one call/visual yield 3600 modeled calls and 72 CPU seconds/h at 20 assumed CPU ms/call, not latency.

## 🎯 Customer and architect Q&A

### Q1: Why can zero-copy still affect ERP?

Federation can execute remote filters/scans/aggregations before returning results. Databricks explicitly uses both compute sides; BigQuery documents source load/quotas and recommends read replicas. [P1][P2] Inventory reservations and frequently refreshed dashboards may contend for source CPU, I/O and connections. Obtain DBA-approved budgets, peak windows and stop thresholds first. No source was connected here, so average arithmetic cannot establish transaction SLOs.

### Q2: How do federation, read replicas, mirroring and shortcuts differ?

Federation is a query-execution mode; a read replica is an isolation topology and can be used with federation. Database mirroring copies data and needs capture/watermark/replay/reconciliation contracts. Fabric separates database mirroring from metadata mirroring. [P4] OneLake shortcuts reference supported object/table paths, not arbitrary ERP SQL. [P5] Read replicas have replication cost/lag and CDC has capture cost; validate isolation during source peaks and target failure.

### Q3: Why are 100 users not 100 SQL statements?

The worksheet multiplies users, visuals and refresh rate, then assumed cache misses and source calls per visual. The synthetic 100×6×12 = 7200 logical requests/h become 3600 modeled calls at 50% hits and factor one, consuming 72 assumed CPU seconds at 20 CPU ms/call. Losing the cache produces 144 CPU seconds, exceeding the assumed 120-second budget by 24. CPU milliseconds are not elapsed response milliseconds. Real execution can split, merge, retry or parallelize work; measure the coefficient. This model predicts neither peaks, concurrent connections, locks, I/O nor P95. Cache scope/invalidation must preserve identity, permissions, parameters and freshness, never reuse authorized results across audiences by assumption.

### Q4: Do WHERE and LIMIT prove small remote scans?

No. Connector, expressions, types and query paths govern predicate/aggregate/join/LIMIT pushdown. Returning ten rows does not prove a ten-row source scan. [P1][P2][P3] Preserve actual plans, remote requests, source CPU/I/O/connections and transaction metrics, distinguishing explanations from measurements. BigQuery federation cannot use maximum bytes billed as a universal cap; qualify source/connection/service controls and approved timeouts/stop procedures. [P2] Grant source read-only least privilege explicitly; unsupported DML is not a substitute. Never weaken identity, network or encryption for compatibility.

### Q5: How should the five platforms enter one decision matrix?

Databricks JDBC federation suits discovery/PoCs/incremental migration; evaluate managed ingestion for high volume or lower latency, and do not call foreign-catalog metadata a replica. [P1] BigQuery EXTERNAL_QUERY has source/region/type/pushdown limits. [P2] Athena separates current Glue federated catalogs from Lambda data-catalog/custom paths, so not every connector needs Lambda. [P3] Fabric has source-qualified database mirroring, metadata shortcuts and separate query compute. Snowflake Postgres mirroring proves that specific replication path, not arbitrary ERP/PostgreSQL JDBC federation. [P4–P6] Leave unverified direct connectivity unverified, not nonexistent.

### Q6: Can replicated analytics promise available inventory?

No. Replica watermarks/source consistency do not imply cross-table/cross-system transactional snapshots. BI/Data Agents should expose inventory definitions, as-of watermarks, unknowns and source generation. Reservations remain with authorized transaction services. Qualify cross-table consistency, deletes, schema changes, replay and future-table scope. [P4][P6] Schema-scoped mirroring can include future tables, requiring explicit governance rather than automatically broadening analytical audiences.

### Q7: Can the cost worksheet approve an architecture?

No. At fixed assumed change rate, retention, region and freshness, N million eligible analytical requests/month gives synthetic A=2000+50N and B=8000+20N, crossing at 200. A includes approved source isolation/connectivity/query costs; B includes capture/storage/target queries/reconciliation. These are not quotes, nor is the hourly worksheet silently converted using an operating calendar. Report source demand and change volume, source/replica capacity, capture, target compute, storage, network, caching, permissions, recovery and operations. A path failing transaction SLOs is ineligible regardless of price. source-budget.test.cjs checks cache loss, exact boundaries, missing/invalid inputs and overflow locally, not cloud connectors.

## 🧭 Architecture, decision tree and sequence

Route occasional reads and sustained analytics against approved source budgets. Federation may use a read replica; replicated Bronze/Silver/Gold exposes watermarks and does not replace transaction authority.

```mermaid
flowchart TD
 A[Manufacturing ERP analytics] --> B[Match scope identity freshness and transaction SLO]
 B --> C{Occasional with approved source headroom?}
 C -->|Yes| D[Qualify federation and read-replica topology]
 C -->|No or sustained| E[Qualify CDC/mirrored analytical replica]
 D --> F[Test actual pushdown source load quotas stop controls]
 E --> G[Test capture impact watermarks replay permissions]
 F --> H{All requirements pass?}
 G --> H
 H -->|No| I[Ineligible; price cannot compensate]
 H -->|Yes| J[Compare matched-scope TCO and operations]
```

```mermaid
flowchart LR
 E[Protected ERP OLTP] --> R[Approved read replica optional]
 R --> F[Connector-qualified query federation]
 E --> C[Approved CDC/database mirroring]
 C --> B[Bronze capture and watermark]
 B --> S[Silver typed scope and reconciliation]
 S --> G[Gold governed metrics]
 F --> Q[Authorized analytical gateway]
 G --> Q
 Q --> A[BI/Data Agent with freshness]
 D[DBA source budgets and stop controls] --> F
 D --> C
 A --> P[Separate authorized transaction service]
 P --> E
```

```mermaid
sequenceDiagram
 participant U as Analyst
 participant G as Governed gateway
 participant R as Read path
 participant E as Protected ERP
 U->>G: Scoped analytical question
 G->>G: Check identity/freshness/source budget policy
 alt Qualified federation
 G->>R: Read-only connector query
 R->>E: Source-qualified pushdown under approved budget
 E-->>R: Result under source semantics
 else Governed replica
 G->>R: Query scoped Gold with watermark
 end
 R-->>G: Result plus scope and freshness evidence
 G-->>U: Bounded answer; no stock reservation side effect
 Note over R,E: Design only, not measured isolation or global snapshot guarantees
```

![ERP federation versus replicas: source eligibility before price](enterprise-data-ai-20261222/manufacturing-erp-federation-source-budget/architecture.en.svg)

**Zero-copy is not zero source work; CPU seconds are not response time; execution modes, read topology, replicas and object references have different contracts.**

## 📊 Platform and architecture decision matrix

| Platform path | Customer fit | Source/replication contract | Engineering/governance | Performance/TCO to validate |
| --- | --- | --- | --- | --- |
| Databricks [P1] | Discovery/PoCs/migration with Lakehouse | JDBC federation uses both compute sides; metadata is not a replica | Actual pushdown/read-only grants; ingestion for sustained needs | Source/target compute, network/connections; no fixed P95 |
| BigQuery [P2] | EXTERNAL_QUERY with qualified sources | Source quotas/region/types/pushdown; read replicas recommended | Source read-only access/timeouts/monitoring; not universal bytes caps | Source scans/replicas plus query/network; peaks unmeasured |
| Athena [P3] | AWS query layer with connector-qualified sources | Glue federated versus Lambda catalog/custom paths | Connector/network/spill/access and actual plans | Source work/scans/connectors/transfers; not blanket Lambda cost |
| Fabric [P4][P5] | Sustained analytics with supported sources | Database mirrors copy; shortcuts reference objects/tables | Capture watermarks/target grants; not arbitrary ERP JDBC | Source/capture/query capacity/reconciliation; freshness is not SLO |
| Snowflake [P6] | Qualified Snowflake Postgres replication scope | Specific mirror is not arbitrary ERP JDBC federation | Table/schema/future-table scope; target grants/watermarks | Source/replication/storage/query/governance; no adopted vendor latency |

Compare execution and deployment boundaries, not assumed identical sources, native connectors or transactional consistency across brands.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month; N million matched analytical requests, fixed assumed change rate/retention/region. A approved federation/source isolation; B capture plus target queries. Real CDC volume and peaks are separate. No automatic hourly-to-monthly calendar.

`A = 2000 + volume × 50; B = 8000 + volume × 20`

| Million eligible analytical requests/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 20 | 3,000 | 8,400 |
| 200 | 12,000 | 12,000 |
| 1,000 | 52,000 | 28,000 |

Synthetic budget intersection: **200** million eligible analytical requests/month. 200 million/month is a hypothetical cost intersection, not a capacity limit. Failed source SLOs make a path ineligible.

72/144 are synthetic CPU seconds/h, not latency. No SQL, ERP, connectors, transaction load, actual quotas or prices were tested. Arithmetic and unit tests do not approve production.


## 🛠️ Presales and production checklist

- [ ] Match scope/freshness/consistency and transaction SLOs
- [ ] Obtain DBA-approved source budget/peaks/stop controls
- [ ] Separate federation/read topology/replication/object references
- [ ] Qualify connector source/region/types/pushdown
- [ ] Grant source read-only least privilege without weakening controls
- [ ] Measure source CPU/I/O/connections and transaction health, not returned rows
- [ ] Test capture impact/watermarks/replay/future-table scope
- [ ] Report both query and change demand; unknown is not zero

### Daily capability radar (verified vs unverified)

Current Athena docs distinguish supported Lambda-free Glue federated catalogs created after April 21, 2026 from Lambda data-catalog/custom SDK connectors; older universal-Lambda descriptions are outdated. Databricks also distinguishes federation, managed ingestion and scheduled query-based ingestion, which is not CDC. [P1][P3] This is current-document verification, not a claim of release today.

### Sources / 来源

- **[P1] [Databricks database federation](https://docs.databricks.com/aws/en/query-federation/database-federation.md)** — JDBC federation uses remote and Databricks compute; pushdown varies. Ad hoc/PoC/incremental migration differs from managed ingestion or scheduled query-based ingestion. A foreign catalog is not a data replica.; accessed 2026-12-23.
- **[P2] [BigQuery federated queries](https://docs.cloud.google.com/bigquery/docs/federated-queries-intro)** — External queries consume source resources; source-specific quotas, type mappings, regions and pushdowns apply. Read replicas are recommended. Maximum bytes billed is not supported for federation; grant the source connection read-only rights explicitly.; accessed 2026-12-23.
- **[P3] [Athena federated queries](https://docs.aws.amazon.com/athena/latest/ug/federated-queries.md)** — Current docs distinguish Lambda-free Glue federated catalogs for supported connectors from data-catalog/custom SDK Lambda connectors. Do not claim every federation path needs Lambda or that every connector has identical pushdown/spill behavior.; accessed 2026-12-23.
- **[P4] [Fabric database and metadata mirroring](https://learn.microsoft.com/en-us/fabric/mirroring/overview)** — Database mirroring replicates data; metadata mirroring references existing source data through shortcuts. Source support and change volume affect freshness. Query compute remains separately billable.; accessed 2026-12-23.
- **[P5] [OneLake shortcuts](https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcuts)** — Shortcuts reference supported table/object paths, not arbitrary ERP JDBC queries. Source access, caching and governance must be checked for the chosen path.; accessed 2026-12-23.
- **[P6] [Snowflake Postgres data mirroring](https://docs.snowflake.com/en/user-guide/snowflake-postgres/postgres-data-mirroring)** — A specific Snowflake Postgres replication path, not arbitrary PostgreSQL JDBC federation. Explicit table scope differs from schema scope including future tables; vendor latency descriptions are not our measurements or an ERP SLO.; accessed 2026-12-23.

> ERP analytical read-path/source-budget architecture study; no source access, permission tests, performance benchmark or production-isolation certification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
