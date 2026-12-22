# Retail history FAQ: when a store changes territory, should its past sales move too?

> [中文](retail-territory-history-bitemporal-selection-faq.md) · [H5](enterprise-data-ai-20261222/retail-territory-history-bitemporal/workbench.en.html) · [7-Card](enterprise-data-ai-20261222/retail-territory-history-bitemporal/cards.en.html)
> Synthetic store assignments and two-clock selection; no people/customer data, cloud CDC, storage time travel or financial certification. Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Choose A for current-organization restatement**: useful to current owners, explicitly labeled rather than presented as historical organization.
- **Choose B for business-effective reporting**: SCD2 ranges/version keys answer where a sale should belong at transaction time; late corrections may change current recomputation.
- **Choose C for prior knowledge**: retain system-known time and report/data/semantic revisions to explain what was known then; one SCD2 timeline is insufficient.
- **Same money, different grouping**: a synthetic December 15 $100 sale belongs to East as known on December 16, but West as known on December 21 after a late December 1-effective correction. Total remains $100.
- **Compare layers fairly**: Fabric offers an SCD2 pattern, Databricks native bitemporal AUTO CDC, Snowflake temporal matching, and BigQuery/Redshift change/ETL building blocks. [P1–P6]
- **Historical data does not restore historical rights**: current users still require current authorization and approved artifact audiences.

## 🎯 Customer and architect Q&A

### Q1: Should old sales use old or current territories?

Owners choose the report's purpose. Current restatement supports current accountability; business-effective reporting reflects transaction-time assignments; prior-known views explain published reports or decisions. All can be valid but must be named in titles, filters and metrics. A changed historical report can reflect an undeclared semantic switch rather than a database defect.

### Q2: Why is one timestamp insufficient?

The store was recorded as East until December 20, when a December 1-effective West correction arrived. A December 15 sale remains East as known on December 16 and becomes West as known on December 21. Do not replace effective time with arrival or inject later knowledge into earlier decisions. If only published reports need freezing, controlled snapshots plus versioned assets may be simpler than universal bitemporal modeling.

### Q3: How differ SCD2, bitemporal history and storage time travel?

SCD2 preserves versions, surrogate keys and one validity timeline whose meaning depends on implementation. Bitemporal history preserves both real-world validity and system belief. Storage snapshots/time travel do not invent business-effective dates, long-term retention or approval semantics. Reports also need fact corrections, currencies/calendars, semantic and rule revisions. Selecting a past date does not restore past permissions.

### Q4: How compare Fabric and Databricks without overstating tutorials?

Fabric's Dataflow Gen 2 pattern names source, dimension, detection and update duties; teams still own keys, effective time and late corrections. It is not automatic two-clock history. [P1] Databricks documents bitemporal AUTO CDC with business SEQUENCE BY, SYSTEM SEQUENCE BY and four interval columns preserving earlier beliefs. Sources must provide trusted times. FROM SNAPSHOT cannot directly target bitemporal history; derive a change feed first, and check multi-flow/history-selection/null-update limits. Do not infer universal GA or interoperability from a keyword. [P2][P3]

### Q5: Does Snowflake ASOF create a bitemporal model?

No. It selects a closest timestamp match under explicit comparisons/grouping; it does not create two history axes or prove an upper validity bound. Tied right-side timestamps can be nondeterministic. Filter the correct system-as-of version first, then validate business ranges and composite entity keys. No match remains unknown and multiple candidates require explicit conflict handling. A reviewed interval join can be preferable when the full contract requires it. [P4]

### Q6: Must BigQuery/AWS customers migrate all history?

Assess existing models first. BigQuery APPENDS and explicitly enabled CHANGES have different scope and compute/storage costs; historical access has current permission restrictions, not automatic two-axis business semantics. [P5] Redshift's foundational SCD2 pattern offers surrogate/effective/expiry keys and ETL integrity, but day-based loading examples should not be copied as second-level intervals and are not a new 2026 managed capability. [P6] Versioning an existing product may be safer than migrating all master data.

### Q7: How test boundaries, gaps and late corrections?

Use explicit UTC or a documented business calendar and half-open[start,end) ranges. Null upper bounds mean explicitly open-ended in this example, not unknown. Validate tenant/store and physical version identities. Adjacent boundaries select one version; overlap must not silently choose first, and gaps must not default to current territory. territory-history.cjs selects explicit rows only, not native CDC construction, SQL or authorization; matched, unknown and ambiguous remain separate.

### Q8: How discuss TCO and complexity?

Choose current views, effective history, full bitemporal data or frozen published reports according to need. Synthetic A models on-demand joining/version maintenance and B a dedicated history product; N=million matched lookups. A3000+6N and B9000+3N cross at N2000. Real costs depend on change rate, correction depth, retention, indexing/aggregation, audit, semantic ownership and recomputation. Counts or SCD labels alone cannot rank provider speed/cost.

## 🧭 Architecture, decision tree and sequence

Fact time plus valid/system-known intervals determine assignment. Gold labels current restatement versus as-of contracts, while current identity and report revisions remain separate checks.

```mermaid
flowchart TD
 A[Store territory changes] --> B{Which history does the report need?}
 B -->|Current organization| C[A Current dimension; label restated]
 B -->|Effective at transaction| D[B Business-valid SCD2]
 B -->|Known at past decision| E[C Bitemporal or approved release snapshots]
 C --> F[Freeze facts/calendar/rates/semantics]
 D --> F
 E --> F
 F --> G[Check boundaries/overlaps/gaps/current rights]
 G --> H[Owner approves report contract]
```

```mermaid
flowchart LR
 S[Sales facts/business time] --> J[Reviewed temporal join]
 M[Master changes] --> B[Bronze changes/recorded time]
 B --> V[Silver valid/system history]
 V --> J
 C[Current/restated/asof contract] --> J
 J --> G[Versioned Gold report]
 I[Current effective rights] --> G
 R[Calendar/rates/semantic revision] --> G
 G --> A[BI/Data Agent with temporal scope]
 P[Approved published snapshot] --> A
```

```mermaid
sequenceDiagram
 participant M as Master-data owner
 participant H as History pipeline
 participant A as Analyst
 participant G as Gold report
 M->>H: Effective and recorded correction times
 H->>H: Preserve prior belief; add corrected ranges
 A->>G: Business/known asof and current scope
 G->>H: Select one contracted version
 H-->>G: Match or explicit gap/ambiguity
 G-->>A: Value/territory/time contract/model revision
 Note over A,H: Corrections do not rewrite what was previously known
```

![Retail territories, two timelines and report revisions](enterprise-data-ai-20261222/retail-territory-history-bitemporal/architecture.en.svg)

**Storage snapshots, a latest SCD row or closest ASOF match do not jointly certify business validity, prior knowledge, semantics and current rights.**

## 📊 Platform and architecture decision matrix

| Platform path | Customer fit | Temporal boundary | Engineering/governance | Latency/concurrency/TCO |
| --- | --- | --- | --- | --- |
| Fabric [P1] | Dataflow/Power BI business history | SCD2 pattern is not automatic two-clock storage | Source/dimension/detect/update/keys/semantics | Refresh/recompute/storage/models; native queries pending |
| Databricks [P2][P3] | CDC teams/prior-belief reconstruction | Native bitemporal has API/source/flow limits | Two sequences/corrections/change feed/revisions | History expansion/pipeline/query/labor; matched tests |
| Snowflake [P4] | Existing warehouse/temporal joins | ASOF matching does not create bitemporal data | System filter plus business ranges/ties | History modeling/warehouse/recompute; P95 pending |
| BigQuery [P5] | Existing facts/incremental ETL | APPENDS/CHANGES are not business approval | Explicit history/current scope/extraction cost | Change metadata/compute/storage/semantics/retention |
| AWS Redshift [P6] | Existing stars/batch master data | Daily SCD2 pattern is not second-level/bitemporal guarantee | ETL keys/ranges/fact links/releases/current rights | ETL/warehouse/history/audit/recompute; migration optional |

SCD2, storage time travel, ASOF and bitemporal history are not synonyms. Prefer the simplest contract that meets actual business history needs.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: A on-demand joins/version maintenance, B dedicated history product; N=million matched lookups. Planned compute/labor assumptions are not quotes; retention, corrections, audit and semantic maintenance need scoped pricing.

`A = 3000 + volume × 6; B = 9000 + volume × 3`

| Million dimension lookups/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 3,600 | 9,300 |
| 2,000 | 15,000 | 15,000 |
| 5,000 | 33,000 | 24,000 |

Synthetic steady-state crossover: **2,000** million matched dimension lookups/month. N2000 is only a budget intersection, not a retention limit, join throughput claim or mandatory bitemporal sizing threshold.

Local selection checks prior/current beliefs, half-open boundaries, unknowns, overlaps and invalid times. No native cloud CDC/SQL, authorization, interoperability or performance tests ran.


## 🛠️ Presales and production checklist

- [ ] Label current restatement/effective/prior-known views
- [ ] Keep trusted effective and recorded time provenance
- [ ] Separate natural/version keys and tenant scope
- [ ] Define UTC/calendar and half-open ranges
- [ ] Never hide overlaps/gaps behind first/current defaults
- [ ] Version fact corrections/rates/calendars/semantics
- [ ] Check native API/flow and retention limits
- [ ] Apply current rights and release policies to historical reads

### Daily capability radar (verified vs unverified)

Checked 2026-12-23: current AUTO CDC docs explicitly include native bitemporal history and FROM SNAPSHOT/other limitations, improving older SCD1/2-only comparisons without inferring an unstated GA status. ASOF still needs tie/range design. The AWS2023 pattern is foundational reference, not a new daily launch. [P2][P3][P4][P6]

### Sources / 来源

- **[P1] [Fabric Dataflow Gen2 SCD2 pattern](https://learn.microsoft.com/en-us/fabric/data-factory/slowly-changing-dimension-type-two)** — Source/dimension/change detection/update responsibilities, surrogate keys and effective ranges. A tutorial is not native two-clock history or automatic business-effective timestamp capture.; accessed 2026-12-23.
- **[P2] [Databricks bitemporal AUTO CDC](https://docs.databricks.com/aws/en/ldp/cdc-bitemporal)** — Business and system sequencing create four temporal columns and retain previous beliefs; source timestamps and underlying AUTO CDC requirements remain necessary.; accessed 2026-12-23.
- **[P3] [Databricks AUTO CDC requirements and limitations](https://docs.databricks.com/aws/en/ldp/cdc)** — Bitemporal supported by AUTO CDC only, not FROM SNAPSHOT; snapshot sources need a derived change feed. Multiple flows to one bitemporal target, selective TRACK HISTORY and IGNORE NULL UPDATES are not supported.; accessed 2026-12-23.
- **[P4] [Snowflake ASOF JOIN](https://docs.snowflake.com/en/sql-reference/constructs/asof-join)** — Closest temporal match with explicit comparison/grouping; no-match null padding and ties can be nondeterministic. This construct alone does not create valid/system history.; accessed 2026-12-23.
- **[P5] [BigQuery change history](https://docs.cloud.google.com/bigquery/docs/change-history)** — APPENDS versus CHANGES, explicit enable_change_history, historical-access restrictions and compute/storage cost. Change extraction is not an automatically approved business history model.; accessed 2026-12-23.
- **[P6] [AWS Redshift SCD2 loading pattern](https://aws.amazon.com/blogs/big-data/simplify-data-loading-into-type-2-slowly-changing-dimensions-in-amazon-redshift/)** — Foundational2023 implementation pattern: surrogate keys, effective/expiry ranges, ETL integrity and date-based load semantics; not a new2026 feature or automatic bitemporal service.; accessed 2026-12-23.

> Retail temporal semantics and local synthetic selection; not native CDC construction, restored historic authorization, a cloud benchmark or financial certification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
