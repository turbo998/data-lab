# Enterprise multitenant AI batch FAQ: why do accepted large batches still need admission, tenant queues and per-request reconciliation?

> [中文](enterprise-multitenant-ai-batch-admission-budget-selection-faq.md) · [H5](enterprise-data-ai-20261223/enterprise-multitenant-ai-batch-admission-budget/workbench.en.html) · [7-Card](enterprise-data-ai-20261223/enterprise-multitenant-ai-batch-admission-budget/cards.en.html)
> Synthetic batch architecture only; no customer text, cloud requests, uploads, queue execution, billing or business writes. Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Submission, inference, request outcomes and business approval differ**: COMPLETED/100% is not every row succeeded or semantically correct.
- **Choose A for qualified in-platform processing**, or B for centralized admission/tenant queues when priorities/budgets/retries justify ownership. B does not create provider capacity.
- **Current release stages differ**: Databricks Async API is December 22 GA while related Jobs tasks remain Beta, with staged rollout. [P2][P3]
- **Concurrency is not tenant fairness**: long inputs/outputs/retries differ, and equal job counts need not mean equal work.
- **Input estimates/output caps are not invoice caps**: context, reasoning, retries, media, compute and retention have separate meters.
- **Three synthetic requests with two successes/one error still need review**; manifest coverage can be true while complete successful results are false, with no business approval.

## 🎯 Customer and architect Q&A

### Q1: Why is one DataFrame or JSONL not a complete architecture?

Approve data/region/processors/purpose, create trusted tenant/request/source/model/schema manifests, bound work and define per-request outcomes. Fabric concurrency/row-content isolation does not supply application-tenant authorization, independent queues or fairness. Notebook/SQL/custom endpoints also differ in billing/failure scope. [P1] No customer documents were used.

### Q2: What changes with the Databricks GA Async API?

The December 22 release distinguishes GA API from Beta Jobs tasks and staged availability. [P2] UC volume JSONL uses custom_id, batch-level literal schema/options in params and per-row expressions in body; do not duplicate arbitrary placement. [P3] COMPLETED can include failed requests that are not service-retried; cancellation is best effort. Caller-scoped listing is not logical tenant isolation behind a shared principal. Enforce trusted manifests and paths rather than letting users select arbitrary protected volumes.

### Q3: Why not one successful-batch rule across Snowflake, BigQuery and Bedrock?

Snowflake SQL/interactive REST/function envelopes and rights differ. [P4] BigQuery explicitly permits successful query jobs with row RESOURCE_EXHAUSTED errors; quota REQUEST_TYPE modes and default provisioned/shared overflow differ. [P5] Bedrock S3 batch has model/region/API restrictions, excludes provisioned models and rejects Converse toolConfig records, unlike qualified native InvokeModel paths. [P6] These analytical workflows define or invoke no business tools.

### Q4: Why do admission/fairness need more than a thread limit?

Bind trusted tenants/priorities to identity and define in-flight/queue/document/batch/model/region/work/output/retry/timeout budgets with explicit accept/defer/reject states. Threads/jobs do not equal tokens/pages. Use qualified existing components, not a new scheduling algorithm or invented latency guarantee. Capacity failures need bounded approved recovery, not endless retries, unapproved models/regions or wider rights.

### Q5: Can max_output_tokens guarantee maximum dollars?

Not by itself. It covers selected output scope, not every input/schema/retrieval/reasoning/media/retry/compute/storage meter. Token exhaustion can yield incomplete structured JSON. [P7] Prices, currency, region, model/function versions and usage need qualified evidence. Planning estimates are not financial contracts or runtime caps. Combine approved spend/quota/call controls and usage observation, verifying their update/rejection semantics. No billing or vendor quotes were accessed.

### Q6: What does the local three-request reconciliation prove?

A declared manifest contains a/1,a/2,b/1; normalized results have success,error,success despite a COMPLETED label. Coverage is true but complete successful results are false, requiring review. Missing/duplicate/unexpected IDs also cannot pass; business_approved remains false. This checks adapted IDs/states, not SDKs, source completeness, model truth, identity, cost or retry authority. Sealed summary.json preserves the synthetic example.

### Q7: How should TCO and PoC compare A/B?

For N thousand equally qualified analyses/month, synthetic A=1200+70N and B=7200+20N intersect at N=120 thousand. Match data/model/quality, location, tenant queues/retries, outcomes/protection/recovery SLO. Not token rates, discounts or latency. Include inference/reasoning, compute/storage/queues, exceptions/adapters/review/usage reconciliation/operations. Authorized synthetic/sandbox PoCs cover large/small tenants, work mix, quota rejection/PT overflow, row errors/missing/duplicates, cancellation and recovery. No throughput/fairness P95, quality or savings was measured.

## 🧭 Architecture, decision tree and sequence

Trusted identity/manifests enter admission/queue contracts and provider adapters. Separate job/request/business review with explicit errors/missing/duplicates; budget/usage evidence has its own owner. COMPLETED never automatically publishes.

```mermaid
flowchart TD
 A[Enterprise document/text batch AI] --> B[Approved tenants data regions models outputs]
 B --> C[Manifest work queue and retry budgets]
 C --> D{Existing platform meets isolation/outcomes/SLO?}
 D -->|Yes| E[Qualified in-platform workflow]
 D -->|No| F[Admission/tenant queues and adapters]
 E --> G[Actual model/API/schema/quota qualification]
 F --> G
 G --> H[Collect per-request outcomes]
 H --> I{Missing duplicate error unknown states reconciled?}
 I -->|No| J[Explicit review/bounded retry; retain errors]
 I -->|Yes| K[Independent semantic/rights approval]
```

```mermaid
flowchart LR
 U[Approved caller/tenant] --> M[Versioned request/input manifest]
 M --> A[Scope model region queue retry admission]
 A --> Q[Qualified tenant queues/backpressure]
 Q --> P[Provider-specific batch adapters]
 P --> R[Native job and request outcomes]
 R --> C[Manifest/errors/missing/duplicate checks]
 C --> H[Explicit review or bounded approved retry]
 C --> B[Independent business review]
 B --> G[Approved analytical product]
 S[Qualified usage/cost evidence] --> A
 S --> O[Owner budget/invoice-scope review]
```

```mermaid
sequenceDiagram
 participant T as Trusted tenant
 participant A as Admission/queue
 participant P as Qualified provider
 participant R as Result review
 T->>A: Approved manifest/model/region scope
 A->>A: Explicit admit/defer/reject work budgets
 A->>P: Qualified native batch contract
 P-->>A: Job label and per-request outcomes
 A->>R: Reconciliation and unresolved evidence
 R->>R: Independent semantics/rights
 R-->>T: Approved scope or review/HOLD
 Note over T,R: No uploads, inference, tools, billing or business writes
```

![AI batches: admission, queues, execution and review](enterprise-data-ai-20261223/enterprise-multitenant-ai-batch-admission-budget/architecture.en.svg)

**Async submission is not capacity; concurrency is not rights/fairness; COMPLETED is not all success; schema is not truth; output caps are not full invoice limits.**

## 📊 Platform and architecture decision matrix

| Platform | Good fit | Batch contract | Not implied | PoC/TCO focus |
| --- | --- | --- | --- | --- |
| Fabric [P1] | Governed Notebook/SQL/Dataflow | Actual experience/API/endpoint row outcomes | Concurrency/content isolation not tenant quotas/caps | Models/compute/context/queues/receipts |
| Databricks [P2][P3] | UC/Delta/external orchestrators | GA Async API vs Beta Jobs tasks | COMPLETED can fail rows; caller not tenant | Params/body/IDs/volume rights/retry/cancel |
| Snowflake [P4] | Warehouse batch analytics | SQL/REST/function/model rights | Query success not every semantic/budget acceptance | Token scope/row errors/platform cost |
| BigQuery [P5] | SQL remote-model batches | Row status and quota/overflow modes | Purchased PT not default all-DEDICATED | Quota/errors/models/query/usage |
| AWS Bedrock [P6][P7] | S3/queues/application control | Model/region/InvokeModel/Converse scope | Not provisioned; Converse toolConfig unsupported | Objects/stop/outcomes/usage/queues |

Compare qualified workflows, not model rankings or interchangeable quotas/billing/tool-execution contracts.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month; N thousand matched approved requests under identical model/quality/region/tenant/retry/outcome/protection/SLO. A in-platform, B admission/queues. Not model rates or discounts.

`A = 1200 + volume × 70; B = 7200 + volume × 20`

| Thousand approved requests/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 20 | 2,600 | 7,600 |
| 120 | 9,600 | 9,600 |
| 600 | 43,200 | 19,200 |

Synthetic batch implementation crossover: **120** thousand approved analytical requests/month. 120 thousand is only a budget intersection; ineligible semantics cannot win on cost.

Three normalized synthetic outcomes include one error with no business approval. No SDK/model/queue/billing calls or measured fairness/quality/prices/cancellation/retries/P95.


## 🛠️ Presales and production checklist

- [ ] Trusted tenants and versioned manifests
- [ ] Qualify actual model/region/API/stage/configuration
- [ ] Define work/queue/output/retry budgets separately
- [ ] Separate rights/fairness/quota/spend limits
- [ ] Reconcile every ID/state/missing/duplicate/unexpected output
- [ ] Observe best-effort cancellation/bounded recovery
- [ ] Keep estimates/usage/invoices/business approval separate
- [ ] No unbounded retries or unapproved models/tools

### Daily capability radar (verified vs unverified)

Verified December 22 Databricks Async API GA versus Beta Jobs tasks, with row-failure/no-auto-retry/custom-ID/UC contracts. [P2][P3] December 23 ingestion persistent-stream Beta is a different offset guarantee, not AI-result/queue SLO. BigQuery row errors/PT overflow and Bedrock invocation restrictions were also read. [P5–P7] No cloud experiments.

### Sources / 来源

- **[P1] [Fabric AI Functions overview](https://learn.microsoft.com/en-us/fabric/data-science/ai-functions/overview)** — Pandas/PySpark/other experiences and built-in versus configured endpoints have distinct setup/processing/billing scope. Concurrent row transformations and row-content isolation do not automatically provide application-tenant authorization, fairness or a hard token budget. No inference executed.; accessed 2026-12-24.
- **[P2] [Databricks December AI Functions API release](https://docs.databricks.com/aws/en/release-notes/product/2026/december)** — December 22 states the Asynchronous API is GA; related AI Function tasks in Lakeflow Jobs have Beta scope. Releases are staged, so customer availability is not inferred from the note. No feature or job enabled.; accessed 2026-12-24.
- **[P3] [Databricks AI Functions Batch API](https://docs.databricks.com/api/ai-functions/v1/batch)** — JSONL body/params, input/output UC paths and custom IDs have exact scope. COMPLETED may include failed requests; failed counts are not service-retried, and cancellation is best effort. A batch created/listed by a caller is not logical application-tenant isolation or business output approval.; accessed 2026-12-24.
- **[P4] [Snowflake Cortex AI Functions](https://docs.snowflake.com/en/user-guide/snowflake-cortex/aisql)** — SQL AI Functions suit throughput-oriented batch analytics; interactive REST paths differ. AI_COUNT_TOKENS is model/function-specific assistance, not all-service financial spending enforcement. Model/function privileges and output/source review remain separate.; accessed 2026-12-24.
- **[P5] [BigQuery AI.GENERATE_TABLE request types and row status](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/bigqueryml-syntax-generate-table)** — Full official request/output/error sections read. DEDICATED/SHARED/UNSPECIFIED quota choices differ; default provisioned overflow can use shared quota. A successful query may still contain row RESOURCE_EXHAUSTED errors. Schema completeness is not semantic accuracy.; accessed 2026-12-24.
- **[P6] [Bedrock batch inference](https://docs.aws.amazon.com/bedrock/latest/userguide/batch-inference.html)** — S3-based async jobs, supported models/regions and API format differ from online inference. Batch is not supported for provisioned models. Converse batch toolConfig records fail; InvokeModel-native tool use and structured outputs have different documented support. No S3 upload, batch job or model request executed.; accessed 2026-12-24.
- **[P7] [Bedrock structured outputs limits](https://docs.aws.amazon.com/bedrock/latest/userguide/structured-output.html)** — Selected model/API/schema/stop-reason contracts apply; output-token exhaustion can return incomplete JSON even in structured mode. Generic maximum-output settings are not complete input/reasoning/retry or invoice caps.; accessed 2026-12-24.
- **[P8] [Fabric AI Functions billing](https://learn.microsoft.com/en-us/fabric/data-science/ai-functions/billing)** — Pricing and model billing must be verified for the actual endpoint/experience and region before commitment. No prices or tenant billing were retrieved; this source is a customer verification entry, not evidence for the synthetic budget rates.; accessed 2026-12-24.

> Multitenant batch architecture/synthetic reconciliation; not model benchmarks, actual usage or business execution. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
