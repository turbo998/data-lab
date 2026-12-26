# Gaming analytics FAQ: Lambda and Kappa both need provisional dashboards and finalized cohort contracts

> [中文](gaming-lambda-kappa-analytics-selection-faq.md) · [H5](enterprise-data-ai-20261226/gaming-lambda-kappa-analytics/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/gaming-lambda-kappa-analytics/cards.en.html)
> Behavioral operations analytics with synthetic budgets. No real player/device data, streaming/model runs, marketing/reward actions, performance or causal-retention claims. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Freeze identity and cohort time first.** Anonymous/account merges, devices, event/arrival times, business days, lateness and corrections differ.
- **Choose Lambda for independent final reconciliation.** Accept two processing/service paths and shared metric/version ownership; do not add their results blindly.
- **Choose Kappa when retained replay can rebuild.** Qualify source history, idempotent sinks, corrections, state, recovery and costs.
- **Five platforms expose different pipeline semantics.** Eventstreams/Eventhouse, Lakeflow, Snowpipe/Streams, Dataflow and Managed Flink need separate acceptance. [A1–A9]
- **Exactly-once is not complete business evidence.** Late events, side effects, logs, ACKs, final cohorts and approvals are independent.

## 🎯 Customer and architect Q&A

### Q1: What must gaming retention analytics define?

Define players, account/device merges, event IDs, event and arrival times, approved calendar/timezone, cohort entry/observation windows, corrections/deletions, versions and source completeness. Label live dashboards provisional and reviewed mature gold finalized. Missing data is not zero; behavioral attribution is not experimental causality. Raw retained events → trusted silver identity/quality → canonical gold cohorts/rights. Rewards, advertising and payments keep separate authority.

### Q2: How choose Lambda versus Kappa?

Lambda retains batch final reconciliation plus a speed path when final auditing matters and the team can maintain both contracts. Share metric definitions and explicit replacement/merge rules to avoid double counting. Kappa replays retained events through one processing logic, requiring adequate approved history, idempotent sinks, corrections, state/code upgrades and shadow acceptance. Replay must not repeat business side effects. Product names alone determine neither architecture.

### Q3: How do Fabric and Lakeflow map to these workflows?

Eventstreams protocols, connectors, SQL operators, preview DeltaFlow and destinations differ. [A1] Eventhouse time-event analytics, OneLake/schema-enabled SQL access, planner/cold behavior and sharing scope need qualification, not a vendor uptime statement as an SLA. [A2] Lakeflow append-only streaming tables, current-state materialized views, AUTO CDC, modes, sinks and quality policies have distinct semantics. [A3] They can support batch/stream or replay designs; business cohorts and history remain customer contracts.

### Q4: Why don't watermarks or exactly-once prove complete retention or one reward?

Watermarks follow observed event times and late thresholds; output modes, joins and multi-input min/max differ. A fast max watermark can drop slower data, while source duplicates need explicit handling. [A4] Dataflow exactly-once protects committed pipeline results, not arbitrary late completeness, every transform call or external side effect. Logs do not prove commit; sinks have their own semantics. [A7] Qualify late policies, mature/final cohorts, corrections, retention and idempotent effects. Do not execute unapproved actions.

### Q5: What do Snowflake and AWS ACKs, offsets and snapshots mean?

Elastic Channels acknowledge durable buffering before query visibility and are unordered/at-least-once. Named Channels provide ordering/once per channel with offsets, not all business effects; file Snowpipe differs. [A5] Snowflake Streams store offsets/minimal changes, not a full Kafka log; SELECT does not advance, committed DML does. [A6] Flink checkpoints and snapshots have configuration/update/recovery conditions. [A8] Enhanced snapshots require1.20+, explicit mode, account/region, keys, retention and permissions; state snapshots are not raw history or cross-region RPO. [A9]

### Q6: What should the PoC and TCO separate?

Test identity/cohorts/calendar boundaries, duplicates, late/reordered/corrected/deleted events, retained replay, provisional versus final results, sink effects, output modes, stalled inputs, state/code/schema changes, ACK/commit/query visibility, logs, coverage, recovery and rights. Latency, final quality/completeness, causal lift and authority are distinct; none were measured. Synthetic A11000+30N/B27500+8N cross at750 million support units and USD33500 each, not native rates/throughput/returns. Include buses, history, processing/state, queries, BI/AI, people, replay and overlap.

## 🧭 Architecture, decision tree and sequence

Approved events → retained bronze/trusted identity → provisional stream plus final batch or replay → gold cohorts → current-rights BI/Agent. Processing and authority differ.

```mermaid
flowchart TD
 A[Game cohort analytics] --> B[Identity/day/late/final contract]
 B --> F{Independent batch final needed?}
 F -->|Yes| L[Lambda/shared metrics]
 F -->|No| R{Retained replay can rebuild?}
 R -->|Yes| K[Kappa/idempotent sinks]
 R -->|No| H[HOLD/history contract]
 L --> P[Provisional/final/coverage]
 K --> P
 P --> V{Recovery/rights/quality/timing qualified?}
 V -->|No| H
 V -->|Yes| Q[BI/Agent/separate authority]
```

```mermaid
flowchart LR
 E[Approved events] --> B[Retained bronze]
 B --> S[Streaming provisional]
 B --> F[Batch final or replay]
 I[Identity/day/metric versions] -.-> S
 I -.-> F
 S --> G[Reviewed gold cohorts]
 F --> G
 P[Rights/late/coverage] -.-> G
 G --> Q[BI/Agent analytics]
 Q --> N[No reward actions]
```

```mermaid
sequenceDiagram
 participant E as Events
 participant S as Stream
 participant F as Final process
 participant U as User
 E->>S: Events/positions
 S-->>U: Provisional status
 E->>F: History/corrections
 F-->>U: Final/version/HOLD
 Note over E,U: ACK/commit/complete/authority differ
```

![Gaming: separate provisional and final cohorts](enterprise-data-ai-20261226/gaming-lambda-kappa-analytics/architecture.en.svg)

**History/replay, ACKs, processing/commit, query visibility, final cohorts, rights and rewards have separate contracts.**

## 📊 Platform and architecture decision matrix

| Platform | Semantics | Timing | Operations/recovery | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [A1][A2] | Events/KQL/lake | Ingest/query/final | Planner/schema/history | Sources/cohorts/rights | CU/bus/lake/BI |
| Databricks [A3][A4] | Append/MV/AUTO CDC | Watermark/output | State/flow/replay | Late/duplicates/final | Compute/bus/state |
| Snowflake [A5][A6] | Elastic/Named/Streams | ACK/query/final | Offsets/history/schema | Keys/channel/coverage | Ingest/query/store |
| Google [A7] | Internal EOS/sinks | Late/commit/final | Sources/sinks/replay | Effects/completeness | Process/bus/BQ |
| AWS [A8][A9] | Flink/config/snapshots | Checkpoint/final | Modes/keys/region/state | Recovery/history | KPU/bus/lake/query |

No equivalent EOS/latency/lift ranking. Lambda/Kappa are reconstruction choices, not vendor labels.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N million event-support units. A11000+30N/B27500+8N cross at750/33500 each, not native rates/throughput/lift.

`A = 11000 + volume × 30; B = 27500 + volume × 8`

| Million event-support units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 14,000 | 28,300 |
| 750 | 33,500 | 33,500 |
| 1,500 | 56,000 | 39,500 |

Synthetic game-pipeline crossover: **750** million event-support units. 750 does not prove EOS, cohorts, throughput, returns or prices.

No native streams, SQL, models, recovery or player data. Cohorts, completeness, rights, timing, regions and actions require PoCs.


## 🛠️ Presales and production checklist

- [ ] Players/cohorts/calendar/purpose
- [ ] Event/arrival/late/correction versions
- [ ] History/retention/replay
- [ ] Lambda final or Kappa rebuild contract
- [ ] Provisional/final reconciliation
- [ ] Duplicates/idempotent sinks/no effects
- [ ] Watermarks/output/multiple inputs
- [ ] ACK/commit/query/log distinction
- [ ] State/snapshots/keys/recovery
- [ ] Full quotes/rights/approval

### Daily capability radar (verified vs unverified)

Fresh December24 Eventstreams and December23 Lakeflow/watermarks, Snowpipe channels and enhanced snapshots. [A1–A9] Dataflow full-page semantics verified, not EOS/logs as completeness. No day-launch or performance benchmark claim.

### Sources / 来源

- **[A1] [Fabric Eventstreams](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/overview)** — FreshDecember24managed/EventHubs-Kafka-AMQP/connectors/SQLoperator/DeltaFlowPreview/notalldestinationsGA/CU;notendtoendgameSLA.; accessed 2026-12-27.
- **[A2] [Fabric Eventhouse](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/eventhouse)** — FreshKQL/timeevents/OneLake+schemasyncSQLendpoint/capacityplanner/schedules/sharing scopes;vendoralwaysactiveclaimsnotmeasuredSLA.; accessed 2026-12-27.
- **[A3] [Lakeflow pipeline concepts](https://docs.databricks.com/aws/en/ldp/concepts)** — FreshDecember23flows/appendonlystreamingtables/materializedcurrentstate/AUTOCDC/triggeredcontinuous/quality/sinks;notgenericallsourceexactonce.; accessed 2026-12-27.
- **[A4] [Databricks watermarks](https://docs.databricks.com/aws/en/structured-streaming/watermarks)** — FreshDecember23lateness/state/outputmodes/multipleminvmax/streamduplicatesseparate;thresholdnotcomplete/actualclockSLA.; accessed 2026-12-27.
- **[A5] [Snowpipe Streaming](https://docs.snowflake.com/en/user-guide/snowpipe-streaming/data-load-snowpipe-streaming-overview)** — FreshElasticdurablebufferack/atleastonceunorderedvsNamedorderedperchanneloffsets/ingest-queryvisibility/PIPE/row vsfile;vendorperformance notreproduced.; accessed 2026-12-27.
- **[A6] [Snowflake Streams](https://docs.snowflake.com/en/user-guide/streams-intro)** — Freshminimalchanges/offset/history/current schema/SELECTnotadvance/committedDMLadvance;notKafkafulleventlog/infinitehistory.; accessed 2026-12-27.
- **[A7] [Dataflow exactly-once](https://docs.cloud.google.com/dataflow/docs/concepts/exactly-once)** — Freshfullpageinternalcommittedresults/streamdefaultvsatleastoption/latecompletenessnotguaranteed/external sideeffectsink/logsnotcommitproof;noengineinternalsreproduced.; accessed 2026-12-27.
- **[A8] [Managed Flink fault tolerance](https://docs.aws.amazon.com/managed-flink/latest/java/how-fault.html)** — Freshcheckpointvsapplication/enhanced snapshot/config/restore/updates/service-scaling semantics;notbusinesscoverage orportableRPO.; accessed 2026-12-27.
- **[A9] [Managed Flink enhanced snapshots](https://docs.aws.amazon.com/managed-flink/latest/java/snapshots-how-it-works.html)** — Fresh1.20+/standaloneARN/notautomaticmode/sameaccountregion/retention/keys/force-stop/systemsnapshotpermissions;noteventlog/crossregionbackup.; accessed 2026-12-27.

> For gaming/SaaS operations, streaming Data, BI/AI and identity. Public/synthetic; no player data or actions. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
