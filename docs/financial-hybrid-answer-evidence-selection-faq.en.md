# Financial hybrid answers FAQ: align structured metrics and report RAG by period, currency, version and reader

> [中文](financial-hybrid-answer-evidence-selection-faq.md) · [H5](enterprise-data-ai-20261226/financial-hybrid-answer-evidence/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/financial-hybrid-answer-evidence/cards.en.html)
> Public-report/approved-metric query plus RAG architecture and synthetic budgets. No research/customer data, SQL/models/indexes/trades or investment advice. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Gold supplies approved metrics; RAG supplies explanations/citations.** Grain/currency/period/restatements/as-of are explicit.
- **Bind two evidence contracts per answer.** Query results and DocID/parent/chunk/version/hash/citations, identity and coverage differ.
- **Five compositions are not one snapshot/permission product.** Structured query and independent retrieval require qualification. [H1–H10]
- **Source policies do not universally become index/reader policies.** Derived scope, owner rights, ACL refresh/cache/history/retention differ.
- **Conflicts are not resolved by timestamps/vector scores.** Unmeasured quality/P95/citations/ROI remain unknown; trades need separate authority.

## 🎯 Customer and architect Q&A

### Q1: What does each path answer about falling quarterly revenue?

Bind issuer/entity/share class/consolidation, fiscal/calendar quarter, currency/unit, gross/net, restatement/comparison and approved sources/as-of. Canonical gold queries supply metrics/calculations; RAG supplies matching report explanations/risks/footnotes, not invented numbers. Bind approved intent, query/schema/metric versions and DocID/source/hash/parent/chunk/ACL/coverage. Missing evidence/rights/periods/currencies HOLD, not zero or investment/trading advice.

### Q2: How separate five query and retrieval identities?

Fabric is read-only/current-user/English/structured, not direct PDFs; Search has separate ACL/parent contracts. [H1–H3] Genie modes/UC and AI Search synchronization/derived ABAC differ. [H4–H6] Analyst returns SQL/text/suggestions, with execution/source SELECT separate; Cortex Search owner rights/materialized refresh differ from current-reader policy. [H7][H8] BQ parameters/caller/roles and independent RAG, plus AWS queries/KB source/direct sync, require separate scope. [H9][H10] No broad index or owner cache may supply denied evidence. Period/version/current rights and lifecycle remain distinct.

### Q3: How test conflicts, late data and restatements?

Approved cases bind metrics/queries and document versions/periods/currencies/ACLs; test coverage/as-of/restatements, chunks/deletes, denied identities, index coverage/lag, exact citations, history/caps/cache/retention/revocation and parent tools/review. Upload time is not reporting period or permission. Conflicts HOLD with both evidence sets, not averaged or ranked values. No native financial quality/citation/latency/tokens tests ran. Synthetic A11000+26N/B22000+4N cross at500 thousand units and USD24000, not rates/ROI; include query/BI/AI/embedding/search/index/egress/cache/log/governance/review/overlap.

## 🧭 Architecture, decision tree and sequence

Intent → gold query plus approved document RAG → current rights/source/period/currency/version → conflict/coverage gate → cited answer/review.

```mermaid
flowchart TD
 A[Financial intent] --> M[Issuer/metric/period/currency]
 M --> Q[Gold query]
 M --> D[Approved document RAG]
 Q --> E[Rights/source/version/coverage]
 D --> E
 E --> C{Aligned current evidence?}
 C -->|No| H[HOLD/show conflicts]
 C -->|Yes| R[Cited answer/review]
 R -.-> T[No automatic trades]
```

```mermaid
flowchart LR
 I[Approved intent] --> Q[Gold/query]
 I --> D[Documents/chunks]
 Q --> E[Query evidence]
 D --> C[Citation evidence]
 A[Current reader/ACL] -.-> E
 A -.-> C
 E --> V[Period/currency/version/coverage]
 C --> V
 V --> R[Conflict/review]
 L[Cache/retention/revocation] -.-> R
```

```mermaid
sequenceDiagram
 participant U as User
 participant Q as Query
 participant D as Documents
 participant R as Reviewer
 U->>Q: Metric/period/currency/identity
 U->>D: Sources/current identity
 Q-->>R: Result/version/coverage
 D-->>R: Citation/DocID/version/ACL
 R-->>U: Evidence or conflict/HOLD
 Note over U,R: No assumed joint snapshot or trade authority
```

![Financial answers: separate query and document evidence](enterprise-data-ai-20261226/financial-hybrid-answer-evidence/architecture.en.svg)

**Query results, document citations, current/derived/cache rights, aligned versions, conflicts and business authority differ.**

## 📊 Platform and architecture decision matrix

| Composition | Structured | Document RAG | Rights/versions | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [H1–H3] | SQL/DAX/KQL | Independent Search | User/ACL/source | Period/coverage/consumer | CU/query/search/AI |
| Databricks [H4–H6] | Genie/UC/query | AI Search | Source ABAC not index | Derived scope/conflicts | Query/index/AI |
| Snowflake [H7][H8] | Analyst plus execution | Cortex Search | Owner/reader/refresh | Versions/citations | Query/search/AI |
| Google [H9] | BQ params/query | Independent RAG | Caller/source/log | Scope/currency/period | Query/RAG/logs |
| AWS/Open [H10] | Approved query | KB/source/direct | Sync/cache/identity | ACL/versions | Query/model/index |

Not accuracy/citation/latency/price rankings. No native joint-snapshot or identity-propagation runs.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N thousand evidence units. A11000+26N/B22000+4N cross at500/24000, not rates/quality/ROI.

`A = 11000 + volume × 26; B = 22000 + volume × 4`

| Thousand evidence-support units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 13,600 | 22,400 |
| 500 | 24,000 | 24,000 |
| 1,000 | 37,000 | 26,000 |

Synthetic evidence-support crossover: **500** thousand evidence-support units. 500 is not accuracy/citation/rights/P95/rate evidence.

No SQL/Agents/models/index/customer research. Quality/citations/current rights/regions/quotes need PoCs.


## 🛠️ Presales and production checklist

- [ ] Issuer/metric/grain/period/currency
- [ ] Gold/query/source/schema versions
- [ ] DocID/hash/parent/chunk/citations
- [ ] Current/source/derived ACLs
- [ ] Coverage/as-of/restatements
- [ ] Conflicts/unknown/HOLD
- [ ] Indexes/cache/retention/revocation
- [ ] Questions/permission negatives
- [ ] Quotes/AI/BI/consumers
- [ ] Review/no automatic trades

### Daily capability radar (verified vs unverified)

Fresh structured/English/read-only limits, Search parent/ACL, Genie/derived index scope, Analyst SQL/Search owner, BQ parameters and KB lifecycle. [H1–H10] Not financial model benchmarks.

### Sources / 来源

- **[H1] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — FreshEnglish/read-only/currentuser/structuredSQLDAXKQL/semanticRead/notunstructured/25rowscols/region/history;notcompletefinancialRAG.; accessed 2026-12-27.
- **[H2] [Azure query-time document access](https://learn.microsoft.com/en-us/azure/search/search-query-access-control-rbac-enforcement)** — FreshDecember11caller/delegateduser/sourceACL/permissions/GAPreviewselectedflows;notallindexrefresh/currentrights/SLA.; accessed 2026-12-27.
- **[H3] [Azure index projections](https://learn.microsoft.com/en-us/azure/search/search-how-to-define-index-projections)** — Freshparent/child/chunks/permissionmapping/generatedkeys/deletionpolicy/refresh;notnativecrossenginejoins.; accessed 2026-12-27.
- **[H4] [Genie agents](https://docs.databricks.com/aws/en/genie-agents/concepts)** — FreshUC/context/ChatstructuredvsAgentfilesMCP/trusted/evalonly/modes/consumers;notjointsnapshot/currentrightsquality.; accessed 2026-12-27.
- **[H5] [Databricks AI Search](https://docs.databricks.com/aws/en/ai-search/create-ai-search)** — FreshDeltaSyncvsDirect/source/index/standard/betaFullText/targetQPSbest effort;notallnativeRAG/currentdataquality.; accessed 2026-12-27.
- **[H6] [UC ABAC](https://docs.databricks.com/aws/en/data-governance/unity-catalog/abac/requirements)** — FreshsourceABACnotapplyAIindex/syncall/noqueryrowmask/refreshidentity/sharing;independentderivedscope.; accessed 2026-12-27.
- **[H7] [Cortex Analyst API](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst/rest-api)** — FreshSQL/text/suggestions;execution/sourceSELECTdistinct/notdatasetAPI.; accessed 2026-12-27.
- **[H8] [Cortex Search](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-search/cortex-search-overview)** — Freshowner-rights/refresh/source/TEXTkeys/dedup/materializedresults/lagbest effort;notautomaticreaderRLS.; accessed 2026-12-27.
- **[H9] [BigQuery Data Agents](https://docs.cloud.google.com/bigquery/docs/create-data-agents)** — Freshfullparameters/verifiedqueries/currentcaller/source/logroles/cost;notnativeallPDFRAG orsameSnapshot.; accessed 2026-12-27.
- **[H10] [Bedrock direct ingestion](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-direct-ingestion.html)** — FreshcustomvsS3/initialsync/directnotupdateS3/nextsyncoverwrite/no competingjob;notallsource/cache/permissionlifecycle.; accessed 2026-12-27.

> Financial Data/AI/BI, identity, document/metric owners and qualified reviewers. Public/synthetic, no internal materials. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Azure official icons](https://learn.microsoft.com/en-us/azure/architecture/icons/). No internal slides, raw customer data, or credentials are included.
