# Financial Data Agent FAQ: why will a stronger agent not define this month's net revenue?

> [中文](finance-data-agent-semantic-execution-selection-selection-faq.md) · [H5](enterprise-data-ai-20261222/finance-data-agent-semantic-execution-selection/workbench.en.html) · [7-Card](enterprise-data-ai-20261222/finance-data-agent-semantic-execution-selection/cards.en.html)
> Semantic/execution architecture and synthetic budgets only; no financial connections, agents/ontologies, SQL/DAX, configuration imports or model evaluations. Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Approve the business contract first**: net/gross, order/payment dates, fiscal/calendar month, reporting currency/FX, refunds, watermarks, audiences and metric revisions.
- **Choose native agents when governed semantics/identity/operations already fit**, or controlled custom gateways when cross-platform/hard-gate requirements justify full engineering, never database-admin LLM access.
- **Generate, execute, retrieve completely and explain are separate gates**; SQL is not retrieved data or correct intent.
- **Example mechanisms differ**: Fabric Preview matches execute authored DAX; Cortex VQR guides generation; Genie trusted assets have their own contract. [P2][P4–P6]
- **Current base Fabric Data Agent is GA**, while specific templates/source configuration and Ontology Agent retain Preview scope. [P1–P3]
- **Compare five platforms and custom systems by semantics/identity/execution**, not metadata and prompts as equivalent permission controls.

## 🎯 Customer and architect Q&A

### Q1: Why can confident answers to net revenue differ?

Finance must define refunds/discounts/tax, fiscal versus calendar periods, order/fulfillment/payment/cash dates, FX and close/restatement revisions. Agents should clarify ambiguity or expose approved defaults, with actual native behavior tested. Stronger models do not repair fanout, missing rates, late refunds or wrong date dimensions. A returned number is not approved reporting.

### Q2: What do semantics, ontology, knowledge stores and prompts own?

Semantic products define metrics/dimensions/relationships/revisions; ontologies organize entities/relationships/bindings; agent context supplies routing/synonyms/examples. Genie knowledge stores are agent-local rather than UC metadata edits, and Fabric schema selection focuses queries without replacing permissions. [P2][P4] Prompts are context, not quality/identity/execution engines. Put reusable mandatory rules in governed Gold/explicit metrics, then configure platform-specific mechanisms.

### Q3: Can Fabric Data Agent and Ontology Agent be promised as one capability?

No. Current base Data Agent is GA and uses requesting-user read-only SQL/DAX/KQL paths. Standard advanced DAX is GA, while source configurations/examples/templates have Preview scope. [P1][P2] Ontology Agent is a distinct Preview experience: Plan discovers/drafts/queries, Act changes ontology definitions, with delegated identity and geography/conversation-protection limits. [P3] This does not authorize financial ledger writes. Separate authors from query consumers; reject protection/residency mismatches instead of weakening CMK requirements or enabling unapproved cross-geo settings.

### Q4: Why might Prep-for-AI verified answers stop guiding an imported source?

Current import copies supported schemas/instructions, not verified answers; the agent then uses its own source configuration rather than live model Prep-for-AI settings. Reimport overwrites existing source configuration. [P2] Version configurations, inventory/recreate required scenarios and validate before publication. Matching templates execute authored DAX with parameters; unmatched questions use generated DAX. Template support is not default template-only enforcement. A mandatory approved-template gate needs verified native support or a controlled gateway, not a prompt pretending it is enforced.

### Q5: How do Genie, Analyst, GCP and AWS differ in execution?

Genie Chat is structured while Agent mode supports multi-step/files/MCP; examples/trusted assets/evaluation benchmarks differ. Read-only SQL does not prove external tools have no side effects. [P4] Cortex Analyst's cited REST method returns generated SQL/text/suggestions, while VQR supplies relevant logical SQL context; application execution and broader Cortex Agents orchestration remain separate. [P5][P6] GCP's full concepts now confirm context/tools, stateful/stateless modes, source-specific Preview and IAM: Viewer inspects, User chats; A2A delegation is not source/audience authorization. [P7] AWS Topics combine enrichment/relationships/instructions/owner-viewer controls; SPICE and Direct Query cannot mix within one Topic and dataset RLS applies during runtime joins. [P8] All still need correct business grain and execution identity.

### Q6: What makes custom Text-to-SQL a deliverable rather than an LLM connection?

Separate approved vocabulary/metrics, allowed semantic objects, caller identity, least-privilege read-only database roles, structured query checks, time/usage budgets and complete retrieval. Use established parsers/database controls, not string blacklists or prompts alone, and never broaden a shared identity for convenience. Delegated tools/agents need explicit context/audiences. Answers include units/period/metric/query/data revisions and limits; insufficient evidence yields an explicit refusal/limitation. Financial writes, posting/payments and metadata publication need separate authorization. No production gateway was implemented/tested here.

### Q7: How can evaluation/TCO avoid example-driven inflated scores?

Separate authored examples/templates, tuning questions and independent approved acceptance sets across metric/date/currency ambiguity, paraphrases, no-answer/denials, joins/nulls, pagination, schema/config revisions and permission changes. Genie explicitly keeps evaluation benchmarks out of tuning context. [P4] Template/VQR matches are not universal accuracy. Validate values/scope/identity/coverage before latency/query/cost metrics. No evaluations ran here. Synthetic A native=3000+50N and B controlled custom=11000+10N cross at N=200 million matched questions/month. Fix semantics/identity/models/tools/SLO, include licenses/capacity/inference/queries/semantics/gateways/logs/evaluation/ops, not vendor quotes.

## 🧭 Architecture, decision tree and sequence

Approve financial semantics/audiences, then evidence routing/context, templates/generation, authorized execution, coverage and explanation separately from authoring/business actions.

```mermaid
flowchart TD
 A[Financial natural-language analytics] --> B[Approve metrics periods currencies audience watermark]
 B --> C{Eligible native semantics/identity already fit?}
 C -->|Yes| D[Qualify native Data Agent]
 C -->|Cross-platform or hard gate| E[Qualify operable controlled gateway]
 D --> F[Separate context/template/VQR/execution stages]
 E --> F
 F --> G[Validate matched values rights coverage revisions]
 G --> H{Ambiguous out-of-scope insufficient or unmeasured?}
 H -->|Yes| I[Clarify/refuse/limit explicitly]
 H -->|No| J[Units periods revisions with result]
 J --> K[Separate reporting/posting/metadata approval]
```

```mermaid
flowchart LR
 U[Financial question and caller identity] --> B[Approved business semantics]
 B --> C[Agent routing and scoped context]
 C --> T[Qualified authored-template path]
 C --> G[Qualified query-generation path]
 T --> E[Native read-only execution with caller scope]
 G --> E
 E --> R[Result coverage and value checks]
 R --> A[Answer with units period revisions and watermark]
 D[Versioned Gold metrics and semantic objects] --> E
 P[Source identity access and governance policies] --> E
 V[Authoring/configuration review] --> C
 A --> O[Separate reporting/posting approval]
```

```mermaid
sequenceDiagram
 participant U as Finance user
 participant A as Analytical agent
 participant S as Semantic/query layer
 participant E as Authorized engine
 participant V as Result gate
 U->>A: Question with authenticated identity
 A->>S: Resolve metric period currency source
 S-->>A: Approved definition and query/template contract
 A->>E: Qualified authored/generated read query
 E-->>V: Result with execution/coverage metadata
 V->>V: Check values scope completeness units revisions
 alt Ambiguous or insufficient
 V-->>U: Clarification/refusal/limitation
 else Qualified evidence
 V-->>U: Bounded analytical answer
 end
 Note over A,E: Design only; no agents, SQL/DAX or configuration changes
```

![Financial agents: semantics, queries, identity and coverage](enterprise-data-ai-20261222/finance-data-agent-semantic-execution-selection/architecture.en.svg)

**Metadata is not permission; examples are not all-question accuracy; SQL is not execution; ontology edits are not financial writes.**

## 📊 Platform and architecture decision matrix

| Approach | Customer fit | Semantic/query mechanism | Execution/governance | TCO/PoC focus |
| --- | --- | --- | --- | --- |
| Fabric Data Agent+IQ [P1–P3] | Fabric/Power BI/Entra semantic assets | Base GA; generated DAX versus Preview templates/ontology | User read-only; schema≠permission; author/query roles/geography | Capacity/AI/queries/semantics/evaluation; imports are not live sync |
| Databricks Genie Agents [P4] | UC/metrics and SQL engineers | Agent-local knowledge/trusted assets; Chat versus Agent mode | Readonly SQL≠external-tool rights; evaluation not tuning context | Warehouses/AI/multi-step tools/context/evaluation/on-call |
| Snowflake Cortex Analyst [P5][P6] | Semantic views/SQL/API applications | Cited API generates SQL; VQR guides rather than directly templates | Application execution identity/coverage; Cortex Agents separate | Analyst/warehouses/semantics/VQR/gateway/ops |
| GCP Conversational Analytics [P7] | BigQuery/Looker/API applications | Context/tools/stateful/stateless/A2A; source Preview differs | Full concepts read; User/Viewer differ; source/delegated rights/retention untested | API/models/queries/apps/state/evaluation; not identical SQL agents |
| AWS Quick Topics [P8] | Quick Sight datasets/semantic consumption | Enrichment/relationships/instructions; no SPICE/DQ mixing | Owners/viewers/dataset RLS during joins; business grain separate | Licenses/data/queries/multi-dataset semantics/support/evaluation |
| Controlled open-source custom | Cross-platform teams owning full engineering | Approved vocabulary/semantics/templates/query gateway/models | Established parser+DB roles/scope/budgets/coverage; prompts≠rights | Models/queries/semantics/security integration/evaluation/logs/gateway/ops |

Compare complete analytical systems, not ontology/knowledge/VQR/templates/query APIs/engines as one mechanism.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month; N million matched questions at fixed semantics/identity/models/tools/coverage/freshness/SLO. A native integration, B controlled custom, not brands. Quote capacity/multi-step queries/evaluation/ops.

`A = 3000 + volume × 50; B = 11000 + volume × 10`

| Million eligible analytical questions/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 20 | 4,000 | 11,200 |
| 200 | 13,000 | 13,000 |
| 1,000 | 53,000 | 21,000 |

Synthetic native/custom implementation intersection: **200** million matched analytical questions/month. 200 million/month is hypothetical, not native limits, accuracy, model capability or measured economics.

No financial data/agents/ontologies/SQL/DAX/imports/evaluation sets executed. No measured accuracy/refusal/latency/vendor ranking. Full GCP concepts were reviewed after connectivity recovered, not executed.


## 🛠️ Presales and production checklist

- [ ] Finance approves metrics/periods/currencies/refunds/revisions
- [ ] Separate semantics/context/templates/generation/execution/coverage
- [ ] Qualify current GA/Preview/runtime/source mechanisms
- [ ] Version imports/authoring and regress changed configurations
- [ ] Caller access is not schema selection or prompts
- [ ] Read-only SQL is not every attached tool read-only
- [ ] Separate examples/tuning/independent acceptance with unknowns intact
- [ ] Include semantics/inference/queries/gateways/evaluation/logs/on-call

### Daily capability radar (verified vs unverified)

Current Fabric base Data Agent is GA; standard advanced DAX differs from Preview templates/configurations. Prep-for-AI imports omit verified answers and are not live sync. [P1][P2] Ontology Agent remains a distinct Preview authoring/query experience. [P3] Genie Agents, formerly Spaces, distinguishes structured Chat from Agent mode files/MCP, invalidating blanket structured-only descriptions. [P4] No model quality was measured.

### Sources / 来源

- **[P1] [Fabric data agent current overview](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Current overview calls the base feature generally available, with user-credential read-only source access and SQL/DAX/KQL execution. Specific configurations/Purview integrations have their own Preview scope; an agent is not merely SQL text generation.; accessed 2026-12-23.
- **[P2] [Fabric semantic source configuration and template behavior](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-semantic-model-sources)** — Advanced DAX generation is GA in standard runtime; authored example/template execution is Preview. Prep-for-AI import copies supported settings, not verified answers, and changes the active configuration owner rather than creating live sync. Schema selection is not a permission boundary.; accessed 2026-12-23.
- **[P3] [Fabric Ontology Agent Preview](https://learn.microsoft.com/en-us/fabric/iq/ontology/how-to-use-ontology-agent)** — A distinct authoring/query agent: Plan versus Act, delegated identity, supported engine queries and ontology changes. Preview geography/conversation protection limitations require qualification, not weakening protections.; accessed 2026-12-23.
- **[P4] [Databricks Genie Agents concepts](https://docs.databricks.com/aws/en/genie-agents/concepts)** — Former Genie Spaces; agent-local knowledge store, trusted assets and evaluation benchmarks are distinct. Chat structured data differs from Agent mode files/MCP/subagents. Read-only generated SQL is not proof every attached external tool lacks side effects.; accessed 2026-12-23.
- **[P5] [Snowflake Cortex Analyst REST API](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst/rest-api)** — The message method generates SQL from semantic models/views and returns typed text/suggestions/SQL content. Application execution and broader Cortex Agents orchestration must not be conflated.; accessed 2026-12-23.
- **[P6] [Cortex Analyst VQR](https://docs.snowflake.com/en/user-guide/views-semantic/verified-query-repository)** — Relevant verified logical SQL examples guide generated SQL; this is not the same contract as direct authored-template execution. Verified fields do not certify every future response.; accessed 2026-12-23.
- **[P7] [Conversational Analytics API concepts](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/key-concepts)** — Full official concepts reviewed after connectivity recovered: source-specific Preview scope, creator/consumer IAM, User versus Viewer, stateful/stateless history and A2A delegation differ. Agent access does not by itself prove source execution/audience correctness; no API was run.; accessed 2026-12-23.
- **[P8] [AWS Quick Topics](https://docs.aws.amazon.com/quick/latest/userguide/topics-how-it-works.html)** — Topics combine enriched datasets, relationships/instructions and author/viewer permissions. SPICE and Direct Query cannot mix in one Topic; dataset RLS applies to runtime joins. Native joins do not replace business-grain validation.; accessed 2026-12-23.

> Financial agent selection/semantics/execution contracts, not prompt competition, a model benchmark, access testing or financial reporting advice. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
