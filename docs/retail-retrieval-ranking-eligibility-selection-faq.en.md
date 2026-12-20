# Retail recommendation FAQ: separate retrieval, ranking and eligibility; recommendations are not stock or price promises

> [中文](retail-retrieval-ranking-eligibility-selection-faq.md) · [H5](enterprise-data-ai-20261220/retail-retrieval-ranking-eligibility/workbench.en.html) · [7-Card](enterprise-data-ai-20261220/retail-retrieval-ranking-eligibility/cards.en.html)
> Synthetic ecommerce architecture/budget; no real events uploaded, recommendation training or conversion measurement. Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Microsoft**: Fabric gold data + Azure hybrid candidates + independent ranking/eligibility fits existing teams; vector search is not full personalization.[S1][S2][S3]
- **Databricks**: UC/AI Search/online features/models fits engineering teams; indexes, sync, ranking and rules are separate, with no source ABAC inheritance.[S4][S5][S12]
- **Snowflake**: Cortex candidates plus ranking/eligibility; owner's rights, filters and multi-index scope require review.[S6]
- **GCP / AWS**: Commerce Search/Personalize specialize in recommendations. Respect enrichment/no personalized caching and validate filters/unscored fillers.[S7][S8][S9][S10][S11]
- **Common gate**: original transactional services recheck stock, price, promotion eligibility and reservation. Missing candidates/scores do not broaden permissions or invent confidence.

## 🎯 Customer and architect Q&A

### Q1: Why not one vector store for everything?

Retrieval finds candidates, ranking orders them, eligibility checks current sale/region/price/promotion rules. Their freshness/failure semantics differ. Lakehouse history, request-time context and OLTP consistency require separate responsibilities.

### Q2: How avoid unavailable products/wrong prices?

Stable SKU/variant keys feed enrichment/eligibility against current catalog/price/stock rules. Show provenance/expiry and recheck atomically at checkout. Index updates do not certify current buyer eligibility or authorize changed order amounts.

### Q3: What do pre/post filters change?

Prefilter constrains candidates during search and can cost more with selective predicates. Postfilter may leave too few candidates. Define hard user/region/product constraints and measure recall/coverage/P95. Few matches are not proof of no stock; do not widen scope to fill top-k.[S2]

### Q4: Is a successful AWS filter request enough?

No. INCLUDE parameters must be complete; omitted EXCLUDE values disable that expression portion. Validate every depended-on rule input. Personalize can fill filtered lists with popular items lacking a relevance score; keep unknowns, not zero/full confidence or purchase probabilities.[S10][S11]

### Q5: Can GCP personalized results be group-cached?

Docs explicitly prohibit end-user personalized caching and cross-user reuse. Commerce is a ranking service, not catalog database; enrich before UI binding. Align variants/countries/currencies and do not use multiple recommendation catalog branches. PoCs use synthetic data; review real-purpose/subprocessor terms first.[S7][S8][S9]

### Q6: How protect enterprise prices?

Separate public catalog from restricted B2B prices/contracts. Correct index/embedding identities and trusted scope are required. UC source ABAC does not inherit to AI Search; Cortex uses owner's rights. Minimize fields and test results/cache/explanations and independent eligibility.[S4][S6][S12]

### Q7: How evaluate beyond clicks?

Measure candidate coverage, eligible sale rate, ranking quality, latency, cold-start and failures. Lawful online experiments include returns/complaints and business guardrails; offline scores/descriptive conversion do not establish causal revenue lift. Version catalog/model/metrics.

### Q8: Managed or self-built?

Specialized services reduce pipeline work but impose catalog/filter/purpose/runtime constraints. Existing ML teams with complex eligibility/explanation can control layers but own training/sync/operations/evaluation. Compare identical lawful events/catalog/rules/load, not billion-vector or starting-price slogans.

## 🧭 Architecture, decision tree and sequence

Gold catalog/history and indexes serve retrieval; request-time ranking feeds enrichment/eligibility. Original OLTP owns checkout consistency. Identity, purpose and experiment versions span the chain.

```mermaid
flowchart TD
 A[Retail recommendations] --> B{Existing platform/team?}
 B -->|Microsoft data| M[Fabric + Azure Search + ranking/rules]
 B -->|UC/ML| D[AI Search + online features + models]
 B -->|Snowflake| S[Cortex + ranking/eligibility]
 B -->|Specialized managed| G[Commerce / Personalize]
 A --> H[Define SKU eligibility purpose cold-start]
 M --> T[Test layer quality cost and checkout]
 D --> T
 S --> T
 G --> T
```

```mermaid
flowchart LR
 O[Catalog/stock OLTP] --> L[Gold/catalog]
 E[Synthetic/lawful events] --> F[Offline/online features]
 L --> C[Candidate retrieval]
 U[Authenticated context/purpose] --> C
 C --> R[Ranking/model versions]
 F --> R
 R --> V[Current eligibility/price/stock enrichment]
 O --> V
 V --> A[Explained presentation]
 A --> T[Checkout recheck/reservation]
 T --> O
 P[Identity minimal fields experiments/retention] --> C
 P --> R
```

```mermaid
sequenceDiagram
 participant U as Request
 participant C as Retrieval
 participant R as Ranking
 participant V as Eligibility
 participant O as OLTP
 U->>C: Lawful query/context
 C-->>R: Allowed candidates and score/unknown
 R->>V: Ranked items and versions
 V->>O: Current SKU price stock rules
 O-->>V: Allowed catalog information
 V-->>U: Presentation/expiry/fallback
 U->>O: Atomic checkout revalidation
 Note over C,O: Retrieval/ranking success is not eligibility or a transactional promise
```

![Retail recommendations separate retrieval, ranking, eligibility and orders](enterprise-data-ai-20261220/retail-retrieval-ranking-eligibility/architecture.en.svg)

**Recommendations are not stock/price commitments; missing scores/candidates never widen scope or cross-user personalization.**

## 📊 Platform and architecture decision matrix

| Platform/component | Fit/path | Quality/access/freshness acceptance | Build/operate cost | TCO/migration |
| --- | --- | --- | --- | --- |
| Microsoft [S1][S2][S3] | Fabric/gold + Search + ranking/eligibility | Candidate coverage/price rights/context; no measurements | Data/BI reuse; owned ranking/rules | Index/embeddings/features/models/OLTP/operations |
| Databricks [S4][S5][S12] | UC + AI Search + online models/features | Index noninheritance, sync and embedding rights | Integrated engineering with online/index/rule on-call | Pipelines/index/store/models/network/evaluation |
| Snowflake [S6] | Cortex candidates + ranking/eligibility | Owner's rights/attributes/multi-index scope | Managed candidates; private prices/rules separate | Refresh/serving/model/eligibility/support |
| GCP [S7][S8][S9] | Commerce Search + enrichment | No personalized caching; variants/purpose | Managed specialization; rule/experiment/data quality | Requests/events/models/business services/terms |
| AWS [S10][S11] | Personalize + independent eligibility | Filter completeness/unscored fillers/nonprobability scores | Managed ranking, owned rules/event sync | Training/inference/events/rules/operations |

Retrieval, personalization, eligibility and transactions are different layers. Specialized controls differ from generic vector search; scores are not one common probability.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A/B paths with thousand effective requests/month. Not quotes. Add catalog/embedding churn, feature sync, training/inference, eligibility, experiments and operations.

`A = 1400 + volume × 6; B = 3200 + volume × 3`

| Thousand effective recommendations/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 2,000 | 3,500 |
| 600 | 5,000 | 5,000 |
| 1,800 | 12,200 | 8,600 |

Synthetic path crossover: **600** thousand recommendation requests/month. Budget only, not quality/conversion proof; candidate/eligibility failures and business effects need independent acceptance.

PoC targets, not measurements: SKU mismatch/cold-start/stock changes/missing filters/empty candidates/unknown scores/private prices/cross-user exposure. Match lawful data/load and measure eligible rate, quality, P95 and full cost.


## 🛠️ Presales and production checklist

- [ ] Separate retrieval/ranking/eligibility/OLTP
- [ ] Version stable SKU/catalog/features/models
- [ ] Make unknown scores/empty candidates/cold-start explicit
- [ ] Validate depended-on AWS filters and fillers
- [ ] No GCP personalized caching/cross-user reuse; enrich responses
- [ ] Test index/private-price rights independently
- [ ] Run lawful layer/online experiments with guardrails
- [ ] Revalidate price/eligibility and reserve atomically; include full TCO

### Daily capability radar (verified vs unverified)

Verified: Dec 18 AI Search docs identify former Vector Search, modes and embedding identity; current Commerce docs separate ranking/catalog/enrichment and ban personalized caching; AWS documents omitted EXCLUDE parameters and unscored popular fillers.[S4][S7][S8][S10][S11] Azure filter recall/cost tradeoffs are explicit; no same-day launch or measured conversion/latency ranking is claimed.[S2]

### Sources / 来源

- **[S1] [Azure hybrid retrieval](https://learn.microsoft.com/en-us/azure/search/hybrid-search-overview)** — Keyword/vector parallel retrieval and RRF; similarity/ranking scores are not purchase probabilities.; accessed 2026-12-21.
- **[S2] [Azure vector filters](https://learn.microsoft.com/en-us/azure/search/vector-search-filters)** — Prefilter versus postfilter recall/latency tradeoffs; strict postfilter Preview; filtered top-k is not complete product availability.; accessed 2026-12-21.
- **[S3] [Azure RAG design/evaluation](https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/rag/rag-solution-design-and-evaluation-guide)** — Dec 8 docs: separately evaluate ingestion, retrieval and generation; domain/test queries before implementation.; accessed 2026-12-21.
- **[S4] [Databricks AI Search querying](https://docs.databricks.com/aws/en/ai-search/query-ai-search)** — Dec 18 docs; formerly Vector Search; ANN/hybrid/filter/rerank and distinct query identity/embedding permissions; some features Beta/Preview.; accessed 2026-12-21.
- **[S5] [Databricks online features](https://docs.databricks.com/aws/en/machine-learning/feature-store/online-workflows)** — Feature/model serving versus direct Lakebase access; personalization features require explicit sync and supported paths.; accessed 2026-12-21.
- **[S6] [Snowflake Cortex Search querying](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-search/query-cortex-search-service)** — ATTRIBUTES filters, multi-index query scope and owner's-rights behavior; service usage not source-row access equality.; accessed 2026-12-21.
- **[S7] [Google AI Commerce Search overview](https://docs.cloud.google.com/gemini-enterprise-cx/ai-commerce-search/overview)** — Catalog/user-event quality; never cache personalized results or return them to another user; data handling/subprocessor review required.; accessed 2026-12-21.
- **[S8] [Google commerce serving controls](https://docs.cloud.google.com/gemini-enterprise-cx/ai-commerce-search/serving-control-rules)** — Ranking service, not catalog database; use enrichment layer rather than directly binding response to UI; justified controls and exact-match limits.; accessed 2026-12-21.
- **[S9] [Google commerce catalog](https://docs.cloud.google.com/gemini-enterprise-cx/ai-commerce-search/catalog)** — Primary/variant identity and catalog freshness; recommendations should not use multiple catalog branches.; accessed 2026-12-21.
- **[S10] [Amazon Personalize recommendations](https://docs.aws.amazon.com/personalize/latest/dg/recommendations.html)** — Custom recommendation scores relative within catalog; filtered filler popular items can lack relevance scores.; accessed 2026-12-21.
- **[S11] [Amazon Personalize filters](https://docs.aws.amazon.com/personalize/latest/dg/filter-real-time.html)** — INCLUDE parameters required; omitted EXCLUDE filter-values mean that expression portion is not applied.; accessed 2026-12-21.
- **[S12] [UC ABAC and AI Search indexes](https://docs.databricks.com/aws/en/data-governance/unity-catalog/abac/requirements)** — Source-table ABAC is not inherited by AI Search indexes; query scope and minimized columns must be independently designed.; accessed 2026-12-21.

> Ecommerce architecture only; no real events uploaded or recommendation/conversion/latency measured. Project owners review rules/privacy/terms. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
