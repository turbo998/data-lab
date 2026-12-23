# Financial-research history FAQ: why cannot time travel alone distinguish original and restated quarterly disclosures?

> [中文](financial-research-reporting-release-history-selection-faq.md) · [H5](enterprise-data-ai-20261223/financial-research-reporting-release-history/workbench.en.html) · [7-Card](enterprise-data-ai-20261223/financial-research-reporting-release-history/cards.en.html)
> Synthetic reporting revisions and budgets; no securities data, investment advice, accounting certification, native SQL or approval/retention/deletion action. Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Define what the product had published at which cutoff**: reporting period, public filing time, organizational release time and table commit time are different fields.
- **Choose A for qualified short-window physical history**, or B for versioned reporting releases across quarters. A manifest aligns metric/document/definition versions and qualified retention.
- **Synthetic Q3 revenue 1000 versus restated 1150 is a release distinction**, not sampling noise. The product's November 1 answer selects R0; the current approved restatement selects R1. Never attach R0 explanations to R1 amounts.
- **History windows differ** across Fabric Warehouse/endpoint Preview, Delta logs/files/runtime, Snowflake editions/types, BigQuery 2–7 days and Athena/Iceberg snapshots. [T1–T8]
- **Recovery, snapshots and disclosure permission are different contracts**: reproducibility needs more than an old table and never restores obsolete access rights.

## 🎯 Customer and architect Q&A

### Q1: Why can the same Q3 question have two apparently valid answers?

Synthetic company R0 reports 1000 and enters this organization's approved reporting release on November 1; R1 restates it to1150 on November 16. Both use synthetic USD million. The 150 difference is only this example's revision, not market performance or a restatement rate. Ask for the product's then-published release or its current approved R1. Public filing time differs from ingestion/review/publication time; late arrival in one system does not mean the market could not know. No disclosure, accounting or investment decision is made.

### Q2: Why is an old physical table insufficient to reproduce an answer?

Time travel locates physical database/table state, not an approved business release. A release can bind facts, dimensions, PDFs/pages, parsed chunks, metric definitions, transformations and approval records written by separate pipelines. Matching wall-clock timestamps does not prove all branches formed a complete release. Capture a manifest of qualified table versions/materialized results, document revisions, definitions and source watermarks; move the release pointer only after reconciliation. Missing evidence yields HOLD, not the most recently updated row.

### Q3: How do Fabric Warehouse and Lakehouse SQL endpoint differ?

Warehouse defaults to30 days and supports configurable 1–120-day history. Its statement-level timestamp hint applies to joined warehouse tables and can span warehouses in one workspace. [T1] It does not impose a business commit on PDFs/external sources. Endpoint time travel is Preview, requires new metadata sync and depends on table VACUUM retention, not the Warehouse default. Validate current-schema, drop/recreate, UTC and Power BI Desktop DirectQuery limitations. Current access controls still matter. Long-lived financial releases need their own qualified preservation/restore design.

### Q4: Why can DESCRIBE HISTORY show a version that cannot be queried?

Delta log history defaults to30 days while deleted-file retention defaults to7; historical reads require both logs and data. VACUUM/automatic maintenance can remove old files. [T2][T3] Runtime 18+ also blocks time travel older than deletedFileRetentionDuration, with the documented UC-managed12.2 LTS+ scope. Not having run VACUUM is insufficient. Validate runtime, table type and both retention settings; never disable safety checks or ignore missing files to present a partial success. A version number is meaningful with its table identity, not across tables.

### Q5: Are Snowflake clones or BigQuery snapshots unlimited free history?

No. Snowflake defaults to1 day: Standard 0/1, Enterprise+ permanent objects 0–90, transient/temporary 0/1. Historical queries use current schema; Fail-safe is not routine queryable history. [T4] BigQuery time travel is 2–7 days, default 7. Fail-safe cannot be directly queried and recovery needs temporary support-granted access. [T5] Qualified table snapshots can persist longer, with access/expiry/cost controls, but exclude streaming-buffer data and are not every historical version, view or external source. [T6] Read-only is not an immutable legal-retention guarantee.

### Q6: How does the selected AWS lakehouse path preserve history?

This study selects Athena engine 3 over Iceberg. Timestamp/version clauses select a valid snapshot; its bigint ID belongs to one table, not a cross-table business release. [T7] Preserve metadata and referenced data files together. Snapshot expiration/VACUUM affects historical queryability; the 5-day maximum-age default interacts with minimum snapshot count rather than guaranteeing every old snapshot. [T8] No SQL, cleanup or object operation is performed, and Athena behavior is not generalized to every Redshift/Glue path.

### Q7: How align SQL and RAG without reviving old permissions?

Resolve entity, period, original/restated basis and an allowed release. Read approved metrics and permitted PDF/chunk/page/definition evidence under that release, and cite it. Cache by release, definition/query version and current authorized scope. A historical conversation ID or past grant does not establish access now. Qualified owners resolve purpose, retention, withdrawal and deletion conflicts. This architecture implements neither authentication nor permission replay nor financial approval.

### Q8: Who needs versioned releases and how should costs be compared?

Short-window debugging can use qualified physical history. Teams reproducing quarterly research explanations should productize approved releases and recovery, reusing their platform rather than automatically adding another warehouse. Independent synthetic A=3600+600N and B=7200+300N intersect at 12 matched reconstruction batches/month. These are engineering budgets, not cloud rates or legal requirements. Include retained changed data/documents, snapshots/materializations, billing model, schema/definitions, queries, reconciliation, recovery drills and labor. The H5 only changes budgets/displays guidance.

## 🧭 Architecture, decision tree and sequence

Bronze preserves permitted disclosures and source times; silver tracks revisions; gold produces metric/document candidates. A release manifest aligns them before a currently authorized query consumes an explicit approved release.

```mermaid
flowchart TD
 A[Historical financial research] --> B[Define entity period original/restated release and current purpose]
 B --> C{Short rerun with complete readable physical history?}
 C -->|Yes| D[Qualified time travel plus definitions/documents]
 C -->|No or across quarters| E[Versioned releases and retention/restore design]
 D --> F[Align metrics documents definitions and current access]
 E --> F
 F --> G{Complete and allowed?}
 G -->|Yes| H[Research answer with release/page evidence]
 G -->|No| I[HOLD; no invented completion or disclosure]
```

```mermaid
flowchart LR
 P[Approved filings and revisions] --> B[Bronze public/observed times]
 B --> S[Silver revision lineage]
 S --> M[Gold metric candidate]
 S --> D[Versioned document evidence]
 M --> R[Qualified release manifest]
 D --> R
 Q[Entity period and original/restated request] --> C[Current authorized query context]
 C --> R
 R --> A[Aligned SQL and RAG with release]
 H[Retention schema definitions and restore evidence] --> R
 X[Missing or inconsistent branch] --> Y[Explicit HOLD]
```

```mermaid
sequenceDiagram
 participant U as Analyst
 participant A as Authorized query service
 participant R as Release registry
 participant S as Structured branch
 participant D as Document branch
 U->>A: Entity period basis and product-known cutoff
 A->>R: Resolve permitted release
 R-->>A: Table/result identities document revisions and definitions
 A->>S: Approved metric release under current identity
 A->>D: Same-release allowed evidence
 S-->>A: Amount unit scope and release
 D-->>A: Explanation page and revision
 A-->>U: Aligned evidence or HOLD
 Note over A,D: No native queries, disclosures or production changes
```

![Reporting history: business releases align SQL and documents above physical versions](enterprise-data-ai-20261223/financial-research-reporting-release-history/architecture.en.svg)

**Period, filing time, organizational release and table commit differ. Time travel is not archival/approval; matching timestamps do not prove complete branches or revive access.**

## 📊 Platform and architecture decision matrix

| Platform path | Customer fit | Physical-history boundary | Business-release design | TCO/PoC focus |
| --- | --- | --- | --- | --- |
| Fabric [T1] | Warehouse/OneLake and Microsoft BI | Warehouse 1–120/default 30 days; endpoint Preview differs | Release-aligned SQL/PDF; current schema/access | Retention/materialization/capacity/DirectQuery/recovery |
| Databricks [T2][T3] | Delta engineering and revisions | 30-day logs are not 7-day files; runtime scope | Table identity/version plus definitions/documents | Logs/files/maintenance/source; retain safety checks |
| Snowflake [T4] | Warehouse reporting and governance | Edition/type set effective 0–90 or 0/1-day range | Approved releases distinct from clones/history | Storage/compute/edition/current schema/access |
| BigQuery [T5][T6] | BigQuery metrics and snapshots | 2–7-day history; snapshots exclude streaming buffer | Capture qualified releases before expiry | Logical/physical billing/snapshot/restore |
| AWS Athena/Iceberg [T7][T8] | S3/Iceberg lakehouse | Engine 3 time/version reads; expired snapshots unavailable | Table-specific snapshots form business manifests | Metadata/datafiles/expiry/query/S3 requests |

A selected-service reproducibility matrix, not a ranking of maximum history years. Longer technical retention proves neither compliance nor lower TCO; actual settings outrank defaults.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month; N matched-scope reporting-reconstruction batches. A ad hoc orchestration 3600+600N, B versioned-release orchestration 7200+300N. Both must satisfy the required window/reproducibility.

`A = 3600 + volume × 600; B = 7200 + volume × 300`

| Reporting reconstruction batches/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 1 | 4,200 | 7,500 |
| 12 | 10,800 | 10,800 |
| 30 | 21,600 | 16,200 |

Synthetic release-orchestration crossover: **12** matched reporting-reconstruction batches/month. 12 batches only equate assumptions, not cloud rates, restatement frequency, statutory retention or automation accuracy.

No native SQL/time travel/snapshot/restore/VACUUM/billing/RAG was run. Local synthetic arithmetic only; separately test incomplete branches, expiry, schema change, mixed releases, late documents and current access.


## 🛠️ Presales and production checklist

- [ ] Separate period/publication/organizational observation or release/physical commit
- [ ] Specify original or latest approved restatement
- [ ] Bind entity/unit/definitions/table identities/document revisions
- [ ] Reconcile branch completeness before moving the release pointer
- [ ] Validate files/logs/snapshot expiry/runtime/table type separately
- [ ] Do not replace current schema/access checks with old version numbers
- [ ] Restore documents/definitions/manifests as well as tables
- [ ] Partition caches by release/definition/current access
- [ ] HOLD on missing evidence rather than ignore files or mix releases
- [ ] Obtain separate qualified accounting/disclosure/investment/retention decisions

### Daily capability radar (verified vs unverified)

Current capability review: Databricks December 15 history docs specify Runtime 18+ age blocking by deletedFileRetentionDuration;30-day logs alone are insufficient. [T2] Fabric currently marks endpoint time travel Preview/new metadata sync with retention distinct from Warehouse. [T1] Full BigQuery recovery docs require temporary support access for fail-safe, not an extended query window. [T5] These are not same-day launches or customer/cloud tests.

### Sources / 来源

- **[T1] [Fabric Warehouse and SQL analytics endpoint time travel](https://learn.microsoft.com/en-us/fabric/data-warehouse/time-travel)** — Current full page read. Warehouse default retention30 days, configurable1–120. SQL analytics endpoint time travel is Preview, requires new metadata sync and depends on table VACUUM retention. Statement-wide UTC hint applies to joined warehouse tables; latest schema/current security remain distinct considerations.; accessed 2026-12-24.
- **[T2] [Databricks table history and time travel](https://docs.databricks.com/aws/en/tables/history)** — Current official page read through retention/restore sections, updated2026-12-15. Log history defaults30 days but deleted-file threshold defaults7; both are needed. Runtime18+ blocks time travel older than deletedFileRetentionDuration; UC managed tables have applicable12.2 LTS+ scope. History is explicitly not long-term archival backup.; accessed 2026-12-24.
- **[T3] [Databricks VACUUM](https://docs.databricks.com/aws/en/sql/language-manual/delta-vacuum)** — Official current Delta VACUUM sections read. Removal can destroy referenced historical files, including automatic optimization paths. No cleanup or retention configuration was executed.; accessed 2026-12-24.
- **[T4] [Snowflake Time Travel](https://docs.snowflake.com/en/user-guide/data-time-travel)** — Official overview, retention and current-schema sections read. Default1 day; Standard0/1, Enterprise+ permanent objects0–90, transient/temporary0/1. Fail-safe is not normal historical query access. Resource type/edition and effective retention matter.; accessed 2026-12-24.
- **[T5] [BigQuery time travel and fail-safe](https://docs.cloud.google.com/bigquery/docs/time-travel)** — Full official HTML independently retrieved over HTTPS after web adapter transport failures. Relevant retention/recovery sections read:2–7 days,7 default; fail-safe cannot be directly queried and recovery needs temporary support-granted access. Storage billing model affects retention savings.; accessed 2026-12-24.
- **[T6] [BigQuery table snapshots](https://docs.cloud.google.com/bigquery/docs/table-snapshots-intro)** — Official current snapshot introduction/limitations read over HTTPS. Read-only data snapshots can outlive time travel but have expiration/access metadata. Streaming-buffer data is excluded; snapshots are not all source history or every external/view resource.; accessed 2026-12-24.
- **[T7] [Athena Iceberg time and version travel](https://docs.aws.amazon.com/athena/latest/ug/querying-iceberg-time-travel-and-version-travel-queries.html)** — Full official page read. Engine3 uses FOR TIMESTAMP AS OF / FOR VERSION AS OF; snapshot ID is table-specific bigint. This comparison selects Athena/Iceberg, not all AWS engines or a Redshift backup.; accessed 2026-12-24.
- **[T8] [Athena VACUUM](https://docs.aws.amazon.com/athena/latest/ug/vacuum-statement.html)** — Full official page read. Engine3 Iceberg maintenance expires snapshots/removes orphan files; expired snapshots cannot be time-traveled. Default max snapshot age5 days and minimum1 snapshot have combined semantics, not an absolute5-day archive guarantee. No destructive statement was executed.; accessed 2026-12-24.

> Enterprise research architecture and synthetic budgets, not investment advice, accounting/regulatory certification or disclosure approval. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
