# Retail Data Agent migration FAQ: portable tables and readable YAML do not preserve metrics, rights or answer behavior

> [中文](retail-data-agent-semantic-exit-contract-selection-faq.md) · [H5](enterprise-data-ai-20261221/retail-data-agent-semantic-exit-contract/workbench.en.html) · [7-Card](enterprise-data-ai-20261221/retail-data-agent-semantic-exit-contract/cards.en.html)
> Synthetic retail semantic migration/budgets; no tenants, SQL/DAX, model calls, imports, copying or production cutovers. Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Business contract first**: define net revenue, returns, business time, currencies, store grain, freshness and audiences before retaining or rebuilding semantics.
- **Fabric internal moves also matter**: supported schema/instructions are copied, not verified answers; imports change active settings, aren't live sync and can overwrite agent configuration. DAX GA differs from configuration/template previews. [P1][P2]
- **Databricks/Snowflake** readable YAML doesn't mean identical grammar, aggregation, joins or rights. [P3][P4]
- **GCP/AWS** structured/published/inline contexts and Redshift editor admin JSON are different components, not universal semantic importers. [P5][P6]
- **Five contracts**: data, metrics, native objects/examples, identity and application APIs/delivery. Version expected behavior outside prompts.
- **Full horizon**: synthetic monthly savings of 8000 USD still cost 78000 more over 24 months after migration/overlap; payback is 33.75 months.

## 🎯 Customer and architect Q&A

### Q1: What should an exit contract specify?

For retail net revenue, fix refund timing/attribution, business dates/time zones, currency/rate revision, store/product grain, late corrections and audiences. Inventory exportable data, metric definitions, native objects/examples, identity mappings, API contracts and retention. Accept matched values/grain/denials/unknowns—not just Parquet, SQL or a YAML file.

### Q2: Why isn't Fabric's own import lossless migration?

Current import copies supported AI schema/instructions, not verified answers or automatically converted templates. It changes active agent settings; later model edits don't synchronize, and another import overwrites existing agent configuration. Rebuild reviewed DAX preserving original visual measures/groupings/filters and test parameters. Standard advanced DAX generation GA isn't the same availability claim as configuration/template previews. [P1][P2]

### Q3: Why rebuild when both products use YAML?

Databricks metric views have native source/joins/fields/measures/MEASURE semantics; grammar versions aren't business revisions and create-time wildcard expansion isn't later parent synchronization. Snowflake recommends schema-level semantic views while supporting legacy staged YAML; native expressions/relationships/verified queries, access modifiers and OWNER/CALLER execution modes need review. Renaming fields doesn't establish DAX/Databricks/Snowflake result or rights equivalence. [P3][P4]

### Q4: Can Google/AWS context become the same metric service?

Google offers structured tables/columns, routines and question/SQL examples with persistent or per-request contexts. Matching can execute existing/parameterized queries; test parameter types/boundaries and actual matched_query evidence. This AWS comparison is Redshift query editor v2's authoring assistant with administrator JSON/annotations/curated queries—not every AWS agent endpoint. Preserve source/region/language restrictions and independent permissions. [P5][P6]

### Q5: How design an honest migration PoC?

Owners freeze inputs, expected values and permitted tolerances. Record effective identity, as-of, native-object revisions, queries/parameters, grain and explicit failures. Cover returns, zero/missing, period boundaries, store scopes, detail/aggregates, unsupported questions and conflicting examples. Matching prose/compilation/hashes don't establish business parity. This round runs no cloud queries and reports no migration accuracy.

### Q6: Why do cheaper months cost more over 24 months?

Synthetic budgets A=10000+40N and B=12000+20N use thousand matched approved questions/month. At N500 they are 30000/22000, with steady crossover N100. Add 180000 migration and three old-path overlap months=90000: transition270000, saving8000/month and payback33.75 months. From new-path operation start, old24-month720000 versus new528000+270000=798000, a78000 premium. This convention explicitly adds overlap without hiding/double-counting it. Native licensing/compute/model/network/labor rates remain unquoted.

### Q7: How reduce lock-in without rebuilding five platforms?

Version business definitions, expected cohorts, data/rights contracts and owner decisions. Keep native objects/templates/identity/API mappings in scoped adapters, not a universal lowest-common-denominator DSL. Retain governed existing semantics when rewriting has no business case; approve parallel reads, differences, rollback and retirement when another platform is needed. Open data formats reduce only part of exit cost.

## 🧭 Architecture, decision tree and sequence

Business and acceptance contracts form the common baseline; native semantics, identity and APIs need separate mappings. Approved dual runs and unresolved differences are not automatic cutover approval.

```mermaid
flowchart TD
 A[Retail agent migration] --> B[Freeze metrics/rights/as-of]
 B --> C{Second-platform business need?}
 C -->|No| K[Retain governed semantic service]
 C -->|Yes| M[Map five contract layers]
 M --> P[Approved values/grain/denial comparison]
 P --> G{Differences and horizon approved?}
 G -->|No| R[Keep existing path/resolve]
 G -->|Yes| O[Controlled cutover/rollback/retirement]
 K --> T[Maintain exportable business/test assets]
 O --> T
```

```mermaid
flowchart LR
 B[Versioned business contract] --> D[Approved Gold]
 B --> E[Expected values/rights/as-of]
 D --> O[Existing native semantics]
 D --> N[Target objects/templates]
 I[Effective identity mappings] --> O
 I --> N
 O --> A[Existing API adapter]
 N --> C[Target API adapter]
 A --> V[Values/grain/denial comparison]
 C --> V
 E --> V
 V --> G[Owner cutover/rollback gate]
 T[Migration/overlap/retirement TCO] --> G
```

```mermaid
sequenceDiagram
 participant B as Owner
 participant M as Migration team
 participant O as Existing path
 participant N as Target path
 participant G as Review
 B->>M: Versioned metrics/rights/as-of/expected results
 M->>N: Rebuild reviewed native definitions
 M->>O: Approved matched questions
 M->>N: Same scope and watermark
 O-->>G: Values/grain/identity/status
 N-->>G: Values/grain/identity/status
 G-->>B: Explicit differences and horizon
 Note over B,G: Import or matching prose isn't cutover approval
```

![Retail semantic migration: five-layer exit acceptance](enterprise-data-ai-20261221/retail-data-agent-semantic-exit-contract/architecture.en.svg)

**Open tables, readable YAML, successful imports and reused prompts don't preserve metrics, effective rights, execution behavior or delivery contracts automatically.**

## 📊 Platform and architecture decision matrix

| Platform/path | Buyer | Portability boundary | Engineering/operations | TCO/checks |
| --- | --- | --- | --- | --- |
| Fabric [P1][P2] | Power BI metrics | DAX/visual answers versus agent templates | Import overwrite/active config/preview scopes | Retain/rebuild/overlap/licenses |
| Databricks [P3] | UC metric views | Native YAML/MEASURE/grammar/runtime | Joins/aggregation/revisions/expansion/rights | Compute/maintenance/rebuild cohort |
| Snowflake [P4] | Governed semantic views | Schema objects/legacy YAML/rights modes | Expressions/verified queries/RBAC/imports | Warehouse/model/objects/exit |
| GCP [P5] | BigQuery CA apps | Structured/persistent/inline context | Parameters/matching/routines/rights | API/query/rebuild/comparison |
| AWS [P6] | Redshift SQL authors | Editor context isn't every agent service | Admin JSON/curated queries/restrictions | Editor/query/adapter/review |

Specific components, not an assertion that authoring assistants, agents, templates and semantic metric objects occupy the same layer.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A existing versus B rebuilt semantics, N thousand approved matched questions/month; N500 gives30000/22000. Migration180000 plus old-path overlap90000 are separate. No native quotes.

`A = 10000 + volume × 40; B = 12000 + volume × 20`

| Thousand approved questions/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 14,000 | 14,000 |
| 500 | 30,000 | 22,000 |
| 2,000 | 90,000 | 52,000 |

Synthetic steady crossover: **100** thousand approved matched questions/month. 100 thousand is steady budget equality, not migration payback; the500-thousand cohort pays back in33.75 months including overlap.

Match metrics/units/grain, rights, as-of, unknown/denial states, template matching and source revisions. No native execution, interoperability or accuracy claims.


### Migration horizon / 迁移期限

Synthetic assumptions: one-time USD 180,000, old monthly USD 30,000, new monthly USD 22,000, old-platform overlap 3 months.

Transition cost USD **270,000**; steady monthly saving USD **8,000**; simple payback from new-platform start: **33.75 months**. At 24 months: old USD **720,000**, migrated USD **798,000**. No positive savings means no positive payback; discounting, growth, tax and risk excluded.


## 🛠️ Presales and production checklist

- [ ] Freeze revenue/returns/time/currency/grain/freshness
- [ ] Inventory all five exit layers
- [ ] Separate grammar versions from business revisions
- [ ] Review copy/overwrite versus live synchronization
- [ ] Rebuild verified scenarios and parameter matching
- [ ] Approve dual-run zero/missing/period/rights cases
- [ ] Include rewrite/overlap/rollback/retirement horizons
- [ ] No cutover with unresolved differences or zeroed quotes

### Daily capability radar (verified vs unverified)

Current evidence: Fabric verified answers aren't imported/live-synced and templates/configuration remain Preview; Databricks grammar/parent expansion have native constraints; Snowflake recommends native semantic views; Google supports matched parameterized examples; AWS here is editor context. No same-day launch or completed cloud migration claim. [P1–P6]

### Sources / 来源

- **[P1] [Fabric semantic model source configuration and import](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-semantic-model-sources)** — Advanced DAX standard-runtime GA versus configuration/query-template previews. Import copies supported schema/instructions, not verified answers, changes active settings and can overwrite agent configurations; it is not live synchronization.; accessed 2026-12-22.
- **[P2] [Fabric data agent example queries](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-example-queries)** — Static examples, preview templates and data-source/runtime scopes differ. Do not equate Power BI verified-answer visuals with directly executed authored DAX.; accessed 2026-12-22.
- **[P3] [Databricks metric view YAML reference](https://docs.databricks.com/aws/en/uc-semantics/metric-views/yaml-reference)** — Native joins/fields/measures/MEASURE expressions and versioned grammar. Specification version is not business revision; wildcard expansion at creation has runtime/spec requirements and is not automatic later parent-schema synchronization.; accessed 2026-12-22.
- **[P4] [Snowflake semantic view YAML specification](https://docs.snowflake.com/en/user-guide/views-semantic/semantic-view-yaml-spec)** — Schema-level views recommended for new implementations; legacy staged YAML remains compatible. Expressions, verified queries, imports, access modifiers and OWNER/CALLER rights remain native semantics, not portable YAML contracts.; accessed 2026-12-22.
- **[P5] [BigQuery Conversational Analytics authored context](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/data-agent-authored-context-bq)** — Structured schemas, examples, routines and system instructions; published_context versus per-request inline_context, semantic matching and parameterized example-query execution. Not a foreign semantic model importer.; accessed 2026-12-22.
- **[P6] [Amazon Q generative SQL in Redshift query editor v2](https://docs.aws.amazon.com/redshift/latest/mgmt/query-editor-v2-generative-ai.html)** — Administrator-provided native JSON context, curated questions/SQL, annotations and connected-database authoring assistant. Not equivalent to every AWS agent API or a cross-platform governed semantic runtime.; accessed 2026-12-22.

> Retail semantic/exit architecture, locally generated cost/layout/seal checks only; no cloud queries, model accuracy or interoperability benchmark. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
