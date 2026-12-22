# Financial research RAG FAQ: after document access is revoked, may old summaries, citations and metrics still be shown?

> [中文](financial-research-retrieval-revocation-selection-faq.md) · [H5](enterprise-data-ai-20261222/financial-research-retrieval-revocation/workbench.en.html) · [7-Card](enterprise-data-ai-20261222/financial-research-retrieval-revocation/cards.en.html)
> Synthetic research collaboration and budgets; permission/freshness design only, no real filings, customer data, identities, inference or cloud benchmark. Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Authorize two paths**: structured financial metrics and document retrieval need their own trusted identity, scope and revision evidence.
- **Prefer the existing primary stack, then test revocation**: assess supported native permissions for Fabric/Power BI/Entra, or verify index/service identities in existing Databricks/Snowflake before moving data.
- **GA is source-qualified**: several Azure Search ACL features are GA in REST2026-10-01; Purview/OneLake retain separate Preview scope, as does Google's documented data-source access control. [P1][P5]
- **App access is not user access**: Databricks App principals and Cortex Search owner's rights need audience-specific review, separate from structured SQL rights. [P3][P4]
- **Test retrieval, citations, caches and sessions**: current permissions and saved-artifact audience policy are distinct; unknown/stale evidence must not become a permissive default.
- **Synthetic crossover is 500 thousand/month**: A6000+24N and B12000+12N compare governance-service assumptions, not vector vendors, measured performance or security scores.

## 🎯 Customer and architect Q&A

### Q1: Is a denied new search sufficient after a team change?

No. Inventory originals, child chunks, reranker inputs, summaries, citation previews, conversation history, downloads and application caches. New retrieval authorization differs from saved-artifact audience/retention policy. Content owners decide what may remain, be redisplayed, removed or reviewed. A search index cannot automatically recall copies already legitimately exported. This study designs acceptance without touching users or deleting anything.

### Q2: Why separate authorization for figures and documents?

Fix issuer, period, currency, metric and published revision for structured financial queries; retrieve documents/pages/chunks in an approved audience scope. Fabric Ontology is context while native sources execute SQL/KQL/DAX under requester rights. [P2] That does not automatically authorize a separate retrieval service, app principal or exported explanation. Merge only evidence supported by both paths, with explicit partial answers or refusal rather than invented context.

### Q3: How do Azure native permissions differ from string filters?

Current documentation distinguishes application-provided identity strings from native Entra-token checks against supported indexed ACL/RBAC metadata. SharePoint ACL and specified ADLS/Blob/push ACL capabilities are GA in API2026-10-01; Purview labels and OneLake source permissions have separate Preview scope. Trusted connectors/publishers must supply permissions and preserve chunk/source associations. Ordinary document fields are not authority merely because names match. Corrected configuration does not automatically refresh stored permissions. [P1]

### Q4: What if data already resides in Databricks or Snowflake?

Reuse existing governance/operations, then inspect the exact retrieval identity. Databricks AI Search is the current name for Vector Search; App resources grant the application principal catalog/schema/index privileges, not proof every user may view every chunk. [P3] Cortex Search uses owner's rights and service/parent USAGE, which differs from caller-authorized structured SQL. [P4] Use reviewed audience separation or trusted backend scope controls and test revocations/negative cases.

### Q5: Do Google and AWS inherit all source permissions automatically?

No. Google's documented data-source access control is Preview, needs identity-provider/workforce mappings, and must be selected at store creation rather than toggled later. [P5] Bedrock Managed KB explicitly calls ACL awareness filtering rather than complete authorization; applications authenticate users. Real-time verification is connector-specific and absent for S3/Custom. Retrieve can yield empty/fewer results on ACL failure without an error, so emptiness does not prove a document is absent. [P6]

### Q6: When consider pgvector, Milvus or Qdrant?

Existing PostgreSQL teams can combine pgvector with full-text search and co-manage documents/ACL mappings, but must enable/test RLS and execution roles; owners, superusers and BYPASSRLS need separate review. Vector indexes do not supply identity governance. [P7][P8] Independent vector lifecycles can justify Milvus/Qdrant. Milvus partition keys are not tenant RBAC; self-hosted Qdrant needs explicit authentication/network/TLS/auditing. Collection access, tenant filters and physical partitioning are not source-document ACL synchronization. [P9][P10]

### Q7: What should an honest revocation PoC cover?

Use approved synthetic documents and two roles. Record trusted identity, source permission revision, index/ACL sync times, query scope, chunk/source revision, citation and session audiences. Cover direct/chunk reads, group removal, explicit denial, withdrawn documents, permission timeouts, old cache/session reopening, exports and same-name identities across tenants. Sync success need not finish every large-group propagation. Record observations/unknowns; a checklist is not a passed security assessment.

### Q8: What belongs in TCO beyond vector storage?

A adds governed retrieval within an existing stack; B is a dedicated governed retrieval service. N=thousand approved matched questions/month. Fixed assumptions include identity integration, permission sync and operations; variable budgets assume retrieval/model/network, not vendor rates. Include rechunking/re-embedding, ACL-only updates, duplicate indexes, audit retention, revocation tests, cache invalidation and exit. Measure matched corpus/rights/recall/P95 before comparison; no accuracy or production certification is claimed.

## 🧭 Architecture, decision tree and sequence

Trusted identity feeds separate metric and document paths; the policy control plane tracks permission revisions/revocation, while answers, citations and saved artifacts retain explicit audiences.

```mermaid
flowchart TD
 A[Financial metrics plus document question] --> B[Trusted identity/audience/revision]
 B --> C{Existing stack meets exact source permission contract?}
 C -->|Yes| D[Prefer governed in-place retrieval]
 C -->|No| E[Dedicated or reviewed self-managed service]
 D --> F[Verify structured and document rights]
 E --> F
 F --> G{Revocation/unknown/saved artifacts tested?}
 G -->|No| H[Restrict scope or withhold affected content]
 G -->|Yes| I[Owner-reviewed rollout/regressions]
```

```mermaid
flowchart LR
 U[Authenticated research user] --> B[Trusted backend]
 I[Identity/policy control plane] --> B
 B --> S[Governed structured query]
 B --> R[Scoped hybrid retrieval]
 G[Gold issuer/period/currency/revision] --> S
 D[Approved chunks/source versions] --> R
 P[ACL publication/revocation evidence] --> R
 S --> V[Evidence merger]
 R --> V
 V --> C[Audience-scoped answers/citations]
 C --> H[Session/cache/export policy]
```

```mermaid
sequenceDiagram
 participant U as Research analyst
 participant B as Trusted backend
 participant S as Structured source
 participant R as Retrieval
 participant P as Policy evidence
 U->>B: Question under current identity
 B->>P: Audience and permission evidence
 B->>S: Approved issuer/period/currency query
 B->>R: Authenticated scoped retrieval
 S-->>B: Values/native scope
 R-->>B: Permitted chunks/revisions or uncertainty
 B-->>U: Supported answer/permitted citations
 Note over B,P: Reopening old answers needs separate audience policy
```

![Financial metrics, document retrieval and revocation](enterprise-data-ai-20261222/financial-research-retrieval-revocation/architecture.en.svg)

**Application index access, a citation or authorized source SQL does not prove that chunks, old summaries, caches or exports may currently be shown to this user.**

## 📊 Platform and architecture decision matrix

| Platform/base | Customer fit | Authorization boundary | Engineering/operations | Latency/concurrency/TCO |
| --- | --- | --- | --- | --- |
| Fabric + Azure Search [P1][P2] | Power BI/Entra/supported sources | Caller query vs retrieval ACL; qualified GA/Preview | Source/chunk rights, sync, saved audiences | Capacity/search/AI/ACL updates; P95 pending |
| Databricks AI Search [P3] | UC and Databricks Apps | App principal index grants are not user ACL proof | Index/model grants and trusted audience backend | Endpoints/models/sync/audit; native load pending |
| Snowflake Cortex Search [P4] | Existing warehouse/Cortex | Owner's rights and service USAGE | Service scope, refresh, citations and audience separation | Warehouse/index/service/governance; P95 pending |
| GCP Agent Search [P5] | Google/workforce identities/content | Source ACL Preview; creation-time store setting | Mappings/acl_info/rebuild/revocation tests | Search/index/generation/sync/exit; no SLA inference |
| AWS Bedrock Managed KB [P6] | AWS apps/supported connectors | App authentication; connector-specific real-time ACL | Trusted identity/groups/failure versus no-match | Ingestion/retrieval/generation/verification; test scope |
| PostgreSQL pgvector [P7][P8] | Existing PG teams/controlled scope | RLS/roles/owner exceptions; vectors not identity | Full-text fusion/index/backup/rights/recall | Database/labor/models; no count-only sizing |
| Milvus / Qdrant [P9][P10] | Independent vector operations | Partitions, tenant filters, collection grants differ | Identity gateway/ACL sync/private networking/audit/DR | Clusters/labor/duplicate data/governance; measure |

Fit and ownership comparison, not security scores. Components occupy different layers; compare matched corpus, effective audience, recall target and denial contracts.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month only: A existing-stack governed retrieval, B dedicated governed service; N=thousand matched questions/month. No brand mapping or zero defaults for unquoted identity/sync/audit/model fees.

`A = 6000 + volume × 24; B = 12000 + volume × 12`

| Thousand matched questions/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 8,400 | 13,200 |
| 500 | 18,000 | 18,000 |
| 2,000 | 54,000 | 36,000 |

Synthetic steady-state crossover: **500** thousand approved hybrid questions/month. N500 reflects these budgets only. Corpus, ACL churn, embeddings, real-time checks and replicas change it; not a vector-count threshold.

Only generation, arithmetic, seals and pages are checked. No identity/ACL/vector/cloud runs occurred; no revocation latency, leakage rate, accuracy or security certification.


## 🛠️ Presales and production checklist

- [ ] Record effective identities on both query paths
- [ ] Verify exact source/API/GA or Preview scope
- [ ] Preserve trusted ACL provenance per chunk
- [ ] Distinguish app principals from end audiences
- [ ] Test revocation/denial/sync failures/empty ambiguity
- [ ] Define saved-answer/cache/citation/export audiences
- [ ] Measure matched recall/P95/load/revocation observations
- [ ] Retain unknowns and content-owner approval

### Daily capability radar (verified vs unverified)

Checked 2026-12-22: Azure's December 17 page specifies several ACL GA features in REST2026-10-01 with separate Purview/OneLake Preview scope. Databricks' December 15 App page confirms AI Search naming and app-principal grants. AWS documents connector-specific real-time checks and empty Retrieve ambiguity. Not all same-day launches or tenant-tested revocations. [P1][P3][P6]

### Sources / 来源

- **[P1] [Foundry IQ/Azure AI Search document access control](https://learn.microsoft.com/en-us/azure/search/search-document-level-access-overview)** — SharePoint ACL, supported ADLS/Blob permissions and push ACL are GA with REST2026-10-01; Purview labels and OneLake source permissions have separate Preview scope. Chunk projection and trusted permission provenance matter.; accessed 2026-12-22.
- **[P2] [Fabric data agent Ontology context](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-ontology-sources)** — Ontology is context, not execution; underlying SQL/KQL/DAX runs under requester permissions, and source access is not granted by sharing an agent.; accessed 2026-12-22.
- **[P3] [Databricks Apps AI Search resources](https://docs.databricks.com/aws/en/dev-tools/databricks-apps/vector-search)** — Formerly Vector Search. App service principal needs catalog/schema/index grants; adding resources grants app privileges, not an end-user document authorization proof.; accessed 2026-12-22.
- **[P4] [Snowflake Cortex Search overview and privileges](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-search/cortex-search-overview)** — Hybrid retrieval; service querying uses owner's rights and service USAGE, distinct from caller-side structured SQL authorization.; accessed 2026-12-22.
- **[P5] [Google Agent Search data-source access control](https://docs.cloud.google.com/generative-ai-app-builder/docs/data-source-access-control)** — Preview identity-provider and ACL integration. Access-controlled setting is selected when a data store is created and cannot be toggled on an existing store.; accessed 2026-12-22.
- **[P6] [Bedrock Managed Knowledge Base ACL awareness](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-managed-acl.html)** — App authenticates end users. Pre-filtering and connector-qualified real-time verification differ; S3/Custom have no real-time verifier. ACL failure can produce empty/fewer Retrieve results without an error.; accessed 2026-12-22.
- **[P7] [PostgreSQL row security policies](https://www.postgresql.org/docs/18/ddl-rowsecurity.html)** — RLS needs enablement and policies; owners normally bypass it, superusers/BYPASSRLS bypass it. Privileges and execution role require explicit testing.; accessed 2026-12-22.
- **[P8] [pgvector official README](https://github.com/pgvector/pgvector)** — Exact/approximate retrieval and PostgreSQL full-text hybrid composition; shared approximate indexes can affect tenant recall/speed. Vector ranking is not an identity provider.; accessed 2026-12-22.
- **[P9] [Milvus multi-tenancy](https://milvus.io/docs/multi_tenancy.md)** — Database/collection/partition/partition-key strategies differ. Partition and partition-key levels do not provide tenant RBAC; physical partitioning is not automatic document authorization.; accessed 2026-12-22.
- **[P10] [Qdrant security and access control](https://qdrant.tech/documentation/security/)** — Authentication, collection-scoped access, network/TLS and auditing require explicit configuration for self-hosted deployments; not a universal source-ACL synchronizer.; accessed 2026-12-22.

> Public financial-research architecture and hypothetical budgets; no real identities/customer corpus/vector-model benchmark or authorization certification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
