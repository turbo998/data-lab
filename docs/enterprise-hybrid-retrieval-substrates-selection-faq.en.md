# Hybrid retrieval FAQ: vectors find similarity, SQL computes metrics, and scores cannot decide permissions or truth

> [中文](enterprise-hybrid-retrieval-substrates-selection-faq.md) · [H5](enterprise-data-ai-20261220/enterprise-hybrid-retrieval-substrates/workbench.en.html) · [7-Card](enterprise-data-ai-20261220/enterprise-hybrid-retrieval-substrates/cards.en.html)
> Synthetic enterprise knowledge architecture/budget; no real indexes, cloud retrieval or recall/latency tests. Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Microsoft** combines Fabric metrics with Foundry IQ (Azure AI Search). Supported native ACL paths differ from OneLake Preview and Dedicated/Serverless networking/billing.[V1][V2][V3]
- **PostgreSQL pgvector** reduces components for SQL/RLS teams. v1.0.0 tag is verified, but managed-cloud versions, roles, filtered recall and OLTP isolation need acceptance.[V10][V11]
- **Databricks** reuses source-table engineering, not source ABAC at serving time. New Max quality Preview/keyword Beta differ from existing modes.[V4][V5]
- **Snowflake / BigQuery** combine warehouse retrieval/SQL, with default Cortex owner rights and BigQuery Preview/structured-ID constraints. Scope and costs remain separate.[V6][V7][V8][V9]
- **AWS / Milvus / Qdrant** trade managed orchestration against specialized operations. Guardrails, tenant metadata and similarity do not authenticate or prove truth.[V12][V13][V14][V15]

## 🎯 Customer and architect Q&A

### Q1: What should retrieval find and SQL compute?

A knowledge assistant may explain approved terms and compute monthly order totals. Documents supply cited explanations; approved SQL computes amounts/counts. Align customer/period/product/version. Opaque IDs and numeric constraints cannot rely only on similarity, and missing evidence stays explicit.

### Q2: Keyword, vector and reranking?

Keywords preserve identifiers, vectors cover synonyms and reranking orders candidates. Scores aren't correctness/access probabilities or eligibility. Compare matched documents/language/chunks/models/filters and keyword/vector/hybrid/rerank paths, with citation and numeric correctness, not one demo top hit.

### Q3: Does native Azure permission cover every source?

No universal promise. Supported SharePoint/ADLS/Blob/push paths are GA with2026-10-01, correct metadata/Search RBAC/delegated identity. Copied permissions need refresh; OneLake uses location metadata/API2026-11-01-preview, not copied user ACLs. Purview labels differ. Serverless lacks private indexer execution/outbound shared private links.[V1][V2][V3]

### Q4: When is pgvector simpler or harmful to OLTP?

Existing PostgreSQL data/joins/RLS/operations reduce components. Application roles cannot default to owner/BYPASSRLS/superuser. ANN/shared tenant indexes affect recall; filters/partitioning/plans need tests. Ingestion/build/query compete for resources. No universal million-vector threshold; isolate workloads and verify managed extension support.[V10][V11]

### Q5: Does Unity Catalog imply inherited AI Search ABAC?

No. Source policies don't govern the index, which syncs all rows and doesn't apply row masks/filters at serving. Endpoint/index access and business row scope differ. Selected columns are not comprehensive protection. New eligible Max Preview differs from old RRF; keyword/evaluation Beta and model versions must be pinned.[V4][V5]

### Q6: Why separate Cortex and SQL access semantics?

Verified overview confirms default owner's rights; USAGE isn't source SELECT/RLS. Design audiences/trusted filtering and test SQL/retrieval separately. Search snippets mention newer inheritance, but official documentation/release links returned404 in this round; availability cannot be recommended or certified from snippets alone.[V6]

### Q7: Can BigQuery AI indexes replace every vector/SQL task?

Preview manages embeddings/indexes, not opaque exact IDs/strict numeric constraints, which need structured WHERE. ANN trades recall; exact distance isn't semantic truth. RLS/policy tags affect stored-column optimization. Budget background/model/storage/query and review model changes/schema/snapshot limits.[V7][V8][V9]

### Q8: Do vector-store tenant filters authenticate users?

No. Trusted gateways construct authorized scope, not arbitrary caller collection/filter selection. Milvus standard/iterative paths differ and null vectors are not zero embeddings. Qdrant payload/shard/tiered/collections trade overhead/isolation; is_tenant optimizes layout, not identity. Own ingestion/revocation/deletion/cache/backup/monitoring/on-call.[V12][V13]

### Q9: Does managed Bedrock hide all retrieval/access details?

No. Managed uses managedSearchConfiguration/hybrid; custom uses vectorSearchConfiguration, with different reranking/models. Guardrails don't apply to retrieved references. Independently authorize documents and verify embedding/parsing/rerank/structured regions; cross-region inference can move data.[V14][V15]

### Q10: How compare TCO/migration?

Match documents/chunks/dimensions/models/languages/update-rebuild/query/concurrency/filter selectivity/citations. Include parsing/OCR/embedding/index/rank/SQL/tokens/network/backup/people. SU/CU/DBU/credit/slots/nodes aren't equivalent. Version re-embed/reindex/rollback on model changes; cheaper queries alone don't prove lower total cost.[V1][V4][V6][V9][V10]

## 🧭 Architecture, decision tree and sequence

Gold metrics and approved documents branch separately. Index source/model/permission versions, constrain SQL/retrieval with trusted identities and assemble period-aligned cited answers with explicit gaps.

```mermaid
flowchart TD
 A[Enterprise metrics/knowledge] --> B{Existing team/data?}
 B -->|M365/Fabric| M[Foundry IQ source/network acceptance]
 B -->|PostgreSQL| P[pgvector SQL/RLS/isolation]
 B -->|Databricks| D[Independent index authorization]
 B -->|Warehouse| W[Snowflake/BigQuery retrieval and SQL]
 B -->|AWS/self-managed| O[KB or Milvus/Qdrant]
 M --> C[Matched language/model/chunk/filter/citations]
 P --> C
 D --> C
 W --> C
 O --> C
 C --> S[IDs/numeric constraints via structured query]
 S --> H[Authorized evidence or explicit gaps]
```

```mermaid
flowchart LR
 G[Approved gold] --> Q[Read-only SQL/semantics]
 D[Approved documents] --> I[Parse/chunk/model versions]
 I --> V[Vector/keyword index]
 U[Trusted user/purpose] --> P[SQL/retrieval access gates]
 P --> Q
 P --> R[Hybrid/rerank]
 V --> R
 Q --> A[Entity/period/unit/citations]
 R --> A
 A --> H[Answer/gaps/review]
 C[Permission source/revocation/state/deletion/cache] --> P
 C --> V
```

```mermaid
sequenceDiagram
 participant U as User
 participant G as Access gate
 participant S as SQL
 participant R as Retrieval
 participant A as Answer
 U->>G: Authenticated principal/purpose/question
 G->>S: Approved entity/period/semantics
 G->>R: Trusted scope/model/index version
 S-->>A: Metrics/source
 R-->>A: Allowed chunks/citations/state
 A->>A: Align period/entity, preserve gaps
 Note over G,A: Similarity/guardrails don't replace access/metrics
```

![Hybrid answers separate structured metrics, documents and permissions](enterprise-data-ai-20261220/enterprise-hybrid-retrieval-substrates/architecture.en.svg)

**Similarity, metadata and guardrails aren't access/truth proof; structured constraints, versions and citations need separate acceptance.**

## 📊 Platform and architecture decision matrix

| Substrate/platform | Buyer/path | Access/quality limits | Build/operate cost | TCO/selection gate |
| --- | --- | --- | --- | --- |
| Microsoft/Fabric + Foundry IQ [V1][V2][V3] | M365 docs/gold/SQL/managed hybrid | Native sources/API versus OneLake Preview | Managed indexing; private-ingestion SKU acceptance | SU/CU/storage/parse/embed/rank/tokens/network |
| PostgreSQL pgvector [V10][V11] | SQL/joins/RLS team | Roles/ANN/tenant recall/OLTP isolation | Fewer components, own ingestion/rank/backup | CPU/memory/storage/build/replicas/people, cloud version |
| Databricks AI Search [V4][V5] | Lakehouse sync/hybrid | No source ABAC, Max Preview/keyword Beta | Common engineering, own access/quality/model endpoints | Endpoint/index/embed/rank/sync/operations |
| Snowflake Cortex [V6] | Warehouse text/SQL metrics | Default owner rights; newer inheritance unverified | Managed hybrid/rank/refresh, own audience scope | Refresh/serving/embed/storage/LLM |
| BigQuery vector/AI indexes [V7][V8][V9] | SQL/vector or AI Preview | Exact IDs/numeric filters, RLS optimization/model changes | Managed lifecycle with schema/backup restrictions | Background/query/embed/storage/slots/rebuild |
| Bedrock KB [V14][V15] | Managed/custom retrieval/metric service | Config/hybrid/rank/model/region, no reference guardrails | Managed orchestration, independent document access | Parse/embed/backend/rank/LLM/network |
| Milvus / Qdrant [V12][V13] | Specialized store/SQL/access gateway | Metadata not identity, nulls/tenant grain | Cloud/self-managed sync/deletion/backup/on-call | Nodes/storage/replicas/ingest/rank/operations |

Seven substrates use matched documents/language/model/filters/metrics. Service availability doesn't prove authorized sources, citations or purposes.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A managed hybrid versus B SQL/specialized paths, thousand retrievals/month, identical access/citation contracts. Not seven-platform prices or measured recall/latency.

`A = 1800 + volume × 8; B = 3600 + volume × 3`

| Thousand retrieval requests/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 2,600 | 3,900 |
| 360 | 4,680 | 4,680 |
| 1,440 | 13,320 | 7,920 |

Synthetic retrieval crossover: **360** thousand retrieval requests/month. Add corpus/model rebuild/SQL/LLM/storage/on-call; not search quality or lowest total cost proof.

PoC targets, not measurements: matched corpus/model/chunks/language/identity across keyword/vector/hybrid/rerank, IDs/numerics/update/revocation/null/deletion/dependency failures. Measure citations/recall/full cost; no cloud index deployment.


## 🛠️ Presales and production checklist

- [ ] Separate structured IDs/metrics from document explanations
- [ ] Pin corpus/chunks/model/dimensions/index/permission versions
- [ ] Trusted identity constructs scope, not metadata/scores
- [ ] Verify source/API/Preview/private-network support
- [ ] Test ABAC/owner rights/SQL RLS on actual paths
- [ ] Match exact/ANN/null/tenant/filter-selectivity samples
- [ ] Own revocation/deletion/cache/model rebuild/regions
- [ ] Budget parse/embed/index/rank/SQL/LLM/network/operations

### Daily capability radar (verified vs unverified)

Verified: Dec18 Foundry IQ models/networking, native-source GA versus OneLake Preview; Databricks eligible Max Preview versus existing RRF; GitHub API confirms pgvectorv1.0.0 tag/README but not formal release/date; BigQuery AI index Preview has model/background/schema limits. Snowflake inheritance snippet links returned404 and are not certified capability. No same-day release or retrieval benchmark.[V1][V2][V3][V4][V6][V9][V10]

### Sources / 来源

- **[V1] [Foundry IQ / Azure AI Search tiers](https://learn.microsoft.com/en-us/azure/search/search-sku-tier)** — Dec 18: Dedicated SU versus Serverless CU/storage, no tier migration for Serverless, private execution/shared-private-link restrictions; same core API doesn't imply same network boundary.; accessed 2026-12-21.
- **[V2] [Query ACL/RBAC enforcement](https://learn.microsoft.com/en-us/azure/search/search-query-access-control-rbac-enforcement)** — Dec 11: supported SharePoint/ADLS/Blob/push permission paths GA with2026-10-01; delegated identity plus Search RBAC, copied permission freshness, Purview labels Preview.; accessed 2026-12-21.
- **[V3] [OneLake permission preservation](https://learn.microsoft.com/en-us/azure/search/search-indexer-onelake-permissions)** — Public Preview/Azure public cloud/API2026-11-01-preview; source-location metadata rather than copied user ACLs; each chunk requires source metadata.; accessed 2026-12-21.
- **[V4] [Databricks AI Search](https://docs.databricks.com/aws/en/ai-search/ai-search)** — Dec 18: vector/hybrid, full-text and quality evaluation Beta, eligible new Max quality Preview versus existing RRF; SDK/API naming differs.; accessed 2026-12-21.
- **[V5] [AI Search source ABAC limitation](https://docs.databricks.com/aws/en/data-governance/unity-catalog/abac/requirements)** — Dec 8: source ABAC does not apply to AI Search index; all source rows sync, row masks/filters not enforced when serving.; accessed 2026-12-21.
- **[V6] [Cortex Search](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-search/cortex-search-overview)** — Verified default owner's-rights, hybrid/reranking and model choices. Separate inheritance documentation/release URLs returned404; no new feature availability certified.; accessed 2026-12-21.
- **[V7] [BigQuery embeddings/search](https://docs.cloud.google.com/bigquery/docs/vector-search-intro)** — Vector/hybrid SQL, AI indexes Preview, exact/brute force versus ANN and embedding/model lifecycle; not semantic correctness guarantees.; accessed 2026-12-21.
- **[V8] [BigQuery vector indexes](https://docs.cloud.google.com/bigquery/docs/vector-index)** — Stored columns not used with row-access policies/policy tags; query batch/index eligibility and model dimensions matter.; accessed 2026-12-21.
- **[V9] [BigQuery AI indexes](https://docs.cloud.google.com/bigquery/docs/ai-index-overview)** — Preview, managed embedding/index lifecycle; opaque IDs/numeric constraints require structured handling; background/embedding/storage/query costs and schema/backup limits.; accessed 2026-12-21.
- **[V10] [pgvector v1.0.0 README](https://github.com/pgvector/pgvector/blob/v1.0.0/README.md)** — GitHub tags API verified v1.0.0 commit5ffa949c3f286ec8fe3b37ec4c17dd24d2522afc and README blob; Postgres15+, exact/ANN, SQL hybrid, tenant/filtered recall. Latest-release endpoint404, release date not asserted.; accessed 2026-12-21.
- **[V11] [PostgreSQL RLS](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)** — Default deny after enabled/no policies, normal owner/BYPASSRLS/superuser exceptions; schema label is not an enforced identity policy.; accessed 2026-12-21.
- **[V12] [Milvus filtered search](https://milvus.io/docs/filtered-search.md)** — Standard pre-filter versus iterative filtering, metadata scope; null-vector filtering doesn't produce comparable vector hits.; accessed 2026-12-21.
- **[V13] [Qdrant multitenancy](https://qdrant.tech/documentation/manage-data/multitenancy/)** — Payload/shard/tiered/collection tradeoffs and collection overhead; is_tenant optimization is not caller authentication.; accessed 2026-12-21.
- **[V14] [Bedrock knowledge-base retrieval](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-retrieve.html)** — Managed versus custom retrievalConfiguration differ; fully managed hybrid and reranking semantics; guardrails don't apply to retrieved references.; accessed 2026-12-21.
- **[V15] [Bedrock models/regions](https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base-supported.html)** — Embedding/parsing/rerank/structured features have distinct regional/model support; cross-region inference can move data.; accessed 2026-12-21.

> Enterprise knowledge/metric architecture; synthetic budgets, no real retrieval/recall or production-access certification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
