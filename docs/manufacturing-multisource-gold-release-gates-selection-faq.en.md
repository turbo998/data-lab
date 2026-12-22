# Manufacturing Gold FAQ: why can green pipelines still fail to produce a publishable inventory product?

> [中文](manufacturing-multisource-gold-release-gates-selection-faq.md) · [H5](enterprise-data-ai-20261222/manufacturing-multisource-gold-release-gates/workbench.en.html) · [7-Card](enterprise-data-ai-20261222/manufacturing-multisource-gold-release-gates/cards.en.html)
> Multi-source release architecture/synthetic budgets only; no quality scans, MLV/Lakeflow/Dataform/Glue execution, production tables or inventory commitments. Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Define a publishable business version** across WMS/ERP/reservations/master data with approved scope/times/audiences, not latest successful tables.
- **Choose periodic candidate recomputation when windows permit**, or dependency-aware incremental releases when keys/deletes/replay/state/gates can be owned. Match contracts before costs.
- **Quality actions differ**: Fabric defaults to FAIL, Lakeflow warn retains invalid rows; successful DROP does not prove complete amounts/denominators. [P1][P3]
- **Respect native snapshot scope** without extending it to common external business cutoffs. [P4]
- **Tests existing are not consumers gated**; Dataform dependencies are explicit and Glue scores count passing rules, not universal correctness. [P5–P7]
- **Release records are evidence, not magic transactions**; qualify native version/publication and authorization mechanisms.

## 🎯 Customer and architect Q&A

### Q1: Why not select the newest version of every source?

WMS stock, ERP orders, reservations/holds and masters can succeed at different business cutoffs/generations/revisions. Owners define stock/available/transit/promised metrics and an approved common cutoff or bounded-staleness combination. Capture watermarks, business-effective time, publication and reporting periods differ. The maximum timestamp proves none of the overall semantics. Actual promises/reservations remain with transaction authorities.

### Q2: How choose batch, incremental, Lambda or Kappa?

Periodic candidate recomputation provides a reference when release windows permit; incremental processing needs keys, updates/deletes, late corrections, replay/state/revisions. Lambda-style batch/speed paths risk duplicate logic/combination errors; Kappa's single replay path needs qualified history/correction/retention, not simply Kafka. [P8] Batch is not inherently correct nor streams wrong, and replay does not justify excessive permanent retention. Match business/rights/freshness before platform/economic acceptance.

### Q3: What do FAIL, WARN and DROP mean for totals?

Fabric MLV defaults to FAIL; DROP continues without violating rows. Lakeflow defaults to warn/retain, with drop/fail alternatives. [P1][P3] These are processing actions, not business approval. Valid remaining rows can still omit required money/quantities; warn success need not block bad values. Approve quarantine/repair/block/incomplete behavior by importance and retain counts/reasons/unknowns. A triggered flow failure need not fail parallel flows; continuous behavior differs. One green state cannot represent every branch.

### Q4: How do refresh order, snapshots and business consistency differ?

Fabric lineage orders refreshes; update/delete hints have Preview scope and UNIQUE hints do not independently validate keys. [P2] Snowflake coordinated dynamic-table cycles provide native snapshot consistency, while target lag is best-effort staleness, not a fixed interval or business SLA. [P4] Consistent warehouse inputs can still represent different external cutoffs. Record native transaction/refresh scope, capture scope, checks and product release separately, without denying real native guarantees or inventing broader ones.

### Q5: Why release gates after Dataform/Glue quality results?

Dataform assertions run after table creation; consumers must depend on relevant direct assertions to be gated. Official excerpts state dependency flags default false with specific overrides; full retrieval failed, so verify complete docs/compiled DAG before production. [P5][P6] Glue Catalog/ETL capabilities differ, and scores are fractions of evaluated rules passing, not every record/constraint being correct. [P7] Explicitly connect alert/quarantine/block/approval control flow rather than treating a scorecard as publication authority.

### Q6: What belongs in a reviewable release manifest?

Proposed evidence includes product/release/semantic revision, approved source/extract/schema versions, business/capture watermarks, key/reference/money/delete/scope checks, dropped/quarantined/unknown records, audiences, runs and owner approval. It proves only checked scope and does not itself enforce authorization or cross-system ACID. Isolate candidates through supported versions/snapshots/publication mechanisms; expose qualified consumers only after gates. Failures use explicit unavailable or approved older releases with watermarks, not stale data called latest. Protect evidence under necessary purposes/retention.

### Q7: How compare TCO/PoCs beyond refresh speed?

Fix source size/cutoffs/updates/deletes/corrections/rights/release/recovery. Synthetic A periodic=2800+240N and B incremental+gate=8800+90N cross at N=40 qualified products/month, not rates. Failed release windows make A ineligible despite price. Include capture/history/recompute/state/quality/quarantine/repair/reconciliation/versions/publication/rollback/monitoring/on-call. Test late/missing sources, keys/nulls/deletes, branch failures, quality actions, schema/access changes and older releases before timings/costs. No execution occurred, so no quality rates or refresh P95.

## 🧭 Architecture, decision tree and sequence

Bronze source evidence feeds Silver quality/coverage and isolated Gold candidates. Gate business releases with explicit native/dependency/transaction scope and versioned consumer evidence.

```mermaid
flowchart TD
 A[Multi-source inventory Gold] --> B[Approve metrics scope cutoffs audience recovery]
 B --> C{Periodic recomputation meets release window?}
 C -->|Yes| D[Candidate full reconciliation/versioned release]
 C -->|Incremental needed| E[Dependencies plus keys deletes replay state]
 D --> F[Native quality and cross-source coverage checks]
 E --> F
 F --> G[Explicit FAIL/WARN/DROP/quarantine flow]
 G --> H{All mandatory release evidence qualifies?}
 H -->|No| I[Block/older approved watermarked release/unavailable]
 H -->|Yes| J[Owner approves consumer visibility]
 J --> K[BI/agent with release and watermark]
```

```mermaid
flowchart LR
 W[Approved WMS extract] --> B[Bronze scope/schema/version evidence]
 E[Approved ERP extract] --> B
 M[Reservations and master-data extracts] --> B
 B --> S[Silver keys references types deletes and quality]
 S --> C[Isolated candidate Gold release]
 C --> G[Release acceptance gate]
 Q[Native checks plus cross-source reconciliation] --> G
 P[Semantics audience and owner approval] --> G
 G --> R[Qualified versioned Gold consumer]
 G --> F[Explicit block/stale/unavailable state]
 R --> A[BI/Data Agent with watermark]
 A --> T[Separate inventory promise authority]
```

```mermaid
sequenceDiagram
 participant O as Source owners
 participant P as Transformation pipeline
 participant G as Release gate
 participant C as Gold consumer
 O->>P: Approved extracts scope revisions watermarks
 P->>P: Native refresh and configured quality actions
 P-->>G: Candidate outputs and actual branch/check outcomes
 G->>G: Reconcile sources keys deletes amounts audiences
 alt Missing or failed mandatory evidence
 G-->>C: Block or approved older watermarked release
 else Qualified release approved
 G-->>C: Versioned product and evidence scope
 end
 Note over O,C: Proposed only; no pipelines, quality scans or publication executed
```

![Manufacturing Gold: successful runs to approved products](enterprise-data-ai-20261222/manufacturing-multisource-gold-release-gates/architecture.en.svg)

**Green is not all-business correctness; DROP success is not completeness; native snapshots do not align external cutoffs; manifests are not ACID/authorization.**

## 📊 Platform and architecture decision matrix

| Platform path | Customer fit | Native quality/refresh contract | Release ownership | TCO/PoC focus |
| --- | --- | --- | --- | --- |
| Fabric MLV [P1][P2] | Medallion/dependency refresh | Default FAIL/optional DROP; lineage versus Preview hints | Drops/required fields/keys/external cutoffs/consumer gates | Spark/refresh/quality/quarantine/versions/reconciliation |
| Databricks Lakeflow [P3] | Managed batch/stream products | Warn/drop/fail; triggered-parallel versus continuous scope | Invalid/absent metrics/cross-table checks/release control | Pipelines/state/replay/quality/quarantine/control/on-call |
| Snowflake dynamic tables [P4] | Warehouse dependencies/versioned products | Coordinated-cycle snapshots; best-effort target lag | External cutoffs/native boundaries/actual lag/approval | Warehouses/refresh/history/versions; targets not SLAs |
| BigQuery+Dataform [P5][P6] | SQL DAG and explicit quality dependencies | Post-table assertions/unit mocks/dependency flags differ | Compiled assertion gates; latest scorecards not historical releases | BQ/assertions/compilation/versions/gates; dependency full page to verify |
| AWS Glue DQ [P7] | Catalog or ETL quality control | Entry-point capabilities; rule-pass scores not all-row correctness | Results/quarantine/block/approval separately integrated | ETL/scans/repair/storage/monitoring/events/on-call |

Respect real native atomic/dependency scopes while retaining explicit external-watermark/unchecked-constraint boundaries, not quality-product rankings.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month; N matched products with fixed sizes/cadence/changes/access/recovery. A candidate recomputation, B incremental+gate. Both must meet the same release contract; actual scans/state/rollback need quotes.

`A = 2800 + volume × 240; B = 8800 + volume × 90`

| Eligible matched Gold products/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 5,200 | 9,700 |
| 40 | 12,400 | 12,400 |
| 100 | 26,800 | 17,800 |

Synthetic Gold implementation intersection: **40** matched Gold data products/month. 40 products is hypothetical, not quality-product limits, refresh throughput or correctness.

No native pipelines/sources/quality scans; no measured quality/drop/coverage rates, freshness or production approval. Dataform dependency details use official indexed excerpts.


## 🛠️ Presales and production checklist

- [ ] Approve metrics/source cutoffs/revisions/audiences
- [ ] Separate native snapshot/dependencies from external business watermarks
- [ ] Approve fail/warn/drop/quarantine by importance
- [ ] Never hide missing/invalid/unknown evidence behind success or zero
- [ ] Required sources/assertions explicitly gate publication
- [ ] Validate candidate/approved/older consumer mechanisms
- [ ] Record run/source/semantic/access/owner evidence
- [ ] Test late/delete/parallel-failure/rollback and matched full TCO

### Daily capability radar (verified vs unverified)

Current Fabric separates FAIL/DROP and Preview refresh hints; Lakeflow documents distinct triggered/continuous failure scope. [P1–P3] Dataform documents SQLX mocks and overwriting latest scorecards, not production release approval; assertion dependencies remain explicit. [P5][P6] No cloud checks ran.

### Sources / 来源

- **[P1] [Fabric MLV data-quality actions](https://learn.microsoft.com/en-us/fabric/data-engineering/materialized-lake-views/data-quality)** — FAIL is default; DROP continues with invalid rows omitted and count signals. Row/column quality checks do not automatically establish a complete multi-source business release.; accessed 2026-12-23.
- **[P2] [Fabric MLV dependency refresh and hints](https://learn.microsoft.com/en-us/fabric/data-engineering/materialized-lake-views/create-materialized-lake-view)** — Lineage/schedules refresh dependencies in order. Update/delete refresh hints have Preview scope; a declared unique hint is not by itself evidence that business keys were independently validated.; accessed 2026-12-23.
- **[P3] [Lakeflow expectations](https://docs.databricks.com/aws/en/ldp/expectations)** — Default warn retains invalid records; drop/fail differ. Triggered parallel flows and continuous-flow failure have different scopes; fail metrics/unsupported object types need explicit monitoring.; accessed 2026-12-23.
- **[P4] [Snowflake dynamic-table lag and consistency](https://docs.snowflake.com/en/user-guide/dynamic-tables/target-lag)** — Target lag is best-effort staleness, not a fixed interval/SLA. Native snapshot consistency applies within a coordinated pipeline refresh cycle, not an automatic common business cutoff across independently ingested source systems.; accessed 2026-12-23.
- **[P5] [Dataform assertions and unit tests](https://docs.cloud.google.com/dataform/docs/test-data)** — Built-in assertions run after table creation; controlled SQLX unit mocks differ from production checks. Latest Knowledge Catalog scorecards can overwrite prior results, so release-specific evidence needs its own lifecycle.; accessed 2026-12-23.
- **[P6] [Dataform assertion dependencies](https://docs.cloud.google.com/dataform/docs/dependencies)** — Official indexed excerpts explicitly require assertion dependencies to gate consumers. Direct dependency flags default false and specific overrides take precedence. Full page retrieval failed this round; validate the actual compiled graph before production.; accessed 2026-12-23.
- **[P7] [AWS Glue Data Quality](https://docs.aws.amazon.com/glue/latest/dg/glue-data-quality.html)** — Catalog versus ETL entry points have different row-level-result capabilities. The quality score is the percentage of evaluated rules that pass, not a measured percentage of all correct business records or an automatic release certificate.; accessed 2026-12-23.
- **[P8] [Azure batch/stream architecture patterns](https://learn.microsoft.com/en-us/azure/architecture/databases/guide/big-data-architectures)** — Lambda separates batch/speed paths; Kappa uses one replayable processing path. Pattern names do not remove correction/retention/business-publication responsibilities; no low-level algorithm/source implementation is proposed.; accessed 2026-12-23.

> Manufacturing releases/quality/batch-stream architecture, not quality benchmarks, inventory execution, algorithm/storage-source research or production approval. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
