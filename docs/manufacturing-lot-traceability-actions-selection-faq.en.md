# Manufacturing traceability FAQ: transaction facts are not data lineage, and SOP citations do not authorize inventory disposition

> [中文](manufacturing-lot-traceability-actions-selection-faq.md) · [H5](enterprise-data-ai-20261220/manufacturing-lot-traceability-actions/workbench.en.html) · [7-Card](enterprise-data-ai-20261220/manufacturing-lot-traceability-actions/cards.en.html)
> Synthetic lot/order architecture/budget; no real trace data, quality decisions, inventory blocks or recalls. Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric** reuses gold/SQL/BI/Ontology Preview, not complete business trace from chat or pipeline lineage. Verify complete results separately.[T5][T6][T13]
- **Databricks** engineers transaction/lot edges and curated SQL, not proof every consumption/shipment fact is captured.[T7]
- **Snowflake** semantic views define entities/relationships/metrics while SQL derives affected orders; SOP/search is a separate authority scope.[T8]
- **BigQuery / AWS** use GA logical Graph or governed SQL/KB retrieval, not top-k documents as complete impact evidence.[T9][T10][T11][T12]
- **Common rule**: authoritative ERP/MES transactions/tracking/company/time/quantities precede action. New add-in is Preview; quality owners and original ERP approve dispositions.[T1][T2][T3][T4]

## 🎯 Customer and architect Q&A

### Q1: Which lots and orders are affected?

Fix item/batch-serial/vendor batch/company/time/state, then trace actual purchase/consumption/production/transfer/shipment. Engineering BOM isn't as-built use; same batch ID isn't one origin for all quantity. Separate on-hand/shipped/pending/in-production, preserve gaps/cutoff, not guess complete lists from similar SOPs.

### Q2: Lineage, business graph and RAG?

Lineage shows table/job dependencies; graphs model actual business edges; RAG retrieves approved explanations. Edges don't validate quantities/times, missing edges don't prove no impact, and related text doesn't establish order links. SQL/GQL uses evidence, SOP explains policy, owners verify.

### Q3: Does legacy Dynamics trace cover all companies?

No. Item/tracking dimensions/inventory transactions, one legal entity, BOM/transaction limits apply. Trace is a snapshot/path, not every batch transaction. Requery authorized company scopes and distinguish pending lists/transaction inquiries from paths.[T1]

### Q4: Does the new add-in fill all facts automatically?

No assumption. Preview registers as-built BOM/events/custody, with input/integration coverage responsibilities. Legacy and new maturity differ; missing registration isn't absence of impact. Test versions/duplicates/returns/transfers/split-merge/access, without real systems here.[T2]

### Q5: How avoid inflated/missing quantities?

Retain transaction IDs/quantity-unit/lot/company/effective time, distinguish original/processed/current state. Multi-to-multi edges need provenance/rules, not DISTINCT to hide duplication. Reconcile source orders/stock/path and list unknowns. Complete governed pagination/export is separate from chat top rows.[T1][T13]

### Q6: Graph versus semantics/ontology?

BigQuery Graph logically maps tables/views/respects base security, with GA not all-edition/operational-SLA proof. Fabric Preview context isn't execution; Snowflake semantic metadata/Genie knowledge don't verify actual production facts. Build authoritative edges first, then select SQL/GQL/chat.[T5][T7][T8][T9][T10]

### Q7: Is blocked quantity the sampled quantity?

Not automatically. Manual/quality-order/process/status methods differ, with sampling/block relationships and transaction combinations. NonconformanceNew is a request, not approved disposition. Bind item/lot/quantity-unit/state/SOP/revision/approver and verify current ERP. Gold/LLM never automatically blocks/unblocks.[T3][T4]

### Q8: How compare platforms/costs?

Match company/items/lots/period/transactions/access, validate complete affected orders/gaps/split-merge/returns/late data/quantities/status/SOPs. Include CDC/gold/SQL-GQL/graph/retrieval/models/full results/reconciliation/review. Generated SQL/GraphGA/accepted events aren't complete trace/action proof.

## 🧭 Architecture, decision tree and sequence

Silver/gold preserves tracking and transaction edges; SQL/GQL returns complete impacts, SOP RAG explains versions, and approved ERP actions produce actual receipts. Lineage only assists source/dependency checks.

```mermaid
flowchart TD
 A[Lot/order trace] --> B[Company tracking/time/unit/transactions]
 B --> C{Data estate?}
 C -->|Fabric| F[Gold SQL/Ontology Preview]
 C -->|Databricks| D[Transactions/edges/Genie]
 C -->|Snowflake| S[Semantic SQL/SOP]
 C -->|BigQuery| G[Logical Graph/base security]
 C -->|AWS| W[Governed SQL/RAG]
 F --> V[Complete results/gaps/quantity/access]
 D --> V
 S --> V
 G --> V
 W --> V
 V --> H[Owner approval/current ERP]
```

```mermaid
flowchart LR
 E[ERP/MES/tracking] --> S[Silver company/unit/time]
 S --> G[Gold actual edges/quantities]
 G --> Q[Complete SQL/GQL order impacts]
 D[Approved SOP] --> R[Authorized versions/citations]
 Q --> V[Reconciliation/unknown/completeness]
 R --> V
 V --> H[Quality/business approval]
 H --> A[Current ERP disposition]
 A --> L[Ledger/receipt/audit]
 C[Lineage/source/access] --> S
 C --> V
```

```mermaid
sequenceDiagram
 participant E as Transactions
 participant Q as SQL/GQL
 participant R as SOP
 participant H as Approval
 participant A as ERP
 E->>Q: Company/tracking/unit/time/edge provenance
 Q-->>H: Complete impacts/quantities/gaps/cutoff
 R-->>H: Approved SOP/citations
 H->>A: Approved action/quantity/revision
 A->>A: Current access/state/idempotency
 A-->>H: Actual receipt or failure
 Note over Q,A: Lineage/top-k/summaries don't authorize action
```

![Traceability separates transactions, SOPs, complete results and ERP actions](enterprise-data-ai-20261220/manufacturing-lot-traceability-actions/architecture.en.svg)

**Lineage, business edges and SOPs differ; summaries/missing edges prove neither complete impact nor disposition authority.**

## 📊 Platform and architecture decision matrix

| Platform/architecture | Buyer/trace path | Completeness/access/action limits | Build/operate cost | TCO/acceptance gate |
| --- | --- | --- | --- | --- |
| Fabric [T5][T6][T13] | Gold SQL/BI/context/SOP | Chat/context/lineage not full trace, access separate | BI reuse, authoritative facts/full query/ERPgate | CDC/query/RAG/models/export/review |
| Databricks [T7] | Gold transactions/edges/Genie | Trusted SQL not source coverage/action proof | Engineering/quality/versions/API ownership | Jobs/query/index/models/results/reconcile |
| Snowflake [T8] | Semantic SQL/SOP search | Metadata not actual facts, search scope separate | Warehouse reuse, edge/quantity/identity/approval | Warehouse/relationships/search/models/operations |
| BigQuery [T9][T10] | Graph/SQL analytical facts | GA/base security/edition not coverage proof | Less graph ETL, still source/operational gates | Scans/slots/graph/models/full results |
| AWS [T11][T12] | Governed engine/GenerateQuery/SOP | SQL/references not completeness/access proof | Managed orchestration, owned facts/approval/ledger | Engine/models/retrieval/pipeline/review/API |

Match transaction/company/tracking scopes, not vendor functionality/lineage/relevance as manufacturing certification.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A shared SQL/SOP versus B dedicated relationship coordination, thousand checks/month, identical facts/access/action. Not provider rates/real recall effects.

`A = 1200 + volume × 8; B = 4200 + volume × 2`

| Thousand trace checks/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 2,000 | 4,400 |
| 500 | 5,200 | 5,200 |
| 2,000 | 17,200 | 8,200 |

Synthetic trace-path crossover: **500** thousand trace checks/month. Add CDC/graph/query/full results/SOP/models/reconcile/approval, not coverage/disposition proof.

PoC targets, not measurements: company/tracking/split-merge/adjustments/returns/late data/path-vs-list/full orders/quantity/access/SOP/approval/current ERP. No real quality/blocks/recalls.


## 🛠️ Presales and production checklist

- [ ] Fix company/item/tracking/unit/time/transaction evidence
- [ ] Separate planned BOM from actual/as-built edges
- [ ] Legacy snapshot scope versus Preview add-in
- [ ] Preserve provenance/unknowns, no DISTINCT/zero hiding
- [ ] Full SQL/GQL reconciles, chat/top-k not complete
- [ ] SOP access/versions don't authorize disposition
- [ ] Check sampling/blocking/current ERP separately
- [ ] Approve revisions/idempotency/receipts/full TCO

### Daily capability radar (verified vs unverified)

Verified: legacy tracing versus Preview add-in scope/maturity; Sep1,2026 BigQueryGraph GA/logical base security, not fact completeness; Fabriccontext Preview and semantic/Genie definitions need actual transactions. No customer performance quotes/same-day release/real quality-recall outcomes.[T1][T2][T5][T7][T8][T9][T10]

### Sources / 来源

- **[T1] [Dynamics 365 item tracing](https://learn.microsoft.com/en-us/dynamics365/supply-chain/inventory/trace-items-raw-materials-inventory-production-sales)** — Nov25: inventory transactions/tracking dimensions, single legal entity, limited BOM levels, snapshot/transaction-list differences.; accessed 2026-12-21.
- **[T2] [Traceability add-in](https://learn.microsoft.com/en-us/dynamics365/supply-chain/traceability/traceability-overview)** — Preview, as-built BOM/event registration and chain of custody; not a default production-ready replacement for legacy tracing.; accessed 2026-12-21.
- **[T3] [Quality/nonconformance management](https://learn.microsoft.com/en-us/dynamics365/supply-chain/inventory/quality-management-processes)** — Quality orders/nonconformances/correction tasks, New/Approved/Refused states; no vendor personal examples or test parameters copied.; accessed 2026-12-21.
- **[T4] [Inventory blocking](https://learn.microsoft.com/en-us/dynamics365/supply-chain/inventory/inventory-blocking)** — Blocking methods/quality orders/sampling quantities and status combinations differ; not simply sum every blocking row.; accessed 2026-12-21.
- **[T5] [Fabric Ontology context](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-ontology-sources)** — Preview semantics/mappings versus underlying SQL/KQL/DAX execution under caller rights; not business transaction validation.; accessed 2026-12-21.
- **[T6] [Fabric lineage](https://learn.microsoft.com/en-us/fabric/governance/lineage)** — Workspace dependencies/external step, not a complete lot/serial business chain or cross-company trace.; accessed 2026-12-21.
- **[T7] [Genie Agents concepts](https://docs.databricks.com/aws/en/genie-agents/concepts)** — Curated knowledge/trusted assets and SQL source definitions; generated answers need domain/result validation.; accessed 2026-12-21.
- **[T8] [Snowflake semantic views](https://docs.snowflake.com/en/user-guide/views-semantic/overview)** — Logical entities/relationships/metrics over data, semantic metadata not proof all operational transactions are captured.; accessed 2026-12-21.
- **[T9] [BigQuery Graph](https://docs.cloud.google.com/bigquery/docs/graph-overview)** — Logical node/edge layer over tables/views, base row/column/masking controls, edition/analytical scope distinct from operational graph use.; accessed 2026-12-21.
- **[T10] [BigQuery Graph GA announcement](https://cloud.google.com/blog/products/data-analytics/bigquery-graph-connecting-data-and-ai-at-scale)** — Official Sep1,2026 GA announcement; vendor customer performance/quotes not reproduced or archived.; accessed 2026-12-21.
- **[T11] [Bedrock structured data](https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base-build-structured.html)** — GenerateQuery versus retrieval/execution, governed engine/permissions needed for complete business queries.; accessed 2026-12-21.
- **[T12] [Retrieval references](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-retrieve.html)** — Retrieved SOP references not automatically protected by guardrails; relevance doesn't validate complete affected orders.; accessed 2026-12-21.
- **[T13] [Fabric data-agent output limits](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Read-only analytics/chat summarization and row/column caps; chat results not a complete operational trace export.; accessed 2026-12-21.

> Manufacturing business traceability; synthetic budgets, no real lots/orders/testing/inventory or recall operations. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
