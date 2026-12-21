# Retail Gold interoperability FAQ: reading one table does not authorize every engine to write, and open formats do not migrate semantics or rights

> [中文](retail-gold-multi-engine-table-interoperability-selection-faq.md) · [H5](enterprise-data-ai-20261221/retail-gold-multi-engine-table-interoperability/workbench.en.html) · [7-Card](enterprise-data-ai-20261221/retail-gold-multi-engine-table-interoperability/cards.en.html)
> Synthetic multi-engine design/budgets; no tables/shortcuts/catalogs, upgrades, cloud reads/writes or cleanup/deletion. Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric** supports metadata virtualization and native Iceberg commits, not the same commits on virtual Delta metadata/shortcuts.[I1][I2]
- **Databricks** Delta+UniForm supports asynchronous Iceberg reads with source-version mapping; native Iceberg is a separate table path.[I3]
- **Snowflake** currently writes supported externally cataloged Iceberg tables, not only read-only tables or all standard-database semantics.[I4]
- **GCP/AWS** require table-type/Preview versus S3TablesV3/client/IAM/maintenance checks.[I5][I6][I7]
- **Shared gate**: authoritative owners/writers/catalogs/snapshots/metrics/ACLs first. Shared files don't remove metadata, query, cross-region or recovery costs.

## 🎯 Customer and architect Q&A

### Q1: Why share retail Gold across engines?

BI, supplier aggregates and AI questions need consistent approved products/orders without unnecessary copies or lock-in. Define business owners, writers, schema/deletion/recovery responsibilities first. Multiple readers don't require arbitrary multiple writers. Open formats don't automatically migrateRLS/metrics/views/jobs/commercial permissions.

### Q2: Why separate Fabric native and virtual Iceberg?

Native tables, Delta read projections and shortcuts differ. Current catalog commits support native Iceberg, not virtual Delta Iceberg metadata or shortcuts through the same path. Use supported writers/catalogs rather than editing metadata files. Check conversions/errors/dropped features; a metadata directory doesn't prove current complete output.[I1][I2]

### Q3: Why can UniForm readers lag without rewritten files?

Iceberg metadata follows Delta commits asynchronously and can group commits; version IDs/times don't necessarily align. Fixed metadata paths may need refresh and cleanup affects old readers. Bind converted_delta_version/timestamp to source states. Compatibility features can raise writer requirements, so validate old connectors rather than assume no integration work.[I3]

### Q4: Do Snowflake/GCP support arbitrary catalog transactions?

No blanket claim. Snowflake supports specified external REST/Glue catalog write paths, not all standard-database functionality. BigQuery-managed Iceberg differs from Lakehouse runtime catalog, whose interoperability/automatic management/BQ write paths include Preview gates. A format doesn't imply atomic cross-catalog/multiengine transactions.[I4][I5][I6]

### Q5: Why include S3Tables maintenance/new formats in acceptance?

Table buckets/s3tables IAM differ from general S3 paths; IcebergV3 features require consumer support. Automatic compaction/snapshot/unreferenced-file cleanup affects old-reader/archive/exit policies. Readable rows don't establish full row-lineage/governance preservation;SELECT examples don't validate updates/deletes/schema/rights/recovery.[I1][I7]

### Q6: Can one drop command clean every platform?

No. Dropping tables, unlinking shortcuts, unregistering catalogs and purging files differ by object/product. In approved synthetic environments, specify which registrations/files/history/indexes/rights remain and who restores them. Don't apply generic production cleanup. Exit includes semantics/ACLs/jobs/versions/audits, not only readable files.[I2][I6]

### Q7: When share files versus explicit isolated copies?

Common ownership/catalog and tolerable reader freshness favor single-writer/multireader evaluation. Distinct regions/rights/failure domains/recovery can favor explicit copies. Include network/metadata/queries/maintenance/dual governance, not just stored bytes. The400-thousand checks/month crossover is synthetic; paths differ in isolation/recovery and aren't equal-feature vendor rankings.

## 🧭 Architecture, decision tree and sequence

Approved Gold has authoritative owners/catalogs/writers. Readers bind snapshots/semantics/rights; native writes, metadata projections and replicas have separate recovery contracts.

```mermaid
flowchart TD
 A[Retail Gold across platforms] --> B[Owners/writers/catalogs/snapshots/rights]
 B --> C{Shared governance/read contracts acceptable?}
 C -->|Yes| R[Single-writer/multireader PoC]
 C -->|Isolation needed| X[Explicit replica/recovery PoC]
 R --> F[Fabric native vs virtual/shortcut]
 R --> D[Delta UniForm mapping/async status]
 R --> S[Snow external-write configurations]
 R --> G[GCP table types/Preview]
 R --> W[S3Tables features/IAM/maintenance]
 F --> V[Snapshots/metrics/rights/update-delete tests]
 D --> V
 S --> V
 G --> V
 W --> V
 X --> V
 V --> H[Approved cost/exit/recovery contracts]
```

```mermaid
flowchart LR
 B[Approved metrics/ACL] --> G[Authoritative Gold]
 W[Supported writer] --> C[Authoritative catalog/commit]
 C --> G
 G --> M[Read metadata/source snapshots]
 M --> F[Fabric reader]
 M --> D[Databricks reader]
 M --> S[Snowflake reader]
 M --> Q[BigQuery reader]
 M --> A[AWS reader]
 L[Freshness/types/deletes/access/maintenance] --> M
 X[Optional replica/exit package] --> H[Independent owners/recovery]
```

```mermaid
sequenceDiagram
 participant W as Writer
 participant C as Catalog
 participant M as Metadata
 participant R as Reader
 participant H as Owner
 W->>C: Supported source commit
 C-->>M: Source snapshot/version
 M->>M: Convert/sync or explicit error/staleness
 R->>M: Authorized compatible read
 M-->>R: Bound source snapshot/status
 H->>H: Reconcile metrics/rights/deletes/recovery
 Note over W,R: Read compatibility isn't arbitrary write permission
```

![Multi-engine Gold separates authoritative writes, metadata, readers and exit](enterprise-data-ai-20261221/retail-gold-multi-engine-table-interoperability/architecture.en.svg)

**Format support, metadata existence orSELECT success don't prove bidirectional writes, freshness, inherited rights or complete exit.**

## 📊 Platform and architecture decision matrix

| Platform/path | Buyer | Write/read/metadata boundary | Engineering/governance | TCO/exit |
| --- | --- | --- | --- | --- |
| Fabric [I1][I2] | OneLake/BI readers | Native commits differ from virtual/shortcuts | Types/status/rights/features | Queries/metadata/network/recovery |
| Databricks [I3] | Authoritative Delta readers | UniForm async read projection;native separate | Source mapping/writers/refresh/cleanup | Compute/conversion/readers/semantic exit |
| Snowflake [I4] | External-catalog engineering | Supported writes,not all standardDB features | Catalog/credentials/transactions/modes | Warehouse/storage/regions/governance |
| GCP [I5][I6] | BigQuery/Lakehouse estate | Managed types differ;interop writes Preview | Tables/regions/versions/metadata | Queries/catalog/storage/migration |
| AWS [I7] | S3Tables/multiengine | Tablebucket/V3 isn't every reader feature | IAM/LF/versions/maintenance/old snapshots | Storage/maintenance/query/egress/exit |

Validate each writer/catalog/reader combination against business contracts, not Delta-versus-Iceberg slogans.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A shared Gold/single-writer readers versus B isolated replicas; thousand checks/month under matched approved outputs, with isolation/recovery separate, not rates.

`A = 2400 + volume × 24; B = 8400 + volume × 9`

| Thousand multiengine checks/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 3,600 | 8,850 |
| 400 | 12,000 | 12,000 |
| 1,200 | 31,200 | 19,200 |

Synthetic interoperability crossover: **400** thousand multi-engine checks/month. Metadata/conversion/network/governance/recovery included, not no-copy cost or consistency guarantees.

PoC targets, not runs: snapshots/metrics/update-delete/schema/nulls/time units/source mapping/rights withdrawal/stale readers/maintenance/object deletion/exit.


## 🛠️ Presales and production checklist

- [ ] Define owners/Gold grains/metrics/ACLs
- [ ] Name authoritative writers/catalogs/commit paths
- [ ] Separate native/virtual/shortcut/replica types
- [ ] Bind source snapshots/status,not surface versionIDs
- [ ] Test features/types/update-delete compatibility
- [ ] Validate governance/file/query identities separately
- [ ] Coordinate maintenance/old snapshots/archive/recovery
- [ ] Exit includes semantics/ACL/jobs/audits;no genericdrop

### Daily capability radar (verified vs unverified)

Verified current paths: native OneLake Iceberg commits differ from virtual Delta/shortcuts; Snowflake external Iceberg writes exist; GCP runtime-catalog interoperability remains Preview; S3Tables supportsV3 with consumer checks separate. No same-day launch or actual compatibility tests.[I1][I2][I4][I6][I7]

### Sources / 来源

- **[I1] [OneLake table virtualization](https://learn.microsoft.com/en-us/fabric/onelake/onelake-iceberg-tables)** — Delta/Iceberg metadata projections; conversion status/feature loss/placement conditions. Page contains evolving placement guidance, so validate actual path rather than repeat a blanket rule.; accessed 2026-12-22.
- **[I2] [OneLake Iceberg catalog APIs](https://learn.microsoft.com/en-us/fabric/onelake/table-apis/iceberg-table-apis-overview)** — Native Iceberg commits differ from virtual Delta→Iceberg read metadata and shortcuts, which aren't writable through that commit path. Use supported clients/security paths.; accessed 2026-12-22.
- **[I3] [Databricks Delta Iceberg reads](https://docs.databricks.com/aws/en/delta/iceberg-reads)** — UniForm asynchronously generates read metadata; converted Delta version/timestamp, not equal Iceberg version IDs. Reader refresh/cleanup/writer compatibility requirements.; accessed 2026-12-22.
- **[I4] [Snowflake external Iceberg writes](https://docs.snowflake.com/en/user-guide/tables-iceberg-externally-managed-writes)** — Writes can commit through supported external REST/Glue catalogs; exact table/catalog/credential configuration required. Don't describe all external Iceberg tables as read-only.; accessed 2026-12-22.
- **[I5] [BigQuery-managed Iceberg tables](https://docs.cloud.google.com/bigquery/docs/biglake-iceberg-tables-in-bigquery)** — Distinct BigQuery-managed path with transactional and export/read-metadata limitations. Not interchangeable with Lakehouse runtime catalog Preview interoperability.; accessed 2026-12-22.
- **[I6] [Lakehouse runtime catalog Iceberg](https://docs.cloud.google.com/lakehouse/docs/manage-tables)** — Read/write interoperability and automatic management opt-in Preview; BigQuery DDL/DML paths have their own Preview status. Catalog removal doesn't necessarily purge files.; accessed 2026-12-22.
- **[I7] [Amazon S3 Tables](https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-tables.html)** — Table buckets/IcebergV3/automatic maintenance and distinct s3tables IAM. Supporting V3 in storage doesn't establish every external reader/writer feature.; accessed 2026-12-22.

> Enterprise retail Gold reuse/exit design with synthetic budgets/workflows; no production tables/storage/protocol upgrades/cross-cloud reads/writes/deletions. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
