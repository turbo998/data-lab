# Gaming/SaaS retention FAQ: one four-player cohort gives25% exact D7 and75% rolling through D10

> [中文](gaming-cohort-retention-attribution-selection-faq.md) · [H5](enterprise-data-ai-20261225/gaming-cohort-retention-attribution/workbench.en.html) · [7-Card](enterprise-data-ai-20261225/gaming-cohort-retention-attribution/cards.en.html)
> Enterprise product-analytics reference; synthetic player IDs and offline definition checks, not real retention, causal ad effects, cloud performance or marketing authority. Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Name retention before real-time/platform decisions**: active onD7, on/afterD7 through a cutoff and active within7 days differ. Show cohort calendar, activity, identity versions and observation cutoff.
- **One synthetic cohort:**p1 onD7 gives1/4=25%;p1/p2/p3 onD7–D10 gives3/4=75%. Definitions, not performance, explain the difference. Duplicate deliveries/outside players do not enlarge the numerator.
- **Immature, empty or incompletely declared cohorts HOLD**: empty denominator is not0%/100%, and watermarks do not certify all channels arrived. [G8]
- **Align identity/event/calendar contracts on all five platforms**: exact/approximate counts differ and daily scalar counts are not cohort membership. Label methods/versions, not invented precision rankings. [G1–G7]
- **Attribution is descriptive unless separately evidenced**: touch assignment, consent and windows differ from causal lift. Retention differences do not authorize activation or prove ad incrementality.

## 🎯 Customer and architect Q&A

### Q1: Why clarify D7 retention instead of immediately generating SQL?

Fix registration/install/first-play cohort, account/device/approved player identity, D0 calendar/timezone, active event, exactD7 versus rolling, cutoff and late corrections. Seven-day language must not silently switch definitions. Read-only Data Agents do not replace approved metrics/scope. [G9]

### Q2: How should real-time and mature cohort reporting be separated?

Bronze retains event_id/business time/player keys/versions; silver deduplicates approved identity/activity/test-traffic and late corrections; gold fixes cohort/metric versions. Real-time dashboards show provisional observations; mature reports show cutoff/completeness/correction versions. Ad touches, attribution costs and causal experiments are separate contracts. Identity/consent/metric/access/audit/budget policies are not inferred from events.

### Q3: How do the synthetic25% and75% arise?

Cohortp1–p4 hasp1 activeD7, p2 D8, p3 D9, p4 never. Duplicatee1 does not add a player;p5 is outside the cohort. ExactD7 retains1;on/afterD7 through observedD10 retains3. The function consumes supplied relative days/active/completeness; it resolves no real timezone/identity or ad effects. Rolling throughD10 is not an unlimited future-lifetime claim.

### Q4: How do exact, approximate and daily active counts differ?

COUNT DISTINCT deduplicates approved players;COUNT(*) counts events; adding daily distinct scalars repeats players across days. [G1][G3] KQLdcount and native approximate functions have different contracts—not interchangeable precision or states. [G2][G4–G7] Approximation may suit trends if approved; mergeable states require their native interfaces, not summing estimates or pretending they are identity sets. No HLL implementation or cross-engine sketch conversion here.

### Q5: Why doesn't higher channel retention prove better advertising?

Review touch assignment, attribution windows, consent, comparable cohorts and missing data. Selection, regions/devices/app versions and concurrent promotions can confound differences. Causal claims need separately approved experiments/comparisons and evidence review. This study has no ad data/experiment, selects no winner and authorizes no spend/activation.

### Q6: When are streams justified, and how should TCO/PoCs be defined?

Minute-scale operations can use streams, but D7 cohorts must mature; faster pipelines cannot observe future behavior. Compare five platforms with the same active/identity/calendar contract and existing skills; test late corrections/access/full-query P95. Include ingestion/retention/identity/consent/stream/batch/query/BI/AI/backfill/support. SyntheticA=3000+180N/B=15000+60N model native/shared template support;100 is arithmetic, not a player/platform threshold.

## 🧭 Architecture, decision tree and sequence

Bronze/silver establish deduplicated deliveries and approved player keys; gold fixes cohort/activity/calendar/cutoff/method versions. Provisional and mature publication differ; retention does not automatically establish attribution causality.

```mermaid
flowchart TD
 A[Gaming SaaS retention attribution] --> B[Fix cohort identity active calendar]
 B --> D{ExactD7 or rolling through cutoff?}
 D -->|Exact| E[exact-day predicate]
 D -->|Rolling| R[on/after target within observed cutoff]
 E --> M{Mature nonempty complete scope?}
 R --> M
 M -->|No/unknown| H[HOLD not0%]
 M -->|Yes| Q[Approved exact/approximate method]
 Q --> V[Same-contract five-platform PoC/TCO]
 V --> P[Descriptive report]
 P --> C{Causal ad claims/activation?}
 C -->|Yes| X[Separate experiment consent approval]
 C -->|No| N[Keep descriptive scope/version]
```

```mermaid
flowchart LR
 E[Game/app events] --> B[Bronze stable IDs]
 B --> S[Silver identities active events corrections]
 S --> C[Fixed cohort metric/calendar versions]
 C --> Q[Explicit exact/approx query]
 Q --> M[Cutoff maturity completeness]
 M --> R[Versioned descriptive retention]
 A[Ad touch attribution rules] --> D[Separate attribution dataset]
 D --> V[Noncausal unless separate experiment]
 R --> V
 P[Identity consent access audit budgets] -.-> S
 P -.-> R
```

```mermaid
sequenceDiagram
 participant E as Game/app events
 participant D as Data platform
 participant B as Analyst
 E->>D: Stable event/player and business-time declarations
 D->>D: Deduplicate approved identity mapping
 D->>D: Fix cohort activity calendar method cutoff
 B->>D: Explicit exact-day or rolling request
 D-->>B: Count denominator version cutoff or HOLD
 Note over B,D: Faster streams do not observe future retention or prove causality
```

![Gaming/SaaS: events to five cohort paths](enterprise-data-ai-20261225/gaming-cohort-retention-attribution/architecture.en.svg)

**Unique events are not unique players; exact-day and rolling differ; daily scalar distinct counts are not additive; maturity/access and causality need separate evidence.**

## 📊 Platform and architecture decision matrix

| Platform | Asset fit | Events/metrics path | Method/access boundary | Acceptance | TCO ownership |
| --- | --- | --- | --- | --- | --- |
| Fabric [G1][G2][G9] | Power BI OneLake Eventhouse | Clean events/fixed cohort semantics | Exact-count preview vs estimate; source user rights | Calendar/maturity/dedup/late/full P95 | Events/storage/query/BI/AI/support |
| Databricks [G3][G4] | Delta engineering/ML | Lakeflow/SQL cohort metrics | Exact vs approximate; UC scope | Identity/active/cutoff/method labels | Streams/jobs/SQL/BI/AI/backfill |
| Snowflake [G5] | Warehouse events/SQL | Clean events/SQL cohorts | Exact vs HLL scalar/state; roles | Duplicates/windows/states/versions | Ingestion/warehouse/storage/BI/support |
| BigQuery [G6][G8] | Google events/analytics | Dataflow/BigQuery gold | Approx aggregate not stored sketch; access | Watermarks/late/cutoff/definitions | Workers/query or slots/BI/support |
| AWS [G7] | AWS events/Redshift | Archive/query/gold cohorts | Native exact/approx contracts; identity separate | Function PoC/maturity/dedup/late | Streams/storage/query/Quick/support |

Not a distinct-accuracy leaderboard. Align business scope first; similar names/scalars/algorithms do not prove engine equivalence or causality.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N metric/cohort templates; native supportA=3000+180N, shared-app supportB=15000+60N. Not player counts, query quotes or measured team efficiency.

`A = 3000 + volume × 180; B = 15000 + volume × 60`

| Metric/cohort templates N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 4,800 | 15,600 |
| 100 | 21,000 | 21,000 |
| 300 | 57,000 | 33,000 |

Synthetic support-budget crossover: **100** metric/cohort templates. 100 is teaching arithmetic, not users/events/concurrency or a real-time platform threshold.

Only synthetic cohort declarations run; no cloudSQL/Agent, real identity/completeness, ad experiments, approximate-accuracy or cloud-performance tests.


## 🛠️ Presales and production checklist

- [ ] Define registration/install/first-play cohort and identity
- [ ] Fix activity/calendar/timezone rules
- [ ] Name exactD7 and rolling cutoff separately
- [ ] Deduplicate events without counting them as players
- [ ] HOLD immature/empty/unknown completeness
- [ ] Label exact/approx/state methods and versions
- [ ] Never add daily distinct scalars as cohort membership
- [ ] Trace late corrections/backfill publication versions
- [ ] Review attribution/consent/causal experiments separately
- [ ] Quote identical-contract query/streams/BI/AI/support

### Daily capability radar (verified vs unverified)

No verified December 25/26 launch. Current KQLcount_distinct retains preview labeling, dcount estimates; BigQuery approximate aggregates do not return stored sketches, and other native functions differ. [G1–G7] These are method boundaries, not same-day retention/performance breakthroughs.

### Sources / 来源

- **[G1] [Fabric KQL count_distinct](https://learn.microsoft.com/en-us/kusto/query/count-distinct-aggregation-function)** — Official page fetched: distinct counts, preview label and limits; exact query syntax does not certify player identity, cohort semantics or source completeness.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[G2] [KQL dcount](https://learn.microsoft.com/en-us/kusto/query/dcount-aggregation-function)** — Official page fetched: estimated cardinality, input/order/accuracy behavior differs from exact counts. No provider accuracy benchmark executed here.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[G3] [Databricks count](https://docs.databricks.com/aws/en/sql/language-manual/functions/count)** — Official page fetched: DISTINCT/non-NULL semantics; not equivalent to counting events or adding daily active counts.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[G4] [Databricks approximate count](https://docs.databricks.com/aws/en/sql/language-manual/functions/approx_count_distinct)** — Official page fetched: approximate distinct and configurable relativeSD; no guarantee of exact cohort denominators or parity across engines.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[G5] [Snowflake approximate count](https://docs.snowflake.com/en/sql-reference/functions/approx_count_distinct)** — Official page fetched: deterministic approximate cardinality and related accumulate/combine/estimate interfaces; scalar estimates are not mergeable identity sets.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[G6] [BigQuery approximate aggregate functions](https://cloud.google.com/bigquery/docs/reference/standard-sql/approximate_aggregate_functions)** — Official page fetched after correcting an initial404: approximate aggregates differ from exact COUNT DISTINCT and stored mergeable sketches; no fabricated uncertainty or platform ranking.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[G7] [Amazon Redshift COUNT](https://docs.aws.amazon.com/redshift/latest/dg/r_COUNT.html)** — Official function page fetched after search correction: exact DISTINCT and APPROXIMATE COUNT DISTINCT differ. A previous guessed URL redirected to the generic guide and was not accepted; vendor example latency is not used as our measurement.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[G8] [Dataflow streaming windows](https://cloud.google.com/dataflow/docs/concepts/streaming-pipelines)** — Official page fetched: event times/windows/watermarks/late arrivals; technical close does not certify full player-event collection.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[G9] [Fabric Data Agent concepts](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Official page fetched: governed read-only questions; prompt intent does not replace approved metric definition, language support or effective source access.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> Gaming/SaaS product/data architecture. Synthetic declaration checks are not real retention/marketing outcomes; business/identity/privacy review required. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
