# Payment fraud architecture FAQ: why does exactly-once streaming not guarantee one external business action?

> [中文](payments-fraud-stream-replay-decisions-selection-faq.md) · [H5](enterprise-data-ai-20261222/payments-fraud-stream-replay-decisions/workbench.en.html) · [7-Card](enterprise-data-ai-20261222/payments-fraud-stream-replay-decisions/cards.en.html)
> Synthetic payment-signal architecture and budgets; no personal risk scoring, payment calls, alerts, inference or measured cloud latency. Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Separate three guarantees**: internal state recovery, sink delivery and external business effects. A successful checkpoint does not prove a hold, notification or case was created once.
- **Separate authorization from analytical replay**: online payment services own deadlines, degradation and audit; lakehouses support signals, replay and review, not final natural-language authorization.
- **Scope Microsoft components correctly**: named Fabric event classes are at-least-once/unordered; source+id deduplicates events. Azure Stream Analytics is separate and has sink-qualified guarantees. [P1][P2]
- **Check the sink in Databricks/AWS**: foreachBatch is at-least-once; Flink checkpoints recover state. Business services still own transactional/idempotent effects and reconciliation. [P3][P7][P8]
- **Update old Snowflake/GCP simplifications**: target lag is not guaranteed; BigQuery continuous SQL supports multiple destinations but has specific identity/security constraints. [P4–P6]
- **Synthetic crossover is one billion events/month**: A=2000+12N and B=10000+4N use million matched events, not measured provider throughput.

## 🎯 Customer and architect Q&A

### Q1: What belongs in the first real-time fraud architecture?

Draw the synchronous payment-to-authorization path with deadlines, feature availability, rule/model revisions, timeout/degraded behavior, review and the authoritative transaction system. Then add asynchronous events, signals, lakehouse replay and analysis. Signals are not posting instructions and hindsight aggregates are not facts available at decision time. LLMs may explain approved evidence to authorized reviewers, not independently authorize debits or holds.

### Q2: Why can exactly-once processing still duplicate external actions?

Recoverable state does not mean an HTTP service, email or another database commits atomically with a checkpoint. An action can succeed while its receipt is lost, causing retries. Business services need stable request keys, atomic state/unique constraints, result lookup and reconciliation. Event source/id and payment/decision/action keys have different grains. Conceptual check-then-handle-then-record pseudocode is not an atomic concurrency guarantee.

### Q3: How state Microsoft guarantees correctly?

Fabric's cited page covers Business, Fabric and Azure events as at-least-once/unordered, deduplicated by source/id—not every Eventstream connector. A short deduplication retention example does not cover arbitrary historical replay. [P1] Azure Stream Analytics separately distinguishes processing from delivery and names qualified Cosmos/SQL outputs; it is not Fabric Eventstream and does not make arbitrary payment HTTP actions exactly-once. [P2] Validate each source-transform-sink and action contract.

### Q4: Does micro-batch deduplication replace a business ledger?

No. foreachBatch has at-least-once writes and sink-specific batchId deduplication; new checkpoints, recomputation, multiple streams and multiple sinks have different identities. A batch key does not deduplicate the same business action arriving in another batch. Current Runtime 18.2+ standard-mode Python isolation also changes startup and driver resource needs. Test the chosen runtime; micro-batching is not continuous processing. [P3]

### Q5: Where do Snowflake and BigQuery fit?

Dynamic Tables can prepare governed analytical/features data, but target lag is best-effort staleness with a 60-second minimum, not a payment deadline; DOWNSTREAM without consumers does not auto-refresh. [P4] BigQuery now supports continuous SQL and multiple targets, not only batch analytics. The documented path lacks source RLS/CLS, requires service accounts for Pub/Sub exports and has target/region restrictions. [P5][P6] Use appropriate event/signal contracts separately from authoritative payment actions.

### Q6: Does Managed Flink checkpoint every external action?

Managed checkpoints/snapshots recover state and support configured exactly-once processing during service updates/scaling; enhanced snapshots have separate version/mode requirements. [P7] End-to-end delivery depends on the selected source/sink participating in recovery, transactions or idempotent writes. [P8] Putting an HTTP call inside an operator does not create a distributed transaction. Retain business ledgers, explicit failures and reconciliation rather than treating checkpoint tuning as business deduplication.

### Q7: Should late events rerun old payment decisions?

Separate event, system-availability, policy-effective and final-action times. Late data can revise analytical windows and hindsight evaluation without pretending it was known earlier, and replay must not reissue holds or notifications. Define live/replay modes, isolated destinations/permissions, decision revisions, stable action keys and review rules. Preserve original decisions and linked corrections rather than treating recomputation as authorization.

### Q8: How compare latency and TCO?

Fix events, burst/skew, lateness, state size, sinks, identities, policy revisions and business effects. Measure input-to-signal availability, queue/processing/delivery and final response; inject approved failures to observe retries, duplicates, gaps and recovery. Average batch time is not payment P99. Synthetic A has lower fixed/higher variable budget and B an independent real-time service; include state, retention, online stores, standby, audit and on-call. No cloud/model tests or fraud-effectiveness thresholds are claimed.

## 🧭 Architecture, decision tree and sequence

Separate synchronous authorization and asynchronous analytics. Reviewed signals feed online decisions, an action ledger owns retries/results, and replay writes only to isolated analytical targets.

```mermaid
flowchart TD
 A[Fraud business requirement] --> B{Decision within payment deadline?}
 B -->|Yes| C[Online service/degradation/action ledger]
 B -->|No| D[Signals/review/analytical replay]
 C --> E[Asynchronous versioned business events]
 E --> D
 D --> F{Live or replay?}
 F -->|Replay| G[Isolated targets; no business writes]
 F -->|Live| H[Reviewed signals to business service]
 H --> I[Business-key idempotency/result reconciliation]
 G --> J[Effect/data/recovery review]
```

```mermaid
flowchart LR
 P[Payment request] --> O[Online decision service]
 F[Approved features/rules] --> O
 O --> L[Atomic action ledger]
 L --> T[Authoritative payment service]
 T --> B[Bronze business events]
 B --> S[Streaming signals]
 B --> R[Isolated replay]
 S --> G[Gold evidence/reconciliation]
 R --> G
 S --> F
 G --> A[Authorized analyst/Data Agent]
 C[Policy/version/replay controls] --> O
 C --> R
```

```mermaid
sequenceDiagram
 participant P as Payment client
 participant D as Decision service
 participant L as Action ledger
 participant T as Payment system
 participant A as Async analytics
 P->>D: Stable request and deadline
 D->>L: Atomically record/reuse reviewed intent
 L->>T: Authorized idempotent request
 T-->>L: Persisted result or unknown receipt
 L-->>P: Result or explicit pending/review
 T->>A: Versioned business event
 Note over L,A: Replay and duplicates do not authorize another action
```

![Payment decisions, stream signals, replay and action ledgers](enterprise-data-ai-20261222/payments-fraud-stream-replay-decisions/architecture.en.svg)

**Exactly-once state, delivery deduplication, analytical lag and external effects are different contracts; historical replay has no authority to repeat payment, hold or notification actions.**

## 📊 Platform and architecture decision matrix

| Platform path | Customer fit | Streaming/recovery boundary | Engineering/governance | Latency/concurrency/TCO |
| --- | --- | --- | --- | --- |
| Fabric/Microsoft [P1][P2] | Fabric analytics/Azure streaming | Named events at-least-once; ASA separate | Event/business keys, ordering, replay, action rights | Separate signal/final response; engine/lakehouse/ledger |
| Databricks [P3] | Delta streams/features/engineering | foreachBatch at-least-once, not continuous mode | Checkpoints/batches/sinks/revisions/business ledger | Startup/driver/state/SQL/online store/failure tests |
| Snowflake [P4] | Governed warehouse analytics | DT target lag not a bound or interval | Actual lag/dependencies/separate online services | Refresh/warehouse/serving; no authorization SLA |
| GCP BigQuery [P5][P6] | Continuous SQL/asynchronous events | No source RLS/CLS in this path; identity/target limits | Service accounts/scoped products/action contracts | Slots/export/serving/audit; matched source/sink tests |
| AWS Managed Flink [P7][P8] | Stateful streaming/AWS ecosystem | Checkpoint state is not every sink guarantee | Connector versions/snapshots/idempotency/replay isolation | App/state/messages/online stores/standby/on-call; P99 pending |

Lakehouse analysis, event processing and online authorization occupy different layers. Compare matching source-state-sink/business contracts, not exactly-once labels or average processing time.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: A shared signal architecture with lower fixed costs, B independent real-time service with higher fixed costs; N=million matched events. Quote actual online ledgers/state/retention/network/licenses/AI/audit separately.

`A = 2000 + volume × 12; B = 10000 + volume × 4`

| Million matched events/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 3,200 | 10,400 |
| 1,000 | 14,000 | 14,000 |
| 5,000 | 62,000 | 30,000 |

Synthetic steady-state crossover: **1,000** million matched events/month. N1000 is only the budget intersection; it cannot establish native EPS, a payment deadline or automated-decision threshold.

No stream engine, payment, model or real authorization ran. Only public architecture, arithmetic, seals and pages are checked; P95/P99, duplication and recovery observations are absent.


## 🛠️ Presales and production checklist

- [ ] Separate synchronous authorization and asynchronous SLOs
- [ ] Distinguish event, batch and business-action keys
- [ ] Own atomic idempotency/results in business services
- [ ] Check exact source/sink/version recovery semantics
- [ ] Record event/known/decision/action times
- [ ] Isolate replay targets/rights; no repeat actions
- [ ] Test matched failures/order/lateness/timeouts/unknown receipts
- [ ] Do not present budgets as fraud effectiveness or payment latency

### Daily capability radar (verified vs unverified)

Current official checks: Databricks' December 18 foreachBatch page describes Runtime 18.2+ Python isolation and startup/driver effects. BigQuery continuous SQL has multiple targets with source-security/identity limits; AWS enhanced snapshots have separate runtime/mode conditions. Architectural impacts, not universal same-day launches or cross-cloud measurements. [P3][P5][P6][P7]

### Sources / 来源

- **[P1] [Fabric business/Fabric/Azure event delivery](https://learn.microsoft.com/en-us/fabric/real-time-hub/fabric-event-delivery-guarantees)** — The named event classes are at-least-once and unordered; CloudEvents source+id identifies duplicates. Scope is not every Eventstream source/sink or an external business transaction.; accessed 2026-12-23.
- **[P2] [Azure Stream Analytics delivery guarantees](https://learn.microsoft.com/en-us/stream-analytics-query/event-delivery-guarantees-azure-stream-analytics)** — Exactly-once processing differs from sink delivery. Specific Cosmos/SQL output conditions do not imply exactly-once calls to payment or notification services. Azure Stream Analytics is not Fabric Eventstream.; accessed 2026-12-23.
- **[P3] [Databricks foreachBatch](https://docs.databricks.com/aws/en/structured-streaming/foreach)** — At-least-once writes, batchId deduplication and end-to-end reasoning. Current Runtime18.2+ standard-mode Python isolation changes startup/resources; not continuous processing mode.; accessed 2026-12-23.
- **[P4] [Snowflake dynamic-table target lag](https://docs.snowflake.com/en/user-guide/dynamic-tables/target-lag)** — Target staleness is best-effort, not a refresh interval or guaranteed latency bound; minimum60s. DOWNSTREAM without consumers does not auto-refresh.; accessed 2026-12-23.
- **[P5] [BigQuery continuous-query introduction](https://docs.cloud.google.com/bigquery/docs/continuous-queries-introduction)** — Continuous SQL supports multiple sources/destinations and event-driven processing, not a universal payment transaction guarantee.; accessed 2026-12-23.
- **[P6] [Create BigQuery continuous queries](https://docs.cloud.google.com/bigquery/docs/continuous-queries)** — Source path does not support row/column-level security; Pub/Sub exports require service accounts. Specific source/destination regions and lifetimes apply.; accessed 2026-12-23.
- **[P7] [Managed Flink fault tolerance](https://docs.aws.amazon.com/managed-flink/latest/java/how-fault.html)** — Checkpoints/snapshots restore application state; configured snapshots support exactly-once processing during service updates/scaling. Enhanced snapshots have separate runtime/mode requirements.; accessed 2026-12-23.
- **[P8] [Flink1.20 source/sink fault guarantees](https://nightlies.apache.org/flink/flink-docs-release-1.20/docs/connectors/datastream/guarantees/)** — Version-pinned connector reference: end-to-end delivery needs participating sinks; transactional/idempotent sink requirements differ. Not a claim that1.20 is the latest release.; accessed 2026-12-23.

> Enterprise payment fraud-signal/review architecture and hypothetical budgets; no personal scoring, payment writes, model benchmark or production approval. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
