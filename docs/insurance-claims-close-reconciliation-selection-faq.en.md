# Insurance claims close FAQ: separate paid and reserve movements; historical queries are not an approved financial close

> [中文](insurance-claims-close-reconciliation-selection-faq.md) · [H5](enterprise-data-ai-20261221/insurance-claims-close-reconciliation/workbench.en.html) · [7-Card](enterprise-data-ai-20261221/insurance-claims-close-reconciliation/cards.en.html)
> Synthetic journals/costs; data reconciliation only, not actuarial estimates, accounting advice or actual postings. Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric** reuses gold/BI and statement-level historical reads, with retention/current-schema/endpoint Preview gates.[R1]
- **Databricks** fits multi-source revisions and reruns; retain table data/logs, code and business approvals separately.[R2][R7]
- **Snowflake** fits warehouse finance teams; edition/object retention matters and Fail-safe isn't ordinary query access.[R3]
- **BigQuery / AWS** use snapshots or Iceberg IDs with completeness, metadata and maintenance checks.[R4][R5][R6]
- **Shared gate**: company/currency/claim/bucket/period controls, effective/known clocks, source watermarks and approved versions. No zero filling or automatic posting.

## 🎯 Customer and architect Q&A

### Q1: What problem is treasury/finance actually solving?

Claims ledgers, reserve movements, payments and GL controls can disagree through timing, corrections, mapping or duplication. Diagnose those differences before explaining them. Paid and reserve movements are distinct metrics, not opposite signs to net across buckets. This guide estimates no IBNR or actuarial assumptions.

### Q2: Why separate effective time from knowledge time?

Effective time selects the business period; known-at selects information available to that close. Late backdated changes need separately approved restatements, not silent edits to signed results. Bronze keeps source events/positions; silver validates company/currency/mapping; gold names original/restated closes. A common UTC timestamp doesn't prove matching upstream watermarks.

### Q3: Why keep a close manifest if every platform has time travel?

Table versions identify table states, not the complete business transaction. Record controls/watermarks, each table/extract version, SQL/code, mappings/FX, rights, unknowns and approvers. Fabric statement consistency doesn't cover independent statements/external systems; Delta/Iceberg versions aren't a cross-system close.[R1][R2][R5]

### Q4: Are Fabric and Snowflake retention equivalent procurement items?

No. Fabric Warehouse currently supports1–120 days/default30; SQL endpoint Preview depends on different Lakehouse maintenance contracts. Fabric/Snowflake historical queries use current schema with change limitations. Snowflake Standard0/1 days versus Enterprise permanent up to90; transient/temporary remain0/1. Fail-safe isn't ordinary queries. Validate data/schema/access/export separately.[R1][R3]

### Q5: Is a read-only BigQuery snapshot immutable financial evidence?

Not alone. Data is read-only but metadata/expiry/access can change. Streaming-buffer data is excluded; views/materialized views/external tables aren't snapshot sources. Prove committed-data completeness/watermarks and govern retention/deletion/export. A snapshot isn't WORM or accounting certification.[R4]

### Q6: What does the local demo really establish?

Run node --test docs\enterprise-data-ai-20261221\close-reconciliation.test.cjs. At the synthetic02:00 knowledge cutoff, USD reserve120000 cents and paid30000 cents remain separate; a -5000 correction only known03:00 is excluded. Unknown EUR stays null, so the overall status is review despite zero USD differences. Sealed reconciliation.json proves only local signed-cent/two-clock behavior, not cloud consistency or actual reserves.

### Q7: How can AI explain exceptions without becoming the financial control?

Governed SQL calculates differences/counts/unknowns; authorized RAG cites approved policy versions. Answers bind a close ID and complete exception-list entry point. LLMs cannot invent missing amounts or treat chat top rows as all exceptions. Original ERP roles, segregation of duties, current state and actual receipts govern adjustments; no production systems are connected.

### Q8: How compare scale and TCO fairly?

Match sources, close/restatement frequency, table versions, records, concurrent reviewers, retention and exports. Shared SQL/BI suits stable batches; dedicated engineering suits complex revisions/contracts. Include CDC/history/maintenance/reruns/SQL/models/evidence/review. The500-thousand monthly check crossover is synthetic, not a provider throughput limit.

## 🧭 Architecture, decision tree and sequence

Claims and GL controls flow through bronze/silver/gold; two clocks and versions identify a close. SQL reconciliation, policy RAG, finance approval and ERP posting remain separate.

```mermaid
flowchart TD
 A[Claims finance close] --> B[Company currency bucket two clocks controls]
 B --> C{Data estate and ownership?}
 C -->|Fabric| F[Gold SQL/BI retention/schema gate]
 C -->|Databricks| D[Revision manifests data/log retention]
 C -->|Snowflake| S[Warehouse edition/object gates]
 C -->|BigQuery| G[Snapshot completeness/metadata]
 C -->|AWS| W[Iceberg snapshot maintenance]
 F --> V[Controls unknown full exceptions approval]
 D --> V
 S --> V
 G --> V
 W --> V
 V --> H[Authorized original ERP/receipt]
```

```mermaid
flowchart LR
 E[Claims/GL controls] --> B[Bronze events/watermarks]
 B --> S[Silver company/currency/bucket]
 S --> G[Gold close/version manifest]
 G --> Q[SQL complete exceptions/controls]
 P[Approved policies] --> R[Authorized RAG citations]
 Q --> H[Finance review/version approval]
 R --> H
 H --> A[Original ERP/current state]
 A --> L[Actual receipts/evidence]
 C[Effective/known/SQL/FX/rights versions] --> G
 C --> L
```

```mermaid
sequenceDiagram
 participant E as Sources
 participant G as Close manifest
 participant Q as SQL
 participant H as Finance
 participant A as ERP
 E->>G: Events/controls/watermarks
 G->>Q: Effective/known cutoff and table versions
 Q-->>H: Company/currency/bucket gaps/unknowns
 H->>H: Approve original or distinct restatement
 H->>A: Authorized adjustment revision
 A-->>H: Actual receipt or explicit failure
 Note over G,A: New corrections don't silently rewrite approved closes
```

![Claims close separates facts, two clocks, reconciliation and approval](enterprise-data-ai-20261221/insurance-claims-close-reconciliation/architecture.en.svg)

**Table history, close evidence and posting approval differ; zero control differences don't remove unknowns/unmapped/uncovered scopes.**

## 📊 Platform and architecture decision matrix

| Platform | Buyer/path | Time/evidence boundary | Engineering ownership | TCO/acceptance |
| --- | --- | --- | --- | --- |
| Fabric [R1] | Claims/finance gold/BI reuse | Statement time/current schema; endpoint Preview | Watermarks/retention/full SQL/approval | Capacity/query/history/export/review |
| Databricks [R2][R7] | Complex multi-source revisions | Data/log/code contracts differ | Pipelines/version mapping/maintenance | Jobs/SQL/storage/evidence/operate |
| Snowflake [R3] | Warehouse finance SQL | Edition/object retention; Fail-safe not queries | Scopes/schema/access/controls | Warehouse/history/export/review |
| BigQuery [R4] | GCP snapshots/analytics | Streaming buffer excluded; metadata mutable | Watermarks/expiry/IAM/control totals | Queries/changed blocks/archive |
| AWS [R5][R6] | S3/Glue/Iceberg teams | Table IDs not multi-table close | Snapshots/files/access/manifest | Scans/storage/orchestration/review |

Match company/currency/bucket, effective/known cutoffs and controls, not historical SQL success as close certification.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A shared SQL/BI versus B dedicated version coordination; thousand close/restate checks/month, matched scopes/retention/review. Not provider prices/actuarial results.

`A = 2400 + volume × 14; B = 6400 + volume × 6`

| Thousand close checks/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 3,800 | 7,000 |
| 500 | 9,400 | 9,400 |
| 2,000 | 30,400 | 18,400 |

Synthetic close-path crossover: **500** thousand close checks/month. Includes CDC/history/reruns/evidence/review, not throughput limits or provider savings.

PoC targets, not cloud measurements: two clocks/late corrections, company/currency/buckets, null/zero/unmapped, controls, retention/full exceptions/approvals.


## 🛠️ Presales and production checklist

- [ ] Define company/currency/bucket/claim/period/control owners
- [ ] Manifest effective and knowledge cutoffs
- [ ] Verify source watermarks/table/SQL/FX/rights versions
- [ ] Never net paid versus reserve across buckets
- [ ] Keep unknown/absent/unmapped; reconcile complete exceptions
- [ ] Separate Warehouse/endpoint/edition/object retention
- [ ] Verify archive/access/expiry before cleanup
- [ ] Approve restatements separately; retain original ERP receipts

### Daily capability radar (verified vs unverified)

Verified this shift: Dec16 immutable bundle deployments remain Public Preview and pin code, not business closes; Dec18 Genie live artifacts remain Beta and query with viewer access on opening, not approved snapshots. Fabric's Nov19 documentation scopes Warehouse/endpoint/schema behavior. No claim these launched Dec21 or are enabled in a tenant.[R1][R7]

### Sources / 来源

- **[R1] [Fabric Warehouse time travel](https://learn.microsoft.com/en-us/fabric/data-warehouse/time-travel)** — Warehouse retention 1–120 days/default30; statement-wide timestamp, current schema and UTC limits. SQL endpoint Preview has different maintenance/metadata requirements.; accessed 2026-12-21.
- **[R2] [Databricks table history](https://docs.databricks.com/aws/en/tables/history)** — Dec15 documentation: retain data and logs, history not long-term archive; runtime/table-type gates apply. No cross-table business close inferred.; accessed 2026-12-21.
- **[R3] [Snowflake Time Travel](https://docs.snowflake.com/en/user-guide/data-time-travel)** — Standard0/1 day; Enterprise permanent objects up to90; transient/temporary0/1. Current schema, Fail-safe not ordinary query access.; accessed 2026-12-21.
- **[R4] [BigQuery table snapshots](https://docs.cloud.google.com/bigquery/docs/table-snapshots-intro)** — Read-only snapshots have mutable metadata/expiry/access; streaming buffer excluded, external/views unsupported. Read-only is not immutable compliance storage.; accessed 2026-12-21.
- **[R5] [Athena Iceberg time travel](https://docs.aws.amazon.com/athena/latest/ug/querying-iceberg-time-travel-and-version-travel-queries.html)** — Engine3 timestamp/version snapshot syntax; default unzoned time UTC. Snapshot ID is table scope, not an approved multi-table close.; accessed 2026-12-21.
- **[R6] [Athena snapshot maintenance](https://docs.aws.amazon.com/athena/latest/ug/querying-iceberg-data-optimization.html)** — VACUUM expires snapshots/removes orphan files under table retention. Coordination with evidence retention is required.; accessed 2026-12-21.
- **[R7] [Azure Databricks December release notes](https://learn.microsoft.com/en-us/azure/databricks/release-notes/product/2026/december)** — Dec16 immutable bundle deployments Public Preview; Dec18 live Genie artifacts Beta run with viewer access. Staged releases aren't guaranteed enabled in a tenant.; accessed 2026-12-21.

> Insurance/finance data design; no actuarial/accounting/regulatory advice. Synthetic costs/journals, no customer records or actual postings. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
