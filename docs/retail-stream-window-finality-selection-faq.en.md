# Retail streaming FAQ: why does a watermark past window end not prove every store has reported?

> [中文](retail-stream-window-finality-selection-faq.md) · [H5](enterprise-data-ai-20261223/retail-stream-window-finality/workbench.en.html) · [7-Card](enterprise-data-ai-20261223/retail-stream-window-finality/cards.en.html)
> Streaming/reference budgets only; no actual orders, native stream/SQL, promotion payout, closing or cloud completeness/latency test. Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Separate clocks**: business event time, processing/ingestion progress and native watermark policy are not source-completeness certificates.
- **Choose A for revisable operational previews**, or B for qualified business releases with source reconciliation/cutoff/approval.
- **Ten minutes is not one contract**: a Databricks lateness threshold, Snowflake target lag and dashboard refresh control different behavior. [L3][L4]
- **Silence does not necessarily close the last window**: AWS says idleness does not generate watermarks when every source stops. [L6]
- **Updated aggregates are not additional sales**: version window outputs and qualify sink changes instead of summing every revision or repeating actions.

## 🎯 Customer and architect Q&A

### Q1: Can a minute-level promotion dashboard be immediate and never change?

Separate previews and approved releases. A fast preview labels processed scope, event window, revision, watermark and provisional status, allowing corrections. Settlement/payout uses source inventory, reconciliation, cutoff and approval. A10:00 event arriving 10:07 can correct 10:00 rather than automatically become 10:07 sales. No actual order or promotion is executed.

### Q2: Why is a watermark not proof every store reported?

It controls state/output using source/engine timestamp assumptions, not an independently reconciled store list, offline uploads, missing events or records never produced upstream. A bad future timestamp can affect progress. Business completeness needs source scope, health/backlog, reconciliation and an approved cutoff. State no longer retained does not mean no legitimate later correction can exist.

### Q3: How do Fabric bin-based queries differ from closing a stream window?

KQL bin groups values. Querying stored event-time bins returns currently visible data without declaring business finality. [L2] ingestion_time is an approximate service clock, can be null under policy conditions and cannot order concurrent ingestion operations. [L1] Preserve trusted event time and separate progress. Incremental materialization/sinks need their actual correction contracts; a query is not a universal streaming guarantee.

### Q4: How explain Databricks threshold/output-mode differences?

Current docs guarantee within-threshold processing; older arrivals might still be processed but are not guaranteed, rather than always dropped. [L3] For documented windowed aggregates, Append delays output, Update emits changing results, and Complete retains aggregate state differently/rewrites results. Qualify operator support. Multiple-input minimum watermarks protect slow streams but can delay output; maximum can drop slow-stream data. Test recovery, late corrections and idempotent sinks, not only ordered batches.

### Q5: Why not use target lag as allowed lateness or closing time?

Snowflake target lag is best-effort staleness relative to pipeline roots, not refresh frequency. Actual lag can exceed it. [L4] A coordinated refresh can provide snapshot consistency without proving root-store completeness or event-window finality. DOWNSTREAM derives scheduling from qualifying consumers; absent those consumers, refresh may not occur automatically. Monitor actual lag/refresh and manage releases separately.

### Q6: What must GCP Dataflow and AWS Flink qualify?

Official Dataflow excerpts distinguish source watermarks, triggers and Beam late-data settings; detailed connector/accumulation configuration remains unverified here. [L5] AWS notes Kinesis timestamps can be approximate arrival, not retail business time. Idle shards can hold the minimum; withIdleness excludes idle inputs but generates no new watermark if all sources stop, so the final window may remain open. [L6] The explicitly older Flink 1.20 reference is conceptual, not a latest-managed-runtime promise. [L7]

### Q7: How avoid counting each window revision as new sales?

Define stable window keys, metric/definition versions, revision, source scope and provisional/final status. Qualify upsert/retract/append-revision semantics. An updated cumulative total must not be added again unconditionally. Reconcile replay/recovery/late changes/caches under the same contract; agents cite result versions/watermarks. Promotion/procurement/settlement commands use separate authority, never an automatic repeated reaction. No streaming state machine or payout system is implemented.

### Q8: How compare TCO beyond minimum latency?

Choose revisable low-wait previews for operations; add qualified release reconciliation where business finality is needed. A shorter watermark does not create completeness. Synthetic A=3200+500N and B=10400+200N intersect at 24 million matched events/month, not rates or cloud P95. Include state/checkpoints, late retention/backfill/recompute/sink changes/archive/review/network/on-call. PoC disconnections, total silence, future timestamps, late corrections and recovery.

## 🧭 Architecture, decision tree and sequence

Preserve business time and source/ingestion progress. Native processing emits versioned windows; previews permit revisions while business finality requires reconciliation/approval. Watermarks do not trigger business authority.

```mermaid
flowchart TD
 A[Retail minute analytics] --> B{Preview or business release?}
 B -->|Revisable preview| C[Provisional/revision/scope/watermark]
 B -->|Settlement/release| D[Source inventory reconciliation cutoff approval]
 C --> E[Native time/lateness/output contract]
 D --> E
 E --> F[Idle/disconnected/correction/recovery/sink checks]
 F --> G[Versioned result]
 G --> H{Evidence incomplete?}
 H -->|Yes| I[Explicit gap/correction; not final]
 H -->|No| J[Approved release; separate business action]
```

```mermaid
flowchart LR
 P[Approved store events] --> B[Event/source/ingestion times]
 B --> S[Native window/late processing]
 S --> R[Versioned provisional results]
 L[Late/corrected events] --> S
 H[Source inventory health reconciliation] --> F[Business-finality review]
 R --> F
 R --> O[Operational dashboard revision/watermark]
 F --> G[Approved release or HOLD]
 G --> A[Authorized BI/data agent]
 C[Engine/output/sink/checkpoint contract] --> S
```

```mermaid
sequenceDiagram
 participant S as Store source
 participant P as Analytics path
 participant O as Dashboard
 participant R as Business reviewer
 S->>P: Event time and source progress
 P-->>O: Provisional revision/watermark
 S->>P: Late/corrected event
 P-->>O: Qualified update/retraction or gap
 R->>P: Source reconciliation/cutoff check
 P-->>R: Technical and business evidence
 R-->>O: Approved release or HOLD
 Note over S,O: No native stream, order or promotion executed
```

![Retail minute windows: technical progress, corrections and business finality](enterprise-data-ai-20261223/retail-stream-window-finality/architecture.en.svg)

**Bins, ingestion clocks, watermarks, target lag, refresh success and business finality differ. Technical closure proves neither source completeness nor action permission.**

## 📊 Platform and architecture decision matrix

| Platform path | Customer fit | Technical-time contract | Output/finality responsibility | TCO/PoC focus |
| --- | --- | --- | --- | --- |
| Fabric Eventhouse/KQL [L1][L2] | Stored-event operations analytics | Bins group; ingestion time is approximate | Current query is not automatic business finality | Ingestion/retention/materialization/corrections/reconciliation |
| Databricks Streaming [L3] | Stateful Delta pipelines | Threshold/operator/output/multiple-input policy | Append/update/complete and sink semantics differ | State/checkpoint/recovery/late/slow streams |
| Snowflake Dynamic Tables [L4] | Warehouse dependency refresh | Best-effort lag is not window lateness | Snapshot consistency is not root-source completeness | Actual lag/refresh/warehouse/release |
| GCP Dataflow + BigQuery [L5] | Beam processing/analytical sinks | Source watermark/triggers/lateness differ | Full configuration/sink PoC; indexed evidence only | Workers/state/sinks/recompute/source retention |
| AWS Managed Flink [L6][L7] | Kinesis/Kafka operations | Timestamp/idle/min policy and actual runtime | All-source silence need not close last window | State/snapshots/connectors/idleness/revisions |

Concrete paths do not share one watermark API. Downstream consistency differs from root-source completeness; actual settings outrank brands/defaults.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month; N million matched events. A revisable orchestration 3200+500N, B qualified release orchestration 10400+200N. Neither bypasses intended business qualification.

`A = 3200 + volume × 500; B = 10400 + volume × 200`

| Million eligible events/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 1 | 3,700 | 10,600 |
| 24 | 15,200 | 15,200 |
| 60 | 33,200 | 22,400 |

Synthetic window-orchestration crossover: **24** million matched eligible events/month. 24 million equates assumptions only, not lateness, watermark, cloud latency or capacity.

No native stream/SQL/checkpoint/watermark/sink/cloud/model was run. H5 guidance/budget arithmetic cannot certify real late-data, corrections, rights, completeness or approval.


## 🛠️ Presales and production checklist

- [ ] Separate event/ingestion/processing times and provenance
- [ ] Define window keys/bounds/units/source inventory/revisable use
- [ ] Qualify actual threshold/output/trigger/multiple-input settings
- [ ] Never treat idle/disconnected/silent inputs as complete
- [ ] Version provisional/final outputs and actual watermarks
- [ ] Align sink/cache/agent update/retraction contracts
- [ ] Define state cleanup/recovery/backfill handling
- [ ] Monitor actual versus target lag
- [ ] Use separate source reconciliation/cutoff/business approval
- [ ] Never repeat business actions for every window update

### Daily capability radar (verified vs unverified)

Current contracts: December 15 Databricks docs qualify out-of-threshold guarantees/output modes; Snowflake documents best-effort lag and consumer-dependent DOWNSTREAM; AWS states idleness does not manufacture watermarks under total silence. [L3][L4][L6] These are not same-day releases or measured gains.

### Sources / 来源

- **[L1] [Fabric KQL ingestion_time](https://learn.microsoft.com/en-us/kusto/query/ingestion-time-function?view=microsoft-fabric)** — Full official page read. Approximate service-clock ingestion time, nullable if policy unavailable; concurrent operations cannot be ordered by it. It is not authoritative business event time or completeness evidence.; accessed 2026-12-24.
- **[L2] [Fabric KQL bin](https://learn.microsoft.com/en-us/kusto/query/bin-function?view=microsoft-fabric)** — Full official page read. Rounds values into buckets; grouping by event-time bins does not itself close a streaming window, prove source arrival or approve a business result.; accessed 2026-12-24.
- **[L3] [Databricks watermark thresholds](https://docs.databricks.com/aws/en/structured-streaming/watermarks)** — Current December15 official state/output/global-watermark sections read. Within-threshold records are processed; outside-threshold processing is not guaranteed rather than uniformly forbidden. Append/update/complete differ; default multiple-input minimum and optional maximum have distinct slow-stream consequences.; accessed 2026-12-24.
- **[L4] [Snowflake dynamic-table target lag](https://docs.snowflake.com/en/user-guide/dynamic-tables/target-lag)** — Full current redirected official page read. Target lag is best-effort staleness relative to pipeline roots, not a refresh interval or event-time lateness policy. DOWNSTREAM without qualifying consumers does not independently refresh; coordinated snapshot consistency does not prove upstream business completeness.; accessed 2026-12-24.
- **[L5] [Google Dataflow streaming pipelines](https://docs.cloud.google.com/dataflow/docs/concepts/streaming-pipelines)** — Official indexed core watermark/window/trigger excerpt independently verified. Source determines watermark; late data can be handled through the Beam contract. Full-page HTTPS attempts failed, so detailed accumulation/connector/version configurations remain unverified. No native pipeline.; accessed 2026-12-24.
- **[L6] [AWS Managed Flink watermark and idle-shard best practices](https://docs.aws.amazon.com/managed-flink/latest/java/best-practices.html#notebook-watermarking)** — Official exact watermark/idleness section read. Built-in idleness excludes idle subtasks from minimum computation; it does not create watermarks if all sources stop. Kinesis source timestamps can be approximate arrival, not a retailer's business event field. Runtime/connector scope requires actual qualification.; accessed 2026-12-24.
- **[L7] [Apache Flink1.20 watermark strategies](https://nightlies.apache.org/flink/flink-docs-release-1.20/docs/dev/datastream/event-time/generating_watermarks/)** — Version-pinned official upstream timestamp/idleness/alignment sections read; page explicitly labels1.20 an older version. Used only for scoped conceptual context, not a latest-managed-runtime support claim. No custom strategy/algorithm implemented.; accessed 2026-12-24.

> Retail streaming/release architecture with synthetic budgets, not order/settlement/SLA certification or native performance. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
