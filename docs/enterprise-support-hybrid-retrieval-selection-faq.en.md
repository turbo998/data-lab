# Enterprise support hybrid-retrieval FAQ: preserve product codes and document permissions before choosing a vector store

> [中文](enterprise-support-hybrid-retrieval-selection-faq.md) · [H5](enterprise-data-ai-20261225/enterprise-support-hybrid-retrieval/workbench.en.html) · [7-Card](enterprise-data-ai-20261225/enterprise-support-hybrid-retrieval/cards.en.html)
> Enterprise support/product-knowledge reference design; public contracts and synthetic support budgets. No retrieval, embeddings or LLM executed; no recall, latency or permission acceptance claimed. Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Use hybrid retrieval for models/SKUs/error codes/versions**: keywords retain exact terms, vectors add semantics, then fuse/rerank allowed results. Ranking scores are not answer probabilities. [V1][V3][V6][V9]
- **For Azure document/access estates, evaluate AI Search first**: choose supported native permissions or trusted application filters; Search roles are not document-user rights. OneLake permission preview excludes shortcuts. [V2][V11]
- **For mature Postgres teams and suitable co-location, evaluate pgvector**: reuse SQL/full-text/RLS while testing connection roles, owner/BYPASSRLS and shared-ANN tenant recall effects. [V3][V4]
- **For Delta/Unity Catalog, evaluate native Databricks AI Search sync**: qualify current naming, keyword Beta and quality previews; endpoint ACLs do not prove source row-policy propagation. [V5]
- **For independent cross-cloud search, evaluate Qdrant/Milvus**: flexibility adds authentication/network/backup/sync/tenant/document-policy ownership. Collection RBAC is not source ACL. [V6–V10]

## 🎯 Customer and architect Q&A

### Q1: Why might pure vectors fail a question about modelX-240 and errorE17?

Correct product/version/code and authorized manuals matter more than semantic similarity alone. Preserve exact codes and title/version fields; run keyword/dense retrieval and rerank within allowed scope. [V1] Test punctuation, same-model versions, bilingual terms and empty results. Do not silently widen product/language/tenant scope. A high score does not establish applicable instructions.

### Q2: What is the end-to-end architecture, and is the index authoritative?

The document source owns approvals, versions, ACLs and deletion. Parse stable parent_doc_id/chunk_id with product/version/language/pages and permission provenance. Embedding/keyword indexes are derived copies. Trusted backend identity/purpose/filtering governs retrieval, synthesis and readable citations; caches bind user/access/data versions. Moves, revocation and deletion must cover parents/chunks/indexes/caches. Ready indexes do not certify completeness or current rights.

### Q3: How do AI Search and pgvector permissions differ?

Search native flows separate operation caller from delegated document user; ACL refresh/authorization caches differ, with no unfiltered/elevated fallback. [V2] OneLake preview uses source locations and excludes shortcut content. [V11] Postgres can combine vector queries/RLS, but policy enablement, pool roles, owner/BYPASSRLS and tenant context require testing. [V4] Application tenant filters are not automatic authentication; construct them from trusted membership.

### Q4: Do Databricks, Qdrant and Milvus inherit lakehouse document permissions?

Native Databricks table/index sync and endpoint ACLs reduce integration, but source row/column and actual indexed/query scope still need qualification. [V5] Qdrant tenant payload/is_tenant organizes data, while shards/collections aid isolation; trusted filters/scoped keys remain necessary and self-hosting needs explicit auth/TLS/private networking/audit. [V7][V8] Milvus roles authorize collection/database/instance operations, with document ACL filtering/sync separate. [V9][V10] A key or collection ID does not represent document entitlements.

### Q5: How does component selection fit the five cloud platforms and migration?

Fabric/OneLake can pair with Search subject to permission/shortcut preview boundaries; Databricks uses native AI Search; Snowflake Cortex Search has owner's-rights/audience constraints; BigQuery provides table/vector/hybrid paths; AWS can compose KB/search. [V5][V11–V14] Migrate authoritative content/citations, chunking, vocabularies, permissions, tests and model versions—not supposedly portable vectors/index settings. New embeddings need compatible re-generation and index acceptance; equal dimensions do not imply equal spaces.

### Q6: How should scale, quality and TCO be evaluated?

Define documents/chunks, model/dimensions, updates/deletes, language, filter selectivity, concurrency and resultk. Compare exact references with ANN/hybrid on identical allowed subsets; measure recall, applicable citations, denied users, update/revocation delay and full P95 separately. Include parsing, embeddings/indexes/replicas, DB/search compute, reranking/generation, backup/network/support. Synthetic A=2600+220N/B=9200+70N model managed versus self-hosted support only;44 units of100k chunks is arithmetic, not an engine or migration threshold.

## 🧭 Architecture, decision tree and sequence

Authoritative support documents produce chunks with product/version/citations/access provenance. Keywords and vectors fuse inside allowed scope; answers retain readable applicable citations. Index, permission and cache updates are separate acceptance paths.

```mermaid
flowchart TD
 A[Support product knowledge] --> B{Exact models codes versions?}
 B -->|Yes| H[Keep keyword/vector hybrid]
 B -->|No| V[Evaluate semantic or hybrid]
 H --> C{Primary estate/team?}
 V --> C
 C -->|Azure documents/access| S[AI Search native permissions or trusted filters]
 C -->|Postgres and suitable co-location| P[pgvector full-text RLS PoC]
 C -->|Databricks| D[Native AI Search sync; qualify policy]
 C -->|Independent cross-cloud| Q[Qdrant/Milvus explicit operations]
 S --> T[Same content/filter/language quality and revocation PoC]
 P --> T
 D --> T
 Q --> T
 T --> R{Access citations updates performance meet needs?}
 R -->|No| X[Redesign; cheap cost waives nothing]
 R -->|Yes| F[Complete quotes and migration acceptance]
```

```mermaid
flowchart LR
 D[Authoritative documents versions ACL] --> P[Parse stable parent/chunk references]
 P --> K[Keyword index]
 P --> V[Versioned embedding/vector index]
 I[Trusted identity/source scope] --> Q[Allowed retrieval]
 K --> Q
 V --> Q
 Q --> R[Hybrid fuse/rerank allowed evidence]
 R --> A[Applicable readable citations]
 C[Permission deletion/cache lifecycle] -.-> P
 C -.-> Q
 E[Evaluation versions audit budgets] -.-> A
```

```mermaid
sequenceDiagram
 participant U as Support user
 participant B as Trusted app
 participant S as Retrieval service
 participant D as Document source
 U->>B: Product code version and question
 B->>B: Resolve user product/tenant scope
 B->>S: Allowed keyword/vector request
 S-->>B: Chunks source/version references
 B->>D: Supported citation access/metadata review
 D-->>B: Current evidence or denial
 B-->>U: Applicable cited answer or gap
 Note over B,S: Scores are not permissions or probabilities
```

![Enterprise support: five hybrid retrieval foundations](enterprise-data-ai-20261225/enterprise-support-hybrid-retrieval/architecture.en.svg)

**Retrieval, authoritative ACLs, answer applicability and index/cache lifecycle are different contracts. Cross-cloud migration revalidates embeddings and permissions, not copied performance.**

## 📊 Platform and architecture decision matrix

| Component | Customer/team fit | Hybrid path | Access/lifecycle ownership | Quality/load acceptance | TCO/lock-in |
| --- | --- | --- | --- | --- | --- |
| Azure AI Search [V1][V2] | Azure documents/access | Keyword/vector fusion/semantic ranker | Native source flow or trusted filters; refresh separately | Codes/language/filter/citations/revocation/full P95 | Service/parsing/models/replicas/support; API/ACL adapters |
| Postgres pgvector [V3][V4] | SQL/DBA and suitable co-location | Full-text/vector with app fusion | Actual roles/RLS/owner; shared ANN recall effects | Exact vs ANN/filter/OLTP interference/recovery | DB/replicas/index/models/DBA; SQL migration |
| Databricks AI Search [V5] | Delta/UC engineers | Table sync/vector/hybrid; keyword Beta | Index/endpoint and document scope differ | Sync/delete/filter/language/quality-mode variants | Endpoints/models/DBUs/updates/support; native adapters |
| Qdrant [V6–V8] | Cross-cloud search operations | Dense/sparse/BM25 prefetch/fusion | Keys/trusted payload scope; TLS/private network | Tenants/filters/updates/backup/recovery/citations | Hosting/state/replicas/models/SRE; query adapters |
| Milvus [V9][V10] | Dedicated multi-vector team | Dense/sparse/multi-vector ranking | Collection RBAC differs from document filtering | Filter/ANN/updates/recovery/citations/full path | Compute/storage/metadata/replicas/models/SRE |

Five components are not equivalent hosted SKUs; distance/fusion scores are not the same probability. Platform integration, ACLs, operations and quality differ.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N100k-chunk units; managed integration A=2600+220N, self-hosted support B=9200+70N. Teaching support only, not search quotes, storage bills, throughput or measured efficiency.

`A = 2600 + volume × 220; B = 9200 + volume × 70`

| 100k-chunk units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 5 | 3,700 | 9,550 |
| 44 | 12,280 | 12,280 |
| 100 | 24,600 | 16,200 |

Synthetic support-budget crossover: **44** 100k-chunk units. 44 units/4.4 million chunks is assumed arithmetic, not measured capacity or a migration threshold.

No embeddings, vector/keyword queries, RAG or access PoC executed. No recall/accuracy/P95/revocation metrics. Seven cards show design contracts and sealed synthetic budgets only.


## 🛠️ Presales and production checklist

- [ ] Define product/code/version/language/purpose
- [ ] Keep stable parent/chunk citations and ACL provenance
- [ ] Distinguish operation roles/document users
- [ ] Share allowed keyword/vector scope with no widening fallback
- [ ] Qualify RLS/owner/BYPASSRLS/collection/index access
- [ ] Compare selective-filter ANN with exact references
- [ ] Test parent/chunk updates/deletes/revocations
- [ ] Bind caches to user/permission/data versions
- [ ] Regenerate embeddings/rebuild indexes and regress citations
- [ ] Quote parsing/models/index/replicas/network/backup/SRE

### Daily capability radar (verified vs unverified)

No verified December 25/26 launch. Current Databricks docs use AI Search; keyword and retrieval-quality evaluation are Beta and quality mode preview. [V5] Qdrant current docs separate tiered tenant layouts from keys/trusted filtering. [V7][V8] Azure OneLake permission preview excludes shortcuts. [V11] Current contracts are not fabricated same-day performance breakthroughs.

### Sources / 来源

- **[V1] [Azure AI Search hybrid search](https://learn.microsoft.com/en-us/azure/search/hybrid-search-overview)** — Official page fetched: one request combines full-text/vector retrieval and rank fusion; semantic reranking optional. No customer recall or latency measured.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V2] [Search query-time ACL and RBAC enforcement](https://learn.microsoft.com/en-us/azure/search/search-query-access-control-rbac-enforcement)** — Official page fetched: operation caller and delegated document user differ; supported native ACL/RBAC flows and permission freshness. Application filters are a separate design.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V3] [pgvector official README](https://github.com/pgvector/pgvector)** — Official upstream README fetched: exact/approximate search, Postgres full-text hybrid composition, shared-index multitenant recall effects and partition/table options. No source-engine implementation copied.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V4] [PostgreSQL row security](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)** — Official page fetched: enabled RLS policy default-deny, owner/BYPASSRLS exceptions and force behavior; connection role and business identity must be tested.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V5] [Databricks AI Search](https://docs.databricks.com/aws/en/ai-search/ai-search)** — Official page fetched: current name, Delta/table sync, vector/hybrid/full-text Beta and quality-mode/evaluation previews. Endpoint ACLs do not prove inherited source row filtering.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V6] [Qdrant hybrid queries](https://qdrant.tech/documentation/concepts/hybrid-queries/)** — Official page fetched: dense/sparse/BM25 multi-stage queries, prefetch/fusion and result limits. Query fusion is not identity authorization.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V7] [Qdrant multitenancy](https://qdrant.tech/documentation/guides/multiple-partitions/)** — Official page fetched: payload filters, user shards and tiered multitenancy; tenant indexes optimize data layout, not authenticated identity. Trusted filter/key scope remains required.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V8] [Qdrant security](https://qdrant.tech/documentation/security/)** — Official page fetched: self-hosted deployment requires explicit authentication/TLS/network/audit; read-only and collection-scoped keys are different from per-document business ACLs.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V9] [Milvus multi-vector hybrid search](https://milvus.io/docs/multi-vector-search.md)** — Official page fetched: multi-vector/dense-sparse/full-text combination and ranking stages. No production benchmark or enterprise data access inferred.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V10] [Milvus RBAC](https://milvus.io/docs/rbac.md)** — Official page fetched: roles/privileges at collection/database/instance scope; not automatically original document ACL propagation.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V11] [OneLake permission-aware retrieval](https://learn.microsoft.com/en-us/azure/search/search-indexer-onelake-permissions)** — Official page fetched: preview source-location permissions; shortcut-derived content excluded, stale paths/chunks and revocation need separate checks.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V12] [BigQuery vector and hybrid retrieval](https://cloud.google.com/bigquery/docs/vector-search-intro)** — Official page fetched: table/vector/hybrid and AI-index preview; embedding-space migration and execution/cost boundaries. No equivalent performance comparison.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V13] [Cortex Search](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-search/cortex-search-overview)** — Official page fetched: managed hybrid retrieval with owner's-rights search; keep service/index audience separate from caller table rights.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V14] [Bedrock knowledge bases](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-how-it-works.html)** — Official page fetched: parsing/chunks/embeddings/index and retrieval/generation pipeline. A KB doesn't automatically implement enterprise document entitlements.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> Enterprise support/knowledge architecture for document/identity/search/app owners. Official AI Search icon remains unmodified; no retrieval or access certification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Azure official icons](https://learn.microsoft.com/en-us/azure/architecture/icons/). No internal slides, raw customer data, or credentials are included.
