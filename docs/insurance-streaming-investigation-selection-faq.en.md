# Insurance streaming investigation selection FAQ: separate anomaly leads, case evidence and claim decisions

> [中文](insurance-streaming-investigation-selection-faq.md) · [H5](enterprise-data-ai-20261225/insurance-streaming-investigation/workbench.en.html) · [7-Card](enterprise-data-ai-20261225/insurance-streaming-investigation/cards.en.html)
> Insurance reference architecture and synthetic support budgets. No real customer data, fraud training, individual risk decisions or automated claim denial; no detection-accuracy claims. Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Deliver reviewable leads, not automatic denials**: anomalies, quality defects, policy violations and proven fraud differ. Preserve case evidence, human review and authoritative claims workflows.
- **For Fabric, use Eventstreams/Eventhouse as the investigation data plane**: Activator handles explicit notifications and Operations Agent uses documented5-minute monitoring, not synchronous payments. Do not create retiring Anomaly Detector items. [I1–I4][I13]
- **For existing Databricks ML assets, use Lakeflow with separate feature/model serving**: warn/drop/fail are quality actions, not fraud labels; retain traceable quarantine evidence. [I5][I6]
- **Select incremental or streaming paths for Snowflake/Google/AWS by business timing**: offsets, target lag, watermarks and checkpoints do not certify case completeness or external idempotency. [I7–I12]
- **Measure three latency layers and include ongoing operations**: event → lead, lead → review and approval → business receipt. A component's speed is not the full claim SLA.

## 🎯 Customer and architect Q&A

### Q1: What must be clarified before real-time antifraud architecture?

Distinguish synchronous pre-payment rules, post-payment anomaly investigation and regulated human case review. Define event-to-lead timing, missing-data/model-unavailable behavior and who can deny/pay. This study designs investigation collaboration only, not a system that accuses individuals from similarity or anomalies.

### Q2: How can events remain traceable without modifying claim authority?

Preserve raw claims/payment/service events; normalize claim_id/event_id, business time, currency and corrections. Version features/rules and emit leads. A case application links documents/evidence for qualified human review. Approved commands execute independently in the authoritative claims system with approval versions, idempotency keys and receipts. Analytical-table updates are not payments.

### Q3: Which Fabric component provides real-time actions?

Activator evaluates object/event rules and triggers asynchronous actions without waiting for completion; stateless, aggregate and late-arrival paths differ. [I2] Operations Agent runs rules every5 minutes and distinguishes persistent state from transitions. Its Agent ID is separate, but actual data/actions use creator-delegated rights. [I3] Recipient approval does not change that identity; Investigator insights is preview. [I4] Use explicit leads/recommendations rather than inferring synchronous millisecond payment approval.

### Q4: What do reliable processing claims mean on the other platforms?

Lakeflow expectations retain/drop/fail quality violations; warn retains invalid rows and one triggered-flow failure does not block every parallel flow. [I5] Online Feature Store serves features, not model truth or guaranteed complete offline publication. [I6] Snowflake Streams is an offset, DT target lag best-effort staleness. [I7][I8] Dataflow exactly-once does not guarantee arbitrary late completeness or external calls. Flink checkpoints/snapshots protect state, while notifications/payments need separate idempotency and authorization. [I9–I12]

### Q5: What PoC cases avoid a success-only demo?

Use synthetic duplicate deliveries, legitimate amount corrections, late documents, source outages, reopened notifications, missing fields, rule upgrades and model unavailability. Inspect event/case deduplication, versions, correction/quarantine, notification suppression and business receipts. A later model benchmark needs an authorized sealed labeled dataset and explicit false-positive/negative denominators. This study has no model results or detection/savings numbers.

### Q6: When is batch preferable, and how should TCO be compared?

Daily/hourly human investigation may fit batch/incremental processing without continuous stateful services. Validate streaming when minute-scale leads and existing event skills justify it. Compare event peaks, rules/windows/state, sources/sinks, models/features, queries/BI, continuous compute, audit, case labor and recovery. Synthetic A=4800+900N/B=12000+300N model managed-native versus custom adapter support, with N million monthly events;12 is arithmetic, not a fraud-performance or scale threshold.

## 🧭 Architecture, decision tree and sequence

Raw evidence and normalization produce versioned investigation leads. The case application links documents for qualified review; authoritative claims commands execute separately. Data quality, anomalies, evidence and financial authority are different layers.

```mermaid
flowchart TD
 A[Insurance anomaly requirements] --> B{Synchronous payment authority?}
 B -->|Yes| O[Authoritative rules/approval service]
 B -->|No| C{Daily/hourly investigation sufficient?}
 C -->|Yes| D[Batch/incremental evidence and cases]
 C -->|No| E[Event archive and streaming normalization]
 E --> F{Primary platform/team?}
 F -->|Fabric| G[Eventhouse and explicit Activator leads]
 F -->|Databricks| H[Lakeflow and feature/model serving]
 F -->|Snowflake| S[Incremental metrics and lag qualification]
 F -->|Google/AWS| K[Dataflow/Flink state and evidence]
 D --> V[Dedup late corrections access evidence review]
 G --> V
 H --> V
 S --> V
 K --> V
 V --> R[Human review; claims authority separate]
```

```mermaid
flowchart LR
 E[Claims payment service events] --> B[Bronze evidence]
 B --> S[Silver IDs time currency corrections]
 S --> F[Versioned features/rules]
 F --> L[Investigation leads not verdicts]
 D[Authorized documents] --> C[Case evidence app]
 L --> C
 C --> H[Qualified review]
 H --> O[Separately authorized claims commands]
 P[Identity purpose model/rule versions audit] -.-> F
 P -.-> C
 I[Business idempotency receipts] -.-> O
```

```mermaid
sequenceDiagram
 participant E as Business events
 participant S as Stream/analytics path
 participant C as Case app
 participant H as Qualified reviewer
 participant O as Claims system
 E->>S: Identified event/correction and business time
 S->>S: Normalize retain evidence and version
 S-->>C: Lead with rule/model source scope
 C->>H: Evidence and uncertainty
 H-->>C: Independent reviewed decision
 C->>O: Separately authorized idempotent command
 O-->>C: Authoritative receipt
 Note over S,O: Processing success is not fraud truth or payment approval
```

![Insurance: five event-to-investigation paths](enterprise-data-ai-20261225/insurance-streaming-investigation/architecture.en.svg)

**Event-to-lead, lead-to-review and approval-to-receipt are different SLAs. Exactly-once, checkpoints, Agent ID and human approval do not alone implement end-to-end authority/idempotency.**

## 📊 Platform and architecture decision matrix

| Platform | Timing/team fit | Data/lead path | Contract boundary | Quality/load acceptance | Cost ownership |
| --- | --- | --- | --- | --- | --- |
| Fabric [I1–I4] | Fabric/BI investigation | Eventstreams/Eventhouse+notification/Agent | Periodic creator-delegated Agent; trigger not completion | Event/lead/review latency and state/transition tests | Capacity/events/queries/AI/audit/case labor |
| Databricks [I5][I6] | Engineering/ML/features | Lakeflow quality+independent serving | Quality is not fraud; parallel flow gates differ | Backfill/features/models/full lead P95 | Stream compute/features/models/SQL/support |
| Snowflake [I7][I8] | In-warehouse incremental investigation | Streams/DT metrics and case app | Offset not archive; lag not guarantee | Completeness/actual lag/corrections/case timing | Ingestion/warehouse/refresh/AI/case support |
| Google [I9][I10] | Pub/Sub/Beam engineers | Dataflow windows+BigQuery evidence | Exactly-once not late completeness/external calls | Watermarks/corrections/sinks/lineage | Workers/shuffle/queries/models/support |
| AWS [I11][I12] | Event/Flink engineers | Managed Flink+native evidence/cases | Checkpoint/snapshot not command authority | State restore/versions/notification idempotency | Streams/state/storage/models/audit/support |

Investigation collaboration, not a fraud-performance leaderboard or automatic-denial design. State, storage, inference and financial approval need separate acceptance.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N million monthly events; managed-native support A=4800+900N, custom-stream adapters B=12000+300N. Excludes complete cloud/model bills and case-labor benefits.

`A = 4800 + volume × 900; B = 12000 + volume × 300`

| Million monthly events N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 2 | 6,600 | 12,600 |
| 12 | 15,600 | 15,600 |
| 40 | 40,800 | 24,000 |

Synthetic support-budget crossover: **12** million monthly events. 12 is teaching arithmetic, not throughput, detection efficiency, benefits or migration advice.

No real claims, stream services, agents or fraud models executed. No accuracy/false-positive/negative denominators, real P95 or financial outcomes; missing results must not be zero or invented.


## 🛠️ Presales and production checklist

- [ ] Separate synchronous payment and investigation
- [ ] Fix event/case IDs time currency corrections
- [ ] Retain raw/quarantined evidence
- [ ] Define late/replay/idempotent state transitions
- [ ] Separate quality/anomalies/fraud facts
- [ ] Review creator/caller/business privileges per tool
- [ ] Keep qualified review and authoritative commands separate
- [ ] Record approval versions and receipts
- [ ] Measure event/lead/review/approval timing separately
- [ ] Quote ongoing compute/features/models/audit/case support

### Daily capability radar (verified vs unverified)

No verified December 25/26 launch. Current Operations Agent docs specify5-minute queries, creator-delegated actions and separate Agent ID; Investigator insights is preview. [I3][I4] Current Dataflow docs exclude automatic exactly-once external side effects. [I10] These affect design, not same-day measured detection breakthroughs.

### Sources / 来源

- **[I1] [Fabric Real-Time Intelligence](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/overview)** — Official page fetched: Eventstreams/Eventhouse/Real-Time Dashboards/Activator components and streaming business use cases. No measured claims-fraud detection or payment SLA inferred.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I2] [Fabric Activator](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/data-activator/activator-introduction)** — Official page fetched: event/object rule evaluation and asynchronous action triggers; streaming stateless versus aggregated/late-event paths differ. Trigger does not await action completion.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I3] [Fabric operations agents](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/operations-agent)** — Official page fetched: rule query every5minutes, state versus transition conditions, dedicated Agent ID but creator-delegated permissions. This is not a synchronous payment authorization path.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I4] [Operations agent actions](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/operations-agent-actions)** — Official page fetched: configured Teams/Fabric/Power Automate actions and Investigator insights preview; recipient approval executes with creator's delegated rights.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I5] [Lakeflow data-quality expectations](https://docs.databricks.com/aws/en/ldp/expectations)** — Official page fetched: warn retains invalid rows, drop removes rows, fail stops the update; one triggered flow failure does not stop all parallel flows. Quality constraints are not fraud truth.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I6] [Databricks Online Feature Stores](https://docs.databricks.com/aws/en/machine-learning/feature-store/online-feature-store)** — Official page fetched: online feature serving distinct from offline feature tables, publication/version/HA constraints and lookup semantics. No serving latency measured here.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I7] [Snowflake streams](https://docs.snowflake.com/en/user-guide/streams-intro)** — Official page fetched this shift: stream offsets and transactional consumption differ from an external event archive.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I8] [Snowflake dynamic table target lag](https://docs.snowflake.com/en/user-guide/dynamic-tables-target-lag)** — Official page fetched: best-effort staleness target, not refresh interval or payment authorization guarantee.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I9] [Google Dataflow streaming pipelines](https://cloud.google.com/dataflow/docs/concepts/streaming-pipelines)** — Official page fetched: event windows/watermarks/triggers and late arrivals; technical watermark does not prove all insurance sources arrived.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I10] [Dataflow exactly-once processing](https://cloud.google.com/dataflow/docs/concepts/exactly-once)** — Official page fetched: processing commitments, late-data completeness limits and external side effects not automatically exactly-once.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I11] [AWS Managed Service for Apache Flink](https://docs.aws.amazon.com/managed-flink/latest/java/what-is.html)** — Official page fetched: managed streaming application infrastructure and supported APIs. Application/source/sink semantics and business authority remain separate.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I12] [Managed Flink fault tolerance](https://docs.aws.amazon.com/managed-flink/latest/java/how-fault.html)** — Official page fetched: checkpoints, enhanced/legacy snapshots and restore requirements. Checkpoint success does not guarantee a single external investigation/notification/payment.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I13] [Fabric Anomaly Detector retirement](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/anomaly-detection)** — Official page fetched later this shift: new Anomaly Detector items blockedDecember1,2026; events stop afterJanuary1,2027. Eventhouse data/KQL functions are separate; no new retiring item recommended.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> Insurance investigation architecture for business/data/model-risk/identity review. Preserve qualified human decisions; no automatic denial/payment. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
