# Retail medallion FAQ: bronze/silver/gold define quality, Lambda/Kappa define processing, and real-time does not remove recomputation

> [中文](retail-medallion-batch-stream-contract-selection-faq.md) · [H5](enterprise-data-ai-20261220/retail-medallion-batch-stream-contract/workbench.en.html) · [7-Card](enterprise-data-ai-20261220/retail-medallion-batch-stream-contract/cards.en.html)
> Synthetic omnichannel architecture/budget; no real orders/member streams or real-time performance tests. Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric** defines quality through OneLake layer/warehouse choices. Shortcuts reduce copies, not source-quality errors; layers aren't three unconditional raw-data copies.[B1]
- **Databricks** uses streaming tables for incremental/bounded state and MVs for recomputed SQL. Old-row/query/dimension behavior differs, not always-current gold.[B2][B3][B4]
- **Snowflake** declares dynamic-table dependencies/staleness, not refresh-clock/SLA. DOWNSTREAM without consumers doesn't automatically refresh.[B5]
- **BigQuery / AWS** have stateful/snapshot Preview scopes or Flink checkpoints, not universal security/recomputation/business exactly-once.[B6][B7][B8][B9]
- **Common rule**: medallion fits Lambda or Kappa. Shared semantics/cutoffs and retained versioned replay avoid duplication; original OLTP authorizes transactions.[B10]

## 🎯 Customer and architect Q&A

### Q1: Which real-time result matters?

Operations trends, reconciled net sales and member attribution differ in late/refund/entity handling. Define event/business time/currency/refund/dimension-valid-time/as-of. Label live/reconciled outputs. Seeing new rows doesn't guarantee correct historical semantics/current eligibility.

### Q2: Are medallion and Lambda/Kappa alternatives?

No. Layers define quality/purpose, paths define processing/recomputation. Bronze/silver/gold can use batch and streams or one replayable logic. Schemas/lakehouse/warehouse choices don't mandate three PII copies. Raw fidelity/retention follow approved purpose, not legal permanent WORM.[B1][B2][B10]

### Q3: When accept Lambda's dual logic?

Complex historical reconciliation or stream frameworks unable to express equivalent semantics may justify cold paths. Share metrics/dimensions/exclusions/cutoffs and avoid duplicate orders in serving. Never blindly SUM both. Late refunds/deletes/backfill need versioned restatement and drift operations.[B10]

### Q4: Does Kappa remove batch/replay?

No. One logic reduces duplication, but new rules/history still need retained events, dimension/correction versions, feasible replay and isolated output cutover. Don't mix versions or replay payments. One path doesn't mean infinite state or no maintenance.[B10]

### Q5: How do streaming tables/MVs affect gold?

Streaming sees inputs once; new logic/dimensions don't recompute old rows without full refresh. MVs maintain defined SQL at refresh, including updates/late/dimension changes, not business truth or always-incremental/millisecond updates. Serverless/classic differ. Match semantics/recompute needs, not only latency.[B3][B4]

### Q6: Does60s target guarantee minute-by-minute correctness?

No. Minimum lag is a validation boundary, not refresh interval/SLA. Actual lag depends on refresh/depth/compute/query load. DOWNSTREAM with no consumer can never refresh without warning. Validate coherent pipeline/state, not successful DDL.[B5]

### Q7: Do BigQuery joins correct past member attribution?

No. Preview processing-time dimension snapshots affect future events, not previously matched rows, with minimum5m staleness. Continuous query SQL/source/mutation/runtime scopes differ and RLS/CLS aren't supported. Isolate approved inputs/outputs/service scope; protected gold uses appropriate regular-query access, never bypass policies.[B6][B7]

### Q8: Does checkpoint exactly-once cover payments?

Not automatically. Checkpoints/snapshots recover app state; source retention/operators/connectors/sinks/business ledgers need checks. Replay can regenerate suggestions/events, not automatically repeat purchases/payments. Pin approvals/idempotent consumers/original transactions. No checkpoints changed or streams run here.[B8][B9]

### Q9: How compare TCO?

Match volumes/updates/deletes/lateness/dimensions/queries/recompute/history/SLA. Include constant/on-demand compute/state/archive/dual code/MVfull refresh/source/network/access/on-call. Validate same outputs/state/metrics, not vendor targets as measured performance. Original systems still validate inventory/payments.

## 🧭 Architecture, decision tree and sequence

Governed bronze retains events; silver handles quality/lateness/deletes/entity versions; gold exposes approved live/reconciled metrics. Batch/stream/replay share semantics, with original OLTP execution.

```mermaid
flowchart TD
 A[Retail operations/reconciliation] --> B{Recompute/framework needs?}
 B -->|Independent cold reconciliation| L[Lambda shared semantics/cutoff]
 B -->|One replayable logic| K[Kappa retention/replay/version tests]
 L --> M[Bronze/silver/gold quality contracts]
 K --> M
 M --> C{Existing platform?}
 C -->|Fabric| F[Layers/warehouse/governance]
 C -->|Databricks| D[Streaming/MV recompute]
 C -->|Snowflake| S[Actual dynamic lag]
 C -->|BigQuery/AWS| W[CQ Preview/Flink scopes]
 F --> G[Matched semantics/state/access/replay]
 D --> G
 S --> G
 W --> G
```

```mermaid
flowchart LR
 O[OLTP/members] --> B[Bronze originals/retention]
 B --> S[Silver quality/late/delete/entity versions]
 S --> H[Hot incremental]
 B --> C[Cold/unified replay]
 H --> G[Gold shared metrics/cutoff]
 C --> G
 D[Dimensions/rules/policy versions] --> S
 D --> G
 G --> A[Live/reconciled BI/Q&A]
 A --> P[Suggestions/original approval]
 R[Replay validation/isolated cutover] --> G
```

```mermaid
sequenceDiagram
 participant S as Source
 participant Q as Silver
 participant G as Gold
 participant R as Replay
 participant B as Business
 S->>Q: Originals/event time/version/changes
 Q->>G: Validated increment/dimensions
 G-->>B: Live/reconciled results/state
 R->>G: Approved historical logic/cutoff
 G->>G: Avoid overlap/drift
 B->>B: Original access/state/idempotent approval
 Note over G,B: Streams/checkpoints don't authorize payments
```

![Batch-stream medallion separates quality, recomputation and transactions](enterprise-data-ai-20261220/retail-medallion-batch-stream-contract/architecture.en.svg)

**Quality, processing and transaction authority differ; real-time aggregates/checkpoints/target lag do not prove complete gold or business success.**

## 📊 Platform and architecture decision matrix

| Platform/architecture | Buyer/layers/path | Recompute/quality/access limits | Build/operate cost | TCO/acceptance gate |
| --- | --- | --- | --- | --- |
| Fabric [B1] | OneLake layers/gold warehouse | Quality/shortcuts not source truth/transactions | BI reuse, layer purpose/access/semantics | Capacity/storage/flow/replay/access/people |
| Databricks [B2][B3][B4] | Streaming increments/MV recompute | Old rows/dimensions/logic differ; SQL not business truth | Engineering/watermarks/CDC/full-refresh versions | Serverless/classic/state/MV/replay/runtime |
| Snowflake [B5] | Dynamic-table gold dependencies | Best-effort lag/DOWNSTREAM no consumers | Declarative SQL, actual-state/semantics ownership | Warehouse/refresh/storage/on-call |
| BigQuery [B6][B7] | Continuous Preview plus gold | Processing snapshots not history; no CQ RLS/CLS | Approved input/output/service scope/regular gold rights | CONTINUOUS slots/state/snap scans/models/replay |
| AWS [B8][B9] | Flink sources/operators/sinks/lake | Checkpoint not archive/business exactly-once | Managed hosting, owned connectors/state/replay | Kinesis/MSK/Flink/state/storage/sinks/operations |

Match event/dimension-valid-time/metrics/cutoff/replay. Correct SQL at update, retained events and business correctness differ.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A Lambda versus B unified stream/replay, GB/month, identical gold/retention/access. Not provider rates/millisecond measurements; dual logic/history recompute added.

`A = 1000 + volume × 8; B = 4000 + volume × 2`

| GB processing/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 1,800 | 4,200 |
| 500 | 5,000 | 5,000 |
| 2,000 | 17,000 | 8,000 |

Synthetic batch-stream crossover: **500** GB processing/month. Add state/archive/constant compute/cold-MVfull refresh/replay/people; no universal pattern winner.

PoC targets, not measurements: matched order/member/dimension duplicates/late/deletes/rules/hot-cold/replay/gold amounts/rows/access/state. No real streams/replays/execution.


## 🛠️ Presales and production checklist

- [ ] Define event/business times/units/refunds/dimension validity
- [ ] Separate quality layers from processing paths
- [ ] Approve raw purpose/retention, not forever-all-PII
- [ ] Silver handles dedup/late/delete/unknown/entity versions
- [ ] Share hot/cold/replay semantics/cutoffs
- [ ] Verify streaming/MV/CQ recomputation/Preview/access
- [ ] Monitor actual state/lag, targets not SLA
- [ ] Separate business approvals/idempotency, full TCO

### Daily capability radar (verified vs unverified)

Verified: streaming once versus MV-at-update semantics; best-effort Snowflake lag/DOWNSTREAM no refresh; BigQuery stateful/snapshot Preview with permission scopes; AWS enhanced snapshots/checkpoints not permanent logs. No same-day launch or measured latency/quality claimed.[B3][B4][B5][B6][B7][B9]

### Sources / 来源

- **[B1] [Fabric medallion architecture](https://learn.microsoft.com/en-us/fabric/onelake/onelake-medallion-lakehouse-architecture)** — Bronze/raw, Silver/validated, Gold/curated, layer deployment options and shortcuts; quality architecture is not three mandatory copies or legal WORM.; accessed 2026-12-21.
- **[B2] [Databricks medallion](https://docs.databricks.com/aws/en/lakehouse/medallion)** — Nov 19: recommended logical quality layers, raw/batch-stream inputs, Silver dedup/late data, Gold business semantics.; accessed 2026-12-21.
- **[B3] [Databricks streaming tables](https://docs.databricks.com/aws/en/ldp/concepts/streaming-tables)** — Nov 13: input once, bounded state/watermarks, query/dimension changes don't recompute old rows without refresh, CDC for mutations.; accessed 2026-12-21.
- **[B4] [Databricks materialized views](https://docs.databricks.com/aws/en/ldp/concepts/materialized-views)** — Correct query result at update, not perpetual business truth; serverless incremental versus classic full refresh, not all queries incremental or millisecond update.; accessed 2026-12-21.
- **[B5] [Snowflake target lag](https://docs.snowflake.com/en/user-guide/dynamic-tables/target-lag)** — Best-effort staleness, not interval/SLA; minimum60s, coordinated dependency scope and DOWNSTREAM without consumers won't auto-refresh.; accessed 2026-12-21.
- **[B6] [BigQuery continuous queries](https://docs.cloud.google.com/bigquery/docs/continuous-queries-introduction)** — Stateful operations Preview, source/mutation/SQL/region/runtime limits; row/column security unsupported, not all BigQuery SQL.; accessed 2026-12-21.
- **[B7] [BigQuery stream-table joins](https://docs.cloud.google.com/bigquery/docs/continuous-query-stream-to-table-joins)** — Preview processing-time snapshots, minimum5m staleness, future events affected but prior results not retroactively recomputed.; accessed 2026-12-21.
- **[B8] [AWS Managed Flink](https://docs.aws.amazon.com/managed-flink/latest/java/how-it-works.html)** — Sources/operators/sinks with managed hosting, runtime/configuration/scaling; application semantics/connectors remain owned.; accessed 2026-12-21.
- **[B9] [Managed Flink fault tolerance](https://docs.aws.amazon.com/managed-flink/latest/java/how-fault.html)** — Checkpoints/application versus enhanced snapshots; scoped processing semantics, not full business exactly-once or permanent event archive.; accessed 2026-12-21.
- **[B10] [Lambda/Kappa architectures](https://learn.microsoft.com/en-us/azure/architecture/databases/guide/big-data-architectures)** — Nov 3: Lambda cold/hot logic complexity, Kappa one stream/replay/long-term event storage; customer goals and retention/compute matter.; accessed 2026-12-21.

> Omnichannel retail architecture; synthetic budgets, no real orders/member data, stream benchmark or payments. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
