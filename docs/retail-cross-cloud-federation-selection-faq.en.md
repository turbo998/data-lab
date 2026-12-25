# Retail cross-cloud analytics FAQ: in-place queries, caches and curated replicas have different contracts

> [中文](retail-cross-cloud-federation-selection-faq.md) · [H5](enterprise-data-ai-20261225/retail-cross-cloud-federation/workbench.en.html) · [7-Card](enterprise-data-ai-20261225/retail-cross-cloud-federation/cards.en.html)
> Multi-cloud retail architecture/synthetic support budgets. No queries, copies, caches or access/residency PoCs;no zero-movement, zero-egress or equivalent-performance claims. Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Explore ad-hoc/incremental migration in place, then qualify frequent analytics replicas**: source OLTP pressure, remote compute, network, caches, freshness/completeness and ownership matter.
- **Source-resident does not mean data never exists elsewhere**: OneLake file caches, Google cross-cloud/global temporary results and gold copies have distinct region/retention/exit. [F1][F8][F9]
- **Passthrough, delegated connections and table policies differ**: owner-context SQL, external shortcuts, BigLake service accounts, UC catalogs and Athena connectors require path tests. [F2–F4][F7][F10]
- **Open formats need exact protocols/clients/read-write/versions**: Snowflake/Databricks direct/fallback and Horizon support matrices are not interchangeable;storage/protection differs. [F4–F6]
- **Five entry points do not share SLAs/costs or business semantics**: approved gold/Agent scope remains separate;partial remote failures do not justify company-wide guesses.

## 🎯 Customer and architect Q&A

### Q1: Federate retail data or copy it into one place?

Distinguish temporary exploration/migration from repeated operational analytics, then assess OLTP load, freshness, completeness, identity/geography. Ad-hoc minimizes initial pipelines;frequent work can fit governed gold copies, caches or catalog reads. Copies incur sync/storage/correction;federation adds remote compute/egress/availability dependencies. Both need approved metrics/periods. Protect checkout and measure real query/concurrency/remote bytes before choosing, not source-resident as no movement.

### Q2: Are OneLake shortcuts copy-free with end-user RLS everywhere?

Pointers can cache external files in a Fabric workspace for1–28 days, reset on access and update with newer source versions. [F1] Same-tenant default passthrough differs from external/cross-tenant delegation;DirectLake overSQL/TSQLdelegated uses item-owner identity. Roles still filter by mode, with admin/contributor/viewer and producer/consumer RLS/CLS restrictions. [F2] Deleting the shortcut differs from deleting inside it with target write access. Test identity, roles, cache/residency/revocation;no deletes performed here.

### Q3: Why do Databricks query/catalog paths cost differently?

Query federation uses JDBC pushdown with remote and Databricks compute;catalog reads object storage with Databricks compute, still adding network/storage scope. [F3] Both federation routes are read-only, Spark write paths separate. Snowflake managed Iceberg may use direct catalog access;non-Iceberg/ineligible tables fall back to remote queries. Qualify versions/auth/authorized paths/credentials/refresh. [F4] Fallback changes compute/cost/access;catalog creation isn't proof, and certificate checks shouldn't be disabled for green.

### Q4: Does Snowflake/Horizon/Iceberg guarantee every platform, policy and backup?

No. Managed storage/permanent Fail-safe differs from customer external-volume protection/billing;compute/services/egress remain. [F5] Horizon supports eligible external engines/permissions, but exact client/catalog matrices need review. UC-not-announced/Fabric-in-development on one page must not flatten another Databricks catalog route into universal support/non-support. Specify protocol, path, version, read/write/fallback and test. [F4][F6] Formats/catalogs don't automatically reproduce semantics, policies, full DR or archives.

### Q5: What changes the in-place assessment for BigQuery/BigLake/Athena?

BigLake service-account delegation separates table fine-grained access from storage users;ordinary external/EXTERNAL_QUERY differ. [F7] Google caches at rest in query regions and global queries copy remote results into primary temporary tables;region/opt-in/retention eligibility was search-only, not universal no-copy. [F8][F9] Athena Glue versus DataCatalog connectors differ:some new post-April 21,2026 Glue connectors omit Lambda, custom/other routes still need it. Read-only/views/SecretsManager/private endpoints/passthrough vary. [F10] Neither all-Lambda nor zero-egress after initial reads is accurate.

### Q6: What must PoC/TCO prove beyond a working SELECT?

Freeze caller/connection owner, query/freshness/semantics, remote bytes and cache/replica regions. Test warm/cold, fallback, source pressure, revocation, schema changes, partial failures, key/date reconciliation/exit. Qualify roles/RLS, source/UC paths, clients and delegated access without granting writes. Include remote/local compute, egress/cache/storage, catalog/API, sync/support, BI/AI/audits/migration overlap. The150-product crossover is synthetic maintenance, no savings, P95 or legal residency certified.

## 🧭 Architecture, decision tree and sequence

Retail sources use pushdown,catalog/object reads or approved copies to reach governed semantics. Source identity/load,query/cache/replica geography,current reads and fallback are separate;writes differ.

```mermaid
flowchart TD
 A[Retail multi-cloud analytics] --> B[Freeze pressure freshness access regions metrics]
 B --> C{Adhoc/migration exploration?}
 C -->|Yes| Q[Qualify pushdown/federation]
 C -->|No| R{Eligible catalog/object path?}
 R -->|Yes| K[Qualify direct reads/client]
 R -->|No| M[Approved copies/sync]
 Q --> F[Compute fallback cache/temp/copy scope]
 K --> F
 M --> F
 F --> P{Current access/residency/completeness tested?}
 P -->|No| H[HOLD/partial;no companywide guesses]
 P -->|Yes| S[Approved gold BI/Agent]
 S --> X[FullPoC/TCO/separatewrite/exit]
```

```mermaid
flowchart LR
 S[Approved retail sources] --> Q[Query pushdown]
 S --> C[Catalog/object reads]
 S --> M[Analytical copies]
 Q --> R[Remote/local execution/results]
 C --> R
 M --> R
 R --> P[Cache/temp/replica region/lifecycle]
 P --> G[Approved gold/semantics]
 G --> A[Current-authorized BI/Agent]
 I[Identity delegation pressure fallback] -.-> Q
 I -.-> C
 I -.-> A
 A --> X[Separate operational writes/exit]
```

```mermaid
sequenceDiagram
 participant U as Retail analyst
 participant E as Query engine
 participant S as Source/catalog
 participant P as Policy/lifecycle
 U->>E: Authorized metrics/asof
 E->>S: Approved connection/object/pushdown
 S-->>E: Results or fallback/partial failure
 E->>P: Cache/temp/copy regions/scope
 P-->>U: Reviewed result orHOLD
 Note over U,P: Source-resident doesn't eliminate copies/caches or prove inherited access
```

![Retail cross-cloud: queries/caches/copies→approved semantics](enterprise-data-ai-20261225/retail-cross-cloud-federation/architecture.en.svg)

**Sources, query results, caches and replicas differ.Identity/revocation/current reads and write authority require independent acceptance.**

## 📊 Platform and architecture decision matrix

| Platform | Customer/access | Compute/data path | Identity/governance | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [F1][F2] | M365/OneLake | Pointer/cache/mirror/schema sync | User/owner/delegated/role constraints | Targets/revocation/cache/delete/region | Compute/cache/egress/copy/BI |
| Databricks [F3][F4] | UC/ad-hoc/hybrid migration | Remote+local query/object reads/fallback | Connection/UC/source/authorized paths | Clients/versions/types/actual route | Remote/local/egress/catalog/support |
| Snowflake [F5][F6] | Iceberg/open engines/SQL | Storage/catalog/IRC/cross-cloud | Roles/policies/vended credentials | Client support/storage protection | Compute/services/API/storage/egress |
| Google [F7–F9] | External/BigLake/global | Delegated/caches/temporary copies | Table/storage/region/opt-in | Full API/privacy/regions pending | Compute/storage/cache/egress |
| AWS [F10] | Athena multi-source | Glue federated/Lambda differ | Source/caller/LakeFormation routes | Read-only/SecretsManager/passthrough | Query/source/connector/spill/egress |

Not zero-copy/performance rankings.Formats/source residence do not imply identical policies, DR, regions or fees.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month:N cross-cloud products.Distributed query support A=5000+90N;integrated catalog/copy support B=14000+30N.Not compute/egress rates.

`A = 5000 + volume × 90; B = 14000 + volume × 30`

| Cross-cloud products N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 20 | 6,800 | 14,600 |
| 150 | 18,500 | 18,500 |
| 400 | 41,000 | 26,000 |

Synthetic support crossover: **150** cross-cloud data products. 150 is maintenance arithmetic, not eligibility, cache savings, SLA or real prices.

No federation/copies/caches/access/residency tests.Client compatibility and costs/P95 need customer PoCs.


## 🛠️ Presales and production checklist

- [ ] Freeze ad-hoc/frequent/freshness/source load
- [ ] Separate query/catalog/object/copy/cache
- [ ] Declare caller/owner/delegation
- [ ] Negative-test consumer roles/RLS/CLS
- [ ] Qualify client/protocol/version/read-write
- [ ] Observe fallback/actual compute/data
- [ ] Review cache/temp/copy region/retention/revocation
- [ ] Handle schema/partial failures
- [ ] Align semantics/Agent/asof/write/exit
- [ ] Quote remote/local/egress/catalog/BI/AI

### Daily capability radar (verified vs unverified)

Databricks December 23 separates query/catalog/managed Iceberg/fallback. [F3][F4] Certain new Athena Glue connectors omit Lambda. [F10] OneLake/Google caches/temp results are not zero movement;Horizon client scope remains route-specific. [F1][F6–F9] No December 25/26 launch or measured savings/P95.

### Sources / 来源

- **[F1] [OneLake shortcuts](https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcuts)** — Fetched:source pointers/schema sync andfilecache1–28days,owner versususer identity modes;externaldelegation;shortcut deletion versusdeleting inside target differs. Copies/cache/egress notuniversally eliminated.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F2] [OneLake shortcut security](https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcut-security)** — Fetched:shortcut/target permissions,DirectLakeoverSQL/TSQL delegated owner-context exceptions,Admin/Member/Contributor role scope andproducer/consumer RLS/CLS restrictions. External shortcuts alwaysdelegated.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F3] [Databricks query/catalog federation](https://docs.databricks.com/aws/en/query-federation/)** — Fetched December23:query executes remoteJDBC+Databricks,whereas catalogreads objectstorage onDatabrickscompute;bothfederation routes read-only. Spark datasourcewrites separate,source/clientrequirements differ.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F4] [Snowflake catalog federation in Databricks](https://docs.databricks.com/aws/en/query-federation/snowflake-catalog-federation)** — Fetched December23:managedIceberg directread versusnon-Iceberg/fallback query;authorizedpaths,storagecredentials,versions/privileges/refresh andfallbacks. Do not disablecertificate checks to force connectivity.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F5] [Snowflake Iceberg storage/catalog](https://docs.snowflake.com/en/user-guide/tables-iceberg)** — Fetched:Snowflake-managedstorage versusexternalvolume protection/billing;catalogintegration/currentmetadata;crosscloudcompute/egress distinct. Managedpermanentstorage canhaveFail-safe,externalcustomerstorage notsame.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F6] [Snowflake Horizon external engines](https://docs.snowflake.com/en/user-guide/tables-iceberg-access-using-external-query-engine-snowflake-horizon)** — Fetched:RESTcatalogengine read/write withpermissions;clientcatalogmatrix notuniversal,UCnotannounced/Fabricindevelopment inthispage differs fromotherfederation routes. Meter/billingstartqualification pending;no blanketinteroperability/freeAPI assumed.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F7] [BigQuery external sources](https://docs.cloud.google.com/bigquery/docs/external-data-sources)** — Current officialsearch:BigLake serviceaccountdelegation separates tableaccess fromstorageaccess;ordinaryexternal/federated paths differ. FullGooglepage unavailable;not allpaths/regions validated.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F8] [Google cross-cloud caches](https://docs.cloud.google.com/lakehouse/docs/about-cross-cloud-data-access)** — Current global officialsearch:remote fileblocks cancache atrest inqueryregion,metadata/access checks andresidency review required. DirectGoogletransport unavailable;no actualcache/policytested.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F9] [BigQuery global queries](https://docs.cloud.google.com/bigquery/docs/global-queries)** — Officialsearch:remote subqueryresults copied toprimarytemporarytables withretention/opt-in requirements. Not universalno-copy ordefaultGA/regionqualified;fullcapabilities nottested.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F10] [Athena federated query](https://docs.aws.amazon.com/athena/latest/ug/federated-queries.html)** — Fetched:Gluecatalog versusAthenaDataCatalog connectors;certainnewGlueconnectors afterApril21,2026 noLambda,others/customLambda;read-onlywrites unsupported,views inGlue,SecretsManagerprivateendpoint/passthrough limitations.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> For retail, multi-cloud Data/AI, identity, FinOps/compliance owners.Public/synthetic study, no interoperability, residency or write approval. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
