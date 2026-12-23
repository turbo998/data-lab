# Multilevel BOM analytics FAQ: why must a shared component contribute through every valid path rather than DISTINCT?

> [中文](manufacturing-multilevel-bom-demand-contract-selection-faq.md) · [H5](enterprise-data-ai-20261223/manufacturing-multilevel-bom-demand-contract/workbench.en.html) · [7-Card](enterprise-data-ai-20261223/manufacturing-multilevel-bom-demand-contract/cards.en.html)
> Synthetic gross-demand architecture only; no engineering/procurement data, cloud SQL, ERP writes or physical instructions. Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Reachable components are not quantities**: multiply each valid BOM path and sum its contribution rather than globally deduplicate parts.
- **Choose A for qualified bounded on-demand expansion**, or B for approved pre-expanded Gold when repeated BI/agent queries justify version/invalidation ownership. Match completeness contracts first.
- **Ten synthetic KIT units need 70 PART units**: two SUB per KIT, three PART per SUB, plus one direct PART gives contributions 60 and 10.
- **Fabric nested CTE is not recursive CTE**: Warehouse/SQL endpoint support differs from SQL database and other engines. [P1][P2]
- **Query success is not complete business demand**: cycles, missing recipes, truncation, versions and units require explicit gates. [P3–P6]
- **Gross demand is not procurement**: stock, substitutions, scrap/yield, lots, lead times and physical actions remain outside this example.

## 🎯 Customer and architect Q&A

### Q1: Why not reuse reachability deduplication for BOM quantities?

A reachability query may reasonably return a node once. Gross demand needs every valid position/path contribution. Preserve revision, plant/variant/effectivity, line/position IDs, quantities and units. The example uses one declared approved revision with each units and positive integer multipliers, not engineering data. DISTINCT part IDs loses demand; repeated delivery of the same line ID is not a new legitimate position.

### Q2: How do70 PART units arise?

KIT→SUB has 2 units, SUB→PART has 3, and KIT→PART has 1. Ten KITs contribute 60 through SUB plus 10 directly. Sealed summary.json preserves both paths. The function detects cycles within the current path, not a global visited set that drops shared components. Explicit component kinds differ from assemblies missing recipes. Reversed line input agrees only under declared assumptions, not complete MRP, source truth or engineering certification.

### Q3: Why distinguish Fabric Warehouse, SQL database and Spark?

Microsoft explicitly documents standard/sequential/nested CTEs but not recursive CTEs in Warehouse/SQL analytics endpoint. Nested means defining a CTE inside another, not recursive BOM expansion. [P1] T-SQL recursion support in SQL database in Fabric does not establish Warehouse support. [P2] A qualified compute/workflow can pre-expand approved Gold for consumers, but actual runtime/rights/version/publication need validation. Do not invent a universal recursive query or declare the whole platform incapable because one engine lacks syntax.

### Q4: How do the other four engines differ?

Databricks recursion has SQL/runtime, level/result safeguards and DML limitations. [P3] Snowflake separates anchor/recursive members from final aggregation; recursive members prohibit listed aggregate/window/GROUP BY constructs. [P4] BigQuery has an iteration guard and DISTINCT reachability examples do not define BOM quantities. Redshift requires termination with row/buffer guards. [P5][P6] Do not remove protections or invent performance/depth superiority; qualify full path/version/output contracts.

### Q5: What happens on cycles, deep paths or LIMIT?

Treat a selected-path cycle as a data/revision error, not silently skip a repeated node. Exhausted application/engine depth/output budgets cannot produce a complete business total. Use qualified bounded alternatives, corrected data or reviewed materialization with reconciliation. The local function throws on cycles, missing recipes, exhausted budgets, unknown/fractional units and overflow; it returns no partial total. Client row/page limits likewise do not authorize an agent's complete-demand or procurement claim.

### Q6: Does pre-expansion make the result automatically correct?

It moves compute to publication, not responsibility. Bind outputs to source revision, plant/variant/effectivity selection, units, root and rule revision; invalidate/rebuild affected products on changes. Current approved state differs from historical knowledge and does not grant every user all plant data. Preserve permitted path evidence without leaking protected source definitions. Inventory netting, substitutions, scrap/yield, lots, lead times and formal purchasing remain separate qualified processes.

### Q7: What must match for TCO and PoC?

For N thousand matched analyses/month, synthetic A=800+90N and B=9800+15N intersect at N=120 thousand. Fix revision/effectivity, units, paths/full output, identity/retention/recovery SLO. Not vendor rates, latency or planning benefit; unsupported on-demand engines need qualified alternatives before comparison. Include expansion/scans, precomputed storage/rebuild/invalidation, permissions, receipts, review and operations. Authorized synthetic/sandbox PoCs cover shared components, positions, duplicate lines, cycles, missing recipes, unit/version mismatch, truncation and failed release. No cloud speed, procurement saving or shortage reduction was measured.

## 🧭 Architecture, decision tree and sequence

Approved revisions/root demand pass node/position/unit/cycle/scope checks before bounded expansion or precomputed release. Preserve contributions and complete gross totals; BI/agents consume only permitted versions with separate purchasing/action authority.

```mermaid
flowchart TD
 A[Manufacturing gross-demand analytics] --> B[Approved revision/effectivity/units]
 B --> C[Validate recipes line identities cycles quantities]
 C --> D{Complete data and qualified bounded expansion?}
 D -->|No| E[HOLD; no invented recipe or disabled safeguards]
 D -->|Yes| F{Low-frequency qualified on-demand engine?}
 F -->|Yes| G[Bounded on-demand expansion]
 F -->|Repeated serving needed| H[Approved pre-expanded Gold revision]
 G --> I[Multiply paths then sum components]
 H --> I
 I --> J[Full scope/rights/receipt acceptance]
 J --> K[Analytical view; separate procurement/action approval]
```

```mermaid
flowchart LR
 B[Approved BOM revision nodes and positions] --> Q[Effectivity units recipe cycle gate]
 R[Approved root quantity] --> Q
 Q --> A[Qualified bounded on-demand expansion]
 Q --> P[Versioned pre-expansion/invalidation]
 A --> C[Per-path quantity contributions]
 P --> C
 C --> G[Complete component gross demand evidence]
 G --> V[Approved planning Gold]
 V --> U[Permitted BI/analytical agent]
 X[Independent inventory/substitution/procurement] -.-> V
```

```mermaid
sequenceDiagram
 participant O as Planning owner
 participant D as BOM product
 participant E as Qualified expansion
 participant A as Analytical consumer
 O->>D: Approved revision effectivity units root demand
 D->>D: Check declared recipes lines and cycles
 D->>E: Qualified bounded request or rebuild
 E-->>D: Complete contributions/totals or error
 D-->>O: Reconcile scope and approve revision
 A->>D: Current caller and approved revision
 D-->>A: Permitted gross demand and limits
 Note over O,A: No engineering data, SQL, ERP writes or physical instructions
```

![BOM demand: path contributions, not just reachable parts](enterprise-data-ai-20261223/manufacturing-multilevel-bom-demand-contract/architecture.en.svg)

**Reachability is not quantity; shared parts retain path contributions; missing recipes are not leaves; partial expansion is not complete demand or procurement authority.**

## 📊 Platform and architecture decision matrix

| Platform | Good fit | Expansion scope | Not interchangeable | PoC/TCO focus |
| --- | --- | --- | --- | --- |
| Fabric [P1][P2] | Qualified compute to OneLake/BI | Warehouse no recursive CTE; engines differ | Nested/SQL database/Warehouse differ | Compute/materialization/invalidation/rights |
| Databricks [P3] | Qualified SQL/runtime lakehouse | Recursive CTE version/level/result/DML limits | LIMIT not complete demand/unbounded support | Shared paths/budgets/rebuild/results |
| Snowflake [P4] | Warehouse expansion/aggregation | Anchor/member separate from final aggregate | Member not arbitrary aggregate/window syntax | Termination/cycle/types/path quantity/cost |
| BigQuery [P5] | GoogleSQL hierarchies | WITH RECURSIVE and iteration guard | DISTINCT reachability not quantity demand | Iterations/scans/shared parts/materialization |
| AWS Redshift [P6] | Warehouse hierarchy/BOM | Seed/member termination and row guards | Higher row cap does not fix bad recipes | Buffers/budgets/revisions/reconciliation |

Compare bounded gross-demand analytics, not generic graph rankings or syntax as engineering validity.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month; N thousand matched analyses after revision/units/paths/completeness/identity/recovery qualification. A on-demand, B precomputed releases. Not prices, cloud speed or planning benefits.

`A = 800 + volume × 90; B = 9800 + volume × 15`

| Thousand matched BOM queries/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 1,700 | 9,950 |
| 120 | 11,600 | 11,600 |
| 600 | 54,800 | 18,800 |

Synthetic BOM implementation crossover: **120** thousand matched BOM analysis requests/month. 120 thousand is only a budget intersection; ineligible semantics are excluded, not promoted as ERP/MRP replacement.

Local synthetic each-unit revision:10 KIT yields PART70 from 60+10. No engineering validity, real BOM/SQL, stock netting, procurement/actions or cloud latency.


## 🛠️ Presales and production checklist

- [ ] Approve revision/variant/effectivity/identity
- [ ] Declare node kinds/recipes/position IDs
- [ ] Use each units; no guessed fractions/unknowns/overflow
- [ ] Preserve shared path contributions
- [ ] Fail explicitly on cycles/budget exhaustion/truncation
- [ ] Qualify engine/runtime recursive/final aggregation
- [ ] Version/invalidate/rebuild precomputed releases
- [ ] Separate gross demand from stock/procurement/actions

### Daily capability radar (verified vs unverified)

Microsoft Learn MCP verified Fabric's nested/recursive distinction; current Databricks/Snowflake/BigQuery/Redshift have distinct runtime/member/iteration/row boundaries. [P1–P6] Selection must qualify quantity and publication semantics beyond WITH syntax; these are not claimed as all same-day launches.

### Sources / 来源

- **[P1] [Fabric Warehouse nested versus recursive CTE](https://learn.microsoft.com/sql/t-sql/queries/nested-common-table-expression?view=sql-server-ver17)** — Microsoft Learn MCP search and full fetch verified Warehouse/SQL analytics endpoint supports standard/sequential/nested CTEs but not recursive CTEs. Nested-query depth is not BOM recursive expansion. This scope does not say all Fabric engines lack recursion.; accessed 2026-12-24.
- **[P2] [Recursive CTEs in Transact-SQL](https://learn.microsoft.com/sql/t-sql/queries/recursive-common-table-expression-transact-sql?view=sql-server-ver17)** — Microsoft Learn official search describes recursive BOM examples and applies to specific transactional SQL services including SQL database in Fabric. Do not copy that support into Fabric Warehouse merely because both use T-SQL.; accessed 2026-12-24.
- **[P3] [Databricks recursive CTE](https://docs.databricks.com/aws/en/sql/language-manual/sql-ref-syntax-qry-select-cte)** — Current docs/search specify supported SQL/runtime scope, maximum-level and result-row safeguards; recursive CTE support is not support in UPDATE/DELETE/MERGE. Result LIMIT is not proof of complete business demand. This study does not disable guards or run queries.; accessed 2026-12-24.
- **[P4] [Snowflake recursive CTE](https://docs.snowflake.com/en/user-guide/queries-cte)** — Anchor and recursive member differ; the recursive member excludes aggregates/windows/GROUP BY/ORDER BY/LIMIT/DISTINCT. Final aggregation is separate. Termination, cycle/incorrect projection and timeout risks need explicit handling.; accessed 2026-12-24.
- **[P5] [BigQuery recursive CTE](https://docs.cloud.google.com/bigquery/docs/recursive-ctes)** — Full official page retrieved. Recursive CTE has a documented iteration guard and errors on exhaustion. Reachability examples using DISTINCT do not define quantity-sensitive BOM path aggregation. No support-limit increase or query was requested.; accessed 2026-12-24.
- **[P6] [Redshift recursive WITH](https://docs.aws.amazon.com/redshift/latest/dg/r_WITH_clause.html)** — Recursive seed/member and termination clauses support hierarchical/BOM use. max_recursion_rows and working buffers limit execution; AWS recommends against raising the default row guard. Recursive-member syntax differs from final query aggregation.; accessed 2026-12-24.

> BOM gross-demand architecture/synthetic each arithmetic; not engineering, procurement, physical work or cloud benchmarking. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
