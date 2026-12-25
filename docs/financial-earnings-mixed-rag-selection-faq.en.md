# Financial research mixed-RAG selection FAQ: query metrics with SQL, retrieve explanations, align the disclosure version

> [中文](financial-earnings-mixed-rag-selection-faq.md) · [H5](enterprise-data-ai-20261225/financial-earnings-mixed-rag/workbench.en.html) · [7-Card](enterprise-data-ai-20261225/financial-earnings-mixed-rag/cards.en.html)
> Financial research reference design; public platform contracts and synthetic support budgets, not investment advice, audit assurance, model benchmarking or trading approval. Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Retrieve exact numbers from governed metrics, not similarity-ranked text totals**: fix company, period, currency/unit, GAAP definition and disclosure version; document RAG explains with page citations.
- **For Fabric/Power BI, use two branches**: Data Agent for metrics and independent Foundry IQ/Azure AI Search for documents; Data Agent does not directly read PDF. [F1][F2]
- **For Databricks, evaluate Genie Agent mode**: combine Unity Catalog tables and approved managed-volume files, qualifying READ VOLUME, whole-volume scope, region and cross-Geo. [F5]
- **For Snowflake, evaluate Cortex Agents rather than Analyst alone**: Analyst handles metrics and Search handles documents. Search uses owner's rights; do not infer document filtering from caller table RLS. [F6][F7]
- **Keep Google/AWS-native paths before custom cross-cloud integration**: table/search and structured/document KB operations have separate execution, access and region contracts. Align both branch scopes/versions. [F8–F11]

## 🎯 Customer and architect Q&A

### Q1: What should an answer to why did Q3 revenue decline show first?

Show company key, exact Q3 period, revenue definition, currency/unit, original or restated disclosure, metric data version and filing date. Governed queries provide numbers; explanations cite passages from the corresponding release. Conflicting or missing release alignment stays explicit instead of using an old filing to explain a new number. A revenue word match does not establish net/segment revenue semantics.

### Q2: Why must Fabric Data Agent and document retrieval be separate?

Data Agent reads governed tables/semantic models and does not directly support PDF. [F1] Parse filings into chunks with company/period/page/release and access metadata, then use independent Foundry IQ/Search retrieval. Single hybrid queries may suffice for direct facts; evaluate agentic planning for genuine multi-part complexity, with added latency/model charges. [F2] Align metric and citation contracts before synthesis. A knowledge-base name does not reconcile financial facts.

### Q3: Is Search Reader or a platform service role enough for permission propagation?

No. Authorization authenticates the Search operation; x-ms-query-source-authorization carries the supported delegated document user. [F3] Copied ACL freshness, role propagation and caches differ. OneLake permission preservation is preview, uses source locations and excludes shortcut-derived content; ordinary shortcut readability is not equivalent. [F4] Fail explicitly on authorization errors; never drop the user token or use unfiltered/elevated fallback.

### Q4: What do native Genie and Cortex integrations simplify, and what remains?

Genie Agent mode combines tables and files with the asking user's READ VOLUME, attaches whole managed volumes and has file/region/cross-Geo constraints. [F5] Cortex Agents combines Analyst and Search with persisted threads, but each tool's execution context governs access. [F6] Search uses owner's rights, so service USAGE is not automatic caller source-RLS filtering. [F7] Native orchestration reduces adapters, not company/period/unit/version, indexed-audience or answer-review requirements.

### Q5: How can BigQuery, Bedrock and custom adapters share a portable answer contract?

Metric output should identify metric/company/period/currency/unit/disclosure and data version; document evidence adds page/span/document version with matching business scope and permitted retrieval. BigQuery vector/hybrid search and RLS require feature-specific checks, including remote embeddings and lifecycle. [F8][F9] Bedrock GenerateQuery/structured KB and document KB are not one automatic snapshot; inference/parser/reranker regions differ. [F10][F11] Adapt business evidence contracts, not fictional universal SQL/KB APIs. Migration includes reparse/reembedding, permissions and citation regressions.

### Q6: How should quality and TCO be evaluated beyond tokens or vector count?

Use identical filings and permitted readers to test amounts/units, periods, original/restated releases, ambiguous companies, missing numbers, table footnotes, citations, revocation and empty results. Citation existence is not financial accuracy. Measure parsing/index-update and full-answer P95 separately. Include parsing, embeddings/indexes, SQL/semantics, retrieval/reranking, planning/generation, identity/audit/support. Synthetic A=3000+12N/B=9000+4N model native-versus-shared adapter maintenance only;750 company-period packages is arithmetic, not a RAG scale limit or cloud saving.

## 🧭 Architecture, decision tree and sequence

Governed financial metrics feed a semantic/SQL branch; documents feed parsing/chunked retrieval. Align company, period, currency/unit and disclosure release before synthesis. Effective permissions and source versions remain independent from prompts.

```mermaid
flowchart TD
 A[Financial metrics and explanations] --> B{Only an exact structured number?}
 B -->|Yes| S[Governed metric SQL/semantic query]
 B -->|No| D[Add independent document retrieval]
 D --> C{Primary data platform?}
 C -->|Fabric| F[Data Agent plus Foundry IQ/Search]
 C -->|Databricks| G[Genie Agent mode and managed volumes]
 C -->|Snowflake| N[Cortex Agents Analyst and Search]
 C -->|Google AWS or cross-cloud| X[Native query/retrieval and explicit adapters]
 S --> V[Company period units release and access review]
 F --> V
 G --> V
 N --> V
 X --> V
 V --> P{Metric and citation scope aligned?}
 P -->|Unknown/conflicting| H[Clarify or HOLD; no invented numbers]
 P -->|Yes| R[Reviewed research; no financial actions]
```

```mermaid
flowchart LR
 T[Approved financial metrics] --> G[Gold semantic view]
 G --> Q[Read-only metric query]
 D[Authorized filings] --> P[Parse chunks pages release metadata]
 P --> I[Permission-aware retrieval index]
 I --> R[Document evidence]
 Q --> V[Company period currency unit release alignment]
 R --> V
 V --> A[Reviewed research answer]
 C[Effective identity native policies versions] -.-> Q
 C -.-> I
 E[Evaluation audit budgets] -.-> V
```

```mermaid
sequenceDiagram
 participant U as Analyst
 participant A as Trusted application
 participant S as Metric service
 participant R as Document retrieval
 U->>A: Revenue and reasons for explicit filing period
 A->>A: Resolve company metric units release identity
 par Approved independent branches
 A->>S: Read-only metric query
 S-->>A: Value scope and data version
 and
 A->>R: Permission-preserving filing retrieval
 R-->>A: Passages pages disclosure/document versions
 end
 A->>A: Review scope/version alignment and gaps
 A-->>U: Reviewed evidence or explicit uncertainty
 Note over A,R: Neither SQL success nor a citation grants financial action
```

![Financial research: metrics and document evidence](enterprise-data-ai-20261225/financial-earnings-mixed-rag/architecture.en.svg)

**Company, period, metric definition, currency/unit, release and effective permissions are independent requirements. Citations, SQL success and a continuous thread do not certify alignment or financial truth.**

## 📊 Platform and architecture decision matrix

| Platform | Customer fit | Metric/document responsibilities | Access/region boundary | Quality/performance acceptance | Complete cost ownership |
| --- | --- | --- | --- | --- | --- |
| Fabric + Foundry IQ [F1–F4] | Power BI/OneLake-first | Metric Agent+independent Search | Caller/delegated user differ; OneLake preview/shortcut limits | Amounts/releases/citations/revocation/full P95; unmeasured | Capacity/SQL+parsing/index+retrieval/planning/generation/support |
| Databricks [F5] | UC tables and managed volumes | Genie Agent mode tables/files | READ VOLUME/whole-volume; cloud/Geo requirements | Mode/language/pages/updates/access/full P95 | SQL/parsing/index/models/storage/support |
| Snowflake [F6][F7] | Metrics/documents in Snowflake | Analyst+Search via Cortex Agents | Search owner's rights; tool contexts separate | Exact numbers/document audience/version/citations | Warehouse/Analyst/Search/generation/support |
| Google BigQuery [F8][F9] | Google-first SQL/data team | Metrics+vector/hybrid chunks+app | RLS/edition/features/remote embeddings separately | Query/retrieval/index coverage/model migration/full P95 | Bytes/slots+parsing/embeddings/index/generation/support |
| AWS/Bedrock [F10][F11] | AWS data/application team | Structured store/GenerateQuery+document KB | Models/parsers/rerankers/cross-Region differ | Scope/citations/regions/revocation/full-answer P95 | Source query/KB/vector/models/parsing/network/support |

Native integration does not give every tool identical permissions. Search owner's rights and caller queries need separate review. No cross-platform financial accuracy, retrieval or TCO ranking.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N company-period packages needing support. Native integration A=3000+12N; shared cross-cloud adapters B=9000+4N. Teaching support budgets exclude complete cloud/model bills.

`A = 3000 + volume × 12; B = 9000 + volume × 4`

| Company-period packages N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 4,200 | 9,400 |
| 750 | 12,000 | 12,000 |
| 2,000 | 27,000 | 17,000 |

Synthetic support-budget crossover: **750** company-period packages. 750 reflects these assumptions only, not a vector/filing limit or migration recommendation.

No real financial filing, model, SQL, Search or Agent executed. Architecture/synthetic costs do not establish financial accuracy, audit approval or investment outcomes.


## 🛠️ Presales and production checklist

- [ ] Define company key, metric/GAAP, period, currency/unit
- [ ] Separate original, restated and internal release versions
- [ ] Prepare metric and narrative branches independently
- [ ] Bind citations to pages/chunks/versions and scope
- [ ] Review effective caller/document identity per tool
- [ ] Test Search owner's rights/index audience/denied users
- [ ] Qualify GA/preview, region, parser/reranker support
- [ ] Test refresh/revocation/deletion in parent documents/chunks
- [ ] Review each amount/footnote/citation/version/gap
- [ ] Complete parsing/index/query/retrieval/model/support/migration quotes

### Daily capability radar (verified vs unverified)

No verified December 25/26 launch found. Current contracts provide agentic planning/synthesis GA in2026-10-01 REST, while OneLake permission preservation remains2026-11-01-preview and excludes shortcuts. [F2][F4] Recent dated evidence: Databricks AI Functions Async API GA December 22; pipeline AI tasks remain Beta. [F12] Batch execution does not establish financial correctness. These are verified contracts/dates, not fabricated same-day measurements.

### Sources / 来源

- **[F1] [Fabric data agent concepts](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Official full page fetched this shift: governed read-only SQL/DAX/KQL, current-user source permissions, no direct PDF/DOCX/TXT support; language limitations remain.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F2] [Foundry IQ agentic retrieval overview](https://learn.microsoft.com/en-us/azure/search/agentic-retrieval-overview)** — Official page fetched: index/knowledge-source/knowledge-base roles; GA 2026-10-01 versus preview-only capabilities; planning adds latency and model charges separate from retrieval/reranking.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F3] [Search query-time ACL and RBAC enforcement](https://learn.microsoft.com/en-us/azure/search/search-query-access-control-rbac-enforcement)** — Official page fetched: Search caller and delegated document-permission user are different; copied ACL freshness and source-specific contracts; no unfiltered/elevated fallback on authorization errors.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F4] [OneLake permission preservation](https://learn.microsoft.com/en-us/azure/search/search-indexer-onelake-permissions)** — Official page fetched: Public Preview, source-location metadata, current-user token, shortcut-derived content excluded and no fixed end-to-end revocation interval.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F5] [Genie Agent volume analysis](https://docs.databricks.com/aws/en/genie-agents/volumes)** — Official page fetched: Agent mode combines files and tables, READ VOLUME per asking user, whole managed volumes attached; file/region/entitlement and cross-Geo requirements differ.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F6] [Cortex Agents](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents)** — Official page fetched: Analyst semantic views plus Search tools and tool-specific execution contexts; citations and answers are not guaranteed accurate.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F7] [Cortex Search overview](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-search/cortex-search-overview)** — Official page fetched: managed hybrid retrieval; queries use owner's rights. Service USAGE is not proof that underlying source rows obey the caller's table permissions.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F8] [BigQuery vector search overview](https://cloud.google.com/bigquery/docs/vector-search-intro)** — Official page fetched: structured tables/vector or hybrid search, AI indexes preview; remote embedding execution and index/cost/lifecycle boundaries. Same dimensions do not imply compatible embedding spaces.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F9] [BigQuery row-level security](https://cloud.google.com/bigquery/docs/row-level-security-intro)** — Official page fetched: row access policies coexist with other controls subject to edition/feature boundaries; not proof of native RLS propagation to every search or agent path.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F10] [Bedrock knowledge bases and structured stores](https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base-build-structured.html)** — Official page fetched: structured-store natural-language SQL with GenerateQuery and separate retrieve/generate paths. A structured KB is not automatically one merged document/SQL snapshot.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F11] [Bedrock knowledge base model/region support](https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base-supported.html)** — Official page fetched: parsing/reranking/structured-store support differs; cross-region inference can share data across regions. No financial accuracy or latency measured.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F12] [December 2026 Databricks releases](https://learn.microsoft.com/en-us/azure/databricks/release-notes/product/2026/december)** — Official dated page fetched this shift: AI Functions Asynchronous API GA December22; pipeline AI task Beta is a distinct path. No verified December25/26 launch asserted.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> Financial research architecture for data/research/application/identity review. Public facts and synthetic budgets differ; no investment or posting approval. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
