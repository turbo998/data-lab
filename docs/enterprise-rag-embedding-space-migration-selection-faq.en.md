# Enterprise RAG migration FAQ: why are equal vector dimensions insufficient to switch only the query embedding endpoint?

> [中文](enterprise-rag-embedding-space-migration-selection-faq.md) · [H5](enterprise-data-ai-20261223/enterprise-rag-embedding-space-migration/workbench.en.html) · [7-Card](enterprise-data-ai-20261223/enterprise-rag-embedding-space-migration/cards.en.html)
> Synthetic retrieval-migration architecture only; no documents, embeddings, indexes/rights changes, cloud queries or model benchmark. Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Equal dimensions do not establish a shared embedding space**: changing endpoints/vectorizers does not regenerate documents. [V1–V5]
- **Choose A for separate target rebuilds**, or B for qualified push-ingestion second fields with concurrency/rollback ownership. Built-in Azure indexer migrations cannot automatically use B. [V1]
- **Endpoint names are not the only test**: Databricks ordinary same-model endpoints may differ, while Max quality requires the same endpoint; provider document/query tasks can intentionally differ. [V2][V5]
- **Migration is not backup copying**: qualify complete sources, chunks/keys/ACLs and change boundaries before re-embedding; dual writes are not automatically atomic.
- **Synthetic steady saving 1000/month still needs 20-month payback**:12000 one-time plus 8000 overlap gives 20000 transition; migrated year 1 costs 56000 versus 48000 unchanged.
- **An online old path is not necessarily fresh or indefinitely recoverable**: qualify changes/deletes/rights, caches, retirement and rollback windows.

## 🎯 Customer and architect Q&A

### Q1: Why can equal-length vectors still retrieve irrelevant content?

Length/type checks are structural, not semantic-space compatibility. Bind models/versions, preprocessing/chunking/truncation/normalization and provider document/query tasks. [V1][V4][V5] Do not copy old vectors and switch only queries. Conversely, different endpoint names can serve the same model. No vector-distance calculation, model ranking or synthetic relevance measurement is performed.

### Q2: What distinguishes Azure index rebuild and second-field routes?

The current guide prefers separate target validation/catch-up/rollback; same-index push routes retain old vectors in another field because existing field dimensions cannot change. [V1] Built-in indexer migration requires a full authoritative-source rebuild into a new index/new indexer. Export/second-field alternatives target managed push ingestion. Exports are not transaction snapshots and new indexers do not inherit old caches automatically. Qualify identities/retrievability/completeness/changes/ACLs; never delete production or publicly archive protected source data for convenience.

### Q3: What finer Databricks, Snowflake and BigQuery contracts matter?

Databricks ordinary ingestion/query endpoints can serve the same model, but Max quality training requires the same embedding endpoint. [V2] Snowflake EMBEDDING_MODEL is immutable after creation, and managed/user-provided/managed-query vectors differ; plan service recreation/dependencies without blindly replacing production. [V3] BigQuery examples require the same model with compatible document/query task roles, not necessarily identical parameter strings. [V4][V5] Actual model/region/API/configuration acceptance remains unperformed.

### Q4: Does changing OpenSearch model_id migrate history?

Distinguish Amazon's managed engine/version/features from upstream latest documentation. [V6–V8] Dense ingestion model/output/dimensions and query/field/index defaults have separate precedence; automatic sparse enrichment differs. Do not assume changing defaults regenerates history. Re-embed qualified sources, validate continuing ingestion/query/rights and use supported release/rollback mechanisms. No pipeline, model or document writes were executed.

### Q5: How do changes, rights and caches converge?

Choose approved write pause, consistent snapshot plus durable change replay, or coordinated old/new ingestion. Catch up creates/updates/deletes and rights; old serving is not freshness and dual writes are not atomic. [V1] Cache namespaces bind source/embedding contracts, index generation/query configuration and current access, not only query text or endpoint alias. Validate keys/children/missing/duplicate/errors and cold/warm representative queries. Raw cross-model scores/thresholds are not automatically comparable; warm caches must not hide mismatches or stale rights.

### Q6: Why do retirement and identities constrain rollback?

The current Microsoft guide gives Cohere v3 retirement guidance and distinguishes Preview V5 variants from native skill/vectorizer support. [V1] Verify actual region/API/auth/task contracts; catalog presence is not wizard compatibility. Rehearse while the old model still runs and define rollback freshness/window. Operator, Search-to-model and adapter-to-provider identities differ; one local embedding call is not a service identity test.

### Q7: How does TCO avoid equating cheaper monthly cost with immediate savings?

An independent synthetic scenario has 12000 one-time, old 4000/month, new 3000/month and 2 months old overlap: transition 20000, stable saving 1000/month, simple payback 20 months; year 1 old 48000 versus migrated 56000, excluding growth/discount/tax/risk. It is not derived from the separate A/B usage lines. For qualified push options, A=4500+800N and B=8500+400N intersect at N=10 million changed chunks/month. Dedicated Search capacity/time billing does not automatically double for another field/index or decrease when vectors are deleted. [V1] Include full embedding/source/enrichment, retries, overlap capacity/changes/caches/evaluation/rights/rollback/operations. No quotes, recall or cloud P95 was measured.

## 🧭 Architecture, decision tree and sequence

Versioned sources and embedding contracts drive qualified target rebuilds and change/ACL catch-up. Validate document/query/cache/identities before coordinated release, preserving scoped rollback rather than endpoint renaming.

```mermaid
flowchart TD
 A[Enterprise RAG embedding migration] --> B[Sources model/query contracts rights lifecycle SLO]
 B --> C{Built-in indexer or new chunking needed?}
 C -->|Yes| D[Source rebuild into new index/indexer]
 C -->|Qualified push| E[Separate target or second field; retain old path]
 D --> F[Approved pause/snapshot-replay/dual-ingestion boundary]
 E --> F
 F --> G[Re-embed and catch up changes/deletes/ACLs]
 G --> H{Corpus quality identities cache rollback qualified?}
 H -->|No| I[HOLD; not query-model-only switching]
 H -->|Yes| J[Coordinate index/field and query embedding cutover]
 J --> K[Observe and retire only after approved window]
```

```mermaid
flowchart LR
 S[Approved documents revisions ACL] --> C[Versioned chunk/embedding contract]
 C --> O[Old model/index/query]
 C --> N[Qualified target model/index/field]
 D[Durable changes/deletes/rights] --> O
 D --> N
 N --> V[Corpus query identity freshness cache tests]
 Q[Compatible query/task contract] --> V
 V --> R[Approved cutover/rollback]
 R --> A[Permitted RAG consumer]
 B[Separate cache generations] --> V
 T[Lifecycle and complete migration budget] --> R
```

```mermaid
sequenceDiagram
 participant O as Migration owner
 participant S as Approved source
 participant N as Target index
 participant Q as Query path
 O->>S: Approved revision/watermark/source rights
 S->>N: Target re-embedding and change/delete/ACL catch-up
 Q->>N: Compatible query embedding/caller scope
 N-->>O: Corpus/retrieval/access/cache evidence
 O->>Q: Approved coordinated cutover or HOLD
 Q-->>O: Observed outcomes and rollback window
 Note over O,Q: No exports, embeddings, index changes or cloud queries
```

![RAG migration: documents, queries and index generations move together](enterprise-data-ai-20261223/enterprise-rag-embedding-space-migration/architecture.en.svg)

**Equal dimensions are not compatibility; endpoint changes do not re-embed history; ready is not complete/fresh/authorized; online old paths are not perpetual rollback; lower monthly cost is not payback.**

## 📊 Platform and architecture decision matrix

| Platform | Good fit | Embedding/index contract | Migration boundary | TCO/PoC focus |
| --- | --- | --- | --- | --- |
| Fabric + Azure AI Search [V1] | OneLake/Gold plus retrieval | Document skill/query vectorizer/fields/sources | Indexer requires new index/indexer; push differs | Source rebuild/capacity/ACL/catch-up/cache/lifecycle |
| Databricks AI Search [V2] | UC/managed/self-managed vectors | Ordinary same-model endpoints may differ; Max quality same endpoint | Endpoint online not corpus/relevance acceptance | Source/sync/model/rights/rollback |
| Snowflake Cortex Search [V3] | Warehouse managed/user vectors | EMBEDDING_MODEL versus vector/query configuration | Immutable model property; recreate/dependencies | Keys/embedding/refresh/completeness/usage |
| BigQuery [V4][V5] | Table vectors/VECTOR_SEARCH | Same model with compatible task pairing | Model-specific shape; index not business acceptance | Generation errors/types/metric/queries; indexed evidence |
| AWS + OpenSearch [V6–V8] | S3/Bedrock/custom embeddings | Ingestion/field/metric versus query/defaults | Managed not upstream latest; sparse differs | Connectors/region/rights/rebuild/rollback |

Compare selected services/engines, not lakehouse tables, vector fields and serving indexes as one layer.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month; N million matched changed chunks after source/rights/quality/freshness/SLO qualification. A separate target, B qualified push second-field. Separate migration horizon assumptions are independent; not vendor prices.

`A = 4500 + volume × 800; B = 8500 + volume × 400`

| Million changed chunks/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 1 | 5,300 | 8,900 |
| 10 | 12,500 | 12,500 |
| 40 | 36,500 | 24,500 |

Synthetic migration implementation crossover: **10** million matched changed chunks/month. Ten million is only a qualified push-budget intersection, not indexer eligibility or quality/capacity.

No documents/exports/embeddings/distances/index/vectorizer/rights changes or models. Sealed synthetic migration arithmetic only; actual recall/P95/prices unknown. GCP partly indexed official evidence.


### Migration horizon / 迁移期限

Synthetic assumptions: one-time USD 12,000, old monthly USD 4,000, new monthly USD 3,000, old-platform overlap 2 months.

Transition cost USD **20,000**; steady monthly saving USD **1,000**; simple payback from new-platform start: **20 months**. At 12 months: old USD **48,000**, migrated USD **56,000**. No positive savings means no positive payback; discounting, growth, tax and risk excluded.


## 🛠️ Presales and production checklist

- [ ] Version document/query/model/task/dimension/metric/preprocessing contracts
- [ ] Distinguish indexer rebuild and qualified push routes
- [ ] Qualify sources/keys/children/ACL/export scope
- [ ] Define pause/replay/dual-write and failure boundaries
- [ ] Separate caches by contract/generation/current access
- [ ] Accept schema/ready/quality/coverage/freshness/identity separately
- [ ] Review retirement/rollback and service identities
- [ ] Budget one-time/overlap/steady costs and actual capacity billing

### Daily capability radar (verified vs unverified)

Current Microsoft guidance distinguishes Cohere retirement/Preview replacements, native adapters and indexer versus push routes. [V1] Databricks Max quality requires one endpoint, and Snowflake model/user-vector contracts differ. [V2][V3] These are verified lifecycle/integration boundaries, not same-day launch or customer migration claims.

### Sources / 来源

- **[V1] [Foundry IQ/Azure AI Search embedding migration guide](https://learn.microsoft.com/en-us/azure/search/vector-search-how-to-migrate-embedding-models)** — Microsoft Learn MCP search/full capture and relevant migration/configuration/cost sections read. Equal dimensions do not imply compatible spaces; old vectors need regenerated document/query contracts. Built-in indexers require a new index/indexer source rebuild; second-field alternatives apply to push ingestion. Search exports are not transactional snapshots.; accessed 2026-12-24.
- **[V2] [Databricks AI Search index creation](https://docs.databricks.com/aws/en/ai-search/create-ai-search)** — Current managed/self-managed sources, endpoints and query-embedding choices differ. A separate query endpoint can serve the same model, but Max quality training requires the same embedding endpoint. Storage/sync modes and source/permission requirements are separate from mere endpoint readiness.; accessed 2026-12-24.
- **[V3] [Snowflake CREATE CORTEX SEARCH SERVICE](https://docs.snowflake.com/en/sql-reference/sql/create-cortex-search)** — Managed/user-provided and managed-query embeddings have distinct VECTOR INDEXES contracts. EMBEDDING_MODEL cannot be altered after creation; changes require recreation under the actual dependency/release plan. Source primary-key duplicates can be ignored in indexing; success alone is not corpus completeness.; accessed 2026-12-24.
- **[V4] [BigQuery semantic-search tutorial](https://docs.cloud.google.com/bigquery/docs/vector-index-text-search-tutorial)** — Official indexed tutorial requires the same model for query and stored embeddings. Direct full-page availability was inconsistent; no cloud index/model invocation or regional claim.; accessed 2026-12-24.
- **[V5] [BigQuery embedding function contracts](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/bigqueryml-syntax-generate-embedding)** — Official indexed docs distinguish RETRIEVAL_QUERY/RETRIEVAL_DOCUMENT task types and model-specific output shapes. Compatible query/document task settings need not be identical strings; one model's dimension limit is not universal.; accessed 2026-12-24.
- **[V6] [Amazon OpenSearch Service semantic search](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/semantic-search.html)** — Managed-service semantic search/AI connectors depend on engine/features. Automatic sparse semantic enrichment is not dense embedding-model replacement. Upstream documentation is not proof every feature exists in a managed deployment.; accessed 2026-12-24.
- **[V7] [OpenSearch semantic ingestion/query setup](https://docs.opensearch.org/latest/vector-search/ai-search/semantic-search/)** — Official upstream docs specify ingestion text_embedding, model/dimension mapping and query model settings. Query/default-field/default-index precedence differs. Actual managed version/plugins/auth/region require separate acceptance; no APIs executed.; accessed 2026-12-24.
- **[V8] [Amazon OpenSearch Service vector search](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/vector-search.html)** — Dense fields, distance choices and Bedrock/SageMaker/custom-model integration exist in the documented service scope. Dimension conformity is structural, not a certificate of model-space compatibility or retrieval quality.; accessed 2026-12-24.

> Retrieval migration/synthetic budgets; not model benchmarks, actual recall/latency or customer approval. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
