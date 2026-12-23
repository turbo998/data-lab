# SaaS onboarding funnel FAQ: all three event types can exist without completing signup-to-first-query in order

> [中文](saas-onboarding-funnel-order-selection-faq.md) · [H5](enterprise-data-ai-20261223/saas-onboarding-funnel-order/workbench.en.html) · [7-Card](enterprise-data-ai-20261223/saas-onboarding-funnel-order/cards.en.html)
> Public official sources, hand-authored single-subject traces and synthetic budgets. No native row patterns, KQL plugin, stream service or model execution; no actual conversion, causal uplift, outreach approval or vendor performance. Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Define the funnel before drawing three bars**: signupA→workspaceB→first-queryC needs subject/tenant, first-entry anchor, total deadline, intervening-event policy, tie-order evidence and counting grain.
- **Choose A, reviewed native queries in the existing platform**, for a few funnels and periodic operational review. KQL and row-pattern contracts differ; three independent counts are not a path. [F1–F5]
- **Choose B, a shared versioned calculation/publication service**, for multiple consumers, versions and replay. Batch or incremental operation still requires separate freshness/late-data/coverage acceptance, not an assumed streaming SLA.
- **Synthetic counterexample**: C then B then A contains every type but only one step in the path anchored at A. It is not completion.
- **Keep missing order unknown**: tied A/B events without a reviewed source sequence are not ordered by event-ID spelling. A matched path is neither a complete conversion rate nor causal evidence.

## 🎯 Customer and architect Q&A

### Q1: Why not divide independent signup, workspace and query counts?

Those sets can contain different subjects, windows or event order. Even one subject's C/B/A trace proves presence, not A→B→C. Scope tenant/subject, order by declared time and legitimate sequence evidence, construct paths, then apply the metric's user/account/session grain. Native MATCH_RECOGNIZE rows are not business users: one subject can have multiple matches and one match can emit multiple rows. [F2–F5]

### Q2: Who defines the first entry, repeated signups and 120-minute window?

Product and data owners version that policy. This demo anchors on the first supplied signup, allows intervening events and requires workspace then first_query within 120 minutes total from that anchor, including the deadline. Later signups do not restart it. That is an explicit teaching contract, not every vendor default. Per-entry, session-restart or per-step windows need another metric version and native regression acceptance.

### Q3: Can the five native paths just swap table names?

No. Fabric KQL funnel_sequence_completion uses bins, IDs and periods measured from the first step, returning stage dcount; the single-subject demo is not that aggregate output. [F1] Databricks currently documents Beta/Runtime 19+ and only SKIP PAST LAST ROW for this release. [F2] Snowflake offers different output/skip modes and warns about broad backtracking cost. [F3] BigQuery explicitly permits arbitrary ordering when ORDER BY expressions tie. [F4] The AWS evidence is Athena engine 3, not every lakehouse engine. [F5]

### Q4: Can event-ID sorting resolve events at the same millisecond?

A reproducible sort is not necessarily business order. Use order_key only when its source sequence is reviewed and applicable to this subject trace; otherwise return ordering_unknown. Clock skew, cross-device stitching, duplicate event IDs, identity changes and late revisions need separate evidence. This demo checks declared key presence/uniqueness, not SDK authenticity, actual clock behavior or real-user identity.

### Q5: Does prefix_only identify churn or authorize an automated campaign?

No. Source events may be missing, the observation window incomplete or access-filtered; this module has no source watermark/completeness certification. It reports only the supplied trace under this contract, not a churn label or causal result. Outreach needs consent, eligibility and independent approval; every output keeps marketing_action_authorized=false. A before/after funnel is not a controlled experiment proving uplift.

### Q6: What should selection, PoC and budget compare?

Start with a reviewed query where governed events already live. Consider a shared service for multiple consumers/versions and recurrent revisions. Test reverse order, repeated entry, tied timestamps, noise, deadline+1 ms, exact deadline, identity/tenant conflicts and late data against approved reference cases. Separately accept coverage, denominator/window maturity, actual engine/version and end-to-end P95. Synthetic A=2000+3N and B=8000+N intersect at 3000 tenant-funnel windows, not a price, performance threshold or approval to build a service.

## 🧭 Architecture, decision tree and sequence

Bronze preserves source-order evidence; the control plane versions subject/window/funnel policy. Silver runs reviewed native path logic. Gold publishes metrics with denominators and watermarks; agents explain rather than trigger campaigns.

```mermaid
flowchart TD
 A[SaaS signup-to-first-query funnel] --> B{Few funnels and periodic review?}
 B -->|Yes| C[Reviewed queries in existing engine]
 B -->|Multiple consumers/versions/replay| D[Shared versioned calculation/publication]
 C --> E[Subject order anchor total window skip and output]
 D --> E
 E --> F{Order and source-scope evidence known?}
 F -->|No| G[Unknown/conflict/pending coverage; not automatic failure]
 F -->|Yes| H[Independent denominator/publication review]
 H --> I[Versioned BI/agent metrics; no automatic campaign]
```

```mermaid
flowchart LR
 E[Authorized product events] --> B[Bronze event UTC and source order]
 C[Control plane: subject identity funnel version and window] --> S[Silver scoped ordered traces]
 B --> S
 S --> U[Unknown-order/duplicate/late revision queue]
 S --> P[Native KQL or row-pattern query]
 P --> R[Review matched subjects denominator and coverage]
 U --> R
 R --> G[Gold approved metric plus version and watermark]
 G --> A[Embedded BI and data agent]
 A --> X[Separate consent and action service if ever required]
```

```mermaid
sequenceDiagram
 participant E as Product telemetry
 participant P as Funnel calculation
 participant R as Metric reviewer
 participant A as BI or data agent
 E->>P: Scoped trace with source-order evidence
 P->>P: Pin first entry, order, total window and metric version
 P-->>R: Matched path or explicit prefix/unknown/contract hold
 R->>R: Verify denominator, coverage and publication scope
 R-->>A: Approved versioned metric or pending evidence
 Note over E,A: Observed path is not a causal effect or outreach approval
```

![Funnel event presence, path completion and action are separate](enterprise-data-ai-20261223/saas-onboarding-funnel-order/architecture.en.svg)

**Presence is not ordered completion, matches are not users and a partial trace is not a full conversion rate. Analytics neither authorizes outreach nor proves causal uplift.**

## 📊 Platform and architecture decision matrix

| Platform/path | Customer fit | Order/window/output boundary | Operations/ecosystem | Cost/performance to validate |
| --- | --- | --- | --- | --- |
| Fabric Eventhouse KQL [F1] | Existing events and Power BI operations | Plugin bin/period/ID/stage-dcount contract | Retain order/metric revisions; not T-SQL semantics | Capacity/scans/recompute/review; no native PoC |
| Databricks [F2] | Unity Catalog events and SQL teams | Current Beta/Runtime 19+; limited skip policy | Accept actual SQL/runtime/preview configuration | SQL/jobs/sort/replay; no measured ranking |
| Snowflake [F3] | Warehouse/Cortex operations | Separate rows-per-match, skip and patterns | Constrain patterns/windows; monitor backtracking | Warehouse/pattern complexity/rebuild/governance |
| Google BigQuery [F4] | BigQuery events and embedded apps | Tied ORDER BY may be arbitrary; legitimate tie evidence | Pin subject partitions and metric contract | Scans/slots/sort/replay; search-excerpt scope |
| AWS S3 + Athena 3 [F5] | S3 events with Athena queries | Engine 3 row patterns, not every AWS engine | Retain workgroup/engine/SQL contract | Scans/sort/partitions/replay/governance |

No shared SQL/output schema is assumed. Align the business contract, then translate native semantics. This study supplies neither production-native queries nor a streaming SLA.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N tenant-funnel calculation windows. A native-query maintenance budget 2000+3N; B shared versioned-service budget 8000+N. Not service prices or assumed conversion uplift; streaming sources, late state, migration and full approval costs need separate validation.

`A = 2000 + volume × 3; B = 8000 + volume × 1`

| Tenant-funnel windows/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 2,300 | 8,100 |
| 3,000 | 11,000 | 11,000 |
| 12,000 | 38,000 | 20,000 |

Synthetic governance-budget crossover: **3,000** tenant-funnel windows/month. 3000 only equates these teaching budgets; it is not concurrency, throughput or a service-building recommendation.

onboarding-funnel.cjs checks one synthetic subject, first-entry anchoring, intervening-event A→B→C and an inclusive total deadline. It is not MATCH_RECOGNIZE, a population conversion-rate calculation, source/order authentication or outreach action. No KQL, native SQL, Zerobus or model was executed.


## 🛠️ Presales and production checklist

- [ ] Define subject, eligibility, first entry and event meanings
- [ ] Pin tenant/identity/funnel versions and watermark
- [ ] Define contiguity and total versus per-step window
- [ ] Resolve ties only with reviewed source evidence
- [ ] Accept native skip/rows-per-match; matches are not users
- [ ] Handle duplicate/late/missing/immature observations explicitly
- [ ] Review subject denominator and stage sets, not independent counts
- [ ] Run native cases and measure actual P95/cost separately
- [ ] Separate causal experiments, consent and action approval

### Daily capability radar (verified vs unverified)

First-party shift tracking: Databricks Dec 23 Zerobus persistent streams are Beta with staged rollout; scoped delivery semantics do not replace funnel subject/order/window policy. [F6] Current MATCH_RECOGNIZE documentation separately states Beta/Runtime 19+ and skip limitations. [F2] Keep these capability lines separate; no customer deployment or native compatibility is claimed.

### Sources / 来源

- **[F1] [Fabric Kusto funnel_sequence_completion](https://learn.microsoft.com/en-us/kusto/query/funnel-sequence-completion-plugin?view=microsoft-fabric)** — Official page fetched; explicitly applies to Fabric. Bins, sequence periods measured from the first step, ID scope and returned dcount have a native contract; this demo does not reproduce the plugin.; accessed 2026-12-24.
- **[F2] [Databricks MATCH_RECOGNIZE](https://docs.databricks.com/aws/en/sql/language-manual/sql-ref-syntax-qry-select-match-recognize)** — Official page fetched. Currently Beta; Runtime19+ is listed. This release supports SKIP PAST LAST ROW only; PARTITION BY and result modes need native validation.; accessed 2026-12-24.
- **[F3] [Snowflake MATCH_RECOGNIZE](https://docs.snowflake.com/en/sql-reference/constructs/match_recognize)** — Official page fetched. Defines partition/order/pattern/skip/output modes; one row per match is not one business user. Broad backtracking patterns can increase computation cost.; accessed 2026-12-24.
- **[F4] [BigQuery MATCH_RECOGNIZE query syntax](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/query-syntax)** — Official search excerpts verified. ORDER BY controls pattern order; tied expressions may be ordered arbitrarily. No direct Google-page fetch or native SQL PoC is claimed.; accessed 2026-12-24.
- **[F5] [Athena engine version3 row patterns](https://docs.aws.amazon.com/athena/latest/ug/engine-versions-reference-0003.html)** — Official page fetched. Documents MATCH_RECOGNIZE under query syntax enhancements. This is Athena engine3, not every AWS lakehouse engine.; accessed 2026-12-24.
- **[F6] [Databricks December2026 product releases](https://docs.databricks.com/aws/en/release-notes/product/2026/december)** — Official page fetched. Dec23 Zerobus persistent streams Beta and staged rollout are delivery/availability facts, not a customer's funnel-order or conversion-rate acceptance receipt.; accessed 2026-12-24.

> SaaS onboarding-path/platform reference design. Synthetic non-personal traces; AI-assisted synthesis requiring product/data review, not a model evaluation, real conversion rate or outreach permit. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
