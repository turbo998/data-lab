# Insurance financial-research hybrid RAG FAQ: SQL computes metrics, authorized documents explain them

> [中文](insurance-financial-hybrid-rag-selection-faq.md) · [H5](enterprise-data-ai-20261220/insurance-financial-hybrid-rag/workbench.en.html) · [7-Card](enterprise-data-ai-20261220/insurance-financial-hybrid-rag/cards.en.html)
> Synthetic financial-research architecture/budget case; no investment decision, regulatory certification or cloud retrieval benchmark. Verified: 2026-12-20. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Microsoft customers**: Fabric gold metrics plus Foundry IQ (Azure AI Search), validating native ACL support per source/API.[R1][R2]
- **Databricks customers**: gold SQL and AI Search in one engineering platform; validate table sync, query filters and endpoint ACL independently.[R5]
- **Snowflake customers**: SQL/Analyst metrics plus Cortex Search explanations. Search owner's rights require separate audience/service/filter design.[R6]
- **pgvector / dedicated search**: consider PostgreSQL relational authorization joins or Qdrant specialization while owning ingestion, revocations/deletes, ranking and monitoring.[R4][R9]
- **Common rule**: amounts bind to period, unit and approved tables; documents explain assumptions. Missing/conflicting evidence yields an explicit gap, not an invented complete answer.

## 🎯 Customer and architect Q&A

### Q1: What is a useful financial-research answer?

For premium growth and the annual report's explanation, return an approved SQL calculation with period/currency plus allowed passages with page/version citations. Vector similarity must not determine amounts, and a SQL number cannot replace policy explanation.

### Q2: Why not SQL-only or RAG-only?

SQL aggregates structured data but does not interpret PDF notes. RAG finds explanations but can mix years, consolidated/standalone scope or units. Split metric/document tasks and align entity, period, definition and version when composing. If one branch fails, return only the verifiable portion explicitly.

### Q3: What does hybrid search solve?

Keywords match report IDs, product codes and dates; vectors handle paraphrases; hybrid fuses retrieval rankings. RRF/reranker scores are not financial correctness or authorization probabilities. Evaluate retrieved evidence, page references, metric definitions and answer consistency independently.[R1]

### Q4: Is tenant_id in an index enough?

No. Native Azure document ACL/RBAC covers specific source/API/permission subsets. A string filter does not authenticate users. Obtain trusted grants, enforce filters on every query and preserve chunk/source mappings. Document content must not become authoritative permission metadata. Provenance correctness and revocation freshness are separate tests.[R2][R3]

### Q5: Why not reuse SQL security assumptions for Cortex Search?

Search runs with owner's rights. Service USAGE does not automatically reproduce the caller's source-table SELECT/RLS scope. Separate audiences/services or enforce application filters and test unauthorized queries, caches and citations. Validate both runtime branches before composing answers.[R6]

### Q6: When is pgvector simpler than a dedicated vector store?

When data, authorization tables and operations already live in PostgreSQL, relational joins and transactional maintenance can reduce components. There is no universal million-vector boundary: test dimensions, updates, filter selectivity, concurrency and acceptable recall. ANN trades recall for speed, and OLTP resource contention may require isolation.[R4]

### Q7: How are deletion and revocation accepted?

Track source/chunk/embedding/authorization versions and deletion events. Verify index, cache, session and citation propagation. Retention/legal-hold decisions belong to responsible owners, not an expiry timer. Revoked users must not retrieve old shared answers; errors must not silently return stale content.

### Q8: How are cost and performance compared?

Include parsing/OCR, embedding rebuilds, indexed storage, retrieval/reranking, SQL, model tokens, network and labor. Fix corpus, language, chunking, authorization filters and questions. Measure P95, retrieval/citation correctness, metric correctness and full request cost. The linear example is synthetic, not vector-store pricing.

## 🧭 Architecture, decision tree and sequence

Approved financial tables feed gold metrics; annual reports/policies enter retrieval after parsing and trusted source/ACL mapping. Compose under one identity/period without broadening either branch.

```mermaid
flowchart TD
 A[Financial metrics and explanation] --> B{Governed data/identity home?}
 B -->|Microsoft document governance| M[Fabric SQL + Azure AI Search]
 B -->|Unity Catalog engineering| D[Databricks SQL + AI Search]
 B -->|Snowflake| S[SQL/Analyst + Cortex Search]
 B -->|Operated PostgreSQL| P[Relational authorization + pgvector]
 B -->|Specialized retrieval| V[Qdrant / dedicated vector store]
 A --> G[BigQuery / Bedrock KB composition]
 M --> T[Test SQL and document permissions separately]
 D --> T
 S --> T
 P --> T
 V --> T
 G --> T
```

```mermaid
flowchart LR
 F[Approved structured financial data] --> S[Silver/gold metrics]
 S --> Q[Read-only SQL/metric query]
 D[Annual reports/policy PDFs] --> I[Parsing chunks source/permission mapping]
 I --> R[Hybrid retrieval]
 Q --> A[Align period unit entity evidence]
 R --> A
 A --> H[Research answer with page/version]
 P[Identity policy version budget audit] --> Q
 P --> R
 X[Delete/revocation events] --> I
 X --> C[Invalidate caches/citations]
 C --> A
```

```mermaid
sequenceDiagram
 participant U as Research analyst
 participant A as Task decomposition
 participant S as Governed SQL
 participant R as Authorized retrieval
 U->>A: Entity period metric and explanation
 A->>S: Read-only metric query and effective identity
 A->>R: Same-period document lookup with trusted scope
 S-->>A: Value unit definition watermark
 R-->>A: Allowed chunks pages document version
 A->>A: Align period/entity and detect conflicts
 A-->>U: Verifiable answer or evidence gap
 Note over A,R: Search service rights and table rights require separate acceptance
```

![Financial research combines structured metrics and document evidence](enterprise-data-ai-20261220/insurance-financial-hybrid-rag/architecture.en.svg)

**Compose only authorized metrics and documents; no invented amounts, investment execution or regulatory submission.**

## 📊 Platform and architecture decision matrix

| Platform/component | Buyer and dual-path design | Quality/access/latency acceptance | Build/operate cost | TCO/migration |
| --- | --- | --- | --- | --- |
| Microsoft [R1][R2][R3] | Fabric metrics + Foundry IQ (Azure AI Search) | Source/API ACL; SQL and chunks separately tested; no measurements here | Managed hybrid/rerank; versioned ingestion remains | Dedicated/Serverless network differences; parsing/embedding/query/tokens priced separately |
| Databricks [R5] | UC gold SQL + AI Search table index | Endpoint ACL, filter and sync separately; some features Beta/Preview | Shared engineering team; access/quality evaluation still owned | Index/model versions incur migration/rebuild work |
| Snowflake [R6] | SQL/Analyst + Cortex Search | Owner's rights; USAGE is not caller source SELECT | Managed hybrid/refresh; audience isolation designed | Warehouse refresh/serving/embedding/storage separate |
| GCP / AWS [R7][R8] | BigQuery hybrid SQL; Bedrock KB + governed metrics | Actual engine/source/filter identity and citations | Managed capabilities differ; no universal ACL channel | Full model/index/SQL/network bill; preview separately listed |
| Custom [R4][R9] | PostgreSQL pgvector / Qdrant + metric service | Recall, filters, revocation/deletion; no universal scale boundary | Own parsing/sync/ranking/backup/access/on-call | Include resource isolation and engineering hours, not only hosting |

Retrieval relevance, authorization and financial calculations are separate gates. Permission provenance, propagation freshness and effective runtime identity are also distinct. Databricks explicitly states that source ABAC does not apply to AI Search indexes: they sync all source rows and do not enforce those row filters/column masks while serving. Design index access separately.[R11]

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic complete-Q&A requests/month. A low-fixed/high-variable and B high-fixed/low-variable assumptions are not tied to a vendor. Add parsing/OCR, embedding churn, SQL, network, labor and compliance review.

`A = 600 + volume × 0.08; B = 2400 + volume × 0.02`

| Complete Q&A requests/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10,000 | 1,400 | 2,600 |
| 30,000 | 3,000 | 3,000 |
| 90,000 | 7,800 | 4,200 |

Hypothetical cost crossover: **30,000** requests/month. Only a linear budget comparison, excluding document churn/chunk count/actual SKU; not evidence of retrieval quality or vendor savings.

PoC targets, not measurements: same entity/different periods, changed units, revoked users, malicious document instructions, deletion and branch conflicts. At 1/10/50 concurrent users measure P95, metric/citation correctness and full cost. Missing measurements remain null.


## 🛠️ Presales and production checklist

- [ ] Approve metric definitions, period, currency, units and reporting scope
- [ ] Test SQL and retrieval roles/revocation/cross-domain access separately
- [ ] Review Cortex Search owner's rights and application filtering
- [ ] Configure supported Azure source/API native ACL with trusted chunk provenance
- [ ] Retain document/parser/embedding/semantic versions and page citations
- [ ] Propagate deletes/revocations through indexes/caches/sessions/citations
- [ ] Test conflicts and evidence gaps; relevance scores are not correctness
- [ ] Keep investment, submission and disclosure behind business review

### Daily capability radar (verified vs unverified)

Verified: November 2026 Azure AI Search rename to Foundry IQ leaves endpoints/SDKs unchanged; native ACL features have source-specific GA/Preview boundaries, and Dec 17 docs clarify permission provenance/parsing. Databricks AI Search Dec 18 docs distinguish hybrid/filter/sync from Beta quality features.[R2][R5][R10] Cortex Search owner's rights, BigQuery AI-index Preview and Bedrock preprocessing/retrieval are capability baselines, not claimed Dec 20 launches or measured advantages.[R6][R7][R8]

### Sources / 来源

- **[R1] [Azure hybrid search overview](https://learn.microsoft.com/en-us/azure/search/hybrid-search-overview)** — Hybrid query combines full-text/vector retrieval with RRF; exact identifiers may benefit from keyword search; no reproduced relevance benchmark.; accessed 2026-12-20.
- **[R2] [Azure document-level access control](https://learn.microsoft.com/en-us/azure/search/search-document-level-access-overview)** — Updated 2026-12-17; source-specific native ACL/RBAC ingestion GA with API 2026-10-01; Purview labels/OneLake source permissions Preview; authoritative permission provenance is separate from freshness.; accessed 2026-12-20.
- **[R3] [Azure security filter pattern](https://learn.microsoft.com/en-us/azure/search/search-security-trimming-for-azure-search)** — Application-managed string filtering is not authentication; trusted identity/filter construction required on every query.; accessed 2026-12-20.
- **[R4] [pgvector README](https://github.com/pgvector/pgvector)** — Exact/approximate search in PostgreSQL, HNSW/IVFFlat tradeoffs, relational joins; no measured scale threshold from this study.; accessed 2026-12-20.
- **[R5] [Databricks AI Search](https://docs.databricks.com/aws/en/ai-search/ai-search)** — Updated 2026-12-18; current name at legacy Vector Search URL; hybrid, filters, endpoint ACLs, source-table sync; some quality features Beta/Preview.; accessed 2026-12-20.
- **[R6] [Snowflake Cortex Search](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-search/cortex-search-overview)** — Hybrid retrieval; service queries run with owner's rights; USAGE is not original-table caller filtering; target lag and refresh need evaluation.; accessed 2026-12-20.
- **[R7] [BigQuery vector search introduction](https://docs.cloud.google.com/bigquery/docs/vector-search-intro)** — SQL vector/hybrid search; AI indexes Preview; ingestion/embedding and query identities must be reviewed.; accessed 2026-12-20.
- **[R8] [Amazon Bedrock Knowledge Bases](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-how-it-works.html)** — Unstructured preprocessing, embedding/index mapping and runtime retrieval; managed orchestration does not imply universal document ACL passthrough.; accessed 2026-12-20.
- **[R9] [Qdrant multitenancy](https://qdrant.tech/documentation/manage-data/multitenancy/)** — Payload partitioning, user-defined shards and tiered multitenancy; payload isolation design is not a substitute for trusted application authentication.; accessed 2026-12-20.
- **[R10] [Azure search what's new](https://learn.microsoft.com/en-us/azure/search/whats-new)** — November 2026 rename to Foundry IQ (Azure AI Search); endpoints/SDKs unchanged; Dedicated vs GA Serverless network capabilities differ.; accessed 2026-12-20.
- **[R11] [Unity Catalog ABAC requirements and AI Search](https://docs.databricks.com/aws/en/data-governance/unity-catalog/abac/requirements)** — Official limitation: source ABAC does not apply to AI Search indexes; indexes sync all source rows and do not enforce those row filters/column masks during serving.; accessed 2026-12-20.

> Technical architecture learning for financial/insurance enterprises; not investment advice, regulatory certification or production assurance. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
