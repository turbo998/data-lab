# Finance KPI release FAQ: why can dashboards and Data Agents disagree on net revenue without any data change?

> [中文](finance-kpi-semantic-definition-release-contract-selection-faq.md) · [H5](enterprise-data-ai-20261222/finance-kpi-semantic-definition-release-contract/workbench.en.html) · [7-Card](enterprise-data-ai-20261222/finance-kpi-semantic-definition-release-contract/cards.en.html)
> Synthetic semantic-release architecture only; no financial records, production queries, deployments, report changes or audit certification. Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Data and metric definitions have separate revisions**: returns, recognition time, currency, grain, filters and totals can change answers on the same Gold table.
- **Choose A for controlled manual regression** on stable small scope; choose B for contracts/automated regression when BI/Agent dependencies justify ownership. Match business/rights/rollback coverage first.
- **Git or syntax success is not business acceptance**: TMDL, metric views, semantic views, LookML and analysis formulas have different scopes. [P1–P5]
- **Ratios, distinct counts and closing balances are not arbitrary additive facts**: qualify dimensions, denominators, nulls and period/state semantics.
- **Release includes consumers and current identities**: observe definition/data/rights/configuration revisions and refresh/cache state.
- **Definition rollback is not data rollback**: historical restatement and current-policy reporting need separate explicit evidence.

## 🎯 Customer and architect Q&A

### Q1: Why can identical net-revenue names produce different SQL, DAX and agent answers?

Names/synonyms are not calculation contracts. Specify refunds/discounts/tax scope, transaction/recognition time, currency/rates, business grain, dimensions/filters, unknowns and totals, with owner/effective revision. Snowflake distinguishes facts/metrics/dimensions and Databricks separates measures from runtime fields/group/filter context. [P2][P3] Central definitions do not decide the business meaning. Qualify actual agent interpretation/execution paths, not only synonym matches.

### Q2: Why not sum subreports or average their ratios?

Ratios, distinct counts and closing balances may be non-additive or additive along only selected dimensions. Average group ratios is not generally total numerator/denominator; overlapping distinct groups cannot be added; end-state balances cannot be blindly accumulated across time. Use an owner-approved contract and matched fixtures for groups, totals, filters and unknown states, not whichever SUM/AVG matches expectations. Engine execution is not business-definition acceptance.

### Q3: What remains after TMDL Git or LookML validation passes?

TMDL supports readable collaboration, not proof of service deployment/refresh or target-user rights. Power BI cache.abf contains model/data and is excluded from Git; pending unappliedChanges can overwrite externally edited queries when applied. [P1] Looker also says validation does not catch everything, including database permissions. [P4] Separate syntax/schema, business fixtures, consumer compatibility, current identity, observed release revision and rollback. No business projects/caches were opened or deployed.

### Q4: Does PRE_FILTER mean before all security?

No. AWS's documented sequence covers analysis evaluation; dataset-level calculations/filters/security occur outside it on the underlying data. PRE_FILTER/PRE_AGG, visual aggregation, table calculations and totals have distinct stages. [P5] Moving formulas/filters changes denominators or totals. Validate actual layer/current rights rather than interpreting PRE_FILTER as bypassing dataset/source security or translating names into assumed DAX/metric-view equivalence.

### Q5: How can a metric change be reversible?

Approve old/new contract differences, effective/restatement policy, data cutoff, consumer/report/agent/export dependencies and rights. Run qualified dual-definition fixtures, explain expected/forbidden differences, release versioned semantics/configuration and observe actual revisions/refresh/cache/user paths. Retain approved old definitions/fixtures/data references and minimized evidence. Rollback definitions/configurations through established processes, not claim historical data/rights were restored. Unknown consumers or rights failures remain HOLD; never disable RLS/masking to pass tests.

### Q6: How should five-platform semantic assets be selected?

Fabric/Power BI suits TMDL/DAX/report ecosystems; Databricks UC metric views centralize runtime-aware measures, with related joins/relationships carrying independent Beta scope; Snowflake semantic views are database objects for SQL/BI/agents; Looker/LookML can cover qualified BigQuery sources but table creation is not LookML deployment; AWS Quick Sight has dataset/analysis/visual calculation layers. [P1–P5] Match consumers, expressiveness, rights, validation/versioning/migration and operations, not a universal semantic-layer label.

### Q7: What must match for TCO and PoC?

For N approved KPI definition changes/month, synthetic A manual regression = 900 + 180N and B contracts/automated regression = 3900 + 30N intersect at 20 changes. Match metrics/dimensions/data fixtures/rights/consumers/review/rollback SLO; missing coverage cannot win on price. Include modeling, fixtures/environments, dependency discovery, compatibility, identity tests, release/refresh, rollback and owner review. Authorized synthetic/sandbox PoCs cover refund timing, unknowns, non-additive totals, rights, stale caches, breaking schema and historical restatement. No DAX/SQL execution, agreement rate or agent accuracy was measured.

## 🧭 Architecture, decision tree and sequence

Owners approve contracts/fixtures with data, semantic, identity and consumer revisions. Syntax/business/rights/dependency regression precedes release and observed acceptance/rollback; Git or engine success is not universal KPI validity.

```mermaid
flowchart TD
 A[Finance KPI change] --> B[Owner-approved grain time currency filters aggregation]
 B --> C[Contract revision data fixtures rights and consumers]
 C --> D{Stable small scope and controlled manual regression?}
 D -->|Yes| E[Manual syntax business and identity regression]
 D -->|No| F[Semantic contracts and automated regression]
 E --> G[Explain differences and restatement policy]
 F --> G
 G --> H{Consumers rights release and rollback qualified?}
 H -->|No| I[Explicit HOLD; preserve security filters]
 H -->|Yes| J[Release and observe revisions refresh cache]
 J --> K[Scoped acceptance and rollback evidence]
```

```mermaid
flowchart LR
 O[Owner-approved metric and effective policy] --> C[Versioned semantic contract]
 D[Qualified data revision and fixtures] --> T[Syntax business identity dependency tests]
 C --> T
 I[Current caller row/column policies] --> T
 T --> P[Approved release and rollback gate]
 P --> S[Qualified semantic objects]
 S --> B[Versioned BI reports]
 S --> A[Qualified Data Agent consumer]
 B --> V[Observed revision context and scoped results]
 A --> V
 V --> R[Owner acceptance and rollback]
 R --> C
```

```mermaid
sequenceDiagram
 participant O as Metric owner
 participant S as Semantic release
 participant T as Validation
 participant C as BI/Agent consumers
 O->>S: Approved definition and effective/restatement policy
 S->>T: Contracts data fixtures rights and consumers
 T-->>O: Explained differences and failures
 O->>S: Approve qualified release or HOLD
 S->>C: Versioned semantics and configuration
 C-->>S: Actual revision refresh context and results
 S-->>O: Acceptance and rollback evidence
 Note over O,C: No financial records, production queries, deployments or report changes
```

![KPI release: definitions, data and consumers accepted together](enterprise-data-ai-20261222/finance-kpi-semantic-definition-release-contract/architecture.en.svg)

**Same data/name is not the same KPI; compilation is not business/rights acceptance; definition rollback is not historical data or rights rollback.**

## 📊 Platform and architecture decision matrix

| Platform | Good fit | Semantic asset | Required boundary | TCO/PoC focus |
| --- | --- | --- | --- | --- |
| Fabric/Power BI [P1] | DAX/report semantic teams | TMDL/TMSL and queries/configuration | Git not deployment; pending queries/cache differ | Fixtures/rights/refresh/dependencies/rollback |
| Databricks [P2] | UC metrics and SQL/Genie | Measures/fields/runtime metric views | Related joins/relationships Beta; not owner approval | Expression/dimensions/totals/rights/consumers |
| Snowflake [P3] | Database SQL/BI/agent semantics | Facts/metrics/dimensions in semantic views | Schema object not business acceptance | Grain/relationships/source rights/query regression |
| GCP + Looker [P4] | BigQuery sources plus LookML | Looker model/Git/validation | Validator misses issues; tables not semantic releases | Source rights/business fixtures/references/release |
| AWS Quick Sight [P5] | Dataset/analysis/visual analytics | Calculated fields and evaluation stages | PRE_FILTER not before dataset security | Filters/denominators/totals/rights/migration |

Compare expression, context and release ownership, not identical names/tables or assumed lossless portability.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month; N approved KPI changes with matched metrics/dimensions/fixtures/rights/consumers/rollback. A manual regression, B contracts/automated regression. Not license or AI rates.

`A = 900 + volume × 180; B = 3900 + volume × 30`

| Approved KPI definition changes/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 5 | 1,800 | 4,050 |
| 20 | 4,500 | 4,500 |
| 100 | 18,900 | 6,900 |

Synthetic semantic-release implementation crossover: **20** approved KPI definition changes/month. 20 changes is only a budget intersection, not agreement, performance or inevitable automation.

No financial data/business caches, DAX/SQL runs, semantic deployments or report/rights changes. No agreement, agent accuracy, release success or P95. Looker evidence is official-indexed only.


## 🛠️ Presales and production checklist

- [ ] Owner approves grain/time/currency/scope/aggregation/nulls
- [ ] Version data cutoff and metric contract separately
- [ ] Business accepts non-additive/totals/filter fixtures
- [ ] Separate syntax from business/identity/dependency tests
- [ ] Exclude business caches and inspect pending query changes
- [ ] Observe consumer revisions/refresh/cache state
- [ ] Define effective/restatement and old evidence scope
- [ ] Rollback without widening rights or pretending data recovery

### Daily capability radar (verified vs unverified)

Current UC metric views separate measures/runtime fields/agent metadata, while related joins/relationships have Beta scope. [P2] Power BI pending query changes can overwrite external edits, so a Git diff alone misses final state. [P1] AWS's evaluation order separates dataset security from analysis PRE_FILTER; migration requires contextual validation. [P5]

### Sources / 来源

- **[P1] [Power BI project semantic model folder](https://learn.microsoft.com/en-us/power-bi/developer/projects/projects-dataset)** — TMDL/TMSL definitions, DAX queries and project metadata have distinct roles. Local cache.abf contains model/data and is excluded from Git by default. Pending unappliedChanges can overwrite externally edited queries when applied; a Git diff is not service deployment or KPI acceptance.; accessed 2026-12-23.
- **[P2] [Unity Catalog metric views](https://docs.databricks.com/aws/en/uc-semantics/metric-views)** — Central measure/field definitions are evaluated with runtime group/filter context. Agent metadata and lifecycle are separate concerns. Joins between metric views and relationships have their own Beta scope, not a blanket claim that every semantic feature is generally available or interchangeable.; accessed 2026-12-23.
- **[P3] [Snowflake semantic views overview](https://docs.snowflake.com/en/user-guide/views-semantic/overview)** — Schema-level semantic views define logical tables, facts, metrics, dimensions and relationships, with SQL/BI/agent consumers. A shared definition is not proof the business owner approved it or that every query uses an identical execution path.; accessed 2026-12-23.
- **[P4] [Looker LookML validation](https://docs.cloud.google.com/looker/docs/lookml-validation)** — Official indexed documentation recommends validation before production and explicitly notes it does not catch every issue, including database permissions. Direct Google documentation retrieval failed; this is Looker over qualified sources such as BigQuery, not a claim that BigQuery tables automatically deploy a semantic model.; accessed 2026-12-23.
- **[P5] [AWS Quick Sight calculation evaluation order](https://docs.aws.amazon.com/quick/latest/userguide/order-of-evaluation-quicksight.html)** — Dataset-level calculations/filters/security occur outside the analysis evaluation sequence. PRE_FILTER/PRE_AGG, visual aggregation, table calculations and totals occupy distinct stages. PRE_FILTER does not mean bypass dataset/source security. No analyses or dataset definitions changed.; accessed 2026-12-23.

> Semantic-release architecture/synthetic budgets; no financial records or measured KPI accuracy. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
