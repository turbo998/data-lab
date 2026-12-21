# Insurance relationship-evidence FAQ: graphs, SQL relations, ontology and document RAG have different roles

> [中文](insurance-claims-relationship-evidence-selection-faq.md) · [H5](enterprise-data-ai-20261221/insurance-claims-relationship-evidence/workbench.en.html) · [7-Card](enterprise-data-ai-20261221/insurance-claims-relationship-evidence/cards.en.html)
> Synthetic investigation design/budgets; no personal/device/address data, graph loads, cloud queries, risk scores, automated claim denial or graph-algorithm research. Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Business model first**: shared contacts/addresses/devices aren't identity or fraud proof. Separate factual, rule-derived and model-suggested links for human review.
- **Fabric** node/edge mappings and graph ingest/refresh differ from separately Preview Data Agent graph reasoning. [G1][G2]
- **Databricks/Snowflake** Spark GraphFrames, semantic context and bounded SQL relationships aren't interchangeable graph-serving products. [G3–G5]
- **BigQuery** analytical logical graphs respect supported source controls; Spanner operational roles differ. [G6]
- **AWS** Neptune Analytics and Database have different analytical/operational roles. [G7]
- **Shared gate**: match entity grain, edge types/provenance/times, rights, model/watermark, query bounds and human-review contracts—not graph complexity as truth.

## 🎯 Customer and architect Q&A

### Q1: What should investigators ask?

Explain authorized relationships among claims, policies, events, providers or shared contact entities, with sources and effective times. People, accounts, households, organizations and devices have different grains. Shared addresses/multiple claims don't merge identities or establish misconduct. Evidence supports authorized human review, never automated coverage/claim denial; privacy/legal/data owners approve actual purposes and fields.

### Q2: When is SQL enough?

Fixed bounded relations and known joins can fit mature warehouse teams. Repeated multi-type/multi-hop questions may justify property graphs and explicit mappings. Ontology explains terms and document RAG retrieves policies/text; neither automatically supplies verified entity relationships. Shorter queries or fluent explanations aren't correctness.

### Q3: Is Fabric graph an always-current icon over OneLake?

No. Saving ingests lakehouse tables into a read-optimized graph; structural key/type/mapping changes can reload/rebuild it. Govern source-to-graph freshness and rights. Native GQL/REST and NL2GQL Preview differ. Existing CUs/no separate graph SKU don't mean free loading/refresh/query/cache storage, nor zero internal representations or transactional immediacy. [G1][G2]

### Q4: How position GraphFrames, ontology and Snowflake SQL?

Unity Ontology provides business context, not a claims graph service merely by name. GraphFrames performs Spark DataFrame graph analysis with runtime, snapshots, outputs and serving responsibilities. This study verifies Snowflake joins/recursive CTE/CONNECT BY for bounded relations/hierarchies, not arbitrary graph-database performance or absence of other products. Bound cycles/depth/fan-out and runtime. [G3–G5]

### Q5: Why separate analytical and operational graph comparisons?

BigQuery Graph targets large historical/global analysis; Spanner Graph targets operational needs. Shared schemas/languages don't imply identical execution/SLOs or automatic synchronization. Neptune Analytics analyzes lake/graph datasets while Database serves operational roles. Loading/updates/durability/rights/serving/costs differ. Vendor scales aren't reproduced measurements. [G6][G7]

### Q6: How keep links from becoming accusations?

Attach source records, entity types, valid/known times, owners and relationship revisions. Mark inferred links as derived/reviewable, not facts or login rights. Restrict cases/tenants/fields and verify path completeness. Explain high-degree public providers/shared contacts and alternative causes. RAG citations don't prove causality or responsibility; retain review/dispute processes.

### Q7: What should acceptance and total cost include?

Match approved entities/edges/snapshots/watermarks/rights/path bounds and updates/revocations. Validate missing/duplicate/derived links, rebuilds and evidence. Warehouse-relation versus graph-read-model coordination crosses 600 thousand checks/month synthetically. Query/Spark/load/refresh/storage/serving/review require actual quotes; no precision, recall, performance or fraud-loss measurement ran.

## 🧭 Architecture, decision tree and sequence

Authoritative claims and reviewed typed mappings feed time-bound SQL/graph evidence; context and policy RAG assist explanation, while authorized investigators decide subsequent actions.

```mermaid
flowchart TD
 A[Approved claims investigation] --> B[Entity grain/factual edges/times/rights]
 B --> C{Complexity/team?}
 C -->|Fixed bounded joins| S[Warehouse relationship queries]
 C -->|Repeated multi-type paths| G[Property graph/Spark analytics]
 S --> V[Matched scope/watermarks/controls]
 G --> V
 O[Business context] --> E[Evidence explanation]
 R[Policy RAG] --> E
 V --> E
 E --> H[Human review/no automatic denial]
 H --> A1[Separate authorized action]
```

```mermaid
flowchart LR
 C[Claims/policies/source records] --> Q[Quality/typed entity keys]
 Q --> M[Reviewed node/edge mappings]
 M --> S[Bounded SQL]
 M --> G[Graph read model]
 G --> R[Scoped path evidence]
 S --> R
 O[Business context] --> E[Explanation]
 D[Approved documents] --> E
 R --> E
 P[Case/tenant rights/time/query bounds] --> R
 E --> H[Investigator review]
 H --> A[Audit/dispute/authorized action]
 W[Source/graph versions/watermarks] --> R
```

```mermaid
sequenceDiagram
 participant O as Owner
 participant M as Relationships
 participant Q as Query
 participant E as Evidence
 participant H as Investigator
 O->>M: Approved facts/types/scope
 M->>M: Keys/times/refresh checks
 Q->>M: Case-scoped authorized pattern
 M-->>E: Paths/completeness/provenance
 E->>E: Separate inference/policy citations
 E-->>H: Explainable uncertainty
 H->>H: Review alternatives/authority
 Note over Q,H: A link isn't identity or fraud proof
```

![Claims: entity grain, factual relationships, queries and human review](enterprise-data-ai-20261221/insurance-claims-relationship-evidence/architecture.en.svg)

**Shared contacts aren't identity/fraud proof. Ontology/RAG aren't verified factual edges, and query results aren't business decisions.**

## 📊 Platform and architecture decision matrix

| Platform/path | Workload | Relation/context boundary | Engineering/governance | TCO/checks |
| --- | --- | --- | --- | --- |
| Fabric [G1][G2] | OneLake investigations | Graph representations versus NL2GQL Preview | Keys/edges/reloads/watermarks/rights | Load/refresh/query CUs/cache storage |
| Databricks [G3][G4] | Spark/context | GraphFrames/context/online serving differ | Runtime/snapshots/mappings/outputs | Spark/storage/refresh/serving |
| Snowflake [G5] | Bounded warehouse cases | SQL relations/hierarchies, not graph performance proof | Cycles/depth/fan-out/times/rights | Warehouse/materialization/review |
| BigQuery [G6] | Historical/global graphs | Logical analysis versus Spanner operations | Editions/source controls/sync/query scope | Queries/source storage/operations |
| AWS [G7] | Lake graphs/online apps | Analytics versus Database roles | Load/update/freshness/rights/serving | Resources/load/storage/ops/review |

Shared graph/GQL names don't establish equal operators, updates, rights or performance; searches don't prove product absence.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A warehouse-relation coordination versus B graph-read-model coordination, thousand fixed-scope checks/month. Native rates/detection benefits aren't measured or graph-license quotes.

`A = 4000 + volume × 24; B = 16000 + volume × 4`

| Thousand bounded checks/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 6,400 | 16,400 |
| 600 | 18,400 | 18,400 |
| 2,500 | 64,000 | 26,000 |

Synthetic relationship coordination crossover: **600** thousand bounded relationship checks/month. 600 thousand checks is governance arithmetic, not graph performance, correctness or fraud-loss evidence.

Matched approved entities/edges/cases/watermarks/rights/query bounds; validate missing/duplicate/derived links, changes, revocation and explanations. No real personal graphs or risk assessment.


## 🛠️ Presales and production checklist

- [ ] Separate people/accounts/households/providers/devices
- [ ] Label factual and inferred edges with sources/times
- [ ] Shared contacts aren't identity/responsibility
- [ ] Keep SQL/graph/context/RAG roles distinct
- [ ] Verify ingest/refresh/rebuild watermarks
- [ ] Bound cases/tenants/fields/depth/fan-out
- [ ] Verify individual maturity/region/edition/role scopes
- [ ] Authorized human review, never automatic insurance denial

### Daily capability radar (verified vs unverified)

Recently verified: Dec 1 Fabric engine versus graph-powered Preview; current Unity Ontology is context; BigQuery separates analytical/operational graph roles and supports underlying controls; Neptune engine roles differ. No same-day launch, graph benchmark or fraud certification claimed. [G1][G4][G6][G7]

### Sources / 来源

- **[G1] [Fabric graph overview and Data Agent integration](https://learn.microsoft.com/en-us/fabric/graph/overview)** — Property graph/GQL and separately Preview graph-powered Data Agent reasoning; CU/load/refresh/query/cache storage aren't no-cost semantics.; accessed 2026-12-22.
- **[G2] [How Fabric graph works](https://learn.microsoft.com/en-us/fabric/graph/how-graph-works)** — Node/edge/table mappings, ingestion into a read-optimized graph on save, structural-change reload and query/refresh lifecycle.; accessed 2026-12-22.
- **[G3] [Databricks GraphFrames](https://learn.microsoft.com/en-us/azure/databricks/integrations/graphframes/)** — Established Spark DataFrame graph-analysis package/runtime dependency, not an automatic operational graph database or identity-resolution approval.; accessed 2026-12-22.
- **[G4] [Unity Ontology](https://learn.microsoft.com/en-us/azure/databricks/unity-ontology/)** — Governed modeled/learned business context for agents; distinguish it from the claims entity/relationship data plane and approved matching rules.; accessed 2026-12-22.
- **[G5] [Snowflake hierarchical queries](https://docs.snowflake.com/en/user-guide/queries-hierarchical)** — SQL joins/recursive CTE/CONNECT BY for bounded relationship/hierarchy use; not evidence of generic graph database performance or product absence.; accessed 2026-12-22.
- **[G6] [BigQuery Graph](https://docs.cloud.google.com/bigquery/docs/graph-overview)** — Logical graph over tables/views respects underlying controls; analytical workloads differ from Spanner Graph operational use; pricing/edition scope.; accessed 2026-12-22.
- **[G7] [Neptune Analytics versus Database](https://docs.aws.amazon.com/neptune-analytics/latest/userguide/neptune-analytics-vs-neptune-database.html)** — Investigation/analytical graph datasets versus operational graph-serving roles; vendor scale claims aren't reproduced benchmarks.; accessed 2026-12-22.

> Enterprise relationship-evidence architecture, public sources/synthetic budgets; no personal/address/device records, risk scoring, graph loads, cloud queries or algorithm research. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
