# Supply-chain stock FAQ: readable quantities, source freshness, ATP and reservation authority differ

> [中文](supplychain-stock-evidence-selection-faq.md) · [H5](enterprise-data-ai-20261226/supplychain-stock-evidence/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/supplychain-stock-evidence/cards.en.html)
> Inventory/order Data/AI with reused synthetic quantities and ages. No real stock, ERP/CDC/SQL, reservations, purchasing or native timing measurements. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fast queries do not mean fresh stock.** Inventory, reservations/outbound, keys/units, as-of/coverage and current rights differ.
- **Keep reservation authority in ERP.** Readonly BI/Agents provide evidence, not automatic purchasing or promises.
- **Five platforms have different capture/apply/query clocks.** Mirrors, CDC/snapshots, target lag, apply watermarks and Synced state need qualification. [A1–A8]
- **Synthetic60 proves only declared arithmetic.** Ages, unknown values, incomplete sources and signed deficits remain explicit.
- **Close business keys, units and coverage before pricing.** Incomplete full quotes and low query latency do not prove a committed reservation.

## 🎯 Customer and architect Q&A

### Q1: Why not SELECT stock and let an Agent reserve?

Freeze SKU/location/units/tenant keys, stock state/version/as-of, non-overlapping reservations/outbound, safety policy, transit/lead-time/expiry and completeness. Approved facts → trusted silver → canonical gold/current rights. Simple availability excludes many business and concurrency constraints; positive values are not full ATP. Formal ERP/WMS/OMS reservation/purchasing authority is separate. Missing units, age, sources or rights HOLD—not zero.

### Q2: What do60, HOLD, unknown and negative values prove?

The existing reference computes120-35-10-15=60. Max age30 is a synthetic declaration, not a cloud SLA. Reservation age31 HOLD cannot authorize writing, even if arithmetic60 remains visible. Unknown reservations produce NULL/HOLD; stock50 produces-10 without clipping. Incomplete sources HOLD and business_write_authorized is always false. These declarations do not verify identities, complete source state, transactions or full ATP; actual outputs are sealed.

### Q3: Why do Fabric/CDC copies still need coverage?

Mirroring has primary/CDC/type/precision/DDL/coverage and source-policy limits; queryable copies are not complete current reservations. [A1][A6] Combined CDC/snapshots require keys/ordering/SCD1/flow/type/mode contracts; absent authoritative keys can mean deletion, not a safe interpretation of partial snapshots. [A2] Watermarks do not prove all business events. [A7] Validate joins, units, times and roles independently; green jobs are not ERP state or business-once proof.

### Q4: Are Snowflake and BigQuery freshness settings stock SLAs?

Target lag is best-effort staleness, not a fixed schedule; minimums, coordinated roots and DOWNSTREAM behavior differ. [A3] BigQuery requires supported streams/formats/keys/compute; apply watermarks, max staleness and runtime merge affect versions, cost and pruning, and failed apply/delete can retain data. [A4] Capture/apply/query/as-of are different clocks. Validate both inventory and reservations; tight authoritative operations return to ERP policy.

### Q5: How separate AWS/shared reads from authoritative inventory?

Synced/readonly base, queryable old data after source failure, keys/collation/history and transforms differ. [A5] Synced is not application completeness; failed/unknown sources are not current stock. Supplier shares have readonly, tenant/geography/consumer-policy contracts and do not grant reservations. [A8] Preserve versions/as-of/owners/errors and isolate readers/publishers/ERP writers. Only approved authoritative services commit current business reservations.

### Q6: What should PoC/TCO separate?

Test keys/units/non-overlap, source ages/versions/coverage, corrections/deletions/snapshots, capture/apply/lag/failure, current roles and formal ERP concurrency/policy/receipts. Arithmetic, held states, query P95, full ATP and committed reservation are separate outputs. Only synthetic reference code ran. A10500+22N/B22500+7N cross at800 thousand support units and USD28100 each, not native rates or stock returns. Include source/ingestion/query/BI/AI/network/audit/operations/overlap; unknown quotes do not rank.

## 🧭 Architecture, decision tree and sequence

Approved stock/order facts → gold keys/units/as-of/coverage → current-rights questions → separate ERP authority. Query latency and reservation commits differ.

```mermaid
flowchart TD
 A[Stock questions] --> K[SKU/location/units/keys]
 K --> S{Complete fresh sources?}
 S -->|No/unknown| H[HOLD/no missing-zero]
 S -->|Yes| Q[Readonly gold question]
 Q --> V[Versions/rights/ATP constraints]
 V --> R{Business reservation required?}
 R -->|No| E[Reviewed evidence]
 R -->|Yes| P[Formal ERP policy/commit]
 Q -.-> N[Quantity is not write authority]
```

```mermaid
flowchart LR
 S[Approved ERP facts] --> B[Bronze/silver quality]
 B --> G[Gold keys/units/as-of]
 G --> Q[Readonly BI/Agent]
 I[Reader/source coverage] -.-> Q
 Q --> R[Quantity evidence]
 P[ERP authority/constraints] --> C[Reservation receipt]
 R -.-> P
 C -.-> S
```

```mermaid
sequenceDiagram
 participant U as User
 participant G as Gold
 participant E as ERP
 U->>G: Identity/SKU question
 G-->>U: Quantity/as-of/HOLD
 U->>E: Approved business request
 E-->>U: Policy/receipt
 Note over U,E: Reads are not reservations
```

![Stock collaboration: quantities, freshness and ERP authority](enterprise-data-ai-20261226/supplychain-stock-evidence/architecture.en.svg)

**Declared quantities, source clocks, capture/apply/query, rights, full ATP and ERP commits differ.**

## 📊 Platform and architecture decision matrix

| Composition | Replication/state | Visibility | Business/rights | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [A1][A6] | Mirror/coverage | Gold/current roles | Source/target differ | Keys/types/as-of | CU/source/query/AI |
| Databricks [A2][A7] | CDC/snapshots | Ordering/apply/late | Partial not complete | Keys/scope/roles | Compute/source/query |
| Snowflake [A3] | Dynamic gold | Best-effort lag | Query not ERP commit | Sources/units/lag | Ingest/query/AI |
| Google [A4] | CDC/apply/delete | Watermark/runtime | Copy not full ATP | Failures/cost/pruning | Apply/query/store |
| AWS [A5][A8] | Zero-ETL/share/gold | Synced/failed old data | Readonly not writer | As-of/coverage | Source/query/AI |

No equivalent30-second SLA or ATP/write ranking. Declared age policy and native parameters differ.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N thousand stock-support units. A10500+22N/B22500+7N cross at800/28100 each, not prices, ATP or returns.

`A = 10500 + volume × 22; B = 22500 + volume × 7`

| Thousand stock-support units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 12,700 | 23,200 |
| 800 | 28,100 | 28,100 |
| 1,500 | 43,500 | 33,000 |

Synthetic stock-question crossover: **800** thousand stock-support units. 800 is not native timing, completeness, authority or pricing proof.

Only reused synthetic quantity/age/completeness code ran; no ERP, CDC, cloud SQL, source identity or full ATP.


## 🛠️ Presales and production checklist

- [ ] SKU/location/units/tenant keys
- [ ] Non-overlapping quantities
- [ ] As-of/version/coverage
- [ ] Late/corrections/snapshots
- [ ] Capture/apply/query clocks
- [ ] Reader/publisher/ERP writers
- [ ] Unknown/stale/incomplete HOLD
- [ ] Formal ATP/ERP policy
- [ ] Receipts/concurrency/audit
- [ ] Full quotes/no synthetic SLA

### Synthetic stock evidence / 合成库存证据

Reused synthetic declarations:120-35-10-15=60; max-age30 is declared policy, age31 HOLD never writes. Unknown meansNULL and-10 is not clipped. No ERP/CDC/full-ATP/identity test; business_write_authorized=false.

| Case | State | Declared available units | Issues | Reservation authorized |
| --- | --- | --- | --- | --- |
| Fresh complete declarations:60 units | analysis-ready | 60 | none | false |
| Reservation age31:HOLD | hold | 60 | reservation_age_seconds: exceeds the declared age policy | false |
| Unknown reservations:HOLD | hold | unknown | reserved_units: unknown | false |
| Signed deficit:-10 | analysis-ready | -10 | none | false |
| Incomplete inventory scope:HOLD | hold | 60 | inventory_scope_complete: not declared complete | false |

[Sealed declarations/results](enterprise-data-ai-20261226/supplychain-stock-evidence/summary.json)

### Daily capability radar (verified vs unverified)

Fresh CDC/snapshot ordering, target-lag semantics, full-page BQ apply/runtime merge, Mirror/Redshift states and supplier reads. [A1–A8] Synthetic age30 is not a benchmark.

### Sources / 来源

- **[A1] [Fabric SQL Mirroring limits](https://learn.microsoft.com/en-us/fabric/mirroring/azure-sql-database-limitations)** — Freshprimary/CDCconflict/coverage/types/DDL/sourceRLSnotpropagate;queryablecopy notfullcurrentATP.; accessed 2026-12-27.
- **[A2] [Lakeflow AUTO CDC](https://docs.databricks.com/aws/en/ldp/cdc)** — FreshDecember23CDC/snapshot/currentSCD1/sharedordering/absentkeysdelete/requirements/triggered;partial snapshotnotauthoritativeinventory.; accessed 2026-12-27.
- **[A3] [Snowflake target lag](https://docs.snowflake.com/en/user-guide/dynamic-tables-target-lag)** — Freshbest-effortstalenessnotrefreshinterval/min60/rootpipeline/coordination/downstreamnoschedule/softdependencies;notinventorySLA.; accessed 2026-12-27.
- **[A4] [BigQuery CDC](https://docs.cloud.google.com/bigquery/docs/change-data-capture)** — Freshfullpagedefaultstream/protobuf/PK/upsertdelete/applywatermark/maxstaleness/runtime mergecost/pruning/faileddeletes;notallsourcefresh orERPauthority.; accessed 2026-12-27.
- **[A5] [Redshift zero-ETL](https://docs.aws.amazon.com/redshift/latest/mgmt/zero-etl.reqs-lims.html)** — FreshSynced/readonlybase/sourcegoneFAILEDolddataqueryable/keys/collation/history/noingesttransform;notstockcomplete/committedreservation.; accessed 2026-12-27.
- **[A6] [OneLake reader policies](https://learn.microsoft.com/en-us/fabric/onelake/security/table-column-row-security)** — Freshgrantmodels/enginefilterblock/roles/CLS/RLS;datareadnotbusinesswriteauthority.; accessed 2026-12-27.
- **[A7] [Databricks watermark](https://docs.databricks.com/aws/en/structured-streaming/watermarks)** — Freshlate/outputs/streamduplicates/multiinputminmax;streamcountnotcomplete businessinventory.; accessed 2026-12-27.
- **[A8] [Supplier sharing](https://learn.microsoft.com/en-us/fabric/governance/external-data-sharing-overview)** — Freshinplace/consumerpolicy/tenantgeo/readonly;sharingstockdata notcurrent ATP/reservationauthority.; accessed 2026-12-27.

> For supply-chain Data, ERP/WMS/OMS, BI/AI and identity. Public/synthetic; no stock or purchasing actions. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
