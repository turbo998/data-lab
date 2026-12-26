# Financial regulatory report delivery FAQ: chat, complete query results, submission approval and receipt differ

> [中文](financial-regulatory-report-delivery-selection-faq.md) · [H5](enterprise-data-ai-20261226/financial-regulatory-report-delivery/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/financial-regulatory-report-delivery/cards.en.html)
> Reporting-delivery architecture and synthetic budgets. No regulatory/customer/PII data, queries/exports/uploads/submissions, native completeness/latency or legal certification. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Freeze report contracts, not chat 'all rows'.** Forms/entities/periods/currencies, metrics/query/source/as-of/coverage and authority are explicit.
- **Fabric chat is capped at25 rows/columns.** Query endpoints/pipelines are separate; no broad-role workaround. [R1][R2]
- **Five result APIs differ from chat/SQL generation.** DBX chunks/expiry, Cortex SQL, BQ pages and Athena tokens/S3 require checks. [R3–R6]
- **Full downloads are not complete sources or recipient acceptance.** Watermarks/snapshots/keys/totals/schema/hashes/receipts differ.
- **Artifacts and links are data assets.** Reader/storage/signed-link/retention/approval rights differ; unknown completeness/P95 remain unknown.

## 🎯 Customer and architect Q&A

### Q1: What must a report manifest bind, and where does AI fit?

Approve forms/schema/version, entities/periods/calendar/currency/unit, metrics/queries, source versions/as-of/coverage/watermarks, expected records/keys/totals and readers/publishers/recipients/authority. Query pages/chunks, types/decimals/nulls, artifact hashes/retention, approvals/submission/receipts/revisions have separate states. AI explains anomalies or drafts reviewed queries, not full exports, amount repairs or automatic submission. Source/query/artifact completeness, business review and acceptance are five gates. Unknown/empty/error is not zero or success; no legal compliance is certified.

### Q2: How do query/results and download rights differ?

Fabric chat caps/history are not full export; endpoints/TSQL tools are separate from Agent scope or broad contributor roles. [R1][R2] DBX status/statement IDs/manifests/schema/offsets/truncation/chunks,25MiB inline and external links need complete download and expiry checks. Signed links grant holders temporary read; final chunk closes statements; no workspace token on external downloads. [R3] Analyst returns SQL/text/suggestions with execution/source SELECT separate. [R4] BQ indexing covers pages/tokens/destinations, not all current limits. [R5] Athena returns results without executing; tokens/1000-row max, supported manifest query types and S3 GetObject differ. Result-storage access can remain despite denied result API action. [R6] No APIs/downloads/permission changes occurred.

### Q3: How test pagination, retries, revisions and costs?

Approved cases bind source coverage/watermarks, stable query/snapshot/version, keys/totals and page/chunk offsets/counts/bytes/hashes/schema, truncation/errors/expiry/closure. One successful page is not complete; rerunning against new sources cannot mix with old pages. Revisions/approvals differ from artifact retry. Result/storage readers and source/consumer policy differ; links are not public logs. Sending/receipts/rejections/corrections/retention/authority are independent. No native coverage/accuracy/P95/submission tests ran. Synthetic A15000+28N/B25000+8N cross at500 thousand units/USD29000, not rates/ROI. Include query/BI/AI/pages/storage/egress/connectors/audit/review/overlap; customer rules/regions/quotes remain required.

## 🧭 Architecture, decision tree and sequence

Report contract → approved source/query → full pages/chunks → artifact/reconciliation → human approval → receipt. Chat is not authority.

```mermaid
flowchart TD
 A[Report contract] --> S[Source/version/watermark]
 S --> Q[Approved stable query]
 Q --> P[Full pages/chunks/schema]
 P --> C[Keys/totals/hashes/coverage]
 C --> V{Sources/artifacts/rights pass?}
 V -->|No| H[HOLD no chat assumptions]
 V -->|Yes| R[Review/authority]
 R --> T[Receipt/revision]
```

```mermaid
flowchart LR
 C[Report contract] --> S[Approved source]
 S --> Q[Stable query/version]
 Q --> P[Pages/chunks]
 P --> A[Artifact/controls]
 I[Source/result/storage identities] -.-> A
 A --> R[Human approval]
 R --> T[Receipt]
 E[AI explanation not authority] -.-> R
 L[Retention/revision/audit] -.-> T
```

```mermaid
sequenceDiagram
 participant O as Owner
 participant Q as Query
 participant A as Artifact
 participant R as Recipient
 O->>Q: Contract/version/reader
 Q-->>A: Complete pages/chunks or error
 A-->>O: Controls/hash/coverage/HOLD
 O->>R: Approved artifact
 R-->>O: Receipt/reject/revise
 Note over O,R: No real submission or native completeness assumed
```

![Reports: separate sources, queries, artifacts and acceptance](enterprise-data-ai-20261226/financial-regulatory-report-delivery/architecture.en.svg)

**Source/query/artifact completeness, correctness, download/storage rights, recipient acceptance and authority differ.**

## 📊 Platform and architecture decision matrix

| Composition | Query | Results | Rights/limits | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [R1][R2] | Approved TSQL/endpoint | Pipeline not chat | Chat cap/reader | Sources/full controls | CU/query/BI/storage |
| Databricks [R3] | Statement/status/ID | Chunks/manifest | Truncation/expiry/links | Offsets/schema/hashes | Query/egress/audit |
| Snowflake [R4] | SQL generation/execute | Separate adapter | Source/result roles | SQL is not data | Query/AI/storage |
| Google [R5] | Query/destination | Pages/tokens | Indexed/source scope | Full controls/rights | Query/export/controls |
| AWS/Open [R6] | QueryExecutionId | Token/results S3 | GetObject/API differ | Types/completeness | Scan/storage/egress |

Not completeness/compliance/latency/price rankings. Queries/pages do not approve sources or recipient acceptance.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month, N thousand delivery units. A15000+28N/B25000+8N cross at500/29000, not rates/ROI.

`A = 15000 + volume × 28; B = 25000 + volume × 8`

| Thousand delivery-support units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 17,800 | 25,800 |
| 500 | 29,000 | 29,000 |
| 1,000 | 43,000 | 33,000 |

Synthetic report-support crossover: **500** thousand delivery-support units. 500 is not completeness/correctness/receipt/P95/rate proof.

No queries/exports/submissions/customers. Source/results/rights/approvals/rules/quotes need qualification.


## 🛠️ Presales and production checklist

- [ ] Forms/metrics/entities/periods/currencies
- [ ] Source/version/coverage/watermarks
- [ ] Stable approved query/schema
- [ ] Reader/result/storage/links
- [ ] Full pages/chunks/offsets/dedup
- [ ] Truncation/expiry/errors/HOLD
- [ ] Keys/totals/bytes/hashes
- [ ] Artifact revisions/retention/audit
- [ ] Approval/recipient receipts
- [ ] Quotes/no chat as data or compliance

### Daily capability radar (verified vs unverified)

Fresh Fabric caps/TSQL, DBX December23 chunks/links, Cortex SQL-not-data, BQ indexed pagination and Athena API/S3 rights. [R1–R6] No APIs/downloads/report submissions.

### Sources / 来源

- **[R1] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — FreshcurrentEnglish/readonly/25rowscols/history/currentuser/region;chatnotcompleteexport.; accessed 2026-12-27.
- **[R2] [Fabric Warehouse queries](https://learn.microsoft.com/en-us/fabric/data-warehouse/query-warehouse)** — FreshSeptember2TSQLconnection/queryeditor/SQLendpointWarehouseMirrored/surfacearea/workspacecrossquery;notallusersrequirebroadcontributor.; accessed 2026-12-27.
- **[R3] [Databricks Statement Execution](https://docs.databricks.com/aws/en/dev-tools/sql-execution-tutorial)** — FreshDecember23status/statementID/chunks/manifest/schema/offsets/truncated/25MiBinline/externalpresignedlinks/closure/expiry;notunlimitedorcustomerreportapproval.; accessed 2026-12-27.
- **[R4] [Cortex Analyst API](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst/rest-api)** — FreshSQL/text/suggestions;generationvsqueryexecute/dataresult separate.; accessed 2026-12-27.
- **[R5] [BigQuery paged results](https://docs.cloud.google.com/bigquery/docs/paging-results)** — OfficialindexedPT/ESpaging/pageToken/maxResults/destination/queryresults;fullEnglishtransportfailed,notallcurrentlimitsverified.; accessed 2026-12-27.
- **[R6] [Athena GetQueryResults](https://docs.aws.amazon.com/athena/latest/APIReference/API_GetQueryResults.html)** — FreshQueryExecutionId/resultsnotexecute/NextToken/MaxResults1–1000/DATA_MANIFESTonlyspecifiedtypes/S3GetObjectindependent/resultmetadata;notlegalcompleteness.; accessed 2026-12-27.

> Financial Data/BI/AI, report owners, identity/storage and compliance/reviewers. Public/synthetic, no customer regulatory data. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
