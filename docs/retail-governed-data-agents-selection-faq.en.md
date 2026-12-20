# Retail Data Agent selection FAQ: govern net sales and store access before comparing Fabric, Genie and Cortex

> [中文](retail-governed-data-agents-selection-faq.md) · [H5](enterprise-data-ai-20261220/retail-governed-data-agents/workbench.en.html) · [7-Card](enterprise-data-ai-20261220/retail-governed-data-agents/cards.en.html)
> Synthetic architecture and cost teaching case; not a cloud performance benchmark, vendor quote or production approval. Verified: 2026-12-20. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Prefer Fabric** when approved Power BI metrics and Microsoft identities already exist. Reuse net-sales definitions and RLS; GA Data Agent does not make the Foundry Fabric IQ connection GA.[S1][S2]
- **Prefer Databricks** for a Unity Catalog-centered engineering/ML team. Distinguish structured Chat from Agent mode with files and MCP.[S4]
- **Prefer Snowflake / BigQuery** when governed SQL data already resides there; avoid another cross-cloud copy solely for a chat UI.[S5][S6]
- **Evaluate AWS / self-built** when AWS assets or deployment/audit requirements dominate. Own semantics, authorization, evaluations and on-call explicitly.[S7]
- **Common boundary**: the model does not decide customer identity merges, promotion eligibility or order writes; analysis is not a transaction interface.

## 🎯 Customer and architect Q&A

### Q1: What business problem is the buyer solving?

Store managers ask why net sales declined; headquarters asks which channel drives repeat purchase. Define refund date, tax treatment, currency, timezone, same-store cohort and consent purpose first. BI and chat must consume the same approved definition. Correct authorized answers, not merely executable SQL, are the success criterion.

### Q2: Why not send raw tables to a generic model?

Tables alone omit refund rules, fiscal dates and metric semantics. Fabric Data Agent can query a semantic model with Read permission while RLS/CLS still apply; agent sharing grants no source permission. Test managers and administrators separately, including negative access cases.[S1]

### Q3: Are Data Agent, Fabric IQ and the Foundry tool the same?

No. Data Agent is a Q&A item, IQ provides business context, and the Foundry IQ preview connects to a discovered MCP server. The legacy Foundry tool page schedules deprecation for 2026-11-06; that does not deprecate the Data Agent product. Endpoint discovery returns URLs/audiences, not authorization; effective connection identity must be checked per path.[S1][S2][S3]

### Q4: Can Chinese store-assistant questions be accepted natively?

The current Fabric Data Agent limitation says non-English languages are unsupported. This bilingual guide is not product-language certification. A translation layer needs original/translated prompts, entity/currency/date alignment and regression evaluation; otherwise use an approved report or human fallback.[S1]

### Q5: How do Genie and Cortex differ?

Genie Chat handles structured SQL, while Agent mode can use volumes and MCP, subject to mode/region/identity validation. Cortex Analyst focuses on SQL-answerable questions and recommends semantic views. It cannot automatically resolve 'the second product' from previous SQL results. Policy-document explanations need a separately authorized retrieval branch.[S4][S5]

### Q6: How does chat avoid bypassing store permissions?

Carry trusted subject, tenant and store entitlements. Execute SQL under the correct user or constrained role, not a shared administrator. Include subject, tenant, scope and policy version in cache keys and invalidate revocations. Test results, generated SQL, chunks, citations and exports, not only hidden UI menus.

### Q7: When does self-building become cheaper?

No universal user-count threshold exists. Fix question mix, peak concurrency, effective request volume and maintenance hours, then obtain comparable regional/license/SLA quotes. The example compares hypothetical implementation paths, not vendor prices. Higher volume does not establish quality or authorization readiness.

## 🧭 Architecture, decision tree and sequence

Keep OLTP order transactions separate from analytics. Land data into bronze, reconcile refunds/entities in silver, and publish approved gold metrics. Identity policy applies to SQL, retrieval and returned evidence.

```mermaid
flowchart TD
 A[Retail Q&A] --> B{Existing governed home?}
 B -->|Power BI + Microsoft identity| F[Fabric semantic model and Data Agent]
 B -->|Unity Catalog + engineering/ML| D[Databricks Genie Agents]
 B -->|Snowflake SQL| S[Cortex Analyst semantic views]
 B -->|BigQuery| G[Conversational analytics]
 B -->|AWS or deployment constraints| W[Governed AWS/custom composition]
 F --> P{Language and preview acceptable?}
 P -->|No| R[Approved BI/human fallback]
 P -->|Yes| T[Validate metrics access cost]
```

```mermaid
flowchart LR
 subgraph DP[Data plane]
 O[Orders POS OLTP] --> I[Ingestion bronze]
 I --> C[Silver refund/entity alignment]
 C --> M[Gold net sales metrics]
 M --> Q[Fabric / Genie / Cortex / BigQuery / AWS SQL]
 K[Promotion policies] --> R[Authorized document retrieval]
 Q --> A[Cited answer]
 R --> A
 end
 subgraph CP[Control plane]
 E[Identity tenant store scope] --> V[Query role and row/column policies]
 V --> Q
 V --> R
 U[Semantic version audit budget] --> Q
 end
 A --> H[Human review]
 H -.Separate transaction API.-> O
```

```mermaid
sequenceDiagram
 participant U as Store manager
 participant G as Identity/policy gateway
 participant A as Q&A orchestration
 participant Q as Governed query engine
 participant R as Document retrieval
 U->>G: Question and authenticated identity
 G->>A: Subject store scope policy version
 A->>Q: Read-only metric query under effective identity
 Q-->>A: Aggregates and watermark
 A->>R: Policy lookup with same scope
 R-->>A: Allowed chunks and document version
 A-->>U: Answer citations freshness/uncertainty
 Note over U,Q: Deny stale or unauthorized answers; writes require separate approval
```

![Retail Q&A separates data plane from identity/governance control plane](enterprise-data-ai-20261220/retail-governed-data-agents/architecture.en.svg)

**Read-only analytics never places orders, reprices or merges customers; unknown authorization or stale data must deny or degrade.**

## 📊 Platform and architecture decision matrix

| Platform/architecture | Buyer and implementation | Latency/concurrency acceptance | Build/operate cost | Ecosystem/migration and TCO |
| --- | --- | --- | --- | --- |
| Microsoft Fabric [S1][S2] | Power BI semantic model + Data Agent; Foundry IQ Preview | Measure real questions P50/P95; none measured here | Reuse metrics; validate identity path and language | Capacity, licensing and cross-boundary processing separate |
| Databricks [S4] | Unity Catalog + Genie Agents; modes separate | Measure selected SQL warehouse and mode | One engineering/ML team; mode complexity remains | Open data paths do not migrate agent configs/policies |
| Snowflake [S5] | Semantic views + Cortex Analyst + application | Measure SQL execution and multi-turn API separately | Managed SQL generation; semantics/roles/app remain | Include warehouse, Cortex and storage; API cost is not total cost |
| Google BigQuery [S6] | Data agents + verified queries + glossary | Match partitions, limits and concurrency | Managed queries; context and evaluation still required | Price scanned bytes/slots, AI and cross-cloud network separately |
| AWS / custom [S7] | S3/Redshift + Glue/Lake Formation + constrained SQL agent | Measure end-to-end rather than model-only latency | Own orchestration, authorization and on-call | Multiple services/support/migration costs; no single equivalent agent SKU |

Architecture fit, not a performance ranking. Zero-copy references differ from managed replication; open table formats do not migrate semantics, policies or chat history.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic monthly effective-request budget. A has lower fixed/higher variable cost; B has higher fixed/lower variable cost. These are teaching inputs, not any vendor's prices. Project-specific licenses, storage, network, labor and quality losses are not included.

`A = 800 + volume × 0.06; B = 2000 + volume × 0.03`

| Effective requests/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10,000 | 1,400 | 2,300 |
| 40,000 | 3,200 | 3,200 |
| 100,000 | 6,800 | 5,000 |

Hypothetical cost crossover: **40,000** requests/month. Only two linear budgets are equal; license, labor, egress and quality costs change the crossover. Equal slopes or a negative crossing explicitly yield no nonnegative crossover.

PoC targets, not measurements: refund, revoked user, cross-store, tax, currency and translation errors. At 1/10/50 concurrent users capture P50/P95, refusal rate, SQL/metric correctness and total request cost. SQL execution success is not business correctness.


## 🛠️ Presales and production checklist

- [ ] Sign off net sales, same-store cohort, refund dates, currency and business timezone
- [ ] Test manager/headquarters/revoked user/service identity with allowed and denied cases
- [ ] Confirm native Data Agent vs Foundry IQ release status, regions and language
- [ ] Audit original/translated prompts and citations without leaking disallowed metadata
- [ ] Separate analysis from approved, idempotent transaction APIs
- [ ] Compare identical data, semantics, concurrency, region and quotes
- [ ] Isolate caches by subject/tenant/policy version; show freshness degradation
- [ ] Keep governed BI/human fallback and obtain architecture/compliance review

### Daily capability radar (verified vs unverified)

Verified recent changes: Databricks Unity Ontology rename on Dec 17 and Genie One live artifacts Beta on Dec 18; BigQuery recommendation hub GA on Dec 16 and pipeline lineage disabled by default on Dec 18; Snowflake caller's-rights semantic views Preview on Dec 11.[S8][S9][S10] No verified Dec 20 launch or velocity ranking is claimed. The Fabric legacy-tool notice concerns integration migration, not product shutdown; AWS tracking uses the verified lakehouse capability baseline.[S2][S3][S7]

### Sources / 来源

- **[S1] [Fabric data agent concepts](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Fetched official documentation: GA; read-only SQL/DAX/KQL; user permissions; English-only limitation; no direct unstructured-file support.; accessed 2026-12-20.
- **[S2] [Connect agents to Fabric IQ (preview)](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/fabric-iq)** — Updated 2026-12-15; preview connection; endpoint discovery and connection identity; cross-boundary warning; no blanket OBO guarantee.; accessed 2026-12-20.
- **[S3] [Legacy Fabric data agent tool in Foundry](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/fabric)** — Fetched page states scheduled deprecation on 2026-11-06 and recommends Fabric IQ; this is not deprecation of Fabric Data Agent itself.; accessed 2026-12-20.
- **[S4] [Genie Agents concepts](https://docs.databricks.com/aws/en/genie-agents/concepts)** — Updated 2026-12-17; former Genie Spaces; curated semantics; Chat is structured-only, Agent mode can use volumes and MCP; generated SQL read-only.; accessed 2026-12-20.
- **[S5] [Snowflake Cortex Analyst](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst)** — Fetched official documentation: SQL-based structured questions, REST API, semantic views preferred, role privileges and multi-turn limitations.; accessed 2026-12-20.
- **[S6] [BigQuery conversational analytics](https://docs.cloud.google.com/bigquery/docs/conversational-analytics)** — Fetched official documentation: agents, verified queries, glossary and SQL/GQL responses; output must be validated.; accessed 2026-12-20.
- **[S7] [Amazon SageMaker lakehouse architecture](https://docs.aws.amazon.com/sagemaker-lakehouse-architecture/latest/userguide/what-is-smlh.html)** — S3/Redshift, Glue catalog Iceberg interface and Lake Formation permissions; AWS lakehouse is a composed architecture, not a single query-agent equivalent.; accessed 2026-12-20.
- **[S8] [Databricks December 2026 release notes](https://docs.databricks.com/aws/en/release-notes/product/2026/december)** — 2026-12-17 Unity Ontology rename; 2026-12-18 live data in Genie One artifacts Beta. Staged rollout; no inferred customer latency.; accessed 2026-12-20.
- **[S9] [BigQuery release notes](https://docs.cloud.google.com/bigquery/docs/release-notes)** — 2026-12-16 recommendation hub GA; 2026-12-18 pipeline lineage is disabled by default and must be enabled.; accessed 2026-12-20.
- **[S10] [Snowflake feature updates](https://docs.snowflake.com/en/release-notes/new-features)** — 2026-12-11 caller's-rights semantic views Preview; assess identity path before adopting; no verified December 20 launch.; accessed 2026-12-20.

> For architecture learning and PoC design; cloud measurement, contract pricing and production approval remain pending. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
