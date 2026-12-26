# Retail multi-engine lakehouse FAQ: open formats are not catalogs, write rights, complete schemas or platform migration

> [中文](retail-open-table-interoperability-selection-faq.md) · [H5](enterprise-data-ai-20261226/retail-open-table-interoperability/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/retail-open-table-interoperability/cards.en.html)
> Order/inventory analytics and synthetic interoperability budgets. No real tables, catalogs, access changes, upgrades, migrations or performance runs; no storage-engine source-code study. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Choose catalog authority and supported readers/writers first.** Shared files do not imply current metadata, identical snapshots/schemas or arbitrary concurrent writes.
- **Fabric virtualization has directional contracts.** Failed conversion can retain an older version; successful conversion can omit features. [A1]
- **Managed/foreign, REST and FGA paths differ.** Clients, table types, credentials, versions and enforcement need qualification. [A2–A7]
- **BigQuery and S3 Tables have operation and engine limits.** Metadata freshness, buckets, IAM and one-way V3 upgrades matter. [A8–A11]
- **Open files reduce only part of lock-in.** SQL/DAX, jobs/models/BI, governance, history, recovery and licenses need a full migration plan.

## 🎯 Customer and architect Q&A

### Q1: Why decide catalog authority before file format?

Freeze business keys, units, periods, schemas, quality, rights and allowed engines. Catalogs own current metadata and lifecycle; engines read or write through actual protocols and identities. Formats do not replace business semantics or guarantee one snapshot across a query. Choose an authoritative catalog, supported clients and maintenance/history owners. Avoid competing catalogs or uncontrolled file writers. BI/AI/Agent/model derivatives and platform APIs still need acceptance.

### Q2: Why can successful Fabric conversion still be incomplete?

Delta-to-Iceberg outputs V2 metadata; reverse conversion has V2/partial-V3, latest-version and Parquet conditions. Failure can retain last success and successful conversion can drop columns or partitioning. Review logs, direction-specific types, renames, evolution, deletes, timing and paths. [A1] Compare canonical schemas/values/versions; stale converted data or missing columns are not current truth or zero. History, rights and each SQL/Spark/BI reader remain separate. Avoid equating reduced copies with free operations or egress.

### Q3: How choose UC REST, foreign access and cross-engine ABAC?

Managed Iceberg, readonly foreign tables, Delta Iceberg reads, legacy/new endpoints, refresh, runtimes and clients differ. [A2][A3] Ordinary credential vending inherits the configured principal's scope and has feature limits; it is not universal row/mask enforcement. [A4] FGA has a specialized serverless sanitized path with catalog commits, supported clients/settings and costs. External writes use approved exempt identities, not ordinary readers. Concurrent planning snapshots need tests. [A5] Unsupported paths HOLD; metadata access is not broad data authority.

### Q4: Are all Snowflake foreign tables readonly and all interop paths complete?

Managed/external catalogs, REST/Glue writes, Delta Direct and preview Parquet have distinct lifecycle and read/write contracts. [A6] Storage ownership determines Fail-safe, backups, maintenance, refresh and egress responsibilities. Horizon external reads/writes require supported clients/auth/policies; its matrix and the opposite UC foreign-reading direction are not proof of every native bidirectional path. [A7] Qualify schemas, deletes, versions, rights, regions and fees rather than assuming protocol compatibility.

### Q5: How avoid new breakpoints with BQ/S3 open tables?

BigQuery managed-Iceberg operations, schema types, loads, copies/clones/snapshots, policies, mutations and exported metadata differ. Native visibility is not immediate external visibility. Evidence here is indexed only. [A8] S3 Tables use dedicated buckets/namespaces with Glue/direct REST/client and IAM contracts. [A9][A10] Check every engine before a one-way V3 upgrade; the documentation states Athena cannot read V3. Region/features and recovery matter, not a single successful SELECT. [A11]

### Q6: What must interoperability PoC and TCO cover?

Test catalog/version authority, clients/read/write, schemas/precision/time/NULL/renames, deletes/history, metadata freshness/drop logs, concurrency, FGA/ordinary/exempt identities, networks, credential expiry, maintenance/recovery and complete BI/SQL/DAX/Agent/jobs/models/licenses. No native runs were executed. Synthetic A12400+35N/B32200+5N cross at660 thousand support units and USD35500 each, not prices, SQL quality or savings. Include catalogs/APIs, queries, storage, maintenance, networks, governance, people and migration overlap.

## 🧭 Architecture, decision tree and sequence

Retail gold → authoritative catalog/current metadata → supported engines/identities → business-schema/query validation → BI/AI. Formats, FGA, history and migration differ.

```mermaid
flowchart TD
 A[Retail multi-engine] --> C[Catalog authority/business schema]
 C --> R[Reader/writer/client/region matrix]
 R --> F{Features read completely?}
 F -->|No| H[HOLD/no missing-column zero]
 F -->|Yes| P[Metadata/drop/history/FGA]
 P --> V{Queries/rights/concurrency tested?}
 V -->|No| H
 V -->|Yes| M[BI/AI/jobs/licenses/full migration]
```

```mermaid
flowchart LR
 S[Approved gold] --> C[Authoritative catalog]
 C --> E[Supported protocols]
 P[Current identity/FGA] -.-> E
 V[Schema/version/history] -.-> E
 E --> Q[Canonical queries]
 Q --> B[BI/AI/Agent]
 M[Maintenance/regions/DR] -.-> C
 B --> R[Migration contracts]
```

```mermaid
sequenceDiagram
 participant U as Reader
 participant C as Catalog
 participant E as Engine
 participant B as Business
 U->>C: Identity/table/version
 C-->>E: Metadata/permissions
 E->>B: Schema/facts/version
 B-->>U: Validated answer/HOLD
 Note over U,B: File access is not full migration
```

![Multi-engine lakes: formats, catalogs and reader/writer contracts](enterprise-data-ai-20261226/retail-open-table-interoperability/architecture.en.svg)

**Formats, catalog authority, metadata, client operations, FGA, business semantics and migration have distinct contracts.**

## 📊 Platform and architecture decision matrix

| Platform | Catalog/format | Read/write | Limits/ops | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [A1] | Directional virtualization | Engine/format conditions | Drops/old version/paths | Schema/version/rights | CU/metadata/query |
| Databricks [A2–A5] | Managed/foreign/REST | Types/clients/FGA | Runtime/refresh/exemptions | Concurrency/features | Serverless/API/query |
| Snowflake [A6][A7] | Managed/external/Horizon | Configured paths | Storage/recovery/egress | Clients/schema/policy | Query/storage/API |
| Google [A8] | BQ/BigLake managed | Operations/metadata | Types/lag/clones | External versions | BQ/storage/metadata |
| AWS [A9–A11] | S3 Tables/Glue/REST | Engine/V3/IAM | Maintenance/upgrades | Readers/DR | Store/query/maintenance |

Not equivalent format/SQL/rights/performance rankings. Catalogs, operations and migration are separate dimensions.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N thousand interoperability-support units. A12400+35N/B32200+5N cross at660/35500 each, not native rates, ROI or migration benchmarks.

`A = 12400 + volume × 35; B = 32200 + volume × 5`

| Thousand interoperability-support units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 15,900 | 32,700 |
| 660 | 35,500 | 35,500 |
| 1,500 | 64,900 | 39,700 |

Synthetic multi-engine support crossover: **660** thousand interoperability-support units. 660 does not prove compatibility, savings, prices or production SLAs.

No real catalog, format, SQL, migration or rights runs. Schemas, versions, regions, recovery, quotes and licenses require PoCs.


## 🛠️ Presales and production checklist

- [ ] Gold business schema/owners
- [ ] Catalog authority/current version
- [ ] Clients/runtimes/regions
- [ ] Reader/writer/exempt separation
- [ ] Types/precision/time/NULL
- [ ] Metadata/drops/old versions
- [ ] Deletes/history/concurrency
- [ ] FGA/credentials/network tests
- [ ] Maintenance/DR/upgrade plan
- [ ] BI/AI/jobs/licenses/full migration

### Daily capability radar (verified vs unverified)

Fresh OneLake direction/drop rules, December23 UC endpoints and cross-engine FGA, Horizon writes and S3 V3 engine limits. [A1–A11] Google indexed evidence is qualified; no day-launch, savings or performance claims.

### Sources / 来源

- **[A1] [OneLake Iceberg virtualization](https://learn.microsoft.com/en-us/fabric/onelake/onelake-iceberg-tables)** — FreshDecember16direction/V2output/V3partial/latest/failedlastsuccess/featuredrop/types/rename/partition/deletes/paths/latency;notallformatfeatureorhistoryequivalent.; accessed 2026-12-27.
- **[A2] [Databricks Iceberg](https://docs.databricks.com/aws/en/iceberg/)** — FreshDecember23managed/foreignreadonly/runtime16.4/serverless/V1–3/features/lifecycle/externalclients/registerBeta/MVPreview;notallclients/operationsGA.; accessed 2026-12-27.
- **[A3] [UC Iceberg REST](https://docs.databricks.com/aws/en/external-access/iceberg)** — FreshDecember23legacyreadonlyvsnew/tabletypeReadWrite/foreignrefresh/auth/EXTERNALschema/noDeltaIcebergwrites/client-sensitiveFGA;notuniformrawstorageaccess.; accessed 2026-12-27.
- **[A4] [UC credential vending](https://docs.databricks.com/aws/en/external-access/credential-vending)** — FreshNovember6scopedtempcreds/principal/capabilities/clients/rowmaskexcluded/tablepathvolume;FGAusesseparatecontrolledpath.; accessed 2026-12-27.
- **[A5] [Cross-engine ABAC](https://docs.databricks.com/aws/en/external-access/cross-engine-abac)** — FreshNovember20serverlesssanitized/mgmtcatalogcommits/specificclients/externalReadvsEXCEPTwrites/costs/unsupportedtypes/concurrentsnapshots;notallclientautomaticpolicy.; accessed 2026-12-27.
- **[A6] [Snowflake Iceberg](https://docs.snowflake.com/en/user-guide/tables-iceberg)** — Freshmanaged/externalcatalog/RESTGluewrites/DeltaDirect/storageowned/FailSafe/externalrecovery/regionegress/features/lifecycle;notallforeignreadonlyorallcopiedformats.; accessed 2026-12-27.
- **[A7] [Horizon external engines](https://docs.snowflake.com/en/user-guide/tables-iceberg-access-using-external-query-engine-snowflake-horizon)** — FreshIRCreadwrite/existingroles/policies/auth/clientlists/private/storage/billingstartnote;Fabricindevelopment/UCnotannouncedinthismatrixnotallbidirectionalproven.; accessed 2026-12-27.
- **[A8] [BigQuery managed Iceberg](https://docs.cloud.google.com/bigquery/docs/biglake-iceberg-tables-in-bigquery)** — FreshofficialEnglishindexedmetadata lag/operations/types/authorizedviews/RLSCLS/concurrentDML/appendload/copycloneslimits;fullTLSfailed/nocompleteAPIcertification.; accessed 2026-12-27.
- **[A9] [S3 Tables](https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-tables.html)** — Freshtablebucket/s3tablesnamespace/IAM/Glue/direct/maintenance/V3;generalpurposeS3notsamepermissionsorenginecompatibility.; accessed 2026-12-27.
- **[A10] [S3 Tables access](https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-tables-access.html)** — FreshGlueintegration/GlueIRCvstableIRC/clientcatalog/engine/IAM/resource access;notallclientsidenticalorallcatalogpoliciesinherit.; accessed 2026-12-27.
- **[A11] [S3 Tables V3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/working-with-apache-iceberg-v3.html)** — FreshV3features/onewayupgrade/enginechecks/AthenanotreadV3/regionstype limits/historybackfill;notallAWSservicesallV3.; accessed 2026-12-27.

> For retail architecture, Data platforms, BI/ML, identity and FinOps. Public/synthetic, no engine source code or table upgrades. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
