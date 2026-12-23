# SaaS embedded analytics FAQ: why do HTTP success, query success and complete result delivery differ?

> [中文](saas-embedded-query-result-delivery-selection-faq.md) · [H5](enterprise-data-ai-20261223/saas-embedded-query-result-delivery/workbench.en.html) · [7-Card](enterprise-data-ai-20261223/saas-embedded-query-result-delivery/cards.en.html)
> Public API contracts and synthetic budgets only; no tenant query, result, download link, model, export or permission change. Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Separate four gates**: transport response, execution, result delivery and business scope. One page is not the whole result or business population.
- **Documented counterexample**: Power BI semantic-model Execute Queries can return HTTP200 with limited data and nested errors. [Q1]
- **Choose A for qualified native delivery**, or B for versioned shared orchestration where justified. Do not invent a universal five-cloud pageToken.
- **truncated=false is not all business rows**: query TOP/LIMIT, filters, aggregation and permissions still define scope; totalRows describes a query result. [Q2–Q5]
- **Label previews honestly**: missing/limited/expired/unauthorized evidence remains partial or unknown, not a complete total.

## 🎯 Customer and architect Q&A

### Q1: Why is the first table insufficient to claim every customer was analyzed?

Identify the reviewed query, execution/result reference, schema, source watermark and current user. A page proves only delivered output; the query may itself select TOP/LIMIT or one tenant. SUM returning one row does not imply one underlying fact. Business completeness needs approved metric/filter/permission/source reconciliation, not row counts or fluent language.

### Q2: Why inspect nested errors on the Fabric/Power BI path?

This specific DAX semantic-model Execute Queries API is not every Fabric/data-agent/SQL entry. It can return limited data plus errors with HTTP200. Current documented row/value/15MB limits can truncate wide results sooner. [Q1] Inspect response/query/table errors and delivery scope, without inventing pagination support. Other supported query/export or reviewed partitioning paths still need identity/scope/consistency checks; never remove RLS/SSO for API convenience.

### Q3: Are Databricks manifests and Snowflake partitions business totals?

Databricks separates statement/status, manifest and chunks; API row/byte limits can mark truncated, while a legitimate SQL LIMIT need not. [Q2][Q3] Snowflake checks handles/status and resultSetMetaData/partitionInfo, then retrieves partitions under the actual contract. [Q4] Metadata describes this result, not a business universe. Reexecuting is not automatically the same snapshot. Only official indexed evidence was available for these paths; no APIs/SDK integration were run.

### Q4: Can BigQuery and Athena share one generic continuation loop?

Not without native adapters. BigQuery jobComplete can befalse; totalRows is the complete query result-set size, not source-table/customer count, while pageToken continues that result. [Q5] Athena uses QueryExecutionId/NextToken and ResultSet; UpdateCount needs statement-specific interpretation rather than serving as a generic SELECT total. [Q6] Preserve types/nulls/schema, omissions/repeats/errors and actual expiry/retry rules. HTTP success with no rows is not automatically empty business data.

### Q5: What about permissions, temporary links and serialization?

Qualify source-query identity, result readers, object storage/export and application recipients separately. Handles/tokens are not standalone business permission. Treat capability-bearing links as sensitive rather than logging or exposing them to a page/model. Decode NULL/missing fields, exact decimals, large integers and timestamps by schema; Q1 includeNulls defaultsfalse, so absence is not zero. [Q1] No real link, credential or result is included.

### Q6: Must a versioned result service copy every result?

No. Start with reviewed query/parameters, effective scope, native execution/result references, schema, delivery progress, errors/limits and watermarks. Qualified owners approve whether/how long to retain results and who may read them. Reexecution can see newer data: never merge expired old pages with a new result and call it one complete snapshot. This is optional architecture, not implemented five-cloud interoperability or compliant archival.

### Q7: What should PoC and TCO measure beyond first-page latency?

Cover 200+error, pending jobs, valid empty results, TOP/LIMIT, wide/byte-limited output, interruption/repeats/expiry/schema/type/identity changes. Measure first screen and full delivery separately with query/storage/transfer/recovery. Synthetic A=2400+30N versus B=8400+10N intersect at 300 thousand matched deliveries/month, not API rates or concurrency. Use qualified server-side aggregation for required business totals, not sums of partial previews.

## 🧭 Architecture, decision tree and sequence

Execute a reviewed query through its native adapter; track execution, result schema/limits, delivery and current audience independently before labeling a result complete or preview.

```mermaid
flowchart TD
 A[Embedded query] --> B[Reviewed scope/current identity]
 B --> C[Native execution state]
 C --> D{Successful with errors handled?}
 D -->|No/unknown| E[Explicit pending/error/partial]
 D -->|Yes| F[Schema limits and native result continuation]
 F --> G{Required result delivered and allowed?}
 G -->|No| E
 G -->|Yes| H[Business scope and watermarks]
 H --> I[Qualified result or preview; never mix executions]
```

```mermaid
flowchart LR
 U[Authorized app] --> Q[Reviewed query/parameters]
 Q --> N[Native execution adapter]
 N --> J[Statement/job state]
 J --> R[Schema handles limits/errors]
 R --> D[Versioned delivery/recovery]
 D --> V[Current scope/types/completeness]
 V --> A[Permitted BI/agent response]
 E[Partial/missing/expired/error] --> H[Explicit preview/gap]
 I[Current identity/audience] --> N
 I --> V
```

```mermaid
sequenceDiagram
 participant U as User
 participant A as Trusted app
 participant N as Native query service
 participant R as Delivery path
 U->>A: Approved question
 A->>N: Reviewed query/effective identity
 N-->>A: State or result reference
 A->>R: Correct native continuation/current rights
 R-->>A: Typed pages plus limits/errors
 A->>A: Reconcile delivery and business scope
 A-->>U: Qualified result, preview or gap
 Note over A,R: No actual query or result download
```

![Embedded analytics: execution, delivery and business scope differ](enterprise-data-ai-20261223/saas-embedded-query-result-delivery/architecture.en.svg)

**HTTP200, SUCCEEDED, one page, truncated=false or totalRows alone proves neither full delivery nor business coverage; a token is not current permission.**

## 📊 Platform and architecture decision matrix

| Entry point | Customer fit | Completion/delivery contract | Governance/operations | TCO/PoC focus |
| --- | --- | --- | --- | --- |
| Power BI semantic-model API [Q1] | Fabric/Power BI embedding | DAX;200 can contain limited data/error | Rows/values/bytes and RLS/SSO identity differ | Full delivery/qualified alternative; no invented token |
| Databricks SQL API [Q2][Q3] | SQL warehouse SaaS apps | Statement/manifest/chunk/truncated differ | Query LIMIT versus API limits/types/progress | First/full/limits/recovery; indexed evidence |
| Snowflake SQL API [Q4] | Warehouse embedded apps | Statement handle and partitionInfo | Schema/identity/partition recovery | Query/transfer/retention; indexed evidence |
| BigQuery REST [Q5] | BigQuery job/embedded analytics | jobComplete/totalRows/pageToken differ | Result count is not business universe | Query/pages/retention/recovery; indexed evidence |
| AWS Athena API [Q6] | S3/Athena applications | Execution differs from result/NextToken | Parse ResultSet/UpdateCount by statement | Scans/result S3/transfer/recovery; indexed evidence |

Five specific interfaces, not interchangeable pagination APIs. Complete transport certifies neither query correctness nor business coverage/disclosure.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month; N thousand matched deliveries. A native integration 2400+30N, B qualified shared orchestration 8400+10N. Native compute/storage/egress/review are incomplete.

`A = 2400 + volume × 30; B = 8400 + volume × 10`

| Thousand qualified result deliveries/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 2,700 | 8,500 |
| 300 | 11,400 | 11,400 |
| 1,000 | 32,400 | 18,400 |

Synthetic result-integration crossover: **300** thousand matched qualified result deliveries/month. 300 thousand equates assumptions only, not rates, throttling, size or concurrency.

No DAX/SQL/job/API/page/link/result operation. Guidance/budgets only; native types, limits, recovery and permissions require separate acceptance, not a local page or SDK-interoperability claim.


## 🛠️ Presales and production checklist

- [ ] Identify approved query/parameters/scope/current user
- [ ] Separate HTTP/execution/delivery/business scope
- [ ] Inspect nested errors, not just 200/rows
- [ ] Separate TOP/LIMIT/API truncation/page size
- [ ] Reconcile native continuations/omissions/repeats/recovery
- [ ] Never mix different executions after expiry
- [ ] Decode NULL/decimal/large integers/time by schema
- [ ] Protect capability links/logs/recipients
- [ ] Use qualified server aggregation, not partial-preview totals
- [ ] Label partial/preview/unknown explicitly

### Daily capability radar (verified vs unverified)

Current contracts: the Microsoft full reference permits 200 plus limited data/errors; indexed Databricks December 10 tutorial distinguishes API truncation from SQL LIMIT; BigQuery distinguishes completion/result-set rows. [Q1–Q5] These are not same-day releases or measured gains.

### Sources / 来源

- **[Q1] [Power BI semantic-model Execute Queries](https://learn.microsoft.com/en-us/rest/api/power-bi/datasets/execute-queries)** — Full official page read. DAX-only semantic-model entry, not every Fabric query API. Limits can return limited data plus nested errors with HTTP200; row/value/15MB limits and RLS/SSO service-principal restrictions differ. includeNulls defaultsfalse. No tenant API called.; accessed 2026-12-24.
- **[Q2] [Databricks SQL Statement Execution tutorial](https://docs.databricks.com/aws/en/dev-tools/sql-execution-tutorial)** — Official indexed tutorial independently verified after direct transport failure. Request row_limit/byte_limit can set manifest.truncated; manifest chunks/counts differ from one delivered chunk. Native query LIMIT can still intentionally restrict a nontruncated result.; accessed 2026-12-24.
- **[Q3] [Databricks Statement Execution API](https://docs.databricks.com/api/statement-execution/v2/statement-execution)** — Official indexed API schema independently verified: statement_id/status, manifest total chunks/rows/truncated, per-chunk row offset/count and continuation fields. No SDK adapter, statement or external result link was executed.; accessed 2026-12-24.
- **[Q4] [Snowflake SQL API response handling](https://docs.snowflake.com/en/developer-guide/sql-api/handling-responses)** — Official indexed response/reference sections independently verified; direct retrieval failed. Statement handles/status and resultSetMetaData.numRows/partitionInfo are distinct from one response partition. Subsequent partitions use the selected statement contract; no result fetched.; accessed 2026-12-24.
- **[Q5] [BigQuery jobs.getQueryResults](https://docs.cloud.google.com/bigquery/docs/reference/rest/v2/jobs/getQueryResults)** — Official indexed REST reference independently verified. jobComplete may befalse after waiting; totalRows is the complete query result-set size, possibly larger than one page; pageToken continues results. No native request, price or retention claim.; accessed 2026-12-24.
- **[Q6] [Athena GetQueryResults](https://docs.aws.amazon.com/athena/latest/APIReference/API_GetQueryResults.html)** — Official indexed API and official Markdown rendition independently verified. NextToken continues a truncated page; ResultSet/schema/Rows and UpdateCount are separate fields. Exact full-page/native configuration not independently executed; no generic affected-versus-selected row equivalence assumed.; accessed 2026-12-24.

> SaaS embedded-result architecture with synthetic budgets, not real exports, SDK certification or cloud performance. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
