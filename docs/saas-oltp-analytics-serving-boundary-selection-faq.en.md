# SaaS order-serving FAQ: transactional products do not turn analytical replicas into order APIs, and zero-ETL is not zero lag

> [中文](saas-oltp-analytics-serving-boundary-selection-faq.md) · [H5](enterprise-data-ai-20261221/saas-oltp-analytics-serving-boundary/workbench.en.html) · [7-Card](enterprise-data-ai-20261221/saas-oltp-analytics-serving-boundary/cards.en.html)
> Synthetic orders/dashboard design/budgets; no deployments, real orders, workloads, replication/federation or cloud performance tests. Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric** has transactional SQL databases and separate OneLake/read-only SQL analytical replicas; writes and commit confirmations use the transactional path.[O1][O2]
- **Databricks** has managed Lakebase Postgres; UC→Postgres synced tables and Preview Postgres→Delta CDF have different directions/owners.[O3]
- **Snowflake** hybrid tables support transactions/constraints with different consistency/scope/features from standard tables.[O5]
- **GCP** offers both federation directions between AlloyDB/BigQuery, not shared identities or atomic writes across engines.[O6][O7]
- **AWS** uses Aurora transactions with read-only Redshift replicas; lag/resync/source lifecycle remain visible.[O8][O9]

## 🎯 Customer and architect Q&A

### Q1: Why not one question-answering endpoint for orders and dashboards?

Orders require authorized writes, constraints, atomic commits, conflict handling and receipts. Dashboards scan/history/aggregate under declared freshness. AI explanations are a separate governed read path. Split commands, commit/read-your-write confirmations, analytics and AI before choosing vendors. One workspace doesn't unify connections, rights, transactions or bills.

### Q2: How distinguish Fabric SQL database and SQL analytics endpoint?

The SQL database is transactional; its data automatically replicates to OneLake Delta. The analytical endpoint reads that copy, explicitly read-only, while source storage uses.mdf. Commit success doesn't guarantee immediate replica visibility; source serverless pause also pauses pending mirrors. Confirm orders on the transaction path and show watermarks on dashboards. Replication isn't literally no second copy.[O1][O2]

### Q3: Does Lakebase make lakehouse tables transaction masters?

Separate directions/owners. Native Postgres tables support transactional apps; synced tables serve UC data in Postgres, while Postgres→Delta CDF remains Public Preview. These aren't one automatic bidirectional transaction. Commands update authoritative business tables; analytical serving copies have separate publication contracts. Emergency target changes don't replace approved source fixes.[O3]

### Q4: Can Snowflake Hybrid replace existing Postgres unchanged?

Do not decide from the name. It enforces constraints/transactions, but differs from standard tables. Hybrid tables in a transaction must share a database; default session consistency and READ_LATEST_WRITES require business review. Streams/replication/Fail-safe aren't supported. Test types/indexes/schema/recovery/access rather than borrowing standard-table DR assumptions.[O5]

### Q5: Why do both AlloyDB federation directions need access contracts?

AlloyDB→BigQuery uses bigquery_fdw with remote pushdown/results; BigQuery→AlloyDB uses EXTERNAL_QUERY. Remote FDW rights use the cluster service account, not each database user's BigQuery IAM. Specify row/column scope, pushdown/types/collations/result size/billing project. SQL joins don't unify source identities or atomic cross-engine writes.[O6][O7]

### Q6: Can Redshift zero-ETL become the current order authority?

No. The replicated database is read-only and source-as-is, with transformations separate. Engines/regions/keys/types/states still matter. Source stops can defer tail transactions, DDL can resync tables and global failovers can require recreation. S3 Tables Preview isn't the same target contract. Expose freshness/state and keep commands/final checks on Aurora.[O8][O9]

### Q7: What should the PoC and TCO compare?

Match transactional/analytical mix, peaks/result sizes, recovery targets and rights. Test conflicts/rollback/read-your-write/cold resumes/lag/resync/access/costs, not vendor exampleOPS. Synthetic shared versus dedicated coordination crosses at300 million checks/month. Recent Lakebase Insights attribution means Genie budget blocks aren't a hard cap on that inference spend.[O4]

## 🧭 Architecture, decision tree and sequence

Order APIs commit and confirm on authoritative OLTP. Replication/federation/serving publication feeds analytical Gold; BI/AI reads have explicit freshness and identity contracts.

```mermaid
flowchart TD
 A[SaaS orders/operations dashboards] --> B[Commands/confirmation/analytics/AI reads]
 B --> C{Transactional/data estate?}
 C -->|Fabric| F[SQL OLTP/OneLake replica]
 C -->|Databricks| D[Lakebase/directional sync-CDF]
 C -->|Snowflake| S[Hybrid versus standard contracts]
 C -->|GCP| G[AlloyDB-BigQuery direction/service account]
 C -->|AWS| W[Aurora/Redshift read replica]
 F --> V[Transactions/freshness/access/recovery/cost]
 D --> V
 S --> V
 G --> V
 W --> V
 V --> H[Release by contract, not latency claims]
```

```mermaid
flowchart LR
 U[SaaS UI/tenant] --> A[Authorized order API]
 A --> T[Authoritative OLTP transaction]
 T --> R[Commit receipt/current read]
 R --> U
 T --> P[Replication/CDC/read federation]
 P --> S[Silver/Gold analytics]
 S --> B[Operations BI]
 S --> Q[Read-only Data Agent]
 L[Freshness/rights/failover/cost scopes] --> P
 L --> B
 L --> Q
 Q --> H[Explanation, not order authority]
```

```mermaid
sequenceDiagram
 participant U as App
 participant T as OLTP
 participant P as Replication
 participant G as Gold
 participant Q as BI/AI
 U->>T: Authorized command/revision
 T->>T: Constraints/current state/commit
 T-->>U: Actual receipt/current read
 T-->>P: Committed changes
 P-->>G: Watermark/version/lag/resync
 Q->>G: Authorized analytical query
 G-->>Q: Results and freshness
 Note over T,Q: Replica visibility isn't a commit receipt
```

![SaaS orders separate OLTP commands, analytical replicas and AI reads](enterprise-data-ai-20261221/saas-oltp-analytics-serving-boundary/architecture.en.svg)

**One vendor, SQL joins or zero-ETL aren't one atomic transaction; confirm orders and final state on authoritative business paths.**

## 📊 Platform and architecture decision matrix

| Platform/path | Buyer | Transaction/analytics boundary | Engineering ownership | TCO/acceptance |
| --- | --- | --- | --- | --- |
| Fabric [O1][O2] | SQL/BI integration | Database writes; endpoint reads Delta copy | Rights/pause/lag/path isolation | OLTP/capacity/replica/query/recovery |
| Databricks [O3][O4] | Postgres/lakehouse engineers | Native/synced/CDF directions/maturity | Owners/connections/publication/budgets | Postgres/sync/SQL/Insights/ops |
| Snowflake [O5] | Warehouse transactional apps | Hybrid consistency/scope/features differ | Migration/indexes/recovery/access | Warehouse/hybrid storage/governance |
| GCP [O6][O7] | AlloyDB/BigQuery estate | Federation isn't shared transactions/IAM | SA scope/types/pushdown/results/bills | AlloyDB+BigQuery/API/network |
| AWS [O8][O9] | Aurora/Redshift teams | Read-only target/lag/resync/engines | Keys/states/failover/Gold isolation | Aurora/replication/Redshift/recovery |

Select transactional, replicated, federated and serving combinations under matched business contracts, not only-OLTP/only-OLAP stereotypes.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A shared integration versus B dedicated transaction/analytics coordination; million checks/month, fixed mix/data/access/recovery targets, not provider rates.

`A = 3500 + volume × 40; B = 9500 + volume × 20`

| Million business checks/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 20 | 4,300 | 9,900 |
| 300 | 15,500 | 15,500 |
| 800 | 35,500 | 25,500 |

Synthetic serving-path crossover: **300** million business checks/month. Transactions/replication-federation/Gold/BI/recovery included, not actual TPS, zero lag or best-database certification.

PoC targets, not measurements: atomic commits/conflicts/rollback/read-your-write/cold resume/lag/resync/identity/types/recovery/full costs.


## 🛠️ Presales and production checklist

- [ ] Split command/confirmation/analytics/AI connections and rights
- [ ] Name every data owner/sync direction/version
- [ ] Read final business state on authoritative OLTP
- [ ] Expose replica watermark/lag/resync
- [ ] Validate service accounts/types/collation separately
- [ ] Don't mix hybrid/standard/Preview recovery contracts
- [ ] Test cold resumes/pools/conflicts/resource isolation
- [ ] Track OLTP/analytics/Insights full cost and budget scope

### Daily capability radar (verified vs unverified)

Verified this shift: Dec17 Lakebase Insights inference attribution moves from Genie to Lakebase, outside Genie block actions; Postgres→Delta CDF remains Preview. Fabric auto mirroring physically replicates SQL into Delta. Snowflake Hybrid supports transactions but not Streams/replication/Fail-safe. No vendor OPS or stale summaries presented as measurements.[O2][O3][O4][O5]

### Sources / 来源

- **[O1] [SQL database in Fabric](https://learn.microsoft.com/en-us/fabric/database/sql/overview)** — Transactional SQL Database Engine and separate SQL analytics endpoint; operational writes and OneLake analytical replicas are distinct.; accessed 2026-12-22.
- **[O2] [Fabric SQL automatic mirroring](https://learn.microsoft.com/en-us/fabric/database/sql/mirroring-overview)** — SQL .mdf versus OneLake Delta copies, auto mirroring; SQL endpoint read-only. Source pause also pauses pending mirroring.; accessed 2026-12-22.
- **[O3] [Lakebase Postgres](https://learn.microsoft.com/en-us/azure/databricks/oltp/projects/)** — Managed Postgres for transactional apps, UC→Postgres synced tables versus Postgres→Delta CDF Public Preview.; accessed 2026-12-22.
- **[O4] [Lakebase release notes](https://learn.microsoft.com/en-us/azure/databricks/release-notes/lakebase/)** — Dec17 Insights inference attribution changes to Lakebase; Genie budgets/block actions no longer stop that inference. Component lifecycle/region gates remain separate.; accessed 2026-12-22.
- **[O5] [Snowflake hybrid table limits](https://docs.snowflake.com/en/user-guide/tables-hybrid-limitations)** — Enforced constraints/session consistency; hybrid transactions within one database. Different capabilities from standard tables; Streams/replication/Fail-safe unsupported.; accessed 2026-12-22.
- **[O6] [AlloyDB to BigQuery lakehouse federation](https://docs.cloud.google.com/alloydb/docs/access-real-time-data-overview)** — bigquery_fdw pushdown/results over service-account access, not automatic per-database-user BigQuery IAM. Types/collation/response limits and BigQuery billing apply.; accessed 2026-12-22.
- **[O7] [BigQuery to AlloyDB federation](https://docs.cloud.google.com/bigquery/docs/alloydb-federated-queries)** — EXTERNAL_QUERY queries AlloyDB from BigQuery; opposite direction to AlloyDB→BigQuery FDW, not one shared cross-engine write transaction.; accessed 2026-12-22.
- **[O8] [Redshift zero-ETL considerations](https://docs.aws.amazon.com/redshift/latest/mgmt/zero-etl.reqs-lims.html)** — Replicated target database read-only, PK/state/type/collation rules; source-as-is replication not arbitrary transform or operational writeback.; accessed 2026-12-22.
- **[O9] [Aurora zero-ETL limitations](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/zero-etl.reqs-lims.html)** — Same-region/engine requirements; stopped source may retain last unreplicated transactions, DDL resync/failover behavior differs by target. S3 Tables path Preview distinct from Redshift.; accessed 2026-12-22.

> Enterprise orders/dashboard design with synthetic budgets/workflows; no actual databases/tenants/orders/load, SLA or region configuration certification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
