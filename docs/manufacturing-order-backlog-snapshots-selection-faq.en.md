# Order backlog FAQ: transaction flows, periodic balances and milestone snapshots are different facts

> [中文](manufacturing-order-backlog-snapshots-selection-faq.md) · [H5](enterprise-data-ai-20261226/manufacturing-order-backlog-snapshots/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/manufacturing-order-backlog-snapshots/cards.en.html)
> Manufacturing order/supply-chain Data+AI design and synthetic support. No real orders/ERP/CDC/MVs, production control or cloud performance. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Define flows versus balances**: events, dated open balances and milestone states differ; periodic balances are not cross-time SUM. [B1]
- **Start with simple batch/incremental when adequate**: realtime does not require dual Lambda; Kappa needs complete events/replay.
- **Snapshots and CDC inputs differ**: absent keys in partial extracts are not authoritative deletions; qualified SCD1ordering required. [B2][B3]
- **Refresh green isn't full freshness**: DT lag/MV fallback/dependencies/Auto MV differ. [B4–B7]
- **AI reads scoped gold**: ERP owns promises/reservations/scheduling/order actions. [B8]

## 🎯 Customer and architect Q&A

### Q1: Why not SUM daily open balances?

New/cancel/delivery events are flow; dated open quantities/amounts are balance; milestones are accumulating state. Periodic balances across dates repeat orders, not current backlog. Define ending/date/approved averages. [B1] Fix lines/products/units/currency/sites/splits/corrections/date roles; transactions/periodic/accumulating gold and ratio numerators/denominators differ. No blind sum across units/currencies/duplicate sites.

### Q2: How choose Lambda, Kappa or batch?

Daily/minute-tolerant SQL teams should start with simple batch/incremental gold. Low-latency state/replay needs approved complete events/keys/sequence/late/retention/backfill, not just latest changes. Dual batch/speed Lambda needs de dupe/consistent meaning/reconciliation and full costs, not automatic superiority. CustomerS LA/peaks/recovery need Po C, no un measured P95 or production guarantees.

### Q3: Do snapshot/feed API s guarantee completeness?

AUTO CDC/FROM SNAPSHOT differ in inputs/keys/sequence/SCD1/SCD2/bi temporal targets/interfaces. [B2][B3] Combined SCD1requires same ordering/key/types/triggered constraints; absent keys in new authoritative snapshots deleted, newer CDC can restore. [B3] Partial pages/ACL changes/files aren't complete snapshots—HOLD, not mass backlog deletion. Preserve manifests/high waters/versions and separate current state/history.

### Q4: Do Snowflake/BigQuery automatic refreshes guarantee current dashboards?

DTs support atomic dependency/SELECT refresh with modes, but best-effort minimum60slag isn't fullS LA. [B4] BQ MV append/joins versus mutations/dependencies can fallback to base query with staleness/partition/cost scope; full fetch unverified here. [B5] Source age/completeness/gold/semantics/caches/rights each need tests. Fast queries/green refresh do not approve orders.

### Q5: How avoid Redshift up-to-date misunderstandings?

Nested manual MV s need CASCADE or dependency order; query constructs determine incremental/full refresh. [B6] Auto MV is opportunistic workload optimization, not guaranteed creation; fallback/resources/source limitations differ. [B7] Do not replace DISTINCT/windows/outer join meaning for cheap refresh. Record dependency/watermarks/modes/fallback cost and unknown HOLD.

### Q6: How validate and compare full costs?

Approved tests cover grain/units/currency/date roles, snapshots/flows, late/cancellation/reopen/splits, partial/absent keys/replay/dependencies/fallback/caches/roles/export. Define opening/flows/ending and scope before batch/stream/mixed.ERP authority separate, Agent read-only. [B8] Quote ingestion/state/history/refresh/query/BI/AI/SRE/review/overlap. Synthetic A6200+70N/B18200+30N cross300thousand support units/27200 each, not native prices/throughput.

## 🧭 Architecture, decision tree and sequence

Approved ERP events/snapshots → bronze manifests → silver keys/units/state → transaction/periodic/accumulating gold → scoped BI/AI. Authority/control separate.

```mermaid
flowchart TD
 A[Backlogrequirement] --> B[Facttypes/grain]
 B --> F{Lowlatencystate/replay?}
 F -->|No| S[Batch/incremental snapshots]
 F -->|Yes| K[Approvedevents/Kappa]
 S --> C[Completeness/units/versions]
 K --> C
 C --> L{Dualbatch/speed needed?}
 L -->|Yes| M[Lambda consistentreconciliation]
 L -->|No| G[Single goldpath]
 M --> G
 G --> V[MV/BI/rights/PoC]
 V --> R[ReadonlyAI,authorityseparate]
```

```mermaid
flowchart LR
 E[Approvedevents] --> B[Bronzeversions]
 S[Authoritativesnapshots] --> B
 B --> Q[Silverkeys/units]
 Q --> T[Transactionflow]
 Q --> P[Periodicbalance]
 Q --> A[Accumulatingstate]
 T --> G[Goldsemantics]
 P --> G
 A --> G
 G --> I[ScopedBI/AI]
 X[Partial/unknown] --> H[HOLD]
 I --> N[NoERPactions]
```

```mermaid
sequenceDiagram
 participant E as ERPowner
 participant D as Dataowner
 participant M as MV/semanticowner
 participant B as Reviewer
 E-->>D: Events/snapshotmanifest
 D-->>M: Gold/versions orHOLD
 M-->>B: Dependencies/freshness/rights
 B->>B: Flow/balance/cutoffreview
 Note over E,B: Refreshgreen isn'tauthority
```

![Backlog: flows, balances and milestones](enterprise-data-ai-20261226/manufacturing-order-backlog-snapshots/architecture.en.svg)

**Flows/balances/milestones, source completeness, refresh, answers and ERP authority differ. Unknown HOLD.**

## 📊 Platform and architecture decision matrix

| Path | Inputs | Facts/semantics | Operations | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [B1][B8] | Batch/incremental | Three fact types | Semantics/cache/RLS | Grain/units/user | CU/BI/AI/review |
| Databricks [B2][B3] | Feed/snapshot/SCD | Current/history | Ordering/completeness | Partial/late/replay | DBU/state/history |
| Snowflake [B4] | Raw/DT pipeline | SELECT/gold | Lag/modes/dependencies | Source/rights/fallback | Refresh/storage/services |
| Google [B5] | Raw/MV/base | Exact facts/gold | Mutations/joins/stale | Native/units pending | Query/refresh/storage |
| AWS [B6][B7] | Raw/MV/Auto MV | Flows/balances | Nested refresh/constructs | Re compute/rights | Query/state/AI |

Not fastest inventory/production/Lambda Kappa cost rankings. Facts/completeness/refresh/rights/SLA each verified.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N thousand backlog-support units.A6200+70N/B18200+30N. Cross300/27200 each, not inventory/throughput/prices.

`A = 6200 + volume × 70; B = 18200 + volume × 30`

| Thousand backlog-maintenance units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 75 | 11,450 | 20,450 |
| 300 | 27,200 | 27,200 |
| 600 | 48,200 | 36,200 |

Synthetic backlog crossover: **300** thousand backlog-maintenance units. 300 is budget, not realtime/order/native eligibility.

No real ERP/CDC/MV/Agent/orders. Source/backlog/identity/SLA/P95/actions require approved P oCs.


## 🛠️ Presales and production checklist

- [ ] Define fact types/grain
- [ ] Units/currency/date roles
- [ ] Snapshot complete/pages/A CL scope
- [ ] Feed keys/sequence/replay
- [ ] Choose batch/stream by contract
- [ ] Partial/unknown/HOLD
- [ ] MV dependencies/fallback
- [ ] Semantics/caches/roles
- [ ] ERP/control authority separate
- [ ] Quote state/history/refresh/overlap

### Daily capability radar (verified vs unverified)

Fresh fact types, December 23feed+snapshot constraints, DT ADAPTIVE/min lag/nested Auto MV. [B1–B7] Google full fetch failed, no December 26/27launch/benchmark.

### Sources / 来源

- **[B1] [Fabric fact-table modeling](https://learn.microsoft.com/en-us/fabric/data-warehouse/dimensional-modeling-fact-tables)** — Fresh:transaction/periodic/accumulating facts,semiadditive snapshots/nonadditive ratios/grain/currency;a snapshotbalanceisnotcrossdateflow. Notallbusinessunits automatically additive.; accessed 2026-12-27.
- **[B2] [Databricks CDC and snapshots](https://docs.databricks.com/aws/en/data-engineering/what-is-cdc)** — FreshDecember23:currentSCD1 vsSCD2/bitemporal business/systemhistory;feeds/snapshots differ. Datahistorynotcustomerfullsourcevalidation.; accessed 2026-12-27.
- **[B3] [Lakeflow AUTO CDC](https://docs.databricks.com/aws/en/ldp/cdc)** — FreshDecember23:AUTO CDC/feed vs FROM SNAPSHOT,SQL/Python supported,currentSCD1combinedordering domain/constraints,absentkeys innewauthoritativesnapshot deleted;notpartialextractsafe.; accessed 2026-12-27.
- **[B4] [Snowflake dynamic tables](https://docs.snowflake.com/en/user-guide/dynamic-tables/overview)** — Fresh:SELECTpipeline/dependencies/atomicrefresh,ADAPTIVE/full/customrefresh scope,targetlag best-effortminimum60s;notactualendtoendbacklogSLA.; accessed 2026-12-27.
- **[B5] [BigQuery materialized views](https://docs.cloud.google.com/bigquery/docs/materialized-views-use)** — Freshofficialsearch:append/leftjoin-sidechanges versusbaseupdates/deletes/rightjoinchanges fallback,staleness/partition/dependency scope. Fullfetchtransportfailed,noqueryPoC.; accessed 2026-12-27.
- **[B6] [Redshift MV refresh](https://docs.aws.amazon.com/redshift/latest/dg/materialized-view-refresh.html)** — Fresh:incremental/fullrefresh bySQL,manualnestedCASCADE versusdependencyorder,autorefrinterval/minimum/default300s andunsupportedDISTINCT/windows/outerjoins;notallpipelinefreshness.; accessed 2026-12-27.
- **[B7] [Redshift AutoMV](https://docs.aws.amazon.com/redshift/latest/dg/materialized-view-auto-mv.html)** — Fresh:workload-drivenopportunisticcreation/refresh/rewrite,notguaranteedforanyeligiblequery;separatelimits/basefallback/currentresults. Notproductionmetrics approval.; accessed 2026-12-27.
- **[B8] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Freshread-only selectedsources/currentuser,notERPorderrelease/reservation/workflowcontrol;historicalcontext/outputlimits separate.; accessed 2026-12-27.

> For manufacturing/supply chain/Data+AI/SRE/identity. Public/synthetic, no orders/control. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
