# Enterprise SaaS question-to-SQL FAQ: semantics, query generation, execution identity and result evidence are four contracts

> [中文](saas-question-to-sql-contract-selection-faq.md) · [H5](enterprise-data-ai-20261226/saas-question-to-sql-contract/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/saas-question-to-sql-contract/cards.en.html)
> Native/open-source analytics selection with synthetic support budgets. No real tenants, LLM/SQL/database runs or platform-quality/latency/security certification. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Freeze questions and gold metrics first.** Net/gross, grain, periods, currencies, tenants, keys and completeness are business contracts.
- **Use native platforms when governed assets and supported entry points fit.** Scope, semantics, generation/execution, identity and consumers differ. [A1–A8]
- **SQL response is not a dataset, and readonly tools do not make parent apps readonly.** Callers, engines and authority require separate tests.
- **Self-build owns the complete loop.** LLM checkers are not security boundaries; limited approved templates, parameters, readonly roles, budgets and audit still need implementation. [A9]
- **Same-question PoCs precede accuracy, P95 and TCO claims.** None were run; missing sources, metrics or rights HOLD.

## 🎯 Customer and architect Q&A

### Q1: Why freeze four contracts?

Business semantics define metrics; generation chooses queries/templates; execution identity and source roles determine readable data; result evidence/version/completeness determines publication. Freeze tenant identity, grain/period/currency/status/keys and canonical queries. The control plane governs context/templates/version/rights/budget/audit; the engine executes scoped queries. Parent apps and external tools retain separate write authority. One prompt does not replace all layers.

### Q2: When prefer Fabric Data Agent over self-build?

Existing gold/PBI/KQL/ontology, English, same capacity region and readonly scope can favor native GA. Sources and capped conversational rows/columns are not full exports or standalone files. [A1] GA DAX generation differs from preview templates/configuration and PrepAI import/version behavior. Q&A indexing has a promised replacement whose new steps are pending—not retirement of the entire Agent. [A2] IQ context is not executable metrics or data grants. Wrapping language/model limits does not establish quality; qualify real entry points.

### Q3: Why aren't Genie trusted assets or Cortex SQL golden results?

Genie local knowledge differs from UC metadata, trusted assets verify author logic, benchmarks are evaluation-only, and modes/volumes/MCP/subagents differ. [A3][A4] Examples, matching and nondeterminism require tests. Cortex recommends Semantic Views with legacy YAML compatibility; API/source/query roles and regions differ. [A5] Its REST response can contain text, suggestions and SQL—not the result dataset. Applications still execute through appropriate identities, budgets and result evidence. [A6] Verified logic does not freeze data or roles.

### Q4: How choose Google/Quick/open frameworks?

BQ author/user/source/log roles, billing and current caller are distinct; joins/AI functions and request frequency affect costs, and context does not alter source grants. [A7] Quick Topics have dataset modes, relationships, grain and runtime RLS—not an arbitrary SQL API. [A8] Open frameworks offer model/language/tool flexibility but explicitly warn that generated SQL has risks; least privilege only mitigates them. Schema discovery, LLM checking/retry and human review do not replace native row/column controls. [A9] Choose based on responsibilities the team can own.

### Q5: What is a realistic bounded self-build guard?

For a limited question set, use approved query_id → canonical SQL plus typed parameters. Program-owned tables/joins and trusted backend tenant identity—not prompts—define scope. Validate dates/limits/currency/metrics; unknown questions HOLD or route to humans. Do not concatenate user SQL or grant writer roles. Readonly source privileges, RLS/CLS, budgets/timeouts/output limits, versions/traces/audit are independent controls. LLM checking is advisory. Arbitrary generated SQL needs a separate parser/validator/database and security PoC; this limited template design is not a universal certification. [A9][A10]

### Q6: What should comparisons measure?

Approved same-question tests cover metric ambiguity, grain/period/currency/keys, canonical queries, source completeness/versions, template matching/parameters, multi-turn/capped output, trusted/evaluation distinction, API generation versus execution, caller/logging, Topic modes and tenant negatives/errors/consumer/parent boundaries. Accuracy/refusals/tokens/latency/prices/returns were not measured. Synthetic A9800+40N/B25800+8N cross at500 thousand support units and USD29800 each, not API rates. Include gold/query/BI/AI/models, context, identity/guards/audit, operations and overlap.

## 🧭 Architecture, decision tree and sequence

Approved questions → metrics/context/templates → generation → current-identity readonly execution → result/source evidence → review. Parent tools and writes differ.

```mermaid
flowchart TD
 A[Enterprise questions] --> M[Metrics/sources/tenant/refusals]
 M --> N{Native entry point fits?}
 N -->|Yes| P[Native context/semantics]
 N -->|No| S[Bounded self-build]
 S --> T[Templates/readonly roles/guards]
 P --> E[Current identity/budgets]
 T --> E
 E --> R[Canonical results/versions/errors]
 R --> V{Questions/rights/consumers tested?}
 V -->|No| H[HOLD/no accuracy guesses]
 V -->|Yes| B[Readonly evidence/separate authority]
```

```mermaid
flowchart LR
 Q[Approved questions] --> C[Gold/context]
 C --> G[Queries/templates]
 I[Identity/readonly roles] -.-> G
 G --> E[Engine/execution]
 B[Budgets/timeouts/errors] -.-> E
 E --> R[Results/versions]
 R --> V[Reviewed answers]
 P[Parent tools/authority] -.-> V
```

```mermaid
sequenceDiagram
 participant U as User
 participant A as Agent
 participant E as Engine
 participant O as Owner
 U->>A: Question/identity
 O-->>A: Metrics/context
 A->>E: Scoped query/template
 E-->>A: Facts/errors
 A-->>U: Evidence/HOLD
 Note over U,O: SQL generation is not results or authority
```

![Enterprise questions: semantics, generation, identity and evidence](enterprise-data-ai-20261226/saas-question-to-sql-contract/architecture.en.svg)

**Semantics, generation, execution identity, result completeness, consumers and parent authority differ.**

## 📊 Platform and architecture decision matrix

| Composition | Semantics/context | Generate/execute | Identity/limits | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [A1][A2] | Gold/PBI/IQ/context | Native queries/templates | Language/region/read | Imports/consumers | CU/AI/BI/governance |
| Databricks [A3][A4] | UC/local knowledge | Examples/functions | Modes/source roles | Matching/evaluation | Query/AI/context |
| Snowflake [A5][A6] | Semantic Views/legacy | SQL API/app execution | API/source/query roles | Results/identity | API/query/governance |
| Google [A7] | BQ metadata | Native execution | Agent/data/log roles | Caller/versions | Query/AI/logs |
| AWS/Open [A8–A10] | Topics/custom context | Native/closed/arbitrary | RLS/guards/readonly | Scope/quality/identity | BI/models/guards/ops |

Not accuracy, SQL-security or latency rankings. Native compositions and self-build responsibility need same-question evidence.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N thousand question-support units. A9800+40N/B25800+8N cross at500/29800 each, not API/token rates or accuracy.

`A = 9800 + volume × 40; B = 25800 + volume × 8`

| Thousand question-support units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 13,800 | 26,600 |
| 500 | 29,800 | 29,800 |
| 1,000 | 49,800 | 33,800 |

Synthetic question-support crossover: **500** thousand question-support units. 500 is not query correctness, security, pricing or ROI proof.

No LLM/SQL/native Agent/tenant/parser or identity/security runs. Queries, rights, quality, timing and quotes require PoCs.


## 🛠️ Presales and production checklist

- [ ] Metrics/grain/period/currency/tenant
- [ ] Gold/source completeness/version
- [ ] Canonical context/templates
- [ ] GA/Preview/language/region/modes
- [ ] Trusted/evaluation/SQL-response distinction
- [ ] Caller/query/readonly identity
- [ ] Budget/timeout/output/errors
- [ ] Sources/negatives/consumers
- [ ] Separate parent/write authority
- [ ] Sealed same-question PoCs/full quotes

### Daily capability radar (verified vs unverified)

Fresh Fabric templates/imports/Q&A replacement note, December23 Genie context/trusted/evaluation, Cortex SQL API, full-page BQ roles/callers/logs and Quick/open-framework warnings. [A1–A10] No day-launch or model benchmark claims.

### Sources / 来源

- **[A1] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — FreshDecember11GA/currentuser/readonlySQLDAXKQL/5sources/English/region/nofiles/25row-columncontext/ALM/PurviewPreview;notallparentagentreadonly/completeexports.; accessed 2026-12-27.
- **[A2] [Fabric semantic templates](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-semantic-model-sources)** — FreshDecember11GAadvancedDAXvsPreviewauthoredtemplates/config/PrepAIimport/noverifiedanswers/futureeditsnotlive/Q&Aretire promisedreplacementpendingsteps;selectionnotpermission.; accessed 2026-12-27.
- **[A3] [Genie concepts](https://docs.databricks.com/aws/en/genie-agents/concepts)** — FreshDecember23knowledgeagent-local/UC/trustedlogic/evalonlybenchmarks/Chatstructured/AgentfilesMCP/subagentsBeta;notallmodes/sourcepermission.; accessed 2026-12-27.
- **[A4] [Genie query examples](https://docs.databricks.com/aws/en/genie-agents/tune-quality)** — FreshDecember23static/parameterized/functions/100instructions200snippets/nondeterministic/same-vssimilarquestion;notgoldendata/accuracybench.; accessed 2026-12-27.
- **[A5] [Cortex Analyst](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst)** — Freshsemanticviewsrecommended/legacyYAML/roles/sourceSELECT/regioninference/metadata andwarehouseexecution different;notallconsumeridentity.; accessed 2026-12-27.
- **[A6] [Cortex Analyst API](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst/rest-api)** — FreshAPIgeneratesSQL/text/suggestions/semanticinput/multiturn/auth;SQLresponse notresultdataset/applicationexecuteauthority.; accessed 2026-12-27.
- **[A7] [BigQuery Data Agents](https://docs.cloud.google.com/bigquery/docs/create-data-agents)** — FreshfullpageCreatorOwnerEditorViewerUser/data/log/API/billing/knowledge roles/currentcaller/instructionmetadata/automaticquerycost;notpublishedagentgrantsdata.; accessed 2026-12-27.
- **[A8] [Quick Topics](https://docs.aws.amazon.com/quick/latest/userguide/topics-how-it-works.html)** — FreshSPICEvDirectnoMix/datasetsemantic/relationships/12dataset/instructions/ownersviewers/runtimeRLS;notSQLAPI/controlforentireAWS.; accessed 2026-12-27.
- **[A9] [LangChain SQL Agent](https://docs.langchain.com/oss/python/langchain/sql-agent)** — Freshschema/modelgen/check/correct/execute/humanloop/tutorialexplicitSQLrisk/leastpermissionsmitigate noteliminate;notLLMcheckersecurityproof.; accessed 2026-12-27.
- **[A10] [Fabric context](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-context)** — Freshschema/routing/sourceinstructions/examples/topics/source-support;promptsnotdataauthority.; accessed 2026-12-27.

> For enterprise SaaS Data/semantics/BI/AI, identity and platform teams. Public/synthetic; no tenants, SQL or universal security certification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
