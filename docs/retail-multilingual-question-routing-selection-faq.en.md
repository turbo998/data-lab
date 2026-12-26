# Retail multilingual questions FAQ: translated UI is not native Chinese, metric equivalence or data authority

> [中文](retail-multilingual-question-routing-selection-faq.md) · [H5](enterprise-data-ai-20261226/retail-multilingual-question-routing/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/retail-multilingual-question-routing/cards.en.html)
> Language-routing architecture and synthetic budgets. No translators, Agents/SQL/models, customers, Chinese accuracy or latency/region measurements. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fix business intent first.** Metrics/grain/period/calendar/currency/tenants/sources/as-of need clarity.
- **Fabric currently supports English only.** Translation is an independent application boundary, not native Chinese or additional rights. [L1]
- **History is not complete result storage.** Fabric can reset/cap; Cortex cannot see previous SQL results. [L1][L3]
- **Qualify each language/model/region/consumer.** Synonyms/templates help, but no Chinese coverage/quality rankings.
- **Unknown is not zero.** Ambiguous entities/periods/sources/rights/coverage HOLD; no automatic ordering/refunds.

## 🎯 Customer and architect Q&A

### Q1: Why not translate 'last-month member contribution' directly to English SQL?

Confirm membership, contribution versus revenue/margin, order/member grain, fiscal/calendar month, timezone/currency/channel/tenant, refunds and source/as-of/coverage. A fluent translation can change business meaning. Bind original and approved normalized intent to metrics/typed parameters. Logs may be sensitive; qualify purpose/access/retention. Ambiguity confirms first; translation adds neither data nor action authority.

### Q2: Does a Chinese website make Fabric natively Chinese?

No. Current documentation excludes non-English questions/instructions/examples. Read-only requesting-user/source permissions, same-capacity region, history reset and25-row/column caps still apply. [L1] An independent app translator needs glossary/model/egress/residency/intent checks and actual identities/consumers. Semantic DAX/configuration/templates remain source-governed. [L2] No translator/Agent/model was invoked.

### Q3: How resolve 'the second product' follow-ups?

Fabric history may reset and outputs are capped, not complete data. [L1] Cortex processes full history each request, increasing compute, but cannot access prior SQL results to identify the second product. Long/changing intent should reset. [L3] Require approved entity/result references, periods/metrics/source versions and current readers; do not guess top2 or reuse another person's cache. Missing entities require confirmation, not zero.

### Q4: How compare five multilingual paths fairly?

Use approved paired intents, canonical gold metrics, identity/tenant/source/as-of/calendar/currency. Separate native question language from app translation. Genie context/UC/modes, Cortex semantic/SQL/execution, BQ parameter types/descriptions/matching and Quick modes/RLS differ. [L3–L7] Native language coverage/quality was not measured in current models/regions/consumers: unknown, not universally supported or unsupported. Verified logic is not100% translation truth.

### Q5: How combine structured questions with bilingual document RAG?

Original intent → governed glossary/metrics/parameters → confirmation → read-only structured query plus independent authorized document RAG → current readers/source/ACL → entity/period/currency/as-of/coverage/citations → review. Quoted documents are not SQL/tool authority. Translator/model/index/cache/log egress/retention/revocation differ. Fabric does not directly read PDF/DOCX/TXT or standalone CSV; documents need a separate ingestion/retrieval contract. [L1] Actions require independent approval.

### Q6: What do language PoCs and costs prove?

Approved pairs test ambiguity/negation/synonyms/fiscal periods/currencies/entities/reset/capped outputs/missing data/permission errors; qualify native/app paths, current identities/regions/coverage/citations/logs/egress/models/budgets. No accuracy/P95/tokens benchmark ran. Synthetic A10000+24N/B20000+4N cross at500 thousand support units and USD22000, not rates or ROI. Include translation/models/query/BI/RAG/index/cache/log/governance/review and exit overlap.

## 🧭 Architecture, decision tree and sequence

Original intent → glossary/metrics/parameters → confirm → structured/RAG → current rights/source → versioned results → review.

```mermaid
flowchart TD
 A[Original intent] --> I[Metric/entity/period/currency/tenant]
 I --> C{Clear meaning?}
 C -->|No| H[Confirm/HOLD]
 C -->|Yes| L{Qualified native language?}
 L -->|Yes| Q[Scoped query]
 L -->|No| T[Qualified app translation or HOLD]
 T --> Q
 Q --> R[Current rights/coverage/version]
 R --> V[Results/review]
```

```mermaid
flowchart LR
 O[Original intent] --> G[Glossary/metrics/params]
 G --> C[Confirm]
 C --> Q[Structured query]
 C --> D[Independent document RAG]
 I[Current identity/source/ACL] -.-> Q
 I -.-> D
 Q --> R[Versioned results]
 D --> R
 R --> V[Review/approval]
 H[History/retention/region] -.-> R
```

```mermaid
sequenceDiagram
 participant U as User
 participant G as Glossary
 participant Q as Query
 participant R as Reviewer
 U->>G: Original intent
 G-->>U: Confirm metric/entity/period/currency
 G->>Q: Approved params/identity
 Q-->>R: Source/version/coverage or HOLD
 R-->>U: Scoped result
 Note over U,R: Translation is not rights; history is not complete data
```

![Multilingual questions: intent, metrics, query and rights](enterprise-data-ai-20261226/retail-multilingual-question-routing/architecture.en.svg)

**Original/native language, semantic metrics, current reader, history/results, document RAG and action authority differ.**

## 📊 Platform and architecture decision matrix

| Path | Language/intent | Semantics/query | Identity/results | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [L1][L2] | Native English/app separate | SQL/DAX/KQL/params | User/region/cap | Intent/consumer/coverage | CU/translation/models |
| Databricks [L5] | Language qualification | UC/context/modes | Current roles/results | Pairs/entities/metrics | Query/AI/ops |
| Snowflake [L3][L4] | Language qualification | Semantic/SQL | No prior SQL results | Execution/params/reset | AI/query/history |
| Google [L6] | Language qualification | Verified params/types | Caller/source/log | Matching/intent | Query/models/logs |
| AWS/Open [L7] | App/native separate | Topics/models/guards | RLS/modes/cache | Scope/meaning/QA | BI/models/review |

Not Chinese support/accuracy rankings. Each model/region/version/consumer needs qualification; unknown is not zero.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month, N thousand language-support units. A10000+24N/B20000+4N cross at500/22000, not prices/tokens/quality/ROI.

`A = 10000 + volume × 24; B = 20000 + volume × 4`

| Thousand language-support units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 12,400 | 20,400 |
| 500 | 22,000 | 22,000 |
| 1,000 | 34,000 | 24,000 |

Synthetic language-support crossover: **500** thousand language-support units. 500 proves neither quality, rights, performance nor rates.

No translators/Agents/SQL/models/native languages. Accuracy/P95/tokens/identity/regions/full costs need PoCs.


## 🛠️ Presales and production checklist

- [ ] Original and approved intents
- [ ] Metrics/entities/calendar/currency/tenant
- [ ] Language/glossary/model versions
- [ ] Native versus app paths
- [ ] Current rights/source/as-of/coverage
- [ ] History/resultrefs/reset/caps
- [ ] Separate structured/document ACLs
- [ ] Synonyms/ambiguity/negatives
- [ ] Egress/log/retention/revocation
- [ ] Quotes/review/no automatic actions

### Daily capability radar (verified vs unverified)

Fresh Fabric English-only/history/caps and Cortex full-history/no-prior-results, plus BQ parameter descriptions/types/caller. [L1–L7] Bilingual documentation is not a native language breakthrough.

### Sources / 来源

- **[L1] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — FreshfullDecember11Englishonly/questioninstructionexamples/currentuser/readonly/samecapacityregion/historyreset/25rowscols;notnativeChinese orcompleteexports.; accessed 2026-12-27.
- **[L2] [Fabric semantic sources](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-semantic-model-sources)** — FreshsemanticDAX/Previewtemplates/importcontext/parameters/hiddencolumns;translationnotnewpermission orcanonmetric.; accessed 2026-12-27.
- **[L3] [Cortex Analyst](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst)** — Freshfullhistoryeachrequest/compute/noaccesspreviousSQLresults/resetlongintent/semanticviews/roles;languagecoverage/qualitynotcertified here.; accessed 2026-12-27.
- **[L4] [Cortex Analyst API](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst/rest-api)** — FreshSQL/text/suggestions notcompletequeryresultcontract;execution/sourceSELECT separate.; accessed 2026-12-27.
- **[L5] [Genie agents](https://docs.databricks.com/aws/en/genie-agents/concepts)** — FreshUC/localcontext/trusted/evaluationonly/modes/consumer;notmeasuredChinesequality ortranslationauthority.; accessed 2026-12-27.
- **[L6] [BigQuery Data Agents](https://docs.cloud.google.com/bigquery/docs/create-data-agents)** — Freshfullverifiedqueryparameter/types/descriptions/test/source/log/currentcaller;noChineseaccuracyclaim.; accessed 2026-12-27.
- **[L7] [Quick Topics](https://docs.aws.amazon.com/quick/latest/userguide/topics-how-it-works.html)** — Freshdatasets/relationships/modes/owner-viewer/RLS;languageandqualityrequireactualregion/model/consumerqualification.; accessed 2026-12-27.

> Retail Data/BI/AI, language, identity/residency and business owners. Public/synthetic, no personal data. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
