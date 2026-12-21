# Procurement invoice matching FAQ: align PO, receipts and invoices before treating CDC recovery as business completeness

> [中文](procurement-invoice-receipt-matching-selection-faq.md) · [H5](enterprise-data-ai-20261221/procurement-invoice-receipt-matching/workbench.en.html) · [7-Card](enterprise-data-ai-20261221/procurement-invoice-receipt-matching/cards.en.html)
> Synthetic procurement design/budgets; no vendor records, CDC changes, repairs, payment approvals or postings. Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric** fits Azure SQL/BI current-exception lists, but source CDC conflicts and source permissions don't propagate.[P2]
- **Databricks** fits complex revisions/replay; SQL Server repair is Beta and cursor-only versus complete snapshot actions differ.[P4][P9]
- **Snowflake** requires an explicit CT versus CDC connector choice, not mixed capabilities or ERP approval claims.[P5][P6]
- **BigQuery / AWS** require merge/append/key/LOB or transaction-file ordering contracts before Gold matching.[P7][P8]
- **Shared gate**: company/vendor/PO-receipt-invoice line allocations, units, currencies and tolerance versions; explain exceptions, then validate/approve in the original ERP.[P1]

## 🎯 Customer and architect Q&A

### Q1: Is a join across three document IDs enough?

No. Two-way checks invoice/PO prices; three-way adds quantities from receipts selected for that invoice. Header/vendor-name joins inflate many receipts/partial invoices. Silver keeps company/vendor/line keys and allocations; Gold exposes complete matched/discrepant/unmapped lists, not DISTINCT hiding duplication.[P1]

### Q2: Why can unit prices pass but price totals fail?

They are different controls. Partial-invoice price-total checks can occur on the final invoice and include previously posted plus current invoices. Percentage tolerances use transaction currency; amount tolerances use accounting currency. Charges/discounts/tax/rounding need separate controls, not one rate or invoice total.[P1]

### Q3: What synthetic counterexample shows the risk?

Assume100 ordered units,80 selected receipt units and100 invoiced at the exact PO unit price. Price agreement doesn't remove the20-unit quantity discrepancy. Do not have an LLM invent receipts. These are designed inputs, not executed invoice results. If receipts are still replicating, report freshness uncertainty, not supplier wrongdoing or automatic payment refusal.

### Q4: How compare Fabric mirroring fairly against CDC?

Check existing Azure SQL CDC first: current mirroring restrictions prohibit that combination. Never disable production CDC for a comparison. Plan isolated sources/approved migration or compatible paths, then test source load/DDL/types/deletes/access. Source RLS/column permissions/DDM don't propagate to OneLake; rebuild and test Gold access.[P2]

### Q5: Does new Lakeflow repair recover all history?

No. SQL Server only, Beta and workspace enablement. REPOSITION_CURSOR skips changes between old/latest positions; complete snapshot+reposition matches source state at the new point, not every disappeared intermediate event. Gate history-dependent AP rules, record repair/scope/controls/gaps and obtain business review.[P4][P9]

### Q6: Why distinguish Snowflake SQL Server connectors?

CT sees net changes between polls; CDC sees individual DML, with different source editions/setup/log needs. CDC currently supports qualifying/logical keys but ignores TRUNCATE; new columns don't backfill old rows. NULL tolerance isn't historical zero/default policy. Name the variant/key/event contract explicitly.[P5][P6]

### Q7: What differs for BigQuery/AWS targets?

Datastream merge/append metadata differ; no-PK tables are append-only and LOB supplementation can miss intermediate states. BigQuery background merges are billed separately. DMS S3 defaults to per-table CDC without transaction ordering; PreserveTransactions/CdcPath have format/partition constraints and S3 doesn't support BatchApply. Gold needs checkpoints/keys/dedup/completeness, not filename ordering.[P7][P8]

### Q8: How make TCO and acceptance useful to AP?

Match invoice lines/allocations/late tolerance/review SLA/retention. Shared analysis suits periodic review; dedicated event coordination suits complex replay/multiple ERPs. Include source DBA/logs/snapshots/repair/SQL/model citations/workflows/review. The600-thousand monthly matching-check crossover is synthetic, not actual savings or automation accuracy.

## 🧭 Architecture, decision tree and sequence

Versioned PO/receipt/invoice allocations and policy feed Gold. Validate watermarks/repair gaps, calculate SQL discrepancies, explain approved policies and leave ERP approvals/posting independent.

```mermaid
flowchart TD
 A[Supplier invoice exception review] --> B[Company/line keys/units/currency/policy]
 B --> C{Source and data estate?}
 C -->|Fabric| F[Azure SQL CDC compatibility/access]
 C -->|Databricks| D[Repair Beta/history gaps]
 C -->|Snowflake| S[Explicit CT vs CDC]
 C -->|BigQuery| G[Merge/append/LOB/keys]
 C -->|AWS| W[S3 transaction-order contract]
 F --> V[Watermarks/allocations/price quantity charges]
 D --> V
 S --> V
 G --> V
 W --> V
 V --> H[AP owner/current ERP validation]
```

```mermaid
flowchart LR
 P[PO lines] --> B[Bronze capture/CDC]
 R[Receipt allocations] --> B
 I[Invoice lines] --> B
 B --> S[Silver keys/units/currency]
 S --> G[Gold match/checkpoints]
 C[Policy/FX/tolerance versions] --> G
 G --> Q[SQL complete exceptions/gaps]
 D[Approved procurement policies] --> A[Authorized RAG citations]
 Q --> H[AP owner approval]
 A --> H
 H --> E[Current original ERP validation]
 E --> L[Actual posting receipts/failure]
```

```mermaid
sequenceDiagram
 participant S as Sources
 participant C as Capture
 participant Q as Gold SQL
 participant H as AP review
 participant E as ERP
 S->>C: PO/receipt/invoice/source versions
 C-->>Q: Watermarks/repair/gaps/completeness
 Q-->>H: Line price/quantity/charges/unknown
 H->>E: Approved match/adjustment revision
 E->>E: Current state/access/duplicates/policy
 E-->>H: Actual posting receipt or failure
 Note over C,E: Cursor recovery isn't history completeness or payment authority
```

![Procurement separates matching, CDC completeness and approvals](enterprise-data-ai-20261221/procurement-invoice-receipt-matching/architecture.en.svg)

**Running CDC, matching prices or plausible explanations prove neither complete receipts nor payment authority.**

## 📊 Platform and architecture decision matrix

| Platform/path | Buyer | Source/history boundary | Engineering responsibility | TCO/acceptance |
| --- | --- | --- | --- | --- |
| Fabric [P2][P3] | Azure SQL/BI exceptions | Source CDC incompatible; no access propagation | Source/DDL reseed/Gold scope | Capacity/paid CDF/query/review |
| Databricks [P4][P9] | Multi-ERP/replay engineering | SQL Server repair Beta; skipped history | Logs/repair selection/gap controls | Gateway/jobs/snapshot/query/review |
| Snowflake [P5][P6] | Warehouse AP/SQL | CT net state vs CDC; truncate/new columns | Variant/key/single-node runtime/DBA | Openflow/warehouse/logs/controls |
| BigQuery [P7] | GCP near-real-time AP | Merge/append/key/LOB middle states | Metadata/staleness/Gold watermarks | Datastream+merge/query/review |
| AWS [P8] | S3/DMS/SQL orchestration | Default not transaction ordered; no S3 BatchApply | Transaction files/keys/dedup/completeness | DMS/S3/SQL/coordination/review |

Never toggle production source CDC for a comparison. Specify variants, source rights and business consistency assumptions.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A shared exception SQL versus B dedicated CDC/matching coordination; thousand line checks/month, matched scopes/review. Not vendor prices or actual AP savings.

`A = 1600 + volume × 10; B = 5200 + volume × 4`

| Thousand matching checks/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 2,600 | 5,600 |
| 600 | 7,600 | 7,600 |
| 2,000 | 21,600 | 13,200 |

Synthetic AP-path crossover: **600** thousand matching checks/month. Ingestion/repair/allocations/models/review included, not financial accuracy/automation success.

PoC targets, not measurements: partial invoices/multiple receipt allocations/units/currencies/deletes/DDL/repair gaps/unknown/source access/original ERP receipts.


## 🛠️ Presales and production checklist

- [ ] Pin company/vendor/PO/receipt/invoice lines/allocations
- [ ] Separate price/quantity/charges/cumulative controls
- [ ] Version percentage/amount tolerance currencies
- [ ] Review Azure SQL CDC/mirroring compatibility
- [ ] Specify CT/CDC/merge/append/LOB contracts
- [ ] Record repair gaps; snapshots don't invent history
- [ ] Incomplete watermarks/new NULLs aren't zeros or guilt
- [ ] AP review and original ERP validation/receipts

### Daily capability radar (verified vs unverified)

Verified this shift: Dec15 SQL Server repair Beta action boundaries; cursor-only skips history and snapshot aligns current state. Fabric extended CDF is paid; generic GA wording doesn't override Snowflake-view Preview. Openflow CT/CDC variants differ. No Dec21 launch or tenant-enablement claims.[P3][P4][P5][P6][P9]

### Sources / 来源

- **[P1] [Dynamics invoice matching](https://learn.microsoft.com/en-us/dynamics365/finance/accounts-payable/accounts-payable-invoice-matching)** — Two-way price; three-way price plus selected receipt quantity. Price-total percentage vs amount currency and partial-invoice accumulation differ.; accessed 2026-12-21.
- **[P2] [Fabric Azure SQL mirroring limits](https://learn.microsoft.com/en-us/fabric/mirroring/azure-sql-database-limitations)** — Azure SQL source CDC incompatible; RLS/column permissions/masks not propagated; DDL reseeds affected tables and precision/type limitations apply.; accessed 2026-12-21.
- **[P3] [Fabric mirroring extended capabilities](https://learn.microsoft.com/en-us/fabric/mirroring/extended-capabilities)** — CDF optional paid capability; page generally states GA but specifically limits Snowflake views to Preview. Scope-specific status takes precedence.; accessed 2026-12-21.
- **[P4] [Lakeflow SQL Server repair](https://learn.microsoft.com/en-us/azure/databricks/ingestion/lakeflow-connect/repair)** — Beta/workspace enablement; cursor-only action skips missing changes, complete snapshot reconciles current state, not reconstructed historical events.; accessed 2026-12-21.
- **[P5] [Openflow SQL Server CDC](https://docs.snowflake.com/en/user-guide/data-integration/openflow/connectors/sql-server-cdc/about)** — CDC connector records intermediate DML, requires qualifying/logical keys, ignores truncate, no existing-row backfill for new columns.; accessed 2026-12-21.
- **[P6] [Openflow CT versus CDC](https://docs.snowflake.com/en/user-guide/data-integration/openflow/connectors/sql-server-cdc/compare-change-tracking-cdc)** — CT net state vs CDC individual changes, distinct source prerequisites/overhead; single-node runtime and username/password limitations.; accessed 2026-12-21.
- **[P7] [Datastream BigQuery destination](https://docs.cloud.google.com/datastream/docs/destination-bigquery)** — Merge vs append metadata differ; no-PK append-only; LOB supplementation can miss intermediate states. CDC merge costs separate, staleness trade-off.; accessed 2026-12-21.
- **[P8] [AWS DMS S3 target](https://docs.aws.amazon.com/dms/latest/userguide/CHAP_Target.S3.html)** — Default per-table CDC files not transaction ordered; PreserveTransactions/CdcPath have format/partition constraints. BatchApply unsupported for S3; DDL doesn't rewrite old files.; accessed 2026-12-21.
- **[P9] [Azure Databricks December releases](https://learn.microsoft.com/en-us/azure/databricks/release-notes/product/2026/december)** — Dec15 SQL Server target repair Beta announcement; staged rollout, not guaranteed enabled. No actual source changes or connector execution in this study.; accessed 2026-12-21.

> Procurement/AP architecture with synthetic budgets/counterexamples; no supplier data, payments/tax/postings or source configuration changes. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
