# Insurance Data Agent FAQ: semantic context, current permissions and complete answers are independent contracts

> [中文](insurance-governed-data-agents-selection-faq.md) · [H5](enterprise-data-ai-20261225/insurance-governed-data-agents/workbench.en.html) · [7-Card](enterprise-data-ai-20261225/insurance-governed-data-agents/cards.en.html)
> Insurance analytics architecture and synthetic support budgets. No native LLM calls, real policies or accuracy/token/latency evaluation. Chinese H5 rules do not establish native language support. Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Freeze expense/claims/premium periods, definitions, grain and audience**: semantic models, ontologies and glossaries provide context, not source authority or filing approval.
- **Fabric GA does not make every companion GA or non-English supported**: read-only identity, Read permission, five sources/region/chat limits differ from Preview configurations/ontology. [A1–A3]
- **Genie knowledge, trusted assets and benchmarks differ**: local knowledge does not edit UC;benchmarks are evaluation-only. Chat/Agent/files/Inspect/tools need separate review. [A4–A6]
- **Analyst, Search and Agents have different contexts**: default accept can continue with available tools;discovery can silently omit inaccessible resources. Successful responses do not prove complete queries. [A7–A9]
- **Native or open-source choices need current-access and semantic/coverage tests**: valid SQL is not correct period/denominator;sharing does not grant sources or remove TCO/audits. [A10–A12]

## 🎯 Customer and architect Q&A

### Q1: Why aren't schemas and one prompt enough for insurance ratios?

Define earned/received premiums, incurred/paid claims, expense classes, accounting dates, currency, grain and versions. Put approved metrics/joins/periods in semantics;ontology/glossaries provide shared context while data systems enforce current access. A regional user's authorized subset must not be presented as the entire company. Return scope/as-of, definitions, queries/citations and missing/partial status. Natural-language authority or valid syntax does not certify metrics, access, filing or individual decisions.

### Q2: Which Fabric Data Agent/IQ boundaries should not be mixed?

GA Data Agent uses requesting-user read-only SQL/DAX/KQL. Semantic queries use Read without Build;initial configuration needs Write and configurations/examples/templates are Preview. [A1][A2] Matching templates execute authored DAX. PrepAI import switches active settings, excludes verified answers and doesn't automatically follow later model edits. Ontology is Preview with definitions/bindings/source-owned DAX, not a query engine or automatically materialized instance graph;old experience retires January 31,2027. [A3] Non-English/direct PDF/DOCX/TXT are unsupported;five-source, same-region and25-row/column chat limits are not complete exports. Review document/region/language alternatives separately.

### Q3: How do Genie benchmarks, trusted assets and files differ?

Former Spaces now use UC plus agent-local knowledge, which does not change UC metadata. [A4] Trusted assets are author-verified query/function logic;benchmark questions/SQL evaluate, not enrich context. Inspect Public Preview does not replace semantic/access tests. Chat differs from Agent mode/files/MCP. Files need entire managed volumes, READ VOLUME, workspace/SQL entitlements and regional/cross-Geo eligibility, not selected files or external volumes. [A5] Managers can see messages, not query results;no-training is not no processing or universal transcript privacy. [A6]

### Q4: Why review tool availability/context after successful Cortex responses?

Analyst uses Semantic Views/legacy YAML with Cortex roles, source SELECT and search USAGE. Search/custom/code/MCP contexts differ. [A7][A8] No-tool Agents can converse from general knowledge without account queries. Default top-level orchestration.tool_not_accessible=accept warns for inaccessible named checked tools and continues;discovered items can be silently omitted. Reject covers prechecked types, not late SQL/custom/code failures. [A9] Handle warnings, actual coverage and late errors, not partial answers as complete reporting. Mode changes must reach the committed default version/alias, not only LIVE.

### Q5: How do BigQuery, AWS and open-source choices compare?

BigQuery search confirms SQL/GQL, selected permitted sources, VPC-SC and noDML/remote functions;full deployment/privacy was not tested. [A10] Quick Sight Topics support up12 datasets, either SPICE or DirectQuery, relationship metadata and runtime dataset RLS;owners configure, viewers ask. [A11] Limits are not accuracy or equal source grain. Open-source gives model/SQL/RAG/UX control but requires narrow DB permissions, read-only curated views, current identity, parameters/timeouts/audits, semantic versions, coverage and human review. Query checkers are not authorization and external tracing must not receive sensitive data by default. [A12] This workbench is not a five-platform benchmark.

### Q6: How should acceptance/TCO prevent attractive but incorrect answers?

Freeze approved questions, definitions/periods/denominators, role positive/negative tests, missing/late failures, truncation, template matches/parameters, regions and document versions. Record executed queries, coverage and warnings. Missing required sources need HOLD/explicit partial, not zero or general-knowledge guesses. Filing/individual decisions require separate review. Include query/BI, AI, index/docs, semantics/ontology, model/Agent migrations, audits/support/access regressions. The200-domain crossover is synthetic;accuracy/latency/token data do not exist.

## 🧭 Architecture, decision tree and sequence

Approved insurance gold and metrics/ontology bindings are separate. Queries/RAG use current caller and tool contexts. Responses retain period/version/coverage;filing and individual decisions remain reviewed.

```mermaid
flowchart TD
 A[Insurance business questions] --> B[Freeze metrics grain period caller]
 B --> C{Approved semantics/gold exist?}
 C -->|No| H[Build versioned semantics/current access]
 C -->|Yes| S[Native Agent or owned custom stack]
 S --> Q[GA/preview/language/region/files/sources]
 Q --> P[Current native reads and tool contexts]
 P --> V{Required coverage known and complete?}
 V -->|No| X[HOLD/explicitpartial;no guessed amounts]
 V -->|Yes| R[Metric period asof queries citations]
 R --> B1[Independent filing/individual review]
 B1 --> T[Access/semantic regressions and fullTCO]
```

```mermaid
flowchart LR
 G[Approved insurance gold] --> S[Metric/ontology bindings]
 S --> Q[Authorized SQL DAX KQL]
 D[Approved documents] --> R[Scoped retrieval/toolcontext]
 Q --> C[Coverage period version]
 R --> C
 C --> A[Scoped answer or partial/HOLD]
 I[Caller policy language region warnings] -.-> Q
 I -.-> R
 A --> H[Separate human decisions/filing]
 V[Semantic/Agent default versions/regressions] -.-> S
```

```mermaid
sequenceDiagram
 participant U as Insurance reader
 participant A as Data Agent
 participant Q as Query/retrieval tool
 participant P as Data policy
 participant R as Reporting reviewer
 U->>A: Question period identity
 A->>P: Native scope/access
 P-->>Q: Permission or denial
 Q-->>A: Results/coverage/warnings
 A-->>U: Defined scope/asof or partial/HOLD
 U->>R: Separately approved reporting
 Note over U,R: General knowledge or success does not prove every source queried
```

![Insurance questions: semantics→access→coverage→review](enterprise-data-ai-20261225/insurance-governed-data-agents/architecture.en.svg)

**Semantics, source access, tool contexts, coverage and filing/individual authority differ. No model evaluation results exist here.**

## 📊 Platform and architecture decision matrix

| Platform | Semantics/customer | Current read/context | Stage/mode/scope | Acceptance | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [A1–A3] | PBI/gold+Ontology Preview;M365 | Requesting user/RLS;Read/config Write | GA Agent/English/five sources/same region | Templates/PrepAI/25 rows not export | Query/BI/AI/semantics/migrations/audits |
| Databricks [A4–A6] | UC+local knowledge;data/ML | User UC/READVOLUME;tool modes | Chat/Agent/files;Inspect/subagent stages | Evaluation-only benchmarks/volumes/Geo | Warehouse/AI/files/index/curation |
| Snowflake [A7–A9] | Semantic Views/Analyst/Search/Agent | Roles/SELECT/USAGE/tool context | Default accept/precheck/late failures/versions | Warnings/discovery omissions/partial | Query/AI/search/tools/versions/audits |
| BigQuery [A10] | Views/glossaries/verified queries;GCP | Selected permission/VPC-SC | SQL/GQL;deployment/privacy pending | Search isn't actual benchmark | Query/AI/semantics/privacy/support |
| AWS [A11] | Topic/relationships;AWS analytics | Runtime dataset RLS;owner/viewer | 12 datasets;SPICE/DQ not mixed | Limits/joins aren't accuracy | BI/query/AI/semantics/governance |

Open-source is discussed in FAQ. Source limits are not accuracy/capacity;semantics do not authorize and native benchmarks differ from this study.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month:N approved domains. Custom context support A=4800+100N;integrated support B=16800+40N. Not model/API/query prices or accuracy.

`A = 4800 + volume × 100; B = 16800 + volume × 40`

| Approved domains N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 40 | 8,800 | 18,400 |
| 200 | 24,800 | 24,800 |
| 400 | 44,800 | 32,800 |

Synthetic context-support crossover: **200** approved business domains. 200 is maintenance arithmetic, not accuracy, source caps, model quality or real SKUs.

No native Agent/LLM or customer metrics/access evaluation. No accuracy, tokens, latency or confidence data;these are architecture cards.


## 🛠️ Presales and production checklist

- [ ] Fix metrics/periods/grain/denominators
- [ ] Test current roles/sources positive and negative
- [ ] Separate Read/config Write/sharing
- [ ] Qualify stage/language/region/files
- [ ] Regress templates/parameters/PrepAI/verified answers
- [ ] Separate benchmarks/knowledge/trusted assets
- [ ] Handle tool contexts/precheck/late failures
- [ ] Record actual coverage/warnings/partial
- [ ] Align Agent default versions and semantics
- [ ] Quote query/BI/AI/index/curation/audits

### Daily capability radar (verified vs unverified)

Fabric GA differs from Preview configs/ontology, English and regional limits;old ontology retires January 31,2027. [A1–A3] Genie December 23 clarifies modes/evaluation-only benchmarks;Cortex default accept/version scope needs review. [A4][A9] No December 25/26 launch or measured accuracy breakthrough.

### Sources / 来源

- **[A1] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Fetched:GA,requesting-user read-only SQL/DAX/KQL,Read not Build for semantic queries;five sources,same-capacity-region restrictions,non-English unsupported,files not direct sources,25-row/column chat cap. Sharing agent doesn't grant source access.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[A2] [Fabric semantic source configurations](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-semantic-model-sources)** — Fetched:advancedDAX GA;source configs/example templates Preview and matching executes authored DAX;initialWrite to configure versusRead to query. PrepAI import switches active config,verifiedanswers excluded;modelQ&A retirement requires updated indexing settings.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[A3] [Fabric IQ Ontology](https://learn.microsoft.com/en-us/fabric/iq/ontology/overview)** — Fetched:Preview;business definitions/bindings/source-owned DAX metrics;not general query engine or automatic instance-graph materialization. Current flexible entities/versions;old experience retiresJanuary31,2027.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[A4] [Genie Agents concepts](https://docs.databricks.com/aws/en/genie-agents/concepts)** — Fetched,updatedDecember23:formerlySpaces,UC plus agent-local knowledge store,read-only generated SQL;trusted assets versus evaluation-only benchmarks;Inspect PublicPreview,Chat versusAgent modes andBeta subagents differ.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[A5] [Genie managed-volume analysis](https://docs.databricks.com/aws/en/genie-agents/volumes)** — Fetched:Agent mode only,entire managed volume,READVOLUME/workspace/SQL entitlements,region/cross-Geo;no external/MyFiles volumes. Supported file content isn't generic Chat capability.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[A6] [Databricks AI trust](https://docs.databricks.com/aws/en/databricks-ai/databricks-ai-trust)** — Fetched:UC permissions,feature-specific data/residency/partner processing;Genie managers can view messages not queryresults. No-training isn't no processing or universal transcript privacy.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[A7] [Cortex Analyst and Semantic Views](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst)** — Fetched:SemanticViews recommended;legacy YAML supported;Analyst roles/sourceSELECT/searchUSAGE distinct. Structured SQL generation/execution andcross-region qualification are separate.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[A8] [Cortex Agents](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents)** — Fetched:Analyst/Search/code/custom/MCP tools have different execution contexts;no tools permits general LLM conversation,not account queries. Accuracy/citations not guaranteed;external tools use public internet.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[A9] [Inaccessible-tool handling](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents-inaccessible-tool-handling)** — Fetched:top-level orchestration.tool_not_accessible defaultaccept/reject/legacy;precheck only named checked types,discovery can omit inaccessible resources without warning;SQL/custom/code fail later. Versioned default spec needs committed version/alias change.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[A10] [BigQuery Conversational Analytics](https://docs.cloud.google.com/bigquery/docs/conversational-analytics)** — Current official search:SQL/GQL,selected permitted sources,VPC-SC,no DML/remote functions;glossaries/verifiedqueries andprompt-data processing qualifications. Direct Google retrieval failed;full deployment/privacy/API support not tested.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[A11] [AWS Quick Sight Topics](https://docs.aws.amazon.com/quick/latest/userguide/topics-how-it-works.md)** — Fetched:up12 datasets,SPICE orDirectQuery notmixed in oneTopic,relationships/instructions anddatasetRLS at runtimejoins;Ownerconfig versusViewerquestions. Product current docs use AWSQuick/QuickSight names.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[A12] [Open-source SQL agent reference](https://docs.langchain.com/oss/python/langchain/sql-agent)** — Fetched:generated SQL execution has risks;scope DBpermissions narrowly andreview/human-in-loop. No framework tutorial proves production RLS,security,accuracy or every backend compatibility. No model or external tracing executed here.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> For insurance, Data/AI, identity, application/compliance owners. Public reference/synthetic budgets, not native accuracy, language, filing or individual approval. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
