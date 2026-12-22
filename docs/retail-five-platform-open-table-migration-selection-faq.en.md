# Five-platform retail selection FAQ: why do open tables not make metrics, permissions and agents free to migrate?

> [中文](retail-five-platform-open-table-migration-selection-faq.md) · [H5](enterprise-data-ai-20261222/retail-five-platform-open-table-migration/workbench.en.html) · [7-Card](enterprise-data-ai-20261222/retail-five-platform-open-table-migration/cards.en.html)
> Enterprise migration architecture and synthetic budgets only; no data movement, catalog/format changes, protocol upgrades, grants or cross-cloud benchmarks. Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Choose by business and team fit**: Microsoft BI collaboration, Spark/ML engineering, SQL data products, GCP analytics and composable AWS lakehouses are different hypotheses, not a universal ranking.
- **Open tables cover one contract layer**; catalogs/writers, identities/policies, jobs, metrics, agents/RAG, recovery and operations still need migration/acceptance.
- **Readable is not mutually writable or latest/complete**: OneLake conversions can retain earlier versions or omit unsupported columns; Databricks Iceberg reads is an asynchronous, reader-only path. [P1][P3]
- **Not every Iceberg service has identical responsibilities**, including Snowflake storage/catalog choices, BigQuery managed writes and AWS table-bucket/IAM integration. [P4–P6]
- **Choose A to retain an eligible baseline when migration does not pay**, or B to migrate qualified products gradually with parallel business/access/freshness validation.
- **Lower monthly is not horizon savings**: synthetic old 12000/new 9000 monthly plus 70000 transition and two old-platform overlap months gives 94000 transition, 31.33-month simple payback and higher migrated cost at 24 months.

## 🎯 Customer and architect Q&A

### Q1: Which customers fit the five platforms without brand favoritism?

Treat these as architecture hypotheses, not performance rankings: Fabric reuses Power BI/Entra and collaborative analytics; Databricks fits existing Spark/stream/ML and governed multi-engine teams; Snowflake fits SQL products/sharing/warehouse semantics; BigQuery fits GCP data/SQL/Looker; AWS fits S3/Glue/Lake Formation with composable engines. Qualify actual sources, identity, residency, SLOs, skills/on-call, AI audiences and procurement. Different business units can retain eligible platforms and share approved Gold rather than migrate everything. The sources establish interoperability boundaries, not a universal cheapest brand.

### Q2: What does an open table not automatically move?

Compatible engines can interpret data/metadata, but formats do not recreate DAX/SQL metrics, RLS/masking, catalog identities, workflows/alerts, agent tools, RAG ACLs, model revisions or audit/recovery processes. Same files still require matched values, effective rights, freshness/query and operational acceptance. Policies may survive a format change inside the same governance domain; crossing catalogs/clouds/identity realms requires evidence, not assumptions. Never broaden raw-storage rights or disable controls for compatibility.

### Q3: Why check schema and versions after successful OneLake conversion?

Current docs distinguish failed conversion retaining the last successful target version from successful conversion omitting unsupported columns/partition features. [P1] Validate required money/time/dimension fields, source-target versions/watermarks, updates/deletes, logs and actual consumers. A catalog entry does not prove complete/current schema. Moving folders also does not rewrite location references; use supported table/catalog-aware migration tools, not manual underlying-file edits. Storage-engine internals are outside this study.

### Q4: Can multiple engines write any readable Iceberg directory?

No. OneLake native Iceberg create/commit differs from virtual Delta metadata and shortcuts, which do not support the same commits. [P2] Databricks Iceberg reads is a reader-only compatibility path with asynchronous metadata and nonidentical versions, not a claim that every native Iceberg capability is read-only. [P3] BigQuery managed Iceberg warns that external file changes or overlapping prefixes can lose/corrupt data. [P5] Coordinate approved writers through supported catalog/protocol/client semantics rather than treating openness as cancellation of concurrency/lifecycle contracts. No writes or cleanup were performed.

### Q5: Why do Snowflake and AWS still have different open-table responsibilities?

Snowflake supports its managed storage and customer external volumes with different protection/billing/Fail-safe responsibilities; catalogs affect feature/read-write integration, and cross-region/cloud paths have actual transfer costs. [P4] S3 Tables uses table buckets and the s3tables permission namespace plus Glue/engine integration/maintenance, not arbitrary folders and generic bucket policies. [P6] Assign storage, commit, maintenance, recovery, billing and fine-grained-policy owners. V3 support does not imply every reader or cross-format translation supports every feature.

### Q6: How can retail Gold migrate incrementally?

Choose one approved product with fixed order/line/currency/effective-time/audience/metric revisions. Inventory capture→Bronze/Silver→Gold, catalogs/identities, metrics, BI/agents/RAG and recovery. Validate isolated read consumption before qualified write/change paths and parallel runs. Compare values, unknowns, allowed/denied access, deletes/corrections, result completeness, P95/concurrency and costs at matching snapshots/watermarks. Owners approve cutover/stop/rollback with the baseline retained until accepted. SELECT success is not a migrated application, and SQL/DAX/YAML are not interchangeable by default.

### Q7: Why might a cheaper month still not justify a 24-month migration?

At synthetic N=100 million matched tasks/month, A=5000+70N=12000 and B=7000+20N=9000. One-time 70000 plus two old-platform months at 12000 during new operation totals 94000 transition. Monthly saving 3000 gives 31.33-month simple payback; 24-month old cost is 288000 versus migrated 310000. The migration panel is this fixed default scenario and does not change with monthly H5 inputs. Discounting/growth/tax/risk are excluded. Include metrics/rights/jobs/agent rework, tests and people in transition, and compute/storage/AI/network/licenses/governance/ops in steady costs. Pass hard requirements first; nonpositive savings has no positive payback.

## 🧭 Architecture, decision tree and sequence

Migrate Gold business products through data, catalog/identity, metrics/apps and recovery gates. Open-table interoperability is only part of the application move.

```mermaid
flowchart TD
 A[Retail five-platform consolidation] --> B[Fix business team residency governance SLO]
 B --> C{Existing platform eligible?}
 C -->|No| D[Qualify candidate hard requirements]
 C -->|Yes| E[Retain as real baseline]
 D --> F[Inventory tables catalogs writers identities metrics agents]
 E --> F
 F --> G[Isolated Gold validation and parallel run]
 G --> H{Values denials watermarks recovery pass?}
 H -->|No| I[Stop/rollback; price cannot compensate]
 H -->|Yes| J[Horizon TCO with transition and overlap]
 J --> K{Acceptable benefit in required horizon?}
 K -->|No| L[Retain or narrow migration]
 K -->|Yes| M[Owner approves gradual cutover]
```

```mermaid
flowchart LR
 S[Retail OLTP and approved capture] --> T[Open-table data plane]
 C[Catalog identity policy and writer coordination] --> Q[Qualified source/target engines]
 T --> Q
 Q --> G[Governed Gold business product]
 G --> M[Versioned metrics and BI]
 G --> A[Agent tools and scoped RAG]
 M --> V[Parallel value/access/freshness/recovery checks]
 A --> V
 O[Existing platform baseline and operations] --> V
 V --> R[Owner-approved cutover or rollback]
 H[Migration overlap and horizon budget] --> R
```

```mermaid
sequenceDiagram
 participant B as Business owner
 participant S as Existing platform
 participant T as Qualified target
 participant V as Acceptance gate
 B->>V: Fix scope metrics identities watermark and SLO
 S-->>T: Approved compatible table/catalog access
 T->>T: Recreate qualified policies jobs metrics tools
 S-->>V: Baseline values denials freshness costs
 T-->>V: Matched values denials freshness costs
 V->>V: Check required schema versions deletes recovery horizon
 alt Any hard gate fails
 V-->>B: Stop or retain approved baseline
 else All required evidence accepted
 V-->>B: Reviewable gradual-cutover decision
 end
 Note over S,T: No conversion, movement, grants or cutover executed
```

![Five-platform migration: readable data is the first gate](enterprise-data-ai-20261222/retail-five-platform-open-table-migration/architecture.en.svg)

**Open format is not whole-app portability; reads are not write authority; conversion is not complete/current schema; lower monthly cost is not payback.**

## 📊 Platform and architecture decision matrix

| Platform profile | Team/ecosystem hypothesis | Interoperability/exit boundary | Responsibility/governance | TCO/migration focus |
| --- | --- | --- | --- | --- |
| Fabric [P1][P2] | Power BI/Entra collaborative analytics | Delta/Iceberg virtualization versus native Iceberg writes | Conversion logs/schema/watermarks/catalog/read/identity contracts | Capacity/sources/BI/AI/governance; semantics/access/cutover work |
| Databricks [P3] | Spark/stream/ML and UC engineers | Iceberg reads is async reader compatibility over Delta | Version correspondence/runtime/client/writers; not all-platform read-only | Compute/platform/online/ops; jobs/metrics/agents/protocols |
| Snowflake [P4] | SQL products/sharing/semantics teams | Snowflake/external catalogs and managed/external storage | Protection/recovery/Fail-safe/access and cross-cloud transfers | Warehouses/services/storage/egress; expressions/sharing dependencies |
| BigQuery [P5] | GCP SQL/data/Looker teams | Managed Iceberg external reads are not arbitrary file writes | Supported writers/unique locations/connections/policies | Queries/capacity/storage/network/AI; SQL/models/workflows |
| AWS Lakehouse [P6] | S3/Glue/LF with composable engines | S3 Tables uses specialized buckets/permission integration | Catalog/engine/IAM coordination/maintenance/recovery ownership | Storage/engines/maintenance/governance/on-call; integration is work |

Profiles are architecture-fit hypotheses, not rankings. Evaluate format, reads, catalog writes, access and business applications separately.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month; N million matched analytical tasks at fixed query/AI/data/identity/freshness/SLO. A baseline, B eligible candidate, not brands. Migration horizon is the independent fixed N=100 scenario, not reactive to inputs.

`A = 5000 + volume × 70; B = 7000 + volume × 20`

| Million eligible analytical tasks/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 5,700 | 7,200 |
| 100 | 12,000 | 9,000 |
| 500 | 40,000 | 17,000 |

Synthetic steady-budget intersection: **40** million matched analytical tasks/month. 40 million tasks/month is a monthly intersection, not migration payback. Fixed N=100 gives 31.33 months and no 24-month savings.

No tables/catalogs/formats/grants/cloud queries/cutovers were changed or tested. No measured compatibility, P95, migration success or vendor savings.


### Migration horizon / 迁移期限

Synthetic assumptions: one-time USD 70,000, old monthly USD 12,000, new monthly USD 9,000, old-platform overlap 2 months.

Transition cost USD **94,000**; steady monthly saving USD **3,000**; simple payback from new-platform start: **31.33 months**. At 24 months: old USD **288,000**, migrated USD **310,000**. No positive savings means no positive payback; discounting, growth, tax and risk excluded.


## 🛠️ Presales and production checklist

- [ ] Fix business/team/residency/governance/SLO first
- [ ] Inventory tables/catalogs/writers/identity/jobs/metrics/agents
- [ ] Separate native writes from virtual/read-compatible paths
- [ ] Check required schema/versions/watermarks/deletes/conversion logs
- [ ] No manual managed-file edits or uncoordinated writers
- [ ] Match allows/denials/values/performance/recovery
- [ ] Include transition/overlap/AI/network/governance/on-call
- [ ] Owners approve staged cutover/stop/rollback, not a brand or monthly price

### Daily capability radar (verified vs unverified)

Current OneLake docs distinguish stale retained conversions from successful conversions omitting features, and native IRC writes from virtual Delta metadata reads. [P1][P2] Databricks UniForm redirects to Iceberg reads with explicit async/reader-only scope; Snowflake distinguishes its managed storage from customer external volumes. [P3][P4] None proves universal client/policy/application portability, and interoperability was not tested here.

### Sources / 来源

- **[P1] [OneLake Delta/Iceberg metadata virtualization](https://learn.microsoft.com/en-us/fabric/onelake/onelake-iceberg-tables)** — Conversion failure can retain the previous converted version; successful conversion can omit unsupported columns/partitioning. Logs, required schema and source-to-target versions must be verified. Moving folders alone does not rewrite absolute references.; accessed 2026-12-23.
- **[P2] [OneLake Iceberg metadata API](https://learn.microsoft.com/en-us/fabric/onelake/table-apis/iceberg-table-apis-overview)** — Native Iceberg create/commit differs from read-compatible virtual metadata over Delta or table shortcuts. Supported clients coordinate storage writes and catalog commits; row-read/security APIs have distinct roles.; accessed 2026-12-23.
- **[P3] [Databricks Iceberg reads, formerly UniForm entry](https://docs.databricks.com/aws/en/delta/iceberg-reads)** — Async metadata enables Iceberg reads of Delta data; this path is read-only for Iceberg clients, not a blanket statement about native Iceberg tables. Delta/Iceberg versions need explicit correspondence; writer compatibility changes require planning.; accessed 2026-12-23.
- **[P4] [Snowflake Iceberg table storage and catalogs](https://docs.snowflake.com/en/user-guide/tables-iceberg)** — Current storage choices include Snowflake-managed storage or customer-managed external volumes, with different protection/billing. Catalog choices/read-write support and cross-region egress must be qualified; not all Iceberg tables have identical Fail-safe or feature support.; accessed 2026-12-23.
- **[P5] [BigQuery Iceberg managed tables](https://docs.cloud.google.com/bigquery/docs/biglake-iceberg-tables-in-bigquery)** — Customer-owned buckets and external reading do not authorize direct external file changes. BigQuery warns untracked/overlapping-prefix or externally modified files can be lost/corrupt; use supported managed write paths.; accessed 2026-12-23.
- **[P6] [AWS S3 Tables and table buckets](https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-tables.html)** — Iceberg table buckets, managed maintenance, distinct s3tables IAM namespace and Glue/analytics integration. Current docs include V3 support, not universal support in every reader or a complete semantic/governance migration.; accessed 2026-12-23.

> Retail platform profiles, open-table exit paths and synthetic horizon economics, not storage-engine source research, production migration or a cloud benchmark. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
