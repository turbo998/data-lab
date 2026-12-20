# Gaming retention and streaming attribution FAQ: fix cohort and lateness policy before choosing Kappa, Lambda or a platform

> [中文](gaming-retention-streaming-selection-faq.md) · [H5](enterprise-data-ai-20261220/gaming-retention-streaming/workbench.en.html) · [7-Card](enterprise-data-ai-20261220/gaming-retention-streaming/cards.en.html)
> Synthetic gaming architecture/budget; no real player retention, causal lift or cloud streaming latency measured. Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric RTI** fits Microsoft BI teams building operational event dashboards; gold business rules still govern finalized retention.[G1]
- **Databricks Lakeflow** fits Spark/Delta engineering and historical backfill/features; watermarks, duplicates and dimension changes need explicit policy.[G2][G3]
- **AWS Flink / custom streaming** fits complex state, replay and multiple sinks; managed runtime does not remove event-time/recovery/idempotency responsibility.[G7][G8][G9]
- **Snowflake / BigQuery** fit existing SQL data homes when documented freshness/support boundaries meet requirements. Dynamic Tables minimum target lag is 60s and best-effort; BigQuery stateful/stream-to-table is Preview.[G4][G5][G6]
- **Kappa vs Lambda**: one replayable rule favors Kappa; independent authoritative recalculation may favor Lambda, with shared definitions/reconciliation. Immature cohorts are not churn.

## 🎯 Customer and architect Q&A

### Q1: Is the requirement real-time retention or real-time anomalies?

Operational anomalies detect login failures, payment funnels or missing channel events immediately. D1/D7 retention requires a mature observation window. Counting new immature users as non-retained misstates channel quality. Label provisional/finalized metrics with timezone, watermark and exclusions.

### Q2: How is a reproducible cohort defined?

Specify new-user identity, first valid event, game/region/channel, calendar day versus rolling window, deduplication ID, bot/internal exclusions and consent purpose. Version definitions and watermarks. Business owners choose late revisions and freeze policy; engine defaults cannot define retention.

### Q3: What actually distinguishes Kappa and Lambda?

Kappa uses one rule for live and replayed events, reducing duplicate implementations but requiring retained history and replay isolation. Lambda separates fast output from authoritative batch recalculation, increasing drift risk. Both require silver deduplication, gold consistency and versioned revisions.

### Q4: Why can a smaller watermark hurt attribution?

Smaller lateness thresholds emit sooner but may drop more late events; larger waits retain more state and delay output. Exactly-once processing does not automatically deduplicate SDK/bus source events. Use event_id and an approved deduplication horizon, record late exclusions and backfill decisions.[G3][G9]

### Q5: Do dimension updates revise historical attribution?

Do not assume so. Databricks streaming-table stream-static joins do not automatically recompute old rows. BigQuery stream-to-table uses processing-time snapshots for future events after refresh, not retroactive correction. Event-time channel attribution needs effective-dated dimensions or authoritative recalculation.[G2][G6]

### Q6: Can warehouse features replace every millisecond stream?

No. Dynamic Table target lag is best-effort staleness, not schedule/SLA, minimum 60s. BigQuery stateful/stream-to-table is Preview, with at least five-minute SNAPSHOT max_staleness and possible buffering during refresh. Match actual execution paths in a PoC rather than invent rankings.[G4][G5][G6]

### Q7: Why does attribution not prove causal improvement?

Channel assignment describes events under an attribution rule. Causal claims require an appropriate lawful experiment/quasi-experiment. Rewards or outreach require consent, budget and review; a dashboard never automatically approves them or guarantees revenue.

### Q8: How are replay and sinks controlled?

Retain event/source positions, dedup keys, dimension versions and cohort revision history. Isolate replay compute and reconcile online/offline results. Test external-sink duplicates after checkpoint/snapshot recovery. Apply deletion, revocation and purpose restrictions to derived data/output.[G7][G8]

## 🧭 Architecture, decision tree and sequence

Replayable bronze events feed silver event-time/key processing. Gold separates provisional and mature cohorts. The control plane governs consent, definition versions and replay isolation.

```mermaid
flowchart TD
 A[Gaming retention/attribution] --> B{One rule can replay sufficient history?}
 B -->|Yes| K[Kappa + isolated replay]
 B -->|Independent authoritative recompute| L[Lambda fast/batch + metric reconciliation]
 K --> P{Platform and team?}
 L --> P
 P -->|Microsoft BI| F[Fabric RTI]
 P -->|Spark/Delta| D[Lakeflow streaming]
 P -->|Complex state/multiple sinks| W[AWS Flink / custom]
 P -->|Existing SQL warehouse| S[Validate target lag / Preview]
 A --> M[Define mature cohort and late-event policy first]
```

```mermaid
flowchart LR
 E[SDK consent event ID] --> B[Bronze log/archive]
 B --> S[Silver event-time dedup/window]
 S --> R[Provisional metrics]
 B --> H[Historical replay/recalculation]
 H --> G[Finalized gold cohort]
 R --> C[Operational BI watermark]
 G --> C
 P[Metric version consent effective dimensions] --> S
 P --> H
 C --> A[Human experiment/outreach approval]
 X[Replay quotas and reconciliation] --> H
```

```mermaid
sequenceDiagram
 participant E as Game event
 participant S as Stream processing
 participant G as Gold cohort
 participant B as Operations BI
 E->>S: event_id event_time business dimensions
 S->>S: Deduplication/window/lateness checks
 S-->>G: Provisional aggregate and watermark
 G-->>B: Provisional metric
 E->>S: Late event/history replay
 S-->>G: Approved revision/backfill
 G-->>B: Mature/revised result and definition version
 Note over G,B: Unfinished observation windows are not churn; attribution is not causal lift
```

![Gaming events separate fast operations from authoritative cohort recalculation](enterprise-data-ai-20261220/gaming-retention-streaming/architecture.en.svg)

**Immature cohorts are not churn; attribution is not causality, and dashboards do not authorize outreach or rewards.**

## 📊 Platform and architecture decision matrix

| Platform/architecture | Path/team fit | Freshness/correctness acceptance | Build/operate cost | TCO/migration |
| --- | --- | --- | --- | --- |
| Fabric [G1] | Eventstream -> Eventhouse -> gold/BI | Dedup/maturity/watermark; no measurements here | Low-code ingestion/BI; definitions/replay still maintained | Capacity/storage/query/replay pools; semantics not automatically portable |
| Databricks [G2][G3] | Lakeflow streaming/Delta -> gold | Watermarks/duplicates/historical logic and dimensions | Spark/Delta reuse; state/replay operations | Continuous versus batch costs; version consistency |
| Snowflake [G4] | SQL/Dynamic Tables -> cohorts | Minimum target lag 60s, best-effort; not refresh interval | Managed refresh; monitor actual lag/failures | Refresh warehouse/storage/query; not equivalent millisecond engine |
| BigQuery [G5][G6] | Continuous SQL + historical recompute | Stateful/stream-table Preview; processing snapshots not event history | Managed SQL; reservation/snapshot/state | Continuous slots/dimension scans/replay; preview separate |
| AWS / custom [G7][G8][G9] | Kinesis/MSK -> Flink -> serving/gold | Event time/checkpoint/snapshot/sink idempotency | Flexible state; application/connector on-call | Always-on runtime/log/sink/support/labor; open source is not free operation |

Compare identical events, definitions and lateness policies. Different dimension-time semantics cannot be hidden by equal query latency. Completeness/maturity precede refresh speed.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A/B paths with million effective events/month. Not cloud meters or quotes. Add replay, state/retention, dimension scans, sinks, labor and compliance.

`A = 900 + volume × 12; B = 2700 + volume × 4`

| Million effective events/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 1,500 | 2,900 |
| 225 | 3,600 | 3,600 |
| 900 | 11,700 | 6,300 |

Hypothetical cost crossover: **225** million events/month. Only two budget lines are equal. Latency, late drops and metric consistency require independent measurement.

PoC targets, not measurements: duplicates/out-of-order/late events, bots/internal traffic, dimension updates, immature cohorts, replay and recovery. Measure P95 freshness, late exclusions, sink deduplication and full cost under actual peak/sustained volume.


## 🛠️ Presales and production checklist

- [ ] Define cohorts/new users/calendar or rolling windows/timezone/exclusions
- [ ] Separate provisional/finalized metrics and denominators
- [ ] Approve event identity, lateness horizon and revision policy
- [ ] Specify dimension event-time semantics and no automatic historical correction
- [ ] Version/reconcile fast/batch or single replay rule
- [ ] Isolate replay and test checkpoint/snapshot/sink effects
- [ ] Propagate consent/deletes/revocations into derived data/cache/output
- [ ] Do not describe attribution as causality; review rewards/outreach

### Daily capability radar (verified vs unverified)

Verified recent advance: Dec 9 BigQuery stream-to-table and multiple TUMBLE UNION ALL Preview, with processing snapshots and five-minute max_staleness floor, not historical revision.[G6][G10] Dec 15 Databricks docs explicitly separate source deduplication from processing guarantees; Snowflake distinguishes target lag from schedules; AWS enhanced snapshots have runtime/mode prerequisites.[G3][G4][G8] Fabric RTI is the operational baseline; no Dec 20/21 launch, popularity or performance ranking is invented.[G1]

### Sources / 来源

- **[G1] [Fabric Real-Time Intelligence](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/overview)** — Eventstream ingestion/transforms, Eventhouse analytics, OneLake availability and Activator; no reproduced event-to-dashboard SLA.; accessed 2026-12-21.
- **[G2] [Databricks streaming tables](https://docs.databricks.com/aws/en/ldp/concepts/streaming-tables)** — Streaming/incremental tables; append versus AUTO CDC; prior rows and stream-static joins do not automatically recompute when logic/dimensions change.; accessed 2026-12-21.
- **[G3] [Databricks watermarks and deduplication](https://docs.databricks.com/aws/en/ldp/stateful-processing)** — Updated 2026-12-15; bounded state and late-event tradeoff; processing guarantees do not automatically deduplicate source events.; accessed 2026-12-21.
- **[G4] [Snowflake dynamic table target lag](https://docs.snowflake.com/en/user-guide/dynamic-tables/target-lag)** — Target staleness, not refresh interval or guarantee; minimum target lag 60 seconds; DOWNSTREAM without consumers has no automatic schedule.; accessed 2026-12-21.
- **[G5] [BigQuery continuous queries](https://docs.cloud.google.com/bigquery/docs/continuous-queries-introduction)** — Continuous SQL/output; stateful operations Preview; authorization and supported input/output paths require validation.; accessed 2026-12-21.
- **[G6] [BigQuery stream-to-table joins](https://docs.cloud.google.com/bigquery/docs/continuous-query-stream-to-table-joins)** — Preview; processing-time snapshot, minimum max_staleness five minutes; dimension updates affect future events, not old matches.; accessed 2026-12-21.
- **[G7] [AWS Managed Service for Apache Flink](https://docs.aws.amazon.com/managed-flink/latest/java/how-it-works.html)** — Managed runtime with application-defined sources/operators/sinks, scaling and monitoring; not elimination of streaming application maintenance.; accessed 2026-12-21.
- **[G8] [AWS Flink fault tolerance](https://docs.aws.amazon.com/managed-flink/latest/java/how-fault.html)** — Checkpoints and snapshots differ; enhanced snapshots require supported runtime/mode; output-sink effects still need end-to-end verification.; accessed 2026-12-21.
- **[G9] [Apache Flink event time](https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/time/)** — Event/processing time, watermarks, out-of-order and late events; processing time is not deterministic cohort attribution.; accessed 2026-12-21.
- **[G10] [BigQuery release notes](https://docs.cloud.google.com/bigquery/docs/release-notes)** — Dated 2026-12-09 stream-to-table joins and multiple TUMBLE UNION ALL Preview; this is a recent capability, not a December 20/21 release.; accessed 2026-12-21.

> Gaming/SaaS operations architecture only; real retention, causality, compliance and cloud performance require project validation. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
