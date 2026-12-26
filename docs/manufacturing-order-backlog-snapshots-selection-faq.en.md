# Order backlog FAQ: transaction flows, periodic balances and milestone snapshots are different facts

> [中文](manufacturing-order-backlog-snapshots-selection-faq.md) · [H5](enterprise-data-ai-20261226/manufacturing-order-backlog-snapshots/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/manufacturing-order-backlog-snapshots/cards.en.html)
> Manufacturing order/supply-chain Data+AI design andsynthetic support. No realorders/ERP/CDC/MVs, production control orcloud performance. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Define flows versus balances**: events, datedopen balances andmilestone states differ; periodicbalances are notcross-timeSUM. [B1]
- **Start with simple batch/incremental when adequate**: realtime doesnotrequire dualLambda; Kappa needscompleteevents/replay.
- **Snapshots andCDC inputs differ**: absentkeys inpartialextracts are notauthoritativedeletions; qualifiedSCD1ordering required. [B2][B3]
- **Refreshgreen isn'tfullfreshness**: DTlag/MVfallback/dependencies/AutoMV differ. [B4–B7]
- **AI reads scopedgold**: ERP owns promises/reservations/scheduling/orderactions. [B8]

## 🎯 Customer and architect Q&A

### Q1: Why not SUM daily open balances?

New/cancel/delivery events areflow; datedopen quantities/amounts arebalance; milestonesareaccumulatingstate. Periodicbalances acrossdates repeatorders, notcurrentbacklog. Define ending/date/approvedaverages. [B1] Fix lines/products/units/currency/sites/splits/corrections/date roles; transactions/periodic/accumulating gold andratio numerators/denominators differ. No blindsumacross units/currencies/duplicate sites.

### Q2: How choose Lambda, Kappa orbatch?

Daily/minute-tolerant SQL teams shouldstart withsimplebatch/incremental gold. Low-latencystate/replay needsapprovedcompleteevents/keys/sequence/late/retention/backfill, not justlatestchanges. Dualbatch/speedLambda needsdedupe/consistentmeaning/reconciliation andfullcosts, notautomatic superiority. CustomerSLA/peaks/recovery needPoC, no unmeasuredP95 orproduction guarantees.

### Q3: Do snapshot/feed APIs guarantee completeness?

AUTO CDC/FROM SNAPSHOT differininputs/keys/sequence/SCD1/SCD2/bitemporal targets/interfaces. [B2][B3] CombinedSCD1requires sameordering/key/types/triggered constraints; absentkeys innewauthoritativesnapshots deleted, newerCDCcanrestore. [B3] Partialpages/ACL changes/files aren'tcomplete snapshots—HOLD, notmassbacklog deletion. Preserve manifests/highwaters/versions andseparatecurrentstate/history.

### Q4: Do Snowflake/BigQuery automatic refreshes guarantee current dashboards?

DTs supportatomicdependency/SELECT refreshwithmodes, butbest-effortminimum60slag isn'tfullSLA. [B4] BQMVappend/joins versusmutations/dependencies canfallback tobasequery withstaleness/partition/cost scope; fullfetchunverifiedhere. [B5] Sourceage/completeness/gold/semantics/caches/rights eachneedtests. Fastqueries/greenrefresh do notapproveorders.

### Q5: How avoid Redshift up-to-date misunderstandings?

NestedmanualMVs needCASCADE ordependencyorder; queryconstructs determineincremental/fullrefresh. [B6] AutoMV isopportunisticworkloadoptimization, notguaranteedcreation; fallback/resources/source limitations differ. [B7] Do notreplaceDISTINCT/windows/outerjoinmeaning forcheaprefresh. Recorddependency/watermarks/modes/fallbackcost andunknownHOLD.

### Q6: How validate and compare full costs?

Approvedtests covergrain/units/currency/date roles, snapshots/flows, late/cancellation/reopen/splits, partial/absentkeys/replay/dependencies/fallback/caches/roles/export. Defineopening/flows/ending andscope beforebatch/stream/mixed.ERPauthorityseparate, Agentread-only. [B8] Quote ingestion/state/history/refresh/query/BI/AI/SRE/review/overlap. SyntheticA6200+70N/B18200+30Ncross300thousandsupportunits/27200 each, notnative prices/throughput.

## 🧭 Architecture, decision tree and sequence

Approved ERPevents/snapshots → bronze manifests → silverkeys/units/state → transaction/periodic/accumulatinggold → scopedBI/AI. Authority/control separate.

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

**Flows/balances/milestones, source completeness, refresh, answers andERPauthority differ. UnknownHOLD.**

## 📊 Platform and architecture decision matrix

| Path | Inputs | Facts/semantics | Operations | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [B1][B8] | Batch/incremental | Threefacttypes | Semantics/cache/RLS | Grain/units/user | CU/BI/AI/review |
| Databricks [B2][B3] | Feed/snapshot/SCD | Current/history | Ordering/completeness | Partial/late/replay | DBU/state/history |
| Snowflake [B4] | Raw/DTpipeline | SELECT/gold | Lag/modes/dependencies | Source/rights/fallback | Refresh/storage/services |
| Google [B5] | Raw/MV/base | Exactfacts/gold | Mutations/joins/stale | Native/units pending | Query/refresh/storage |
| AWS [B6][B7] | Raw/MV/AutoMV | Flows/balances | Nestedrefresh/constructs | Recompute/rights | Query/state/AI |

Notfastestinventory/production/LambdaKappa costrankings. Facts/completeness/refresh/rights/SLA eachverified.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month:Nthousandbacklog-supportunits.A6200+70N/B18200+30N. Cross300/27200 each, notinventory/throughput/prices.

`A = 6200 + volume × 70; B = 18200 + volume × 30`

| Thousand backlog-maintenance units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 75 | 11,450 | 20,450 |
| 300 | 27,200 | 27,200 |
| 600 | 48,200 | 36,200 |

Synthetic backlog crossover: **300** thousand backlog-maintenance units. 300 isbudget, notrealtime/order/nativeeligibility.

No realERP/CDC/MV/Agent/orders. Source/backlog/identity/SLA/P95/actions requireapprovedPoCs.


## 🛠️ Presales and production checklist

- [ ] Definefacttypes/grain
- [ ] Units/currency/dateroles
- [ ] Snapshotcomplete/pages/ACLscope
- [ ] Feedkeys/sequence/replay
- [ ] Choosebatch/stream bycontract
- [ ] Partial/unknown/HOLD
- [ ] MVdependencies/fallback
- [ ] Semantics/caches/roles
- [ ] ERP/controlauthority separate
- [ ] Quote state/history/refresh/overlap

### Daily capability radar (verified vs unverified)

Freshfacttypes, December 23feed+snapshotconstraints, DTADAPTIVE/minlag/nestedAutoMV. [B1–B7] Googlefullfetchfailed, noDecember 26/27launch/benchmark.

### Sources / 来源

- **[B1] [Fabric fact-table modeling](https://learn.microsoft.com/en-us/fabric/data-warehouse/dimensional-modeling-fact-tables)** — Fresh:transaction/periodic/accumulating facts,semiadditive snapshots/nonadditive ratios/grain/currency;a snapshotbalanceisnotcrossdateflow. Notallbusinessunits automatically additive.; accessed 2026-12-27.
- **[B2] [Databricks CDC and snapshots](https://docs.databricks.com/aws/en/data-engineering/what-is-cdc)** — FreshDecember23:currentSCD1 vsSCD2/bitemporal business/systemhistory;feeds/snapshots differ. Datahistorynotcustomerfullsourcevalidation.; accessed 2026-12-27.
- **[B3] [Lakeflow AUTO CDC](https://docs.databricks.com/aws/en/ldp/cdc)** — FreshDecember23:AUTO CDC/feed vs FROM SNAPSHOT,SQL/Python supported,currentSCD1combinedordering domain/constraints,absentkeys innewauthoritativesnapshot deleted;notpartialextractsafe.; accessed 2026-12-27.
- **[B4] [Snowflake dynamic tables](https://docs.snowflake.com/en/user-guide/dynamic-tables/overview)** — Fresh:SELECTpipeline/dependencies/atomicrefresh,ADAPTIVE/full/customrefresh scope,targetlag best-effortminimum60s;notactualendtoendbacklogSLA.; accessed 2026-12-27.
- **[B5] [BigQuery materialized views](https://docs.cloud.google.com/bigquery/docs/materialized-views-use)** — Freshofficialsearch:append/leftjoin-sidechanges versusbaseupdates/deletes/rightjoinchanges fallback,staleness/partition/dependency scope. Fullfetchtransportfailed,noqueryPoC.; accessed 2026-12-27.
- **[B6] [Redshift MV refresh](https://docs.aws.amazon.com/redshift/latest/dg/materialized-view-refresh.html)** — Fresh:incremental/fullrefresh bySQL,manualnestedCASCADE versusdependencyorder,autorefrinterval/minimum/default300s andunsupportedDISTINCT/windows/outerjoins;notallpipelinefreshness.; accessed 2026-12-27.
- **[B7] [Redshift AutoMV](https://docs.aws.amazon.com/redshift/latest/dg/materialized-view-auto-mv.html)** — Fresh:workload-drivenopportunisticcreation/refresh/rewrite,notguaranteedforanyeligiblequery;separatelimits/basefallback/currentresults. Notproductionmetrics approval.; accessed 2026-12-27.
- **[B8] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Freshread-only selectedsources/currentuser,notERPorderrelease/reservation/workflowcontrol;historicalcontext/outputlimits separate.; accessed 2026-12-27.

> For manufacturing/supplychain/Data+AI/SRE/identity. Public/synthetic, noorders/control. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
