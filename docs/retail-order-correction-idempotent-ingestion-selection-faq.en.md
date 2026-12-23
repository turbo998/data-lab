# Retail order backfill FAQ: why can reruns duplicate rows, miss corrections or resurrect canceled orders?

> [中文](retail-order-correction-idempotent-ingestion-selection-faq.md) · [H5](enterprise-data-ai-20261223/retail-order-correction-idempotent-ingestion/workbench.en.html) · [7-Card](enterprise-data-ai-20261223/retail-order-correction-idempotent-ingestion/cards.en.html)
> Synthetic whole-state projection only; no transactions, cloud writes, checkpoint resets, target clearing or financial posting. Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Delivery deduplication, batch commit and current order state are separate contracts**: one ID cannot solve all three.
- **Choose A for qualified managed incremental/merge**, or B for an explicit replay ledger/projection when complex sinks justify ownership. Missing revision/delete semantics disqualify a cheaper route.
- **Reset usually resets reading progress, not the target**: Fabric, Glue and arbitrary Lakeflow ForEachBatch sinks require qualified target handling. [P1][P2][P8]
- **Seven synthetic deliveries are not seven current orders**: blind upsert sums are 550; authoritative whole-state revisions yield 120+80=200 with a retained cancellation tombstone.
- **Raw history and current Gold differ**: keeping approved raw deliveries is valid; idempotency belongs to the qualified business projection, not deleting correction evidence.
- **Conflicting IDs/revisions or unknown money require review**, not last arrival, arbitrary MAX or zero-filled complete totals.

## 🎯 Customer and architect Q&A

### Q1: Why can deduplicating by order ID swallow a legitimate correction?

An order can have legitimate newer revisions; deduplicating every occurrence loses 120 correcting 100. Event-only dedup still permits another event carrying an old revision. Define source/store/order keys, event IDs, authoritative per-key ordering, full state versus patch, tombstones and history scope. The local example uses full USD order-state revisions, not patches, journals or cross-source version comparison. Without trusted ordering, do not invent correctness from receive time or MAX(amount).

### Q2: Why does resetting Fabric/Glue not imply target replacement?

Fabric explicitly clears incremental progress without target changes; append can duplicate while overwrite/merge/upsert depends on actual destinations/keys/mappings. [P1] Watermarks do not inherently capture physical deletes and later null watermarks are excluded; qualified CDC differs. Glue rewind/reset also does not clean targets, and pause differs from advancing state. [P8] Plan an approved shadow rebuild/versioned switch or idempotent projection/reconciliation, not production truncation or disabled checks. None was executed.

### Q3: Do txnAppId/txnVersion protect every Databricks sink?

They identify retried Delta writes within their scope. Lakeflow ForEachBatch full refresh restarts batch IDs and needs a new application ID to avoid skipped new batches; arbitrary targets are not rebuilt automatically. [P2] The official example does not extend Delta protection to a JSON sink. Native Delta streaming guarantees differ from upstream business duplicates, new checkpoint epochs and global external-sink transactions. [P3] Qualify explicit transaction/publication mechanisms if needed; do not infer atomic visibility from serial writes or deny other native transaction capabilities.

### Q4: Why do Snowflake COPY and MERGE still need business rules?

COPY tracks per-table file load identity/status, not order revisions; metadata expiry/old-file rules apply and FORCE can reload duplicates. [P4] Conflicting source matches can make MERGE updates/deletes nondeterministic, while unmatched duplicate source rows can each insert. [P5] Normalize unique authoritative candidates and preserve conflicts first; arbitrary MAX(amount) or disabling errors does not define business precedence. If current DML error logging is enabled, inspect row outcomes rather than statement completion alone.

### Q5: Does BigQuery exactly-once or insertId prove unique business orders?

Official indexed documentation scopes application-created stream offsets to exactly-once writes in that stream. insertId is explicitly best effort, not duplicate-free business state, and identical IDs need identical payloads. [P6][P7] Upstream duplicates, new streams and newer/older business revisions still need projection rules. Direct Google retrieval and client/offset recovery tests were unavailable; no end-to-end guarantee is claimed.

### Q6: How do seven local deliveries produce 200 instead of 550?

Order one has v1=100, duplicate e1, v2=120 and a later different event carrying v1. Order two is 80. Order three is 50 then a v2 cancellation. Blind upsert sums are 550. Validate event identity, retain highest authoritative full revision per store/order and retain the tombstone: two live orders total 200, with one duplicate delivery. Reversed inputs agree only under these explicit assumptions. The function cannot discover missing source data, parse CDC transactions, handle taxes/refund journals or certify revenue. Conflicting latest revisions/unknown money keep the complete total null, with known portions separate.

### Q7: What must match for TCO and PoC?

Fix source/backfill scope, trusted keys/revisions, delete/unknown/history, sink visibility/protection/recovery and reconciliation SLO. Synthetic A managed incremental = 1400 + 650N and B explicit replay projection = 4400 + 150N intersect at N=6 million matched whole-state revisions/month. These are implementation assumptions, not vendor rates or throughput. Include reads/CDC, raw history, state/merge, shadow backfills/switching, sink receipts, conflicts/review and operations. Authorized synthetic/sandbox PoCs cover duplicates, reset epochs, stale revisions, tombstones, ties, unknowns, partial sink failures and reconciliation. No cloud throughput, RPO/P95, replay success or revenue was measured.

## 🧭 Architecture, decision tree and sequence

Preserve approved raw source/event/business revisions with separate read and write receipts. Validate unique current candidates/conflicts before versioned projections; retain tombstones/unknowns and reconcile each sink before qualified publication.

```mermaid
flowchart TD
 A[Retail backfill and corrections] --> B[Keys whole-state ordering tombstone contract]
 B --> C[Separate source cursor target state and replay epoch]
 C --> D{Managed route meets all business/sink semantics?}
 D -->|Yes| E[Qualified managed incremental and merge]
 D -->|No| F[Explicit replay/projection or qualified alternative]
 E --> G[Validate event IDs and latest-revision conflicts]
 F --> G
 G --> H{Unknowns conflicts and receipts resolved?}
 H -->|No| I[Review; complete total remains null]
 H -->|Yes| J[Retain tombstones and publish current projection]
 J --> K[Per-sink reconciliation and approved recovery]
 N[No production clearing or disabled checks] -.-> K
```

```mermaid
flowchart LR
 S[Approved complete source revisions] --> B[Permitted Bronze raw history]
 B --> E[Event identity and conflict checks]
 E --> V[Authoritative per-key revision/tombstone gate]
 V --> P[Versioned current-order projection]
 P --> G[Approved Gold products]
 P --> X[Independent qualified sinks]
 G --> R[Per-sink receipts and business reconciliation]
 X --> R
 C[Source cursor checkpoint replay epoch] --> E
 U[Unknown/conflict evidence] --> V
 R --> A[Owner-approved publication or HOLD]
```

```mermaid
sequenceDiagram
 participant O as Data owner
 participant S as Approved source
 participant P as Replay projection
 participant T as Qualified sinks
 O->>P: Approved keys revisions deletion replay scope
 S-->>P: Whole-state records and source evidence
 P->>P: Validate IDs/revisions; retain tombstones
 P->>T: Qualified versioned projection
 T-->>P: Per-sink outcomes or partial failure
 P-->>O: Reconciled state or unknown/HOLD
 Note over O,T: Local synthetic only; no reset, target clearing or cloud writes
```

![Order backfill: raw deliveries to current state](enterprise-data-ai-20261223/retail-order-correction-idempotent-ingestion/architecture.en.svg)

**Once-delivered is not unique business state; reset is not target clearing; file dedup is not order correction; tombstones/conflicts/unknowns remain explicit.**

## 📊 Platform and architecture decision matrix

| Platform | Good fit | Read/write dedup scope | Business contract remains | PoC/TCO focus |
| --- | --- | --- | --- | --- |
| Fabric [P1] | Qualified Copy job connectors | Watermark/CDC and configured destination writes | Reset not cleanup; nulls/deletes/keys differ | Source scope/merge keys/replay epoch/reconcile |
| Databricks [P2][P3] | Delta streams/custom sinks | Native sink/ForEachBatch/transaction pair | Refresh epochs/external sinks/business revisions | App/checkpoint/receipts/conflicts/recovery |
| Snowflake [P4][P5] | Files plus current-state merge | Table file metadata separate from MERGE | Expiry/FORCE not business identity; resolve ties | Files/unique candidates/row errors/reconcile |
| BigQuery [P6][P7] | Qualified stream offsets/projections | Offset per stream; insertId best effort | New stream/upstream duplicates/corrections | Client recovery/revisions; indexed evidence only |
| AWS Glue [P8] | Supported source bookmarks/targets | Source progress distinct from targets | Reset/pause not target cleanup or new business state | Paths/contexts/shadow output/receipts/ops |

Compare recoverable business projections, not event/file/batch/stream offsets/order keys/multi-sink commits as one exactly-once unit.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month; N million matched full-state revisions under identical keys/order/delete/unknown/protection/recovery contracts. A managed incremental, B explicit replay projection. Not write prices or cloud performance.

`A = 1400 + volume × 650; B = 4400 + volume × 150`

| Million whole-state revisions/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 0.5 | 1,725 | 4,475 |
| 6 | 5,300 | 5,300 |
| 30 | 20,900 | 8,900 |

Synthetic backfill implementation crossover: **6** million matched whole-state revisions/month. Six million is only a budget intersection; ineligible delete/revision/sink behavior is excluded.

Seven synthetic deliveries yield a local current-state amount of USD200. No CDC parsing, real orders, SQL/writes, checkpoint reset, target clearing or accounting approval. Google evidence is indexed only.


## 🛠️ Presales and production checklist

- [ ] Separate event IDs, compound business keys and source revisions
- [ ] Define whole-state/patch/delete/authoritative order
- [ ] Separate raw audit history from current Gold
- [ ] Separate read progress/epoch and target commits
- [ ] Review conflicting/unknown latest candidates
- [ ] Retain tombstones against stale resurrection
- [ ] Qualify partial sink failures/publication/recovery
- [ ] Compare matched TCO without production cleanup shortcuts

### Daily capability radar (verified vs unverified)

A verified December 23 launch: Zerobus persistent streams Beta adds scoped stream/offset exactly-once and failure resume, with staged rollout and no customer deployment check. [P9][P10] Clients retain stream IDs and offset/source mappings; replay follows the resume watermark. New offsets can duplicate identical content, and durability precedes table visibility. This does not replace business revisions/tombstones, cross-sink transactions or reconciliation, nor apply to every REST/SDK interface. Existing reset/ForEachBatch/MERGE boundaries remain. [P1–P5] No preview or cloud call was executed.

### Sources / 来源

- **[P1] [Fabric Copy job incremental state and reset](https://learn.microsoft.com/en-us/fabric/data-factory/incremental-copy-job)** — Reset clears incremental state, not target data. Append may duplicate on replay; configured overwrite/merge/upsert depends on destination/keys. Watermark rows need changed comparable values; null watermarks in later loads and physical deletes have distinct scope from CDC. No jobs reset.; accessed 2026-12-24.
- **[P2] [Databricks Lakeflow ForEachBatch](https://docs.databricks.com/aws/en/ldp/for-each-batch)** — Pipeline full refresh resets batch IDs/checkpoints, not arbitrary sink data. Delta txnAppId/txnVersion identify retried writes in their applicable scope; reset cycles need a new app ID. Example Delta writes do not protect the separate JSON sink. Not Auto CDC semantics or a universal cross-target transaction.; accessed 2026-12-24.
- **[P3] [Databricks Delta streaming source and sink](https://docs.databricks.com/aws/en/structured-streaming/delta-lake)** — Native sink guarantees and input-change handling differ from arbitrary foreachBatch. skipChangeCommits skips changes, not update/delete propagation; falling behind retention must not be hidden with ignoreMissingFiles. No streaming job or cleanup executed.; accessed 2026-12-24.
- **[P4] [Snowflake file load metadata](https://docs.snowflake.com/en/user-guide/data-load-considerations-load)** — Per-table file load metadata has expiry and file-status rules. FORCE ignores load metadata and can duplicate data. File identity/deduplication is not business-key/current-revision selection.; accessed 2026-12-24.
- **[P5] [Snowflake MERGE duplicate join behavior](https://docs.snowflake.com/en/sql-reference/sql/merge)** — Multiple source matches can make updates/deletes nondeterministic; unmatched duplicate source rows can each insert. Deterministic business precedence must be defined before merge. Current error-logging scope can also separate overall statement completion from per-row application.; accessed 2026-12-24.
- **[P6] [BigQuery Write API stream offsets](https://docs.cloud.google.com/bigquery/docs/write-api-best-practices)** — Official indexed docs state application-created stream offsets can provide exactly-once writes within that stream. Direct retrieval failed. This does not certify upstream event uniqueness, new-stream replay or latest business revision.; accessed 2026-12-24.
- **[P7] [BigQuery insertId best-effort deduplication](https://docs.cloud.google.com/bigquery/docs/write-api-rest)** — Official indexed docs explicitly describe best-effort insertId deduplication, not a guarantee of no duplicates, and require identical content for identical IDs. Direct page retrieval failed; no write calls or product tests.; accessed 2026-12-24.
- **[P8] [AWS Glue job bookmarks](https://docs.aws.amazon.com/glue/latest/dg/monitor-continuations.html)** — Source state and supported source semantics matter. Rewind/reset does not clean targets; pause does not advance bookmarks. Changes to source path/transformation context can invalidate assumptions. No bookmarks reset or targets deleted.; accessed 2026-12-24.
- **[P9] [Databricks December 23 persistent-stream release](https://docs.databricks.com/aws/en/release-notes/product/2026/december)** — The release page dates Zerobus Ingest persistent streams Beta to December 23, 2026 and warns releases are staged. This does not certify deployment in a customer's workspace or business-level deduplication.; accessed 2026-12-24.
- **[P10] [Zerobus persistent-stream semantics](https://docs.databricks.com/aws/en/ingestion/zerobus-persistent-streams)** — Beta tracks stream ID/offset, not content. Durable stream ID and offset-to-source mapping are client responsibilities; replay after the resume watermark. New offsets can duplicate the same record; durability precedes table visibility. SDK/API/format limitations differ from REST or arbitrary sinks. No preview enabled or API invoked.; accessed 2026-12-24.

> Backfill architecture/synthetic state projection; not financial revenue, CDC validation or cloud benchmark. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
