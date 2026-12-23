# Retail TopN FAQ: why can the same top-three question legitimately return three, four or five rows?

> [中文](retail-topn-ties-ranking-policy-selection-faq.md) · [H5](enterprise-data-ai-20261223/retail-topn-ties-ranking-policy/workbench.en.html) · [7-Card](enterprise-data-ai-20261223/retail-topn-ties-ranking-policy/cards.en.html)
> Five synthetic SKUs and engineering budgets; no native SQL, sales, recommendation model or business action. Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Clarify top three**: at most three slots, competition ranks no greater than three, or three distinct metric-value bands are different policies.
- **Synthetic counterexample**: A/B100, C/D90, E80. Stable slots return A/B/C; sales RANK<=3 returns A/B/C/D; DENSE_RANK<=3 returns all five.
- **Choose A for one reviewed report definition**, or B for shared versioned ranking semantics across BI/agents—not a new ranking algorithm.
- **Separate deterministic slots from peers**: a unique key can stabilize ROW_NUMBER but would split sales ties if inserted into the business rank expression. [K1–K6]
- **Complete delivery does not certify ranking scope**: aggregate eligible SKU facts before ranking; permissions, revisions and presentation remain separate.

## 🎯 Customer and architect Q&A

### Q1: Why not immediately implement top products with LIMIT3?

Ask whether the user needs at most three slots, every product in the first competition ranks or the first distinct value bands. Define calendar, net/gross metric, returns, currency, tenant/region and SKU grain. Successful SQL with three rows does not establish correct business interpretation. Expose the policy and clarify ambiguity rather than letting an agent choose a function implicitly.

### Q2: How are the three/four/five-row results checked?

Synthetic A/B100, C/D90, E80 share one unit. Stable sales-desc/SKU-asc positions 1–5 yield A/B/C. Sales-only competition ranks 1/1/3/3/5 return four rows for<=3. Dense ranks 1/1/2/2/3 return five. Local basic sorting checked these definitions, not native cloud queries. Different row counts can all be valid under different explicit policies.

### Q3: Why can adding SKU fix one problem while breaking another?

Exact slots require an approved stable tie-breaker to choose a boundary peer reproducibly. [K1][K2][K6] But adding a unique SKU to RANK/DENSE_RANK changes peer groups that should depend on sales alone. Keep business rank and final display ordering separate; use the approved unique tie-breaker inside the slot policy. Window ordering also does not replace explicit final result ordering.

### Q4: Can one ranking template be copied across all platforms?

Reuse policy, not every syntax/default. Microsoft lists the applicable Fabric SQL paths and query-time row numbers, not persistent product keys. [K1] Databricks warns of nonunique-order nondeterminism. [K2] Snowflake distinguishes gapped/dense ranks. [K3][K4] BigQuery's official indexed guide warns of peer row-number nondeterminism, and Redshift documents omitted/nonunique order. [K5][K6] Validate partitions/nulls/collation/precision/filter/order under the chosen engine. No universal QUALIFY/WITH TIES syntax or native execution is claimed.

### Q5: How do grain, access, NULLs and refresh change the ranking?

Aggregate eligible facts to SKU under approved tenant/region/period/currency/definition before ranking. Avoid ranking line items or join fanout. Unknown sales is not default zero; define its policy. A global ranking followed by app filtering is not necessarily a customer's own TopN. Version returns/restatements/results and retain stable entity keys; row positions are not persistent identity. Deterministic ordering certifies neither fairness nor recommendation quality.

### Q6: How align BI/data-agent explanations and TCO?

Version metric/grain/scope/period, slot/rank/band policy, tie-breaker, NULL and display order. Explain that three bands with ties returned five products instead of silently cutting to three. PoC boundary/all ties, fewer thanN, NULLs, duplicate joins, identity and corrections, then native output/full delivery. Synthetic A=1500+12N versus B=7500+4N intersect at 750 thousand matched requests/month, engineering assumptions—not rates, throughput or a shared-service mandate.

## 🧭 Architecture, decision tree and sequence

Qualify SKU-grain metrics first. Version rank and display policies separately; BI and agents reuse them with stable keys and release revisions rather than persistent row positions.

```mermaid
flowchart TD
 A[Retail top three] --> B[Metric scope SKU grain period revision]
 B --> C{Which policy?}
 C -->|At most three slots| D[Unique approved ROW_NUMBER order]
 C -->|Competition rank<=3| E[Sales-peer RANK]
 C -->|Three distinct bands| F[DENSE_RANK]
 C -->|Unknown| G[Clarify]
 D --> H[Native NULL/filter/display qualification]
 E --> H
 F --> H
 H --> I[Stable keys policy revision and honest row count]
```

```mermaid
flowchart LR
 S[Approved sales facts] --> A[Eligible SKU-grain metric]
 P[Metric scope period revision] --> A
 A --> R[Versioned slot/rank/band policy]
 R --> Q[Selected native query]
 Q --> V[Ties NULL grain and ordering review]
 V --> D[BI result]
 V --> G[Policy-aware agent explanation]
 K[Stable SKU keys/revision] --> D
 K --> G
```

```mermaid
sequenceDiagram
 participant U as User
 participant A as BI/agent
 participant M as Approved metric layer
 participant Q as Native path
 U->>A: Top3 for a defined period
 A->>U: Clarify policy if ambiguous
 A->>M: Effective scope and metric revision
 M-->>A: SKU-grain contract
 A->>Q: Reviewed rank/tie/display policy
 Q-->>A: Supported entities/ranks/result evidence
 A-->>U: Policy-labeled rows and revision
 Note over A,Q: No native query or real sales/model test
```

![Retail TopN: slots, competition ranks and value bands differ](enterprise-data-ai-20261223/retail-topn-ties-ranking-policy/architecture.en.svg)

**Three rows do not prove the right answer. Rank/dense rank differ; unique tie-breakers can alter peers. Row numbers are not business identity or approval.**

## 📊 Platform and architecture decision matrix

| Platform path | Customer fit | Ranking contract | Engineering/governance | TCO/PoC focus |
| --- | --- | --- | --- | --- |
| Fabric SQL [K1] | Warehouse/endpoint/SQL BI | Correct order; temporary rows are not SKU identity | Grain/rank/display/current scope differ | Queries/shared definitions/regression |
| Databricks SQL [K2] | Delta metrics/Genie | Nonunique ROW_NUMBER order is nondeterministic | Slot tie-breaker differs from business peers | SQL/versions/corrections/full delivery |
| Snowflake SQL [K3][K4] | Retail warehouse/Cortex | Gapped RANK versus DENSE_RANK | Approved peers/NULL/types/display | Warehouse/definitions/boundary ties |
| BigQuery [K5] | BigQuery retail metrics | Indexed peer-order nondeterminism | Actual function/order/null/type PoC | Scans/slots/versioning; no native run |
| AWS Redshift [K6] | S3/Redshift retail | Omitted/nonunique order can vary | Qualify partitions/result order per engine | Compute/sort/regression/access/revisions |

Business-policy boundaries, not recommendation/search-model rankings or vendor accuracy. Source facts/current scope precede ranking; transport completeness is separate.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month; N thousand matched requests. A report-specific definitions 1500+12N; B shared versioned semantics 7500+4N. Native query/storage/review/migration are incomplete.

`A = 1500 + volume × 12; B = 7500 + volume × 4`

| Thousand qualified ranking requests/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 1,620 | 7,540 |
| 750 | 10,500 | 10,500 |
| 2,500 | 31,500 | 17,500 |

Synthetic ranking-semantics crossover: **750** thousand matched qualified ranking requests/month. 750 thousand only equates assumptions, not throughput, quality, concurrency or a shared-layer requirement.

The five-SKU3/4/5-row example uses local basic sorting only. No native SQL, sales/access or recommendation model test. The H5 provides policy guidance/budgets, not native ranking.


## 🛠️ Presales and production checklist

- [ ] Define slots versus competition ranks versus distinct bands
- [ ] Fix approved scope/period/currency/metric/SKU grain
- [ ] Prevent duplicate facts from joins/aggregation
- [ ] Use approved unique order for exact slots
- [ ] Do not split business peers accidentally with SKU
- [ ] Define window and final display order separately
- [ ] Test NULL/fewer-thanN/all/boundary ties
- [ ] Return entity keys/revision, not permanent row numbers
- [ ] Share BI/agent policy and explain tie-inclusive counts
- [ ] Separate authority/quality/native performance acceptance

### Daily capability radar (verified vs unverified)

Current contracts: November 2 Microsoft and Databricks explicitly qualify nonunique-order positions; Snowflake/BigQuery/Redshift qualify ties/order. [K1–K6] No same-day new commercial TopN feature is invented or marketed as a model breakthrough.

### Sources / 来源

- **[K1] [Fabric T-SQL ROW_NUMBER](https://learn.microsoft.com/en-us/sql/t-sql/functions/row-number-transact-sql?view=fabric)** — Official applicable-service and ordering sections read. Fabric Warehouse/SQL analytics endpoint/SQL database are listed; sequential row numbering and nonunique-order nondeterminism differ from RANK ties. A row number is query-time, not a persistent business key.; accessed 2026-12-24.
- **[K2] [Databricks row_number](https://docs.databricks.com/aws/en/sql/language-manual/functions/row_number)** — Full relevant official function sections read. ORDER BY required; row_number breaks ties and is nondeterministic if ordering is not unique. Rank/dense-rank distinction shown in the official example; no native query.; accessed 2026-12-24.
- **[K3] [Snowflake RANK](https://docs.snowflake.com/en/sql-reference/functions/rank)** — Official syntax/ties/examples sections read. Peers share rank and subsequent ranks have gaps. Rank ordering and outer result ordering are separate responsibilities.; accessed 2026-12-24.
- **[K4] [Snowflake DENSE_RANK](https://docs.snowflake.com/en/sql-reference/functions/dense_rank)** — Official relevant function sections read. Equal ordered values share a rank, next distinct value advances by one without gaps. Adding a unique key into the ranking expression changes peer groups.; accessed 2026-12-24.
- **[K5] [BigQuery numbering functions](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/numbering_functions)** — Official indexed ROW_NUMBER/RANK/DENSE_RANK descriptions independently verified. Peer row-number order can be nondeterministic; RANK gaps versus DENSE_RANK no gaps. Full runtime/syntax/null configurations not executed.; accessed 2026-12-24.
- **[K6] [Redshift ROW_NUMBER](https://docs.aws.amazon.com/redshift/latest/dg/r_WF_ROW_NUMBER.html)** — Full official page read. Nonunique or omitted ordering yields nondeterministic row assignment; partition restarts numbering. This is the Redshift path, not a universal AWS pagination/ranking API.; accessed 2026-12-24.

> Retail TopN architecture with synthetic budgets, not real rankings, recommendation evaluation, fairness or cloud certification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
