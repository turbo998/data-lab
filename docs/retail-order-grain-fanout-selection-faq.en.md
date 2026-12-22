# Retail analytics FAQ: why do two $100 orders become $300 after joining campaign touches?

> [中文](retail-order-grain-fanout-selection-faq.md) · [H5](enterprise-data-ai-20261222/retail-order-grain-fanout/workbench.en.html) · [7-Card](enterprise-data-ai-20261222/retail-order-grain-fanout/cards.en.html)
> Synthetic orders/touches and local integer-cent arithmetic; no cloud SQL, inference, real authorization or marketing attribution. Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Grain before chat**: order values and touch events have different grains. The fixture has a $200 baseline, a $300 naive join and a $100 incorrect SUM(DISTINCT amount).
- **Choose A for exploration**: retain separate facts and reviewed, separately aggregated queries when metrics are not yet stable.
- **Choose B for reusable metrics**: publish reconciled Gold or native metrics for repeated BI/agent consumption; fix currency, time and audience contracts.
- **Fabric Ontology supplies context, not execution**: this integration is Preview; underlying SQL/KQL/DAX sources execute under requester rights. [P1][P2]
- **Five platforms have different duties**: Databricks supports versioned one-to-many aggregation; Snowflake validates semantics; BigQuery/Redshift keys do not enforce loaded integrity. [P3–P6]
- **Synthetic crossover is 300 thousand/month**: A=3000+30N and B=9000+10N. At N50 costs are 4500/9500; at N1000 they are 33000/19000. Not vendor prices or capacity limits.

## 🎯 Customer and architect Q&A

### Q1: Why discuss grain for a simple sales question?

An order can have multiple lines, campaign touches and refund installments. Joining all facts before SUM repeats order money. Two $100 orders, with two touches for the first, produce three LEFT JOIN rows totaling $300 although the order baseline is $200. Preserve signed adjustments, approved recognition time and separate currencies; never add currencies without a reviewed conversion.

### Q2: Does DISTINCT fix it?

COUNT(DISTINCT order_id) fixes only a count. SUM(DISTINCT amount) merges two legitimate equal-valued orders, producing $100 here. Validate tenant/order keys and aggregate each fact at its intended grain; use an existence filter for campaign membership when appropriate. The local exercise rejects duplicate orders, orphan/cross-tenant touches and unknown money.

### Q3: Why don't campaign groups add to the store total?

Campaign A and B both contain the first $100 order; the unassigned order contributes another $100. Their overlapping membership rows sum to $300 but are not additive revenue. Attribution needs a separately approved exclusive assignment or weighting, time window, refund reversal and residual bucket. Conserved weights alone do not prove causal lift. This study performs neither attribution nor activation.

### Q4: Will Fabric Data Agent and IQ guarantee the correct result?

No. Ontology context is Preview and is not the execution endpoint; sources execute generated SQL/KQL/DAX with requester rights. Power BI source context support has additional limitations. Inspect run steps, generated queries, rights and data watermarks. The documented ten-minute Ontology context refresh is not order replication latency or a universal query cache. [P2] Review Power BI bridge/filter designs rather than enabling bidirectional filtering everywhere. [P1]

### Q5: Can Databricks one-to-many replace Gold?

It can simplify some cross-grain measures, not remove business modeling. one_to_many requires Runtime 18.1+ and YAML1.1; sibling facts aggregate separately before blending. Nested expansion may still require distinct business keys. Default many_to_one and first-match handling are not data repair. rely.at_most_one_match is not runtime validated and false assertions can return incorrect measures. Decide materialization from reuse, audit and measured workload. [P3]

### Q6: What remains for Snowflake, GCP and AWS?

Snowflake semantic views validate relationship/expression grain, not your attribution policy or actual business key quality. [P4] BigQuery and Redshift do not enforce PK/FK integrity; invalid assertions can yield incorrect optimized results, so ETL must maintain them. [P5][P6] BigQuery recommends reducing data before joins, while a CTE does not guarantee materialization/reuse; inspect plans. [P7] Keep ingestion, semantic and application rights as distinct responsibilities.

### Q7: How compare TCO and performance fairly?

Freeze the same order/touch/refund cutoff, currencies, store rights, question cohort and concurrency. Check values, grain, denial behavior, scanned/compute usage and end-to-end P95. A is reviewed on-demand querying; B is reusable precomputation/governed metrics, not vendor labels. N means thousand approved matched questions/month. Include refresh, storage, engineering, governance, licensing, AI, network and rollback. This workbench only recalculates assumptions and reports no native accuracy, SLA or savings commitment.

## 🧭 Architecture, decision tree and sequence

Separate order/touch grains, validate tenant keys and currencies in Silver, and publish additive net sales or explicitly overlapping membership in Gold; agents consume approved semantics.

```mermaid
flowchart TD
 A[Retail sales and campaign questions] --> B{Approved grain/currency?}
 B -->|No| C[Define keys/refunds/time/rates]
 B -->|Yes| D{Stable high-reuse metrics?}
 D -->|No| E[A Separately aggregated reviewed queries]
 D -->|Yes| F[B Governed Gold/native metrics]
 E --> G[Matched data/identity/cutoff reconciliation]
 F --> G
 G --> H{Values/rights/load accepted?}
 H -->|No| I[Show differences; withhold release]
 H -->|Yes| J[Owner-reviewed delivery]
```

```mermaid
flowchart LR
 O[Order OLTP] --> B[Bronze orders]
 T[Touch stream] --> C[Bronze touches]
 B --> S[Silver tenant/order/currency checks]
 C --> S
 S --> G[Order-grain Gold sales]
 S --> M[Campaign membership bridge]
 G --> N[Native semantic layer]
 M --> N
 I[Effective caller/store rights] --> N
 N --> A[Data Agent or BI]
 A --> R[Value/grain/watermark]
 R --> H[Separate business decision]
```

```mermaid
sequenceDiagram
 participant U as Store analyst
 participant A as Data Agent
 participant S as Semantic source
 participant G as Gold facts
 U->>A: Net sales in approved store scope
 A->>S: Native query with reviewed join path
 S->>G: Aggregate at contracted grain
 G-->>S: Values/currency/watermark
 S-->>A: Result under effective caller rights
 A-->>U: Answer and membership warning
 Note over U,G: Context does not certify uniqueness or authorize action
```

![Retail orders, touches and metric-grain boundaries](enterprise-data-ai-20261222/retail-order-grain-fanout/architecture.en.svg)

**A valid join, compiled query, key declaration or Ontology relationship does not certify correct money; overlapping campaign memberships are not additive.**

## 📊 Platform and architecture decision matrix

| Platform path | Customer fit | Grain/rights boundary | Engineering/operations | Latency/concurrency/TCO |
| --- | --- | --- | --- | --- |
| Fabric [P1][P2] | Existing Power BI/store metrics | Bridge/filter direction; Ontology Preview not execution | Layered facts, semantic revisions, RLS/source queries | Capacity/refresh/AI/licenses; matched P95/load pending |
| Databricks [P3] | UC Gold and engineering/AI | Versioned one_to_many; rely not validated | Fact branches, key quality, UC rights/regressions | Jobs/SQL/governance labor; native load pending |
| Snowflake [P4] | Existing warehouse/semantic views | Declaration/expression validation is not data certification | Keys, relationships, metrics and access policies | Warehouse/services/refresh; matched P95 pending |
| GCP BigQuery [P5][P7] | BigQuery facts and elastic SQL | Unenforced keys; aggregation/partitioning separate | Quality, scan plans, metric context and IAM | Bytes/slots+AI/labor; scan/load measurements needed |
| AWS Redshift [P6] | AWS lakehouse and BI teams | Informational PK/FK/unique; NOT NULL differs | ETL integrity, aggregate views, IAM/application | Compute/storage/BI/AI/ETL; no compute equivalence |

Architectural duties and customer fit, not vendor scores. Gold is a data-product responsibility and need not imply another physical copy; materialization depends on sources, refresh and load.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month only: A reviewed on-demand queries; B reusable Gold/metrics. N=thousand approved matched questions/month. Fixed budgets assume planned engineering/licenses/refresh; variable budgets assume compute/model/network. Real quotes remain unknown, not zero.

`A = 3000 + volume × 30; B = 9000 + volume × 10`

| Thousand matched questions/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 4,500 | 9,500 |
| 300 | 12,000 | 12,000 |
| 1,000 | 33,000 | 19,000 |

Synthetic steady-state crossover: **300** thousand approved questions/month. N300 follows these assumptions only; it is not a capacity limit or vendor performance inflection. Recalculate for growth, data and refresh policy.

order-grain.cjs checks only explicit synthetic integer-cent cases. No native cloud SQL, rights, concurrency, latency or model accuracy was executed; missing measurements remain null.


## 🛠️ Presales and production checklist

- [ ] Define order/line/touch/refund grains and composite keys
- [ ] Validate dimension uniqueness, orphans and late corrections
- [ ] Never deduplicate transactions by monetary value
- [ ] Separate overlapping membership from exclusive allocation
- [ ] Keep currencies and approved tenant/store scopes separate
- [ ] Record native semantic/query/context revisions
- [ ] Test matched values, denials, P95, load and refresh
- [ ] Keep unknown quotes unknown and business approval separate

### Daily capability radar (verified vs unverified)

Official pages checked 2026-12-22: Fabric's December 10 Ontology context page explicitly retains Preview, source-native SQL/KQL/DAX execution and ten-minute context retrieval. Databricks joins now document one_to_many independent aggregation and unvalidated rely assertions. These are capabilities to validate, not claims of a same-day launch or enabled tenant feature. [P2][P3]

### Sources / 来源

- **[P1] [Power BI many-to-many relationship guidance](https://learn.microsoft.com/en-us/power-bi/guidance/relationships-many-to-many)** — Bridges, filter propagation and non-additive membership totals; direct fact-to-fact relationships are generally not recommended. Not a blanket instruction to enable bidirectional filters.; accessed 2026-12-22.
- **[P2] [Fabric data agent Ontology context](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-ontology-sources)** — Preview context integration; the underlying SQL/KQL/DAX source executes under requester permissions. Power BI supplemental context limits and the documented 10-minute context refresh are separate from data refresh.; accessed 2026-12-22.
- **[P3] [Databricks metric view joins](https://docs.databricks.com/aws/en/uc-semantics/metric-views/joins)** — one_to_many requires Runtime 18.1+ and YAML 1.1. Sibling facts aggregate independently; nested expansion still needs correct measures. rely.at_most_one_match is not validated at runtime.; accessed 2026-12-22.
- **[P4] [Snowflake semantic view validation](https://docs.snowflake.com/en/user-guide/views-semantic/validation-rules)** — Relationship and expression-grain validation; valid declarations do not certify loaded business key uniqueness or attribution policy.; accessed 2026-12-22.
- **[P5] [BigQuery primary and foreign keys](https://docs.cloud.google.com/bigquery/docs/primary-foreign-keys)** — Keys are not enforced. Violated assertions can produce incorrect optimized results.; accessed 2026-12-22.
- **[P6] [Amazon Redshift table constraints](https://docs.aws.amazon.com/redshift/latest/dg/t_Defining_constraints.html)** — Primary/foreign/unique constraints are informational planning hints; NOT NULL is enforced. ETL/application must maintain integrity.; accessed 2026-12-22.
- **[P7] [BigQuery query computation practices](https://docs.cloud.google.com/bigquery/docs/best-practices-performance-compute)** — Reduce input before joins and inspect execution plans. CTEs do not guarantee materialization or reuse.; accessed 2026-12-22.

> Public-source architecture synthesis and local synthetic arithmetic; not a model benchmark, cloud reproduction, accounting certification or production approval. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
