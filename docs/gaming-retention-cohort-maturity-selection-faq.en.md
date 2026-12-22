# Gaming and SaaS retention FAQ: why is an unfinished D7 observation not 0% retention?

> [中文](gaming-retention-cohort-maturity-selection-faq.md) · [H5](enterprise-data-ai-20261222/gaming-retention-cohort-maturity/workbench.en.html) · [7-Card](enterprise-data-ai-20261222/gaming-retention-cohort-maturity/cards.en.html)
> Synthetic cohorts/windows only; no real player identities, causal growth claims, inference or native cloud retention queries. Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Name the metric**: return on calendar day N, a rolling elapsed-time window and any return by day N are different contracts.
- **Immature is not zero**: unfinished target days or incomplete ingestion require not-mature/unknown states; known zero needs complete observation.
- **Synthetic D1 example**: 20 unique qualifying returners among 100 eligible new users is 20% after the full D1 day; unfinished D7 has no rate, not a 0% drop.
- **Choose A for an existing metric stack**: publish tested cohort/maturity measures in Fabric/Power BI or the current warehouse rather than expecting functions or agents to define them.
- **Choose B for event-scale/revision-heavy reuse**: assess precomputed cohorts and late corrections. For migration, preserve portable business contracts and synthetic acceptance cases first.
- **Match identity, calendar and completeness**: DAU, rolling activity, cohort retention and NRR are not interchangeable.

## 🎯 Customer and architect Q&A

### Q1: What exactly does D1 or D7 mean?

Define the new-user event, return event, cross-device identity, test/bot exclusions, tenant and region. Registration, first login, first purchase and reactivation differ. Calendar D1 is the next business day; rolling 24 hours and any return by D7 are other definitions. Version the name, numerator, denominator, calendar and rules together.

### Q2: Why should recent D7 cohorts be blank rather than zero?

The target day may not have ended or its ingestion watermark may be incomplete. Show not-mature, pending-backfill or unknown, and separate mature-cohort denominators from all new users. Zero requires a fully observed eligible cohort and return contract. Match observation maturity before comparing releases or features.

### Q3: Why can timezone changes alter D1?

A23:55 signup followed by 00:05 activity crosses a local date after only 10 minutes. Preserve UTC instants and derive business dates under a fixed product/user-zone and daylight-saving policy. BigQuery DATE(timestamp,zone) differs from default UTC and TIMESTAMP DAY is 24 hours. Snowflake/Redshift DATEDIFF counts selected boundaries rather than universally completed elapsed days. [P5–P8] Databricks NTZ conversion and omitted session-zone assumptions also require type-specific tests. [P3]

### Q4: What do native windows and agents simplify?

Power BI can expose approved cohort/numerator/denominator/maturity measures for Fabric agents. DATESBETWEEN includes both endpoint dates, not a half-open timestamp interval; DAX-generation GA differs from configuration/templates Preview. [P1][P2] Databricks window anchor/inclusive rules matter and rolling active users are not fixed-acquisition retention. [P4] Snowflake, BigQuery and Redshift likewise need qualified cohorts, deduplicated activity and complete calendars before semantic/SQL consumption.

### Q5: How handle late activity and corrected identities?

Retain event and recorded time, stable event keys, identity/cohort/rule revisions and explicit republication windows. Late registration history can change whether a user was genuinely new; do not silently rewrite denominators. Preserve published versus corrected results and explain changes. Replay does not authorize outreach. Synthetic counts here do not create individual profiles, churn predictions or causal growth conclusions.

### Q6: When precompute or migrate, and what belongs in TCO?

If the current stack returns matched-identity/cohort/maturity answers reliably, improve semantics before changing clouds. High reuse, event volume and revisions can justify dedicated cohorts. Synthetic A2000+8N and B6500+3N use thousand matched queries and cross at N900. Include event retention/deduplication, identity governance, recomputation, calendars, semantics/licenses/privacy and operations. Test values, denials, completeness and P95, not merely one SQL statement.

## 🧭 Architecture, decision tree and sequence

Preserve signup/activity evidence, deduplicate scoped identity and calendars in Silver, and publish cohorts, return sets and maturity/watermarks together in Gold.

```mermaid
flowchart TD
 A[Retention question] --> B[Define cohort/return/identity/calendar]
 B --> C{Target day and data watermark complete?}
 C -->|No| D[Not mature or unknown; not zero]
 C -->|Yes| E[Unique qualifying returns/eligible cohort]
 E --> F{High reuse/correction load?}
 F -->|No| G[A Reviewed in-place cohort queries]
 F -->|Yes| H[B Versioned cohort product]
 G --> I[Matched maturity/rights acceptance]
 H --> I
 I --> J[Owner review; no automatic outreach]
```

```mermaid
flowchart LR
 R[Registration events] --> B[Bronze event/known time]
 A[Activity events] --> B
 B --> S[Silver tenant/identity/event dedup]
 C[Timezone/calendar/rule contract] --> S
 S --> G[Gold cohorts/return sets]
 W[Completeness watermark] --> M[Maturity evidence]
 M --> G
 G --> N[Native semantic measures]
 I[Current audience rights] --> N
 N --> Q[BI/Data Agent with revisions/maturity]
```

```mermaid
sequenceDiagram
 participant U as Product analyst
 participant A as Agent/BI
 participant G as Cohort Gold
 participant W as Completeness evidence
 U->>A: D7 under named cohort/calendar
 A->>G: Cohort and rule revision
 G->>W: Full target day complete?
 alt Immature or incomplete
 W-->>A: Not-mature/unknown
 else Complete
 G-->>A: Unique returns/eligible users/watermark
 end
 A-->>U: Rate or unavailable state; no invented zero
```

![Gaming/SaaS cohorts and observation maturity](enterprise-data-ai-20261222/gaming-retention-cohort-maturity/architecture.en.svg)

**Incomplete observation is not zero; crossing midnight is not 24 hours, and rolling activity, fixed-cohort and revenue retention need distinct names.**

## 📊 Platform and architecture decision matrix

| Platform path | Customer fit | Calendar/cohort boundary | Engineering/governance | Latency/concurrency/TCO |
| --- | --- | --- | --- | --- |
| Fabric/Power BI [P1][P2] | DAX/product metrics/agents | Inclusive dates; agents do not certify maturity | Explicit cohorts/returns/watermarks/source rights | Refresh/capacity/licenses/AI/revisions; matched maturity |
| Databricks [P3][P4] | Event-scale UC/recomputations | NTZ/session zones and window anchors | Identity/dedup/late revisions/metric views | Pipelines/history/SQL/governance; P95 pending |
| Snowflake [P5] | Existing warehouse/Cortex | DATEDIFF boundaries are not elapsed-day policy | Cohort Gold/calendar/rule revisions/rights | Warehouse/precompute/history/corrections; load tests |
| GCP BigQuery [P6][P7] | Events and elastic SQL | DATE(zone) versus 24-hour TIMESTAMP days | Dedup/partitioned cohorts/maturity/context | Scans/slots/ingestion/recompute/governance |
| AWS Redshift [P8] | AWS warehouse/product BI | Boundary counts and midnight defaults | Event keys/calendar/cohorts/audiences/revisions | Compute/history/BI/backfill/on-call; matched scope |

Business contracts and native time tools, not growth or platform-accuracy rankings. Improve the existing stack before building five duplicate implementations.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: A on-demand cohort queries, B dedicated cohorts; N=thousand matched identity/window/maturity queries. Assumed engineering/governance/compute are not public quotes.

`A = 2000 + volume × 8; B = 6500 + volume × 3`

| Thousand matched retention queries/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 2,800 | 6,800 |
| 900 | 9,200 | 9,200 |
| 3,000 | 26,000 | 15,500 |

Synthetic steady-state crossover: **900** thousand matched retention queries/month. N900 is only the budget intersection, not a player-count, concurrency or mandatory precomputation threshold.

100 users and 20 returns are synthetic explanation, not telemetry or native query results. No cloud, identity-resolution or growth experiment ran; calendars/watermarks/rights/P95 need an approved PoC.


## 🛠️ Presales and production checklist

- [ ] Version cohort/return events and identity
- [ ] Separate day-N, rolling time and cumulative return
- [ ] Preserve UTC and explicit business-zone/DST policy
- [ ] Track maturity separately from ingestion completeness
- [ ] Keep unknown/not-mature/known-zero distinct
- [ ] Version late/dedup/identity corrections and republication
- [ ] Match numerator/denominator/maturity/scope
- [ ] Do not turn descriptive analysis into outreach authority

### Daily capability radar (verified vs unverified)

Current capability tracking: Fabric's semantic-source docs still describe December 2026 Q&A retirement and an indexing-setting transition; verify the actual tenant rather than inventing an enabled replacement. Databricks documents anchor/inclusive/exclusive and version conditions. These are configuration observations, not measured retention gains. [P2][P4]

### Sources / 来源

- **[P1] [DAX DATESBETWEEN](https://learn.microsoft.com/en-us/dax/datesbetween-function-dax)** — Inclusive start/end date filters, date-table coverage and calendar input behavior; not a complete cohort or maturity definition.; accessed 2026-12-23.
- **[P2] [Fabric data-agent semantic sources](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-semantic-model-sources)** — Measures, scope and templates require testing; standard-runtime advanced DAX is GA while configuration/templates have separate Preview scope. Q&A-retirement/indexing setting migration is explicitly noted.; accessed 2026-12-23.
- **[P3] [Databricks convert_timezone](https://docs.databricks.com/aws/en/sql/language-manual/functions/convert_timezone)** — Converts to/from TIMESTAMP_NTZ semantics; omitted source zone uses the session zone. Preserve raw instants and test casts/source-zone assumptions.; accessed 2026-12-23.
- **[P4] [Databricks window metrics](https://docs.databricks.com/aws/en/uc-semantics/metric-views/advanced-techniques)** — Trailing/leading ranges exclude anchor by default; inclusive/exclusive and offsets have specific version/grammar requirements. A rolling active-user measure is not automatically retention.; accessed 2026-12-23.
- **[P5] [Snowflake DATEDIFF](https://docs.snowflake.com/en/sql-reference/functions/datediff)** — Counts requested date/time-part differences rather than complete elapsed units; NULL and session week semantics matter.; accessed 2026-12-23.
- **[P6] [BigQuery DATE and DATE_DIFF](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/date_functions)** — DATE(timestamp, zone) versus default UTC; DATE_DIFF counts boundaries of DATE inputs. Type-dependent behavior and week conventions require explicit contracts.; accessed 2026-12-23.
- **[P7] [BigQuery TIMESTAMP_DIFF](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/timestamp_functions)** — TIMESTAMP DAY is24 HOUR parts; elapsed-time units differ from a local calendar-day cohort. Preserve timezone and timestamp types.; accessed 2026-12-23.
- **[P8] [Amazon Redshift DATEDIFF](https://docs.aws.amazon.com/redshift/latest/dg/r_DATEDIFF_function.html)** — Counts crossed date-part boundaries; date-only input defaults to midnight. SQL availability does not certify ingestion completeness or cohort identity.; accessed 2026-12-23.

> Enterprise gaming/SaaS retention semantics and assumed budgets; no real identities, causal growth, model benchmark or marketing approval. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
