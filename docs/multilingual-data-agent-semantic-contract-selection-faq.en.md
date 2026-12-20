# Multilingual data Q&A FAQ: translation is not semantic equivalence; chat history does not inherit identity or metric contracts

> [中文](multilingual-data-agent-semantic-contract-selection-faq.md) · [H5](enterprise-data-ai-20261220/multilingual-data-agent-semantic-contract/workbench.en.html) · [7-Card](enterprise-data-ai-20261220/multilingual-data-agent-semantic-contract/cards.en.html)
> Synthetic retail/CFO language architecture/budget; no cloud model calls, Chinese accuracy tests or real data queries. Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric** reuses Power BI measures, but current Data Agent docs are English-only. Chinese gateways are separately tested paths; GA DAX and Preview templates/imports differ.[L1][L2]
- **Databricks** curates knowledge/trusted assets, with other languages and English wrappers, not guaranteed Chinese quality. Match Chat/Agent/Flash modes.[L4][L5]
- **Snowflake** uses semantic views/relationships with legacy YAML support. Chinese documentation/embeddings don't certify Text-to-SQL; history lacks previous SQL results.[L6]
- **BigQuery / AWS** configure source/API/context/query-engine paths separately. Chat/QueryData differ and GenerateQuery alone doesn't validate semantics/access; Chinese quality unconfirmed here.[L7][L8][L9][L10][L11]
- **Common rule**: preserve original/canonical meaning with metric/period/currency/unit/grain/tenant/versions. Translation never changes identity; ambiguity/truncation stays explicit.

## 🎯 Customer and architect Q&A

### Q1: Why can monthly sales be wrong in both languages?

Month can be calendar/fiscal/last30days and sales gross/net/tax/order/shipping. Currency/Chinese display units can change multipliers. Approve metric/calendar/unit/grain/cutoff contracts; compare both languages to one result, not only fluent translations.

### Q2: What must a language gateway preserve?

Keep original question, controlled canonical interpretation, confirmed entities/metrics/period/units, trusted identity/source/semantic version. Translate display text, not principals/tenant/opaque IDs/access predicates. Clarify ambiguity/missing fields, never guess scope/units/dates or zero unknowns. Expose interpretive differences.

### Q3: Do bilingual docs mean native Chinese Fabric support?

No. Current docs explicitly exclude non-English and recommend English questions/instructions/examples. These teaching materials certify no Chinese support. A separate translation/canonical gateway needs end-to-end semantics/identity/model/cost tests; English quality cannot become a Chinese claim. Data Agent is read-only structured, not direct files.[L1]

### Q4: How migrate templates/verified answers?

GA advanced DAX differs from Preview templates: matches execute authored DAX with parameters, not new generation. Prep import switches active configuration/excludes verified answers; later model changes don't automatically update agents. Preserve measures/groupings/filters, rebuild examples and test. Write configuration, caller Read/RLS and schema selection differ.[L2]

### Q5: Are ontology/knowledge stores access layers?

No. Fabric Ontology Preview provides semantics/mappings; source-native SQL/KQL/DAX executes with source rights/context freshness. Genie knowledge stores don't alter UC metadata; trusted assets answer, benchmarks only evaluate. Manage shared semantics, agent hints and permissions separately.[L3][L4]

### Q6: How test other platforms/languages?

Genie permits other languages but English wrappers may produce English. Cortex views/YAML/source roles don't confirm native Chinese here. GCPsource/chat/QueryData context differs; AWSGenerateQuery converts SQL only. Match language questions/contracts/access/results per path, not all-platform support claims.[L4][L5][L6][L7][L8][L10]

### Q7: Why not rely on chat history/results?

History can truncate/reset/change intent. Fabric limits/summarizes data rather than entire datasets; Cortex can't refer to previous SQL result lists; GCP truncates and distinguishes modes. Restate critical entities/metric/period/context. Complete exports use separately authorized query/BI paths, not chat top rows.[L1][L6][L8]

### Q8: Why can GCP context updates appear stale?

Staging isn't a merge; provide complete context/sources and explicitly choose STAGING or published remains active. Database QueryData uses context sets/no system instructions; BigQuery/Looker don't support it. Table selection isn't source security. Review promotion/rollback, not silent mixed definitions in one long chat.[L7][L8]

### Q9: How verify semantics instead of marketing accuracy?

Design matched Chinese/English paraphrases/SKUs/units/calendars/joins/RLS tests. Inspect routing/executed queries/metrics/filters/aggregation/truncation/explanation. Fluency cannot hide failures. Match mode/model/runtime/context and budget translation/multi-query/clarification/version/on-call. Below is synthetic cost only, not a model benchmark.

## 🧭 Architecture, decision tree and sequence

Preserve original/canonical contracts and independent trusted identity. Versioned semantics select source-native queries; validate results and return original-language explanations with ambiguity/truncation/support gaps.

```mermaid
flowchart TD
 A[Multilingual enterprise Q&A] --> B{Semantic estate?}
 B -->|Power BI| F[Fabric English/template Preview]
 B -->|UC| D[Genie knowledge/trusted assets/mode]
 B -->|Snowflake| S[Views/SQL access]
 B -->|GCP| G[Source/API/context version]
 B -->|AWS/DIY| W[GenerateQuery/read-only/gateway]
 F --> C[Original metric/period/unit/grain/identity]
 D --> C
 S --> C
 G --> C
 W --> C
 C --> T[Matched languages/query/results/access]
 T --> H[Verified path or explicit gaps]
```

```mermaid
flowchart LR
 U[Original question/trusted principal] --> C[Controlled canonical contract]
 C --> S[Shared semantic version]
 S --> Q[Source-native SQL/DAX/KQL]
 P[Source data/RLS/CLS] --> Q
 A[Agent context/template/mode] --> Q
 Q --> V[Metric/access/truncation/result checks]
 V --> R[Original-language explanation/gaps]
 U --> I[Independent identity/purpose]
 I --> Q
 B[Business owner/clarification] --> C
 B --> V
```

```mermaid
sequenceDiagram
 participant U as User
 participant C as Contract
 participant S as Source query
 participant V as Acceptance
 participant A as Answer
 U->>C: Original question/trusted identity
 C->>C: Confirm metric/period/unit/grain/version
 C->>S: Approved parameters/template/generated query
 S-->>V: Statement/results/access/truncation
 V-->>A: Verified result or gaps
 A-->>U: Original-language answer/interpretation
 Note over C,S: Translation/context don't authenticate or change access
```

![Language Q&A separates questions, semantic contracts, identity and results](enterprise-data-ai-20261220/multilingual-data-agent-semantic-contract/architecture.en.svg)

**Translation/context/schema selection never changes identity or permissions; fluency, executability and complete correct results differ.**

## 📊 Platform and architecture decision matrix

| Platform/architecture | Buyer/semantic path | Language/access limits | Build/operate cost | TCO/acceptance gate |
| --- | --- | --- | --- | --- |
| Fabric [L1][L2][L3] | Power BI/English data agent | English-only; templates/ontology Preview/source rights | Measures/active import/templates/versioning | Queries/translation/curation/tests, Chinese separate |
| Databricks [L4][L5] | Knowledge/trusted assets/modes | Other languages/English output, knowledge not UC | Agent/source contexts/benchmarks/modes | SQL/models/multi-step/translation/curation |
| Snowflake [L6] | Semantic views/YAML/Analyst | Chinese unconfirmed, SQL roles/previous-result gap | Metrics/relationships/examples/client history | Warehouse/inference/context/history/review |
| GCP [L7][L8][L9] | Source-specific chat/QueryData/context | Versions/methods differ, selection not security | Complete staged/published/sets/source permissions | Queries/models/translation/truncation/version/people |
| AWS/DIY [L10][L11] | GenerateQuery/Redshift/canonical gateway | SQL not semantics/identity, Chinese unconfirmed | Restricted read-only roles/dictionary/result tests | Engine/models/gateway/curation/multi-turn |

Match metric/period/unit/grain/cutoff/identity. Bilingual docs/embeddings/English benchmarks are not native Chinese guarantees.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A shared semantic/gateway versus B dedicated curation, thousand questions/month, identical semantics/identity. Not provider prices/model accuracy; translation/review additional.

`A = 800 + volume × 7; B = 2200 + volume × 3`

| Thousand data questions/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 1,500 | 2,500 |
| 350 | 3,250 | 3,250 |
| 1,400 | 10,600 | 6,400 |

Synthetic semantic-path crossover: **350** thousand data questions/month. Add translation/multi-query/clarification/semantic tests/operations, not Chinese support/accuracy proof.

PoC targets, not measurements: matched-contract languages/SKUs/units/calendar/joins/RLS/CLS/routing/query/results/truncation/context changes. No model accuracy/cloud timing/real queries.


## 🛠️ Presales and production checklist

- [ ] Preserve original and confirmed metric/period/unit/grain
- [ ] Translation never alters opaque IDs/tenant/identity
- [ ] Verify language by product/mode/model/region
- [ ] Separate GA generation/Preview templates/import/context
- [ ] Version shared semantics and agent-specific context
- [ ] Source permissions separate from table selection
- [ ] Check history/truncation/full datasets/explicit entities
- [ ] Match query/results/access, include translation/review TCO

### Daily capability radar (verified vs unverified)

Verified: Fabric Dec11 GA DAX versus Preview templates/import and pending Q&A-indexing replacement guidance; Dec10 Ontology Preview; Dec18 Genie knowledge/evaluation-only benchmarks/English wrappers; GCP complete staging/source-specific contexts. No native Chinese certificate from docs/embeddings, same-day launch or measured model quality.[L1][L2][L3][L4][L7]

### Sources / 来源

- **[L1] [Fabric Data Agent limitations](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Dec 11: English-only, read-only, no direct unstructured files; source regions/output summaries/history and example limits are separate from model correctness.; accessed 2026-12-21.
- **[L2] [Fabric semantic model sources](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-semantic-model-sources)** — GA advanced DAX versus Preview authored-query templates; Prep import switches configuration and excludes verified answers; schema selection isn't security.; accessed 2026-12-21.
- **[L3] [Fabric Ontology context](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-ontology-sources)** — Preview semantic context, not query execution endpoint; source-native SQL/KQL/DAX under caller permissions, context refresh/semantic-source limitations.; accessed 2026-12-21.
- **[L4] [Genie Agents concepts](https://learn.microsoft.com/en-us/azure/databricks/genie-agents/concepts)** — Dec 18: agent knowledge store not UC metadata; trusted assets versus evaluation-only benchmarks; other languages possible with English wrappers, not a Chinese accuracy guarantee.; accessed 2026-12-21.
- **[L5] [Genie Agents API modes](https://docs.databricks.com/aws/en/genie-agents/conversation-api)** — Chat/Agent/Management and caller data privileges differ; U2M versus M2M identity, curated contexts and tests required.; accessed 2026-12-21.
- **[L6] [Cortex Analyst semantic views](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst)** — Native semantic views preferred over legacy YAML; roles/query execution, multi-turn history lacks prior SQL results; native Chinese support not confirmed here.; accessed 2026-12-21.
- **[L7] [GCP authored context](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/data-agent-system-instructions)** — Structured context depends on data source; database QueryData uses context sets, no system instructions; staging isn't merged and published remains default.; accessed 2026-12-21.
- **[L8] [GCP API limitations](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/known-limitations)** — QueryData doesn't support BigQuery/Looker; source table selection not security; truncation and request/source limits, permissions failures not retried.; accessed 2026-12-21.
- **[L9] [GCP conversational analytics](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/overview)** — Deprecated Data QnA versus current sources/versions and validation guidance; no native Chinese quality claim.; accessed 2026-12-21.
- **[L10] [Bedrock structured data](https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base-build-structured.html)** — GenerateQuery separates natural-language SQL conversion from retrieval; Retrieve/RetrieveAndGenerate structured orchestration.; accessed 2026-12-21.
- **[L11] [Bedrock query engine permissions](https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base-prereq-structured.html)** — Redshift query engine/service-role scopes and restricted read-only precautions; generated SQL isn't a semantic or caller-identity proof.; accessed 2026-12-21.

> Global retail/CFO language architecture; synthetic budgets, no Chinese benchmark or product-support certification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
