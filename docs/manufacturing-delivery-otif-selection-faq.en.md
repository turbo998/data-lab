# Manufacturing delivery FAQ: on-time, in-full and order OTIF are different metrics

> [中文](manufacturing-delivery-otif-selection-faq.md) · [H5](enterprise-data-ai-20261225/manufacturing-delivery-otif/workbench.en.html) · [7-Card](enterprise-data-ai-20261225/manufacturing-delivery-otif/cards.en.html)
> Delivery Data+AI reference/synthetic normalized orders. No real shipments, quantities, calendars, cancellations, cloud throughput or supplier penalties validated. Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Freeze order/line/shipment grain, reference date and quantity rules**: order OTIF requires both conditions for the same order, not separate timing/fullness rates. [E1]
- **Five synthetic orders yield80% on-time,80% in-full, but60% OTIF**: unknown/empty/immature/incomplete HOLD;unknown rows cannot shrink the denominator.
- **Operational streams and closed-period scoring differ**: copper event/arrival time, silver quantities/corrections, gold due-cohort/version;AI explanations do not amend penalties/orders.
- **Streams, lag targets and windows do not prove completeness**: Databricks old rows/static joins need recomputation;Snowflake target lag/boundaries differ;watermarks can have late data. [E3–E8]
- **Choose maintainable architecture then quote/test the full path**: batch snapshots can serve daily/shift scoring;real-time needs streaming/corrections/access/retention, not product latency as OTIF proof.

## 🎯 Customer and architect Q&A

### Q1: Why can80% on-time coexist with60% OTIF?

OTIF checks timing and fullness jointly for the same business unit, not either marginal or their product. [E1] Five synthetic orders have three both, one on-time short, andone full late:4/5 on-time,4/5 full,3/5 OTIF. These are normalized flags, not validated raw shipments/quantities/calendars. Fix order/line/shipment grain, requested/promised dates, splits/substitutions/cancellations/short-ship rules;generic labels are not the customer contract.

### Q2: Can empty orders, unknown fullness or unfinished periods become zero or be excluded?

Do not drop unknown orders to shrink denominator or call empty/immature/incomplete0% or100% performance. The helper consumes declared cohorts;unknown flags/incomplete sources HOLD, with supplied row count separate from official null denominator/rates. A complete mature all-failed cohort can be known zero. Production needs due-period definitions, quantities/shipment aggregation, exclusions, cutoffs/corrections;this validates normalized flags only.

### Q3: Must operational dashboards and supplier month-end scoring both be Kappa?

No. Approved batch snapshots/versioned recomputation can simplify daily/shift/closed scoring. Streams serve provisional operational states with as-of/late/replay;closed gold has maturity/completeness contracts. Copper retains original/event/arrival evidence, silver order/splits/quantities/corrections, gold period/metric versions. Lambda requires aligned definitions;Kappa replay needs retention/state/correction policy. Watermarks do not establish every carrier arrived.

### Q4: Where can Fabric/Databricks speed be mistaken for correctness?

Fabric streams offer sources/transforms/Eventhouse/Lakehouse/Activator with distinct schema/DeltaFlow/Notebook release stages, but no automatic order OTIF contract. [E2] Databricks processed rows do not rerun after query changes;stream-static joins do not recompute dimension changes and append/AUTOCDC differ. [E3] Revised promise/supplier/rules can leave old orders under older logic;define replay/correction or suitable materialized recomputation. No cloud OTIF/latency measured and alerts do not authorize penalties.

### Q5: How do Snowflake, Google and AWS handle time/completeness?

Snowflake target lag is best-effort staleness, not refresh interval;DOWNSTREAM without consumers won't refresh. Coordinated refresh PIT differs from ad-hoc/latest/boundary reads, and failures retain stale prior versions. [E4][E5] Dataflow search/Flink primary concepts explain source watermarks/allowed lateness;events can arrive after windows.Event, processing and ingestion time differ. [E6–E8] Do not assume stableFlink2.4 is AWS runtime or these semantics prove source completeness, calendars or final cancellations.

### Q6: What should PoC/TCO and Data Agents prove?

Test joint order predicates, partial/late, splits/duplicates, unknown dates/quantities, empty/immature/source-incomplete cohorts, dimension/rule changes, window replay/corrections, current tenant/supplier reads andAgent version/as-of. Explanations do not authorize penalties/claims/orders. Include capture/retention, state/recompute, batch gold, query/BI/AI, network, reconciliation/audits/support. The200-feed crossover is synthetic;five flags are not customer performance or cloud P95 validation.

## 🧭 Architecture, decision tree and sequence

Authorized order/delivery/quantity/promise evidence feeds medallion with operational versus closed-cohort paths. Joint predicates,maturity/completeness/corrections are explicit;BI/Agents explain approved versions,not penalties.

```mermaid
flowchart TD
 A[Delivery/supplier performance] --> B[Freeze grain dueperiod timing/fullness]
 B --> C{Daily/shift closed scoring sufficient?}
 C -->|Yes| S[Versioned batch gold]
 C -->|No| R[Provisional operational stream]
 R --> L[Late/replay/dimension corrections/retention]
 S --> J[Joint order predicate/complete cohort]
 L --> J
 J --> M{Mature complete known flags?}
 M -->|No| H[HOLD;no smaller denominator/zero]
 M -->|Yes| G[Approved OTIF/marginals/version/asof]
 G --> Q[Read-only BI/Agent]
 Q --> X[Separate reviewed penalties/claims]
```

```mermaid
flowchart LR
 S[Approved orders/deliveries/quantities] --> C[Copper event/arrival evidence]
 C --> N[Silver order timing/fullness/corrections]
 N --> R[Provisional operational stream]
 N --> G[Mature due-period jointOTIF]
 R --> V[Explicit asof/coverage]
 G --> V
 V --> B[Current-authorized BI/Agent]
 P[Calendar exclusions completeness versions] -.-> N
 P -.-> G
 B --> H[Separate penalties/claims review]
```

```mermaid
sequenceDiagram
 participant S as Order/carrier
 participant C as Silver normalizer
 participant G as Gold metrics
 participant A as BI/Agent
 participant R as Business reviewer
 S->>C: Approved order/delivery/quantity
 C-->>G: Normalizedflags/cohort/completeness
 G-->>A: JointOTIF/version/asof orHOLD
 S->>C: Late/corrected evidence
 C-->>G: Reviewed correction version
 A->>R: Separate contractual review
 Note over S,R: Timing/window completion isn't fullOTIF or penalty authority
```

![Delivery: events/orders→joint OTIF→versions/explanations](enterprise-data-ai-20261225/manufacturing-delivery-otif/architecture.en.svg)

**Define grain, requested/promised/actual dates, quantities/cancellations, cohort maturity/completeness separately.No penalty authority.**

## 📊 Platform and architecture decision matrix

| Platform | Customer/mode | Time/recompute | Business/access | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [E2] | Streams/lakehouse/BI;hybrid | Schema stages;completeness separate | Current reads/ordergold/asof | CDC/late/quantities/cohort/version | CU/retention/gold/query/BI/AI |
| Databricks [E3] | Streaming/MV;UC teams | Oldrows/staticjoins don't rerun;CDC differs | Rule/source versions/currentUC | Query/dimension/replay/maturity | Pipeline/state/recompute/governance |
| Snowflake [E4][E5] | Pipe/dynamic/gold;SQL | Targetlag not interval;coordinatedPIT | Boundary/ad-hoc/currentroles | Stale/failure/boundary/versions | Ingest/refresh/storage/query |
| Google [E6] | Dataflow/BigQuery;stream/batch | Sourcewatermark/late;full review pending | Order/cohort/sourcepolicy | Event/arrival/window/corrections | Processing/state/query/storage |
| AWS [E7][E8] | Flink/lakehouse/BI;streams | Time notions/runtime differ | Order/cohort/currentIAM | Late/state/replay/completeness | Streaming/state/lake/query |

Not actual platform OTIF or cloud performance rankings.Fast streams/SQL do not establish definitions, maturity, completeness or authority.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month:N delivery feeds.Batch/custom support A=5200+90N;integrated stream/gold support B=17200+30N.Not cloud prices/supplier performance.

`A = 5200 + volume × 90; B = 17200 + volume × 30`

| Delivery feeds N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 40 | 8,800 | 18,400 |
| 200 | 23,200 | 23,200 |
| 400 | 41,200 | 29,200 |

Synthetic support crossover: **200** delivery data feeds. 200 is maintenance arithmetic, not OTIF, late policy or P95 thresholds.

Synthetic normalized flags only.No carrier/quantities/calendars/exclusions/source completeness/cloud P95/supplier liability validated.


## 🛠️ Presales and production checklist

- [ ] Freeze order/line/shipment grain/dueperiod
- [ ] Declare date/calendar/timezone contracts
- [ ] Fix quantity/split/substitution/cancellation rules
- [ ] Separate jointOTIF and marginals
- [ ] HOLD unknown/empty/immature/incomplete
- [ ] Record late/replay/retention/source cutoff
- [ ] Recompute/correct changed queries/dimensions/rules
- [ ] Separate closed gold/provisional streams
- [ ] Test tenant/supplier reads/Agent citations
- [ ] Approve penalties/claims independently andquote

### Synthetic normalized OTIF / 合成归一化订单OTIF

Only normalized order flags/cohort declarations are checked,not real quantities/times/exclusions. Unknown rows cannot shrink denominator;no penalties or writes authorized.

| Declared case | State | Denominator | On-time fraction | OTIF fraction |
| --- | --- | --- | --- | --- |
| Five normalized complete orders:80% on-time,60%OTIF | illustrative | 5 | 0.8 | 0.6 |
| Unknown fullness must not drop an order | hold | unknown | unknown | unknown |
| Empty declared cohort:HOLD | hold | unknown | unknown | unknown |
| Unmatured cohort:HOLD | hold | unknown | unknown | unknown |
| Incomplete source:HOLD | hold | unknown | unknown | unknown |

[Sealed input/results](enterprise-data-ai-20261225/manufacturing-delivery-otif/summary.json)

### Daily capability radar (verified vs unverified)

Fabric December 24 distinguishes GA schema sets from Preview schema-aware/DeltaFlow/Notebook, not a December 25 launch. [E2] Databricks December 23 explains historical/static join behavior;Snowflake lag/boundary contracts verified. [E3–E5] No cloud or customer OTIF breakthrough measured.

### Sources / 来源

- **[E1] [SAP order-level OTIF method](https://community.sap.com/t5/enterprise-resource-planning-blog-posts-by-sap/get-more-insights-into-delivery-performance-upload-the-on-time-in-full/ba-p/13351459)** — Historical2018SAP-authored method verified through official search:allorderitems requestedquantity/date,partial orlate fails orderOTIF;on-time/full rates separate. Direct403;published numerical example not used or treated as a current product benchmark.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[E2] [Fabric Eventstreams overview](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/overview)** — Fetched,currentDecember24:managedEventHubs/Kafka sources/transforms/destinations;SchemaSetsGA versusSchema-aware/DeltaFlow/Notebook Preview. Stream delivery/processing doesn't prove complete business orders.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[E3] [Databricks streaming tables](https://docs.databricks.com/aws/en/ldp/concepts/streaming-tables)** — Fetched,updatedDecember23:singlepipeline/multipleflows,processedrows not automatically rerun after logic changes,stream-staticjoins don't recompute dimensionupdates;AUTOCDC versusappend-only differs.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[E4] [Snowflake target lag](https://docs.snowflake.com/en/user-guide/dynamic-tables/target-lag)** — Fetched:best-effortstaleness target,notrefresh interval;DOWNSTREAM withoutconsumers doesn't refresh,minimum60seconds;actuallag canexceedtarget.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[E5] [Snowflake pipeline consistency](https://docs.snowflake.com/en/user-guide/dynamic-tables/data-consistency)** — Fetched:snapshotisolation within coordinatedrefresh;adhoc/latestreads andrefreshboundaries differ;failedrefresh keeps previousversion/staleness,notcomplete business source proof.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[E6] [Google Dataflow streaming pipelines](https://docs.cloud.google.com/dataflow/docs/concepts/streaming-pipelines)** — Current official search verified:windows/watermarks/triggers,source-determinedwatermark andlate data allowed withBeam. DirectGoogleretrieval unavailable;fullruntimepolicy/performance nottested.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[E7] [AWS Flink event time](https://docs.aws.amazon.com/managed-flink/latest/java/how-time.html)** — Fetched:processing,event,ingestion time differ;linksruntime-specificFlinkwatermarks. No specificruntime/APIcode ormanagedlatency guarantees assumed.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[E8] [Apache Flink timely processing](https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/time/)** — Fetched primaryconcepts:late events can violatewatermark declaration;boundedwaiting/windowresults notuniversalcompletearrival. StableURLcurrentlyrelease2.4;notassumedAWSsupportedruntime.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> For supply chain, metric, Data/AI, SRE and supplier owners.Public/synthetic study, no penalties/claims/write authority. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
