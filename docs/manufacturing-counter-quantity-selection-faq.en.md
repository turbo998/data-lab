# Manufacturing analytics FAQ:100 to105 gives a difference of 5;105 to2 does not automatically mean two produced units

> [中文](manufacturing-counter-quantity-selection-faq.md) · [H5](enterprise-data-ai-20261223/manufacturing-counter-quantity/workbench.en.html) · [7-Card](enterprise-data-ai-20261223/manufacturing-counter-quantity/cards.en.html)
> Public window-function contracts, synthetic counters and budgets. Declared-epoch two-reading arithmetic only; no actual equipment, native SQL, physical quantity, shift allocation, reset inference or control action. Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Distinguish per-item events, cumulative counters and instantaneous readings**. SUM cumulative values or clamping negative differences changes business meaning.
- **Choose A, a reviewed interval-candidate layer**, with matching counter definitions, reliable epochs and boundaries. Retain raw/time/sample identity; prev/LAG cannot supply source semantics. [P1–P5]
- **Choose B, richer approved per-item/boundary evidence**, when precise shift/work-order allocation or item traceability is required. A different SQL engine cannot reconstruct missing evidence.
- **Synthetic counterexample**:100→105 in one declared epoch gives 5.105→2 with changed or inconsistent epoch remains unknown across the whole interval; neither ABS nor current 2 is a justified repair.
- **Interval difference is not shift quantity**:4 units between 11:58 and 12:02 cannot all be assigned by the 12:02 sample label. This study performs no allocation.

## 🎯 Customer and architect Q&A

### Q1: Why not SUM reported values into production quantity?

Owners first define whether a field means completed units for this event, cumulative units since an epoch or an instantaneous state/rate.100 and 105 are not 205 units. Their difference has interval meaning only under the source counter/epoch/boundary contract. Missing samples, unit/definition changes, replacement, reset and wrap need evidence. No industrial protocol or equipment procedure is supplied.

### Q2: Why is the previous value insufficient?

These functions select previous rows, not automatically the same device/counter/epoch exactly one minute earlier. Kusto requires serialized rows; SQL paths require appropriate partition/order. [P1–P5] A missing first baseline is not zero. Align count/time/epoch to the same previous sample; independent column NULL skipping can select different rows. [P3] A native sales-query example's default 0 is not a counter contract.

### Q3: Can a decline 105→2 prove reset?

No. Reset, wrap, ordering, definition changes or bad readings need separate evidence. Even a declared new epoch can omit the old tail/new baseline, so current 2 is not the whole interval quantity. The demo emits a delta only for declared same-epoch nondecreasing readings, otherwise an explicit state. It neither ABS/clamps nor authenticates the epoch or device.

### Q4: Does an unchanged reading prove downtime, and can IGNORE NULLS repair gaps?

An unchanged synthetic pair only has declared difference 0. Source refresh/cache/measurement behavior still needs evidence. NULL skipping changes selected rows but creates no lost measurement. [P3][P5] A wider interval needs its actual endpoints; do not label it per-minute output. Missing baseline/count/epoch and duplicate/reversed samples remain separate unknown states.

### Q5: How should shifts, work orders and data agents consume the result?

Bronze retains raw aligned samples and contracts; silver emits interval candidates with endpoints/lineage; gold applies reviewed shift/work-order policy. Without detailed event/boundary evidence a cross-shift interval is not precisely divisible. Richer input or a separately approved, explicitly estimated method is needed; neither is implemented. An agent may explain declared 4 pending allocation, not invent next-shift output 4. Equipment actions remain independent.

### Q6: How compare platforms, PoC and cost?

Build semantics where governed telemetry already lives. Independently validate ordering, NULLs, grouping, types and boundaries for Fabric, Databricks, Snowflake, BigQuery and Redshift. [P1–P5] PoC actual epoch/meaning/time/reset/wrap/gaps and native outputs, then measure real watermark/P95. Synthetic A=1200+4N and B=7800+N intersect at 2200 streams, not native prices or a reason to fabricate missing production evidence.

## 🧭 Architecture, decision tree and sequence

A control plane defines counter meaning/unit/epoch and business boundaries. Bronze retains raw aligned samples; silver distinguishes declared interval deltas from holds. Gold separately accepts shift/work-order allocation; agents do not control devices.

```mermaid
flowchart TD
 A[Manufacturing quantity analytics] --> B{Per-item event or cumulative reading?}
 B -->|Events| C[Review event grain and source evidence]
 B -->|Cumulative| D{Same counter/definition/epoch and baseline?}
 D -->|Unknown| E[Hold; no zero/ABS repair]
 D -->|Known and nondecreasing| F[Interval candidate with endpoints]
 F --> G{Crosses shift/work-order boundary?}
 G -->|Yes; insufficient details| H[Get boundary/event evidence or label approved estimate]
 G -->|No or adequate evidence| I[Independent business-scope review]
 C --> I
 H --> I
 I --> J[Gold BI/agent metrics; control separate]
```

```mermaid
flowchart LR
 D[Authorized cumulative telemetry] --> B[Bronze raw samples counts times and IDs]
 C[Control plane: counter definition unit epoch and business boundaries] --> S[Silver aligned sample pairs]
 B --> S
 S --> X[Missing baseline/epoch/reset/decrease/order queue]
 S --> Q[Declared same-epoch interval delta]
 E[Approved per-item or boundary source if required] --> R[Independent shift/work-order review]
 Q --> R
 X --> R
 R --> G[Gold approved quantity with scope and watermark]
 G --> A[Operational BI and data agent]
 A --> N[No automatic equipment action]
```

```mermaid
sequenceDiagram
 participant D as Telemetry source
 participant P as Preparation layer
 participant R as Operations data reviewer
 participant A as BI or data agent
 D->>P: Raw count, source epoch and aligned timestamps
 P->>P: Check same counter/version, baseline, order and epoch
 P-->>R: Declared interval delta or explicit unknown state
 R->>R: Verify source truth and allocation evidence
 R-->>A: Approved scoped metric or pending evidence
 Note over D,A: No equipment, native SQL or control operation is executed here
```

![Separate cumulative telemetry, interval candidates and shift quantity](enterprise-data-ai-20261223/manufacturing-counter-quantity/architecture.en.svg)

**A previous row, declared epoch, nonnegative difference or refresh success certifies neither physical quantity, downtime, exact shift allocation nor control permission.**

## 📊 Platform and architecture decision matrix

| Platform/path | Customer fit | Previous-row/NULL boundary | Engineering/governance | TCO/PoC to validate |
| --- | --- | --- | --- | --- |
| Fabric Eventhouse KQL [P1] | Telemetry and operational BI | Serialized prev does not know device epochs | Align device/definition/time and explicit holds | Capacity/scans/retention/source review; no native PoC |
| Databricks SQL [P2] | Delta stream/batch preparation | lag offset is rows, not fixed elapsed time | Keep count/time/epoch from one source pair | SQL/jobs/sort/replay/source governance |
| Snowflake [P3] | Warehouse/Cortex operations | NULL mode changes row selection; defaultNULL | Align previous record; missing baseline is not 0 | Warehouse/refresh/rebuild/business review |
| Google BigQuery [P4] | BigQuery telemetry analytics | LAG has typed row-offset/default contract | Explicit device grouping/order/endpoints | Scans/slots/sort/retention; search excerpts |
| AWS Redshift + lakehouse [P5] | S3/Redshift manufacturing | Native NULL/partition/order/frame restrictions | Verify chosen engine, not universal AWS SDK | Compute/source changes/retention/allocation |

These are analytical paths, not physical-production accuracy rankings. More SQL compute cannot recover item/boundary facts never collected.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N counter-definition streams. A existing-counter interval layer 1200+4N; B richer-source/shared-fact orchestration 7800+N. Teaching engineering assumptions, not cloud/device quotes. Capture volume, source changes, storage, retention, review and control integration are incomplete.

`A = 1200 + volume × 4; B = 7800 + volume × 1`

| Counter-definition streams | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 1,600 | 7,900 |
| 2,200 | 10,000 | 10,000 |
| 8,000 | 33,200 | 15,800 |

Synthetic engineering-budget crossover: **2,200** counter-definition streams. 2200 only equates assumptions. Missing business evidence requires better source or an explicitly approved estimate, not fabricated precision.

production-counter.cjs checks two synthetic samples' declared identity/version/baseline/epoch/order and exact nonnegative difference. No native SQL, device/protocol, reset inference or allocation. All truth/allocation/control flags remain false.


## 🛠️ Presales and production checklist

- [ ] Define event/cumulative/instantaneous meaning and units
- [ ] Retain device/counter/version/epoch/sample IDs and raw time
- [ ] Separate measurement/ingestion time and query watermark
- [ ] Align previous count/time/epoch to one trusted pair
- [ ] Hold missing baseline/count/epoch, duplicate/reverse and decreases separately
- [ ] No ABS/clamp 0 or treating first reading as interval output
- [ ] Get cross-shift/order evidence or label approved estimates
- [ ] PoC native/source contracts and real P95 independently
- [ ] Operational explanation does not authorize diagnosis/control

### Daily capability radar (verified vs unverified)

Dec 23 Zerobus persistent-stream Beta delivery semantics were verified, but do not define device epochs, reset or physical units. [P6] Native previous-row/NULL/order contracts were rechecked; no confirmed same-day new counter-business-semantic capability is invented.

### Sources / 来源

- **[P1] [Fabric Kusto prev](https://learn.microsoft.com/en-us/kusto/query/prev-function?view=microsoft-fabric)** — Official page fetched; explicitly applies to Fabric. Reads an offset row in a serialized row set, default offset1/default valueNULL. It does not certify counter semantics or business quantity.; accessed 2026-12-24.
- **[P2] [Databricks lag](https://docs.databricks.com/aws/en/sql/language-manual/functions/lag)** — Official search excerpts verified. ORDER BY is required, offset counts rows, and out-of-range default isNULL unless specified. Not a fixed-time or reset-aware production measure.; accessed 2026-12-24.
- **[P3] [Snowflake LAG](https://docs.snowflake.com/en/sql-reference/functions/lag)** — Official page fetched. Partition/order and IGNORE/RESPECT NULLS affect previous-row choice; default isNULL. Per-column NULL skipping can select different preceding rows.; accessed 2026-12-24.
- **[P4] [BigQuery navigation functions](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/navigation_functions)** — Official search excerpts verified. LAG returns preceding-row values; absent offset rows use typed default/NULL. Native query execution is not claimed.; accessed 2026-12-24.
- **[P5] [Amazon Redshift LAG](https://docs.aws.amazon.com/redshift/latest/dg/r_WF_LAG.html)** — Official page fetched. Offset is rows, partition/order are explicit, NULL policies differ; OVER cannot contain a window-frame specification. This is Redshift, not every AWS engine.; accessed 2026-12-24.
- **[P6] [Databricks December2026 releases](https://docs.databricks.com/aws/en/release-notes/product/2026/december)** — Official page fetched earlier this shift. Dec23 Zerobus persistent streams Beta is a delivery contract, not device reset/quantity interpretation or a physical-production receipt.; accessed 2026-12-24.

> Mainstream manufacturing data-semantics reference design. Synthetic counters; AI-assisted synthesis requiring source/operations/data review, not production certification, diagnosis or device-control approval. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
