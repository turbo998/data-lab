# Retail hybrid-retrieval FAQ: why do SKUs, filters and candidate budgets matter more than storing vectors?

> [中文](retail-hybrid-retrieval-filter-budget-selection-faq.md) · [H5](enterprise-data-ai-20261222/retail-hybrid-retrieval-filter-budget/workbench.en.html) · [7-Card](enterprise-data-ai-20261222/retail-hybrid-retrieval-filter-budget/cards.en.html)
> Architecture/synthetic budgets only; no real documents, queries, indexes, embedding/LLM calls, retrieval evaluation or cloud benchmarks. Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Route structured facts and documents separately**: prices/stock/money need business or Gold SQL authority; policies need versioned, audience-qualified evidence.
- **Choose A for an eligible existing Postgres application/team**: pgvector+FTS/application fusion. Choose B for independent indexing/analyzers/lifecycle: managed Search. Milvus/Qdrant suit teams owning a separate retrieval plane.
- **Lexical precision and dense meaning complement each other**; distances, BM25, fusion and reranker scores are not one calibrated probability. [P1][P3–P7]
- **Filter placement changes candidates**, not only speed; Azure post/strict-post modes can return fewer than k despite eligible matches. [P2]
- **Insufficient candidates do not prove no authorized answer**; investigate scope/index/language/budgets without removing required filters.
- **Qualify five-cloud and open-source paths**, not managed automatically secure or open-source automatically operationally free.

## 🎯 Customer and architect Q&A

### Q1: Why not send every shopping question to vector search?

Current prices, stock and money need approved business/Gold semantics and watermarks; policy questions need documents. Route by intent and combine qualified SQL with audience-matched citations when necessary. Preserve keyword/exact fields for SKUs/models/clauses while semantics covers paraphrases. [P1] Test hyphens, Chinese tokenization, abbreviations and case: BM25 is not automatically byte-exact SKU matching. Vector similarity cannot establish live price/stock.

### Q2: Where do pgvector, managed Search and Milvus/Qdrant fit?

pgvector keeps vectors near Postgres data/SQL and combines FTS with application fusion; teams still own schema/filter/index/backup/capacity/evaluation. [P3] Managed platforms can simplify separate retrieval lifecycles, not eliminate sync/audience/cost/feature gates. [P1][P4][P7] Milvus offers BM25 text processing and Qdrant multi-stage prefetch/fusion; self-hosting adds availability/upgrades/memory/storage/backups/scope/client ownership. [P5][P6] Neither free code nor managed service replaces engineering/licensing review.

### Q3: Why can filters return fewer than k or no hits?

Azure preFilter restricts candidates during search; postFilter filters shard candidates and strictPostFilter filters the unfiltered global top-k, with Preview scope and false-negative risks under selective conditions. [P2] Fewer than k is not proof of no matching source. Qdrant's main query sees only prefetched candidates, and offsets do not expand those budgets. [P6] Tune/retry within approved scope or state insufficient evidence, never drop identity/region/effective-date restrictions. Measure scope correctness, relevance, resources and latency separately; vendor experiments are not project results.

### Q4: Are hybrid scores comparable across backends?

No. Azure documents RRF; pgvector can combine FTS/RRF/cross-encoders; Milvus combines configured BM25/dense paths; Qdrant has fusion/multi-stage APIs; AWS Serverless's cited path uses normalization pipelines. [P1][P3][P5][P6][P9] Current Databricks Quality Mode Preview gives eligible new indexes learned ranking while existing indexes retain RRF, not one immutable algorithm. [P4] Distances, BM25, fusion and reranker scores are not calibrated correctness probabilities. Validate thresholds per pipeline/model/corpus revision, not equal-number leaderboards.

### Q5: What makes five-platform/open-source PoCs comparable?

Fix questions, approved corpus/revisions/chunks/languages/audience/region/effective filters, update/delete watermarks, candidates/context and costs. Fix embeddings/rerankers where controllable; otherwise label end-to-end pipeline comparisons, not engine-only tests. Qualify Azure API/filter modes; Databricks endpoints/indexes/Quality Mode; Snowflake source queries/attributes/refresh; BQ native hybrid lexical columns, base/stored/partition filters and policy-related optimization limits; AWS Serverless remote models/collections/pipelines. [P1–P4][P7–P9] BQ's full page is now reviewed: never remove row policies/tags to recover stored-column optimization. Pin deployed pgvector/service/client versions instead of copying upstream main assumptions.

### Q6: Do metadata filters establish authorization and current policies?

Filters express scope but do not alone prove caller identity or source-permission sync. Trusted services construct approved scope across lexical/vector/rerank branches and final model context; native ACL support is source/API-specific. Preserve document/chunk/revision/applicability/region/index watermarks and citations. Validate changes/deletes/revocations/saved outputs separately; old high-similarity chunks are not current policies. Insufficient qualified evidence needs an explicit limitation/human path, not wider audiences or an invented absence claim.

### Q7: How is TCO more than vectors or one query?

Synthetic A colocated pgvector+FTS/fusion=2000+35N and B independent hybrid service=8000+5N cross at N=200 million matched requests/month, not vendor quotes or universal Milvus/Qdrant rates. Fix chunks/dimensions/updates/re-embedding/filters/candidates/reranking/HA/retention/scope. Include parsing/OCR, embeddings, lexical/vector indexes, sync/deletes, compute/memory/replicas, rerank/LLM, network/access/operations. Approved labeled and denial/no-answer cases should measure relevance/citations/update/revocation and end-to-end P95/concurrency. No corpus/labels/execution occurred, so recall/accuracy/latency remain unmeasured, not zero.

## 🧭 Architecture, decision tree and sequence

Route structured business facts separately. Trusted scope persists through lexical/vector fusion, reranking and context; relevance is not authority.

```mermaid
flowchart TD
 A[Retail assistant question] --> B[Resolve intent and approved caller scope]
 B --> C{Structured price stock money?}
 C -->|Yes| D[Authorized business service or Gold SQL]
 C -->|Policy/product documents| E[Approved revisions regions audiences]
 E --> F{Existing PG team and eligible colocation?}
 F -->|Yes| G[pgvector FTS and app fusion]
 F -->|No| H[Qualified managed or dedicated retrieval]
 G --> I[Validate candidates filters reranking freshness citations]
 H --> I
 I --> J{Sufficient current evidence?}
 J -->|No| K[Explicit limitation/human route; keep scope]
 J -->|Yes| L[Bounded cited answer]
 D --> L
```

```mermaid
flowchart LR
 U[Question and authenticated caller] --> P[Trusted intent/scope gateway]
 P --> S[Authorized business/Gold SQL]
 P --> L[Scoped lexical retrieval]
 P --> V[Scoped vector retrieval]
 L --> F[Fusion and reranking under approved scope]
 V --> F
 D[Approved document revisions and index watermark] --> L
 D --> V
 F --> C[Context eligibility and citation checks]
 S --> A[Bounded grounded answer]
 C --> A
 C --> N[Explicit insufficient/unknown evidence]
 A --> B[Separate price stock and order authority]
```

```mermaid
sequenceDiagram
 participant U as Store assistant
 participant G as Trusted gateway
 participant R as Retrieval paths
 participant C as Context verifier
 U->>G: Question with authenticated caller
 G->>G: Resolve intent and approved scope
 G->>R: Lexical/vector requests with required scope
 R->>R: Candidate generation and qualified fusion/reranking
 R-->>C: Candidates with revisions scopes watermarks
 C->>C: Check applicability and citations
 alt Insufficient qualified evidence
 C-->>U: Explicit limitation or approved human route
 else Evidence sufficient
 C-->>U: Bounded grounded answer
 end
 Note over G,C: No corpus, index, embeddings, models or permission tests here
```

![Shopping retrieval: authority, candidates and audiences](enterprise-data-ai-20261222/retail-hybrid-retrieval-filter-budget/architecture.en.svg)

**Top-k is not corpus count; few hits do not prove no policy; scores are not probability, permission or prices; scope never drops for recall.**

## 📊 Platform and architecture decision matrix

| Retrieval backend | Customer fit | Candidate/function contract | Engineering/governance | TCO/PoC focus |
| --- | --- | --- | --- | --- |
| Azure AI Search [P1][P2] | Azure/Fabric/Foundry applications | Lexical+dense/RRF; filters and semantic candidates differ | Metadata/analyzers/source ACLs/audiences/update/delete | Search/embedding/rerank/AI/sync; no adopted vendor QPS |
| Postgres pgvector [P3] | Existing PG apps and DB/retrieval operations | Exact/ANN+FTS/app fusion; filters/tenant distributions matter | Actual extension/SQL/role policy/backups/capacity/evaluation | DB/index/rerank/updates/on-call; code is not zero engineering |
| Databricks AI Search [P4] | UC/Lakehouse document products | Hybrid; FTS/evaluation Beta; Quality Mode Preview paths | Endpoint/index/sync/filter/model/logging versions | Endpoints/sync/embedding/rerank/platform; not universal old RRF |
| Snowflake Cortex Search [P7] | Snowflake/Cortex applications | Native keyword/vector with attributes/source-query refresh | Source scope/service audience/updates/deletes/citations | Warehouses/index/serving/embedding/governance; quality unmeasured |
| GCP BigQuery [P8] | BQ SQL data with qualified vector/hybrid paths | VECTOR_SEARCH/AI.SEARCH, hybrid lexical columns and scoped filters | Full page reviewed; policies/tags affect stored optimization; plans/rights untested | SQL/index/embedding/rerank; not assumed separate Search equivalence |
| AWS OpenSearch Serverless [P9] | AWS with qualified remote model/collection | Specified hybrid query+normalization pipeline | Remote models/dimensions/spaces/IAM/index freshness | OCUs/models/index/network/governance; deployments differ |
| Milvus [P5] | Teams operating dedicated vector services | Built-in BM25 text pipeline plus configured dense/hybrid | Analyzers/schema/versions/tenant scope/HA/backups | Cluster/memory/index/embedding/rerank/on-call; hosted quotes separate |
| Qdrant [P6] | Payload/multi-stage candidate applications | Prefetch feeds main query; fusion/pagination budgets | Service/client revisions/scope/index/result semantics | Service/storage/replicas/rerank/candidates/ops; no universal probability |

Compare deliverable pipelines/team boundaries, not unmatched embeddings/corpora/filters/candidates/scores as an engine benchmark.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month; N million matched requests at fixed corpus/chunks/updates/filters/candidates/reranking/HA/AI scope. A colocated FTS/fusion, B independent hybrid service, not brands. Quote the full pipeline.

`A = 2000 + volume × 35; B = 8000 + volume × 5`

| Million eligible retrieval requests/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 20 | 2,700 | 8,100 |
| 200 | 9,000 | 9,000 |
| 1,000 | 37,000 | 13,000 |

Synthetic implementation-budget intersection: **200** million matched retrieval requests/month. 200 million/month is a hypothetical cost intersection, not capacity, recall/latency or vendor pricing.

No corpus/labels/indexes/embedding/models/access execution. Recall, citation accuracy, P95 and real prices were not measured. BQ's complete index/filter guidance was reviewed after connectivity recovered, not executed.


## 🛠️ Presales and production checklist

- [ ] Route structured facts and documents appropriately
- [ ] Fix approved corpus/revisions/languages/analyzers/scope
- [ ] Pin actual service/API/extension/model/filter/ranker versions
- [ ] Preserve audience/region/applicability across branches and context
- [ ] Candidate/pagination shortages do not prove absence
- [ ] Scores are not probabilities; unknown measurements are not zero
- [ ] Test updates/deletes/revocations/citations/saved outputs separately
- [ ] Accept matched relevance/denial/no-answer/P95/concurrency/TCO

### Daily capability radar (verified vs unverified)

Databricks Vector Search now redirects to AI Search, with Beta full-text/evaluation and Preview Quality Mode distinguishing eligible new learned-ranking indexes from existing RRF. [P4] pgvector v1.0.0 tag/README were read without assuming deployed managed extensions match. [P3] Azure strictPostFilter remains Preview; vendor benchmarks were not reproduced. [P2] No models/retrieval ran.

### Sources / 来源

- **[P1] [Azure AI Search hybrid retrieval](https://learn.microsoft.com/en-us/azure/search/hybrid-search-overview)** — Current Foundry IQ navigation describes parallel lexical/vector retrieval and RRF; product codes can need lexical precision. Vendor benchmark claims on this page are not adopted or reproduced.; accessed 2026-12-23.
- **[P2] [Azure vector filter modes](https://learn.microsoft.com/en-us/azure/search/vector-search-filters)** — preFilter, per-shard postFilter and global strictPostFilter have distinct candidate/false-negative behavior; strictPostFilter remains Preview. The vendor benchmark section is excluded from our results.; accessed 2026-12-23.
- **[P3] [pgvector pinned v1.0.0 README](https://github.com/pgvector/pgvector/blob/v1.0.0/README.md)** — Pinned README read through GitHub API; upstream tag verified. Exact/approximate retrieval, SQL filtering, tenant-index interaction and combining Postgres full-text search/RRF differ from an already deployed managed extension version.; accessed 2026-12-23.
- **[P4] [Databricks AI Search](https://docs.databricks.com/aws/en/ai-search/ai-search)** — Former Vector Search entry redirects here. Full-text/evaluation have Beta scope; Quality Mode Preview makes eligible new indexes differ from existing RRF indexes. Do not claim every hybrid query always uses the same ranker.; accessed 2026-12-23.
- **[P5] [Milvus full-text search](https://milvus.io/docs/full-text-search.md)** — Analyzer plus built-in BM25 can derive sparse representations from text; dense retrieval/hybrid and deployment/governance remain separately configured. No server, embeddings or benchmark was run.; accessed 2026-12-23.
- **[P6] [Qdrant hybrid and multi-stage queries](https://qdrant.tech/documentation/search/hybrid-queries/)** — Prefetch results feed the main query, supporting fusion and multi-stage ranking. Main-query offset does not expand prefetch limits; application metadata and authorization contracts remain explicit.; accessed 2026-12-23.
- **[P7] [Snowflake Cortex Search](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-search/cortex-search-overview)** — Native vector/keyword retrieval, attribute filters and source-query materialization/refresh form a managed service. Search source scope and final audience require qualification, not inferred permissions.; accessed 2026-12-23.
- **[P8] [BigQuery vector index filters](https://docs.cloud.google.com/bigquery/docs/vector-index)** — Full official page reviewed after transient retrieval failures. Native hybrid lexical columns, base-query stored/partition prefilters and postfilters have explicit contracts. Row policies/policy tags disable stored-column optimization; never remove protection for index performance. No queries were tested.; accessed 2026-12-23.
- **[P9] [OpenSearch Serverless neural and hybrid search](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/serverless-configure-neural-search.html)** — Serverless uses remote models and a normalization search pipeline for its documented hybrid path; collection/model/dimension/space configuration matters. Do not generalize every open-source/managed deployment to this mode.; accessed 2026-12-23.

> Retail retrieval selection/API contracts, not a model benchmark, algorithm research, recall leaderboard or customer-corpus evaluation. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
