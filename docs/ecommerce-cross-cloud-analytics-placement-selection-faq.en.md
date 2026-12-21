# Ecommerce cross-cloud analytics FAQ: choose in-place queries, regional Gold or aggregate exchange by actual data paths

> [中文](ecommerce-cross-cloud-analytics-placement-selection-faq.md) · [H5](enterprise-data-ai-20261221/ecommerce-cross-cloud-analytics-placement/workbench.en.html) · [7-Card](enterprise-data-ai-20261221/ecommerce-cross-cloud-analytics-placement/cards.en.html)
> Synthetic sales/channel reconciliation, transfer and budgets; no cloud queries/copying, buckets/catalogs/connections or customer-data access. Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Low-frequency exploration/restricted originals**: evaluate approved remote filtering/aggregation; avoiding a full prebuilt replica doesn't eliminate network/source compute/temporary results.
- **Repeated dashboards**: approved regional Gold/aggregates can reduce repeated remote reads but add incremental/delete/restatement/freshness/rights costs.
- **Fabric/Databricks** pointers, file reads/caches and source identity differ; database federation uses remote/local compute and lacks normal result/disk cache. [E1][E2]
- **Snowflake/BigQuery** storage/catalog/IAM paths aren't universal remote SQL; Omni analytics, joins, transfers and replicas differ. [E3–E6]
- **AWS** some new Glue-catalog connector paths omit customer Lambda; others/custom paths don't. [E7]
- **Shared gate**: locate compute, sources, caches/temp/results/replicas and identities; distinguish scans, logical results, wire and native billable bytes.

## 🎯 Customer and architect Q&A

### Q1: What business contract comes first?

Match approved AWS orders/refunds, Azure ERP revenue and GCP channel costs by companies/periods/currencies/order grain. Fix fields, joins, control totals, watermarks and detail/aggregate audiences before moving compute or materializing Gold. Connectivity isn't cross-border/purpose approval, and product sharing isn't financial posting.

### Q2: Why can in-place queries still move data?

Connectors may push filters/aggregates or return files/subsets for consumer processing, with caches, temporary results and reports later. Cross-source join pushdown depends on the source/query. Neither source-table size nor twenty displayed rows establishes actual transfer/scans/CPU; plans and native meters are needed. This study executes no customer queries.

### Q3: How describe Fabric/Databricks boundaries?

Shortcuts are pointers; Files don't automatically become SQL tables, while Tables have format/metadata conditions. External caching creates workspace copies, and effective identity depends on connections/consumer mode. Database federation executes over JDBC on both ends with source-specific pushdown; normal result/disk caches aren't supported and multiple warehouses don't imply a shared per-connection source throttle. [E1][E2]

### Q4: Are Snowflake/Omni one zero-copy mechanism?

No. This comparison's Snowflake path concerns Iceberg files/catalogs: native storage or applicable external-volume/catalog-vended credentials have different IAM, locations, ownership and charges—not generic OLTP federation. Omni executes in AWS/Azure data regions, while results, cross-cloud joins/transfers and replicas have different placement/fees/constraints. Don't apply in-place analytics pricing language to every transfer. [E3–E6]

### Q5: Why inspect Athena connector families?

Glue-catalog and Athena-specific/custom connectors differ. Some supported newly created paths after Apr 21, 2026 omit customer Lambda; others retain it. Lake Formation, passthrough, writes, engine/source support and operational costs differ. Validate actual pushdown, source identity, outputs/temp data, network and meters rather than a federated label. [E7]

### Q6: How calculate the synthetic transfer/budget example?

At explicitly matched assumed wire units, 200×10 GiB returns total 2000 GiB; regional first-month copying is 1000 initial +20 daily×30=1600 GiB. Assume 0.1 USD/GiB, not a quoted rate: A is 2000 fixed +0.8 compute +1 transfer per query; B is 5000 fixed +160 transfer +0.2 per query. Thus A=2000+1.8N and B=5160+0.2N cross at 1975 queries/5555 USD. Fewer transferred bytes at 200 calls don't mean lower overall spend. Actual scan/logical/wire/compressed/billable GB/TB aren't interchangeable.

### Q7: When choose regional Gold or stay in place?

Low frequency, strong filtering or prohibited durable copies favor evaluating source aggregation. Repeated joins with permitted freshness/copies may favor Gold, including initial/incremental/schema/delete/restatement/storage/rights/retention/recovery costs. Later months differ. Match business/rights/watermarks/cohorts and measure both ends, transfers and controls before choosing; the synthetic threshold doesn't establish any platform's lowest TCO.

## 🧭 Architecture, decision tree and sequence

Business approval precedes placement; independently map compute, transfers, caches/results and governance for in-place, materialized and aggregate-exchange paths.

```mermaid
flowchart TD
 A[Cross-cloud reconciliation] --> B[Approved fields/grain/watermarks]
 B --> C{Durable regional copy permitted?}
 C -->|No/low-frequency| F[Approved remote aggregation]
 C -->|Yes/repeated joins| G[Regional Gold/aggregate product]
 F --> P[Validate pushdown/actual transfer]
 G --> I[Initial/incremental/delete/restatement/rights]
 P --> V[Matched results/watermarks/rights/meters]
 I --> V
 V --> R[Compute/API/transfer/storage/ops]
 R --> O[Owner-approved placement/quotes]
```

```mermaid
flowchart LR
 W[AWS orders/refunds] --> P[Approved filters/aggregates]
 Z[Azure ERP] --> P
 C[GCP channels] --> P
 P --> F[In-place query path]
 P --> G[Approved regional Gold]
 F --> R[Consumer join/answer]
 G --> R
 F --> T[Source/transfer/compute evidence]
 G --> T
 R --> O[Scoped as-of controls]
 K[Cache/temp/results/replicas] --> T
 I[Identity/purpose/region/retention] --> F
 I --> G
 T --> B[Scoped full-cost review]
```

```mermaid
sequenceDiagram
 participant O as Owner
 participant S as Sources
 participant Q as Consumer
 participant G as Regional Gold
 participant F as FinOps
 O->>Q: Approved fields/rights/metrics/watermarks
 Q->>S: Supported source filtering
 S-->>Q: Authorized subset/results
 O->>G: Separately approve materialization
 S-->>G: Scoped initial/incremental data
 Q-->>F: Source/transfer/consumer meters
 G-->>F: Copy/refresh/storage/ops meters
 Note over S,F: Logical, wire and billable units differ
```

![Cross-cloud ecommerce: compute, wire, regional Gold and result placement](enterprise-data-ai-20261221/ecommerce-cross-cloud-analytics-placement/architecture.en.svg)

**Zero-copy proves neither zero movement/cost/temp storage nor complete identity propagation; scanned, wire and billable bytes differ.**

## 📊 Platform and architecture decision matrix

| Platform/path | Buyer | Movement boundary | Engineering/governance | TCO/checks |
| --- | --- | --- | --- | --- |
| Fabric [E1] | OneLake multicloud | Pointers/files/caches/table discovery | Connections/identity/formats/watermarks | Remote reads/cache/compute/egress |
| Databricks [E2] | Foreign DB exploration | JDBC execution/source-specific pushdown | Source load/concurrency/metadata/results | Both computes/transfers/ops |
| Snowflake [E3][E4] | Iceberg file/catalog analytics | Storage/principals/catalog paths differ | Locations/rights/ownership/maintenance | API/compute/storage/transfer |
| BigQuery [E5][E6] | Omni analytics | In-place versus joins/transfers/replicas | Regions/projects/editions/source/results | Source slots/transfer/targets/views |
| Athena [E7] | Multisource lakehouse | Managed/Lambda connector families differ | Pushdown/identity/network/temp outputs | Queries/sources/connectors/transfer |

File reads, remote SQL, transfers and regional replicas aren't identical features; compare specific paths under equal business contracts.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic first month: assumed uniform 0.1 USD/GiB; A base2000+0.8/query+10GiB/query; B base5000+1000GiB initial+20GiB/day×30+0.2/query. This yields A unit1.8/B fixed5160; native prices/units remain unquoted.

`A = 2000 + volume × 1.8; B = 5160 + volume × 0.2`

| Matched queries/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 200 | 2,360 | 5,200 |
| 1,975 | 5,555 | 5,555 |
| 10,000 | 20,000 | 7,160 |

Synthetic first-month placement crossover: **1,975** matched cross-cloud queries/month. 1975 calls follows declared first-month assumptions; later months, compression, prices, pushdown and freshness require recalculation.

Matched questions/identities/watermarks/results; verify source plans/load, actual wire/billable units, cache/replica locations, schema/delete propagation and invoices.


## 🛠️ Presales and production checklist

- [ ] Approve cloud/region/purpose/copy rights
- [ ] Locate sources/compute/caches/temp/results/replicas
- [ ] Verify pushdown, not displayed row counts
- [ ] Separate connection privileges and viewer rights
- [ ] Plan initial/incremental/delete/restatement watermarks
- [ ] Don't mix scan/logical/wire/billing units
- [ ] Quote real rates; synthetic rates aren't invoices
- [ ] Measure both ends/full costs under matched cohorts

### Daily capability radar (verified vs unverified)

Current evidence: federated Databricks queries lack normal result/disk cache; certain post-Apr21 Athena Glue connectors omit customer Lambda; OneLake caches external files locally; Omni in-place and transfer/replica paths differ. No same-day launch or measured network superiority claimed. [E1][E2][E5–E7]

### Sources / 来源

- **[E1] [OneLake shortcuts and caching](https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcuts)** — Pointers versus data reads/cache, Tables versus Files, source connection/effective identity and deletion semantics; supported external cache paths create workspace copies.; accessed 2026-12-22.
- **[E2] [Databricks query federation](https://learn.microsoft.com/en-us/azure/databricks/query-federation/database-federation)** — JDBC remote+local execution and per-source pushdown; query cache unsupported for federated queries, no cross-warehouse per-connection throttle. Distinguish database federation from catalog paths.; accessed 2026-12-22.
- **[E3] [Snowflake external-volume access](https://docs.snowflake.com/en/user-guide/tables-iceberg-managing-external-volumes)** — Cloud IAM principal/location and read/write ownership differ; specific catalog-vended-credential paths also exist, so external-volume requirements aren't universal.; accessed 2026-12-22.
- **[E4] [Snowflake Iceberg storage choices](https://docs.snowflake.com/en/user-guide/tables-iceberg-storage)** — Snowflake-provided versus customer storage have different API/maintenance/recovery responsibilities and costs; native storage isn't absent.; accessed 2026-12-22.
- **[E5] [BigQuery Omni architecture and operation families](https://docs.cloud.google.com/bigquery/docs/omni-introduction)** — Remote data-plane processing versus cross-cloud joins/transfers/replicas; results/control-plane placement, regions, editions and pricing differ by path.; accessed 2026-12-22.
- **[E6] [BigQuery Omni loads/filter transfers](https://docs.cloud.google.com/bigquery/docs/load-data-using-cross-cloud-transfer)** — Filtering before transfer, transferred-byte and compute fees, destination/region/project limits; not all operations have identical incremental/caching behavior.; accessed 2026-12-22.
- **[E7] [Athena federated connector families](https://docs.aws.amazon.com/athena/latest/ug/federated-queries.html)** — Current docs: certain new Glue-catalog connectors from Apr21,2026 don't use customer Lambda, while other/custom connector types still do. Source-dependent pushdown/permissions and engine scope need verification.; accessed 2026-12-22.

> Enterprise ecommerce placement/cost design; GiB, frequencies and 0.1 rates are synthetic matched-unit assumptions. Native meters/quotes unresolved; no cross-cloud reads/copies/connections or configuration. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
