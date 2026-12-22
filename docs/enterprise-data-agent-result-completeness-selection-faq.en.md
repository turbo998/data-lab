# Enterprise Data Agent FAQ: why do HTTP200 and successful SQL not prove a complete business total?

> [中文](enterprise-data-agent-result-completeness-selection-faq.md) · [H5](enterprise-data-ai-20261222/enterprise-data-agent-result-completeness/workbench.en.html) · [7-Card](enterprise-data-ai-20261222/enterprise-data-agent-result-completeness/cards.en.html)
> Synthetic result metadata and application budgets; no cloud APIs, real rows, tokens, temporary URLs or model accuracy evaluation. Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Separate four layers**: HTTP transport, statement execution, result retrieval and business scope/value correctness require different evidence.
- **Aggregate at the trusted source**: use approved measures/SQL under the right rights, grain, currency and time rather than summing a frontend's first detail page.
- **Choose A for a few simple apps**: mature SDKs and thin adapters; choose B for many audited consumers only with preserved user identity and quota responsibilities.
- **Success can be partial**: Power BI DAX responses may be HTTP200 with limited data/nested errors; a Databricks status response can be HTTP200/FAILED. [P1][P2]
- **Pagination is not arbitrary rerunning**: keep result/job/statement identity, schema and scope stable; handle expiry rather than combining different executions.
- **Synthetic counterexample**:50 of 100 declared rows remains incomplete despite SUCCEEDED; all 50 declared rows with truncated=true still require review.

## 🎯 Customer and architect Q&A

### Q1: Should the frontend download all sales rows before computing the total?

Usually execute an approved aggregate at the trusted semantic/database source and return value, units, scope, watermark and revision. Pagination serves details or approved export, not an implicit whole-company total. SQL LIMIT changes query scope; retrieving that result completely with truncated=false still does not establish that it answers the intended population.

### Q2: Why can a Power BI/Fabric-stack app need to stop on HTTP200?

For the Power BI Execute Queries DAX path, HTTP200 can contain limited rows and nested errors. It is not the Fabric Data Agent API. Current per-query limits include 100000 rows or 1000000 values and 15MB, plus request/query/table restrictions. Use supported read/build authorization; this endpoint's service principals do not support RLS/SSO models. Do not trade restricted user access for a shared service identity merely to increase throughput. [P1]

### Q3: How combine Databricks success and truncation metadata?

Check status.state first; the GA status path can return 200 for FAILED/CANCELED/CLOSED. SUCCEEDED normally supplies a manifest and first chunk, not every chunk. Verify counts, offsets, continuation and truncated; API row/byte limits differ from SQL LIMIT. The cited warehouse-qualified v2 chunk route is Public Preview, not universally GA. Temporary external links carry credentials and must not enter logs, public reports or long-term shared download lists. [P2–P4]

### Q4: Are the other platforms just different nextToken names?

No. Snowflake async state, multi-statement handles and partitionInfo are different layers; a multi-statement200 message is not every statement's rows. [P5] BigQuery requires jobComplete, exact totalRows strings, pageToken and matching job/location; errors can include nonfinal warnings. [P6] Redshift distinguishes statement state, temporarily cached JSON Records, NextToken and typed ColumnMetadata/TotalNumRows. [P7] Use provider-specific SDKs/adapters, not a fictional universal native schema.

### Q5: How avoid gaps, repeats and type loss?

Bind result/job identity, schema, scope and revisions. Track page/chunk identities, offsets or native continuation evidence to prevent double counting and cross-job assembly. Keep NULL/BLANK/empty distinct, preserve decimals and avoid lossy floating-point counts. result-coverage.cjs checks normalized declared metadata with exact decimal strings; it is not a provider SDK or row/SQL/authorization verifier. transport_complete means metadata consistency only.

### Q6: Which states should users see?

Distinguish pending, unavailable execution, partial pages, truncation, unknown totals, coverage mismatches, complete transport and unresolved business scope. No continuation alone is not a universal proof of completeness. Completion does not authorize exports or another audience's cache. Timeouts/expiry need traceable recovery, not silent identity changes, unbounded retries or rerunning writes.

### Q7: How compare app adapters and a shared query service?

Synthetic A2000+200N versus B8000+50N uses approved apps and crosses at N40, not a product quota. Shared services add centralized failure, quota and identity-propagation duties. Include query compute, pagination/network, result retention, exports, SDK upgrades, audit and on-call. Test partial 200s, first chunks, truncation, repeated/missing pages, expiry, NULLs and permissions. End-to-end P95 measures the complete answer, not the first packet.

## 🧭 Architecture, decision tree and sequence

Trusted identity/metrics feed reviewed native execution. Version-specific adapters preserve state/types/pages; transport coverage and business scope have separate gates before audience-scoped release.

```mermaid
flowchart TD
 A[Enterprise Q&A or export] --> B{Trusted source aggregation possible?}
 B -->|Yes| C[Approved native measure/aggregate]
 B -->|Details required| D[Stable result identity/native pages]
 C --> E[Check state/nested errors/truncation/types]
 D --> E
 E --> F{Transport complete and business scope matched?}
 F -->|No or unknown| G[Explicit partial/pending/review; no invented total]
 F -->|Yes| H[Traceable current-audience answer]
```

```mermaid
flowchart LR
 U[Authenticated question] --> Q[Reviewed metric/query contract]
 Q --> P[Native execution]
 P --> A[Version-specific SDK/adapter]
 A --> S[Execution state and typed pages]
 S --> T[Transport evidence]
 T --> B[Business value/scope checks]
 I[Current audience/export policy] --> B
 B --> R[Supported answer or unavailable state]
 C[Result retention/scoped recovery] --> A
```

```mermaid
sequenceDiagram
 participant U as Business user
 participant B as Trusted backend
 participant P as Provider
 participant V as Verifier
 U->>B: Approved metric/scope
 B->>P: Reviewed query/effective identity
 P-->>B: State and metadata
 B->>P: Remaining pages for the same result
 B->>V: Typed values/state/limits/coverage
 V-->>B: Complete transport or review reasons
 B-->>U: Answer after separate business checks
 Note over B,V: Metadata does not certify SQL or authorization
```

![Enterprise Q&A: execution, retrieval and business results](enterprise-data-ai-20261222/enterprise-data-agent-result-completeness/architecture.en.svg)

**HTTP200, SUCCEEDED, truncated=false or complete pagination alone does not certify business scope, rights, source completeness or correct totals.**

## 📊 Platform and architecture decision matrix

| Native read path | Customer fit | Success/pagination boundary | Engineering/governance | Latency/concurrency/TCO |
| --- | --- | --- | --- | --- |
| Power BI/Fabric stack [P1] | DAX semantic-model apps | 200 may be partial; not every Agent endpoint | Read/build/RLS applicability/nested errors/types | Semantics/request limits/approved aggregates; full-answer P95 |
| Databricks SQL [P2–P4] | Warehouse/Genie result consumption | State/manifest/chunks/truncation/version differ | Statement IDs/temporary links/decoding/recovery | SQL/network/retention/SDK/on-call; first packet differs |
| Snowflake SQL API [P5] | Reviewed Cortex-app execution | Async/multi-handles/partitions are separate | Native state/schema/partitionInfo/rights/exports | Warehouse/network/result lifecycle; complete-result tests |
| GCP BigQuery API [P6] | BigQuery/CA result retrieval | jobComplete/totalRows/pageToken distinct | Job/location/warnings/fatal/exact counts/schema | Scans/slots/pagination/retention/governance |
| AWS Redshift Data API [P7] | Warehouse-backed server apps | Execution/cache/NextToken differ | Statement/ColumnMetadata/TotalNumRows | Compute/cache/network/SDK/audit; matched P95 |

These are application query/result paths, not interchangeable Fabric, Genie, Cortex, Google or AWS Agent APIs. Recheck the actual product entry point.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: A distributed adapters, B shared governed query/export service; N=approved apps. Planned development/operations assumptions are not quotes, and shared services must not pool identities to evade rights/quotas.

`A = 2000 + volume × 200; B = 8000 + volume × 50`

| Approved consuming apps | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 5 | 3,000 | 8,250 |
| 40 | 10,000 | 10,000 |
| 100 | 22,000 | 13,000 |

Synthetic steady-state crossover: **40** approved consuming applications. N40 follows these assumptions only; result volume, SDK/audit and centralized failure costs change it. Not a vendor quota.

Local normalized metadata cases cover 50/100, all 100 and truncated 50. No cloud API, real row payload or native authorization/SQL test; large-count tests allocate no corresponding data rows.


## 🛠️ Presales and production checklist

- [ ] Separate HTTP/execution/retrieval/business layers
- [ ] Aggregate totals in a trusted source
- [ ] Inspect nested errors/native state/truncation
- [ ] Keep result identity stable across pages
- [ ] Preserve exact counts/decimals/NULL/BLANK/schema
- [ ] Map warnings/fatal using provider contracts
- [ ] Keep temporary URLs/tokens out of logs/public output
- [ ] Test full-answer P95/rights/exports/recovery together

### Daily capability radar (verified vs unverified)

Current API checks: Power BI documents partial 200s; Databricks GA status differs from the warehouse-qualified Preview chunk route; Snowflake multi-statement success needs individual results; BigQuery/Redshift have distinct state/page evidence. Current capability contracts, not same-day releases or five-cloud interoperability results. [P1–P7]

### Sources / 来源

- **[P1] [Power BI Execute Queries API](https://learn.microsoft.com/en-us/rest/api/power-bi/datasets/execute-queries)** — DAX read path, not Fabric Data Agent API. HTTP200 can carry limited data plus nested errors; documented row/value/size/request limits and service-principal RLS/SSO restrictions.; accessed 2026-12-23.
- **[P2] [Databricks Statement Execution status](https://docs.databricks.com/api/statement-execution/v1/get-statement-result.md)** — GA path returns status, manifest and first chunk; terminal FAILED/CANCELED/CLOSED can return HTTP200. Manifest includes counts/chunks/truncated.; accessed 2026-12-23.
- **[P3] [Databricks Statement Execution request](https://docs.databricks.com/api/statement-execution/v1/execute-statement.md)** — row_limit/byte_limit truncation differs from SQL LIMIT semantics. Use the selected endpoint/version's exact contract.; accessed 2026-12-23.
- **[P4] [Databricks warehouse-qualified chunk API](https://docs.databricks.com/api/statement-execution/v2/get-result-data.md)** — This specific warehouse-qualified route is Public Preview, not the same scope as the cited GA status route. Chunk links can contain short-lived credentials and must not be logged.; accessed 2026-12-23.
- **[P5] [Snowflake SQL API response handling](https://docs.snowflake.com/en/developer-guide/sql-api/handling-responses)** — Async status and per-statement handles differ from result partitions; partitionInfo describes remaining partitions. A multi-statement success body need not contain rows.; accessed 2026-12-23.
- **[P6] [BigQuery jobs.getQueryResults](https://docs.cloud.google.com/bigquery/docs/reference/rest/v2/jobs/getQueryResults)** — jobComplete, totalRows string, pageToken and jobReference differ; a page can contain fewer rows than the complete result. errors can include nonfinal warnings.; accessed 2026-12-23.
- **[P7] [Redshift Data API GetStatementResult](https://docs.aws.amazon.com/redshift-data/latest/APIReference/API_GetStatementResult.html)** — JSON results are temporarily cached, NextToken retrieves remaining records, TotalNumRows and ColumnMetadata describe the result. Typed decoding and execution state remain separate.; accessed 2026-12-23.

> Enterprise result contracts and synthetic metadata checks; no real API, credentials, model benchmark or certified business totals. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
