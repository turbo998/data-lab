# B2B SaaS usage billing FAQ: logs are not invoices; separate analytics, contract allowances and submission ledgers

> [中文](saas-billable-usage-submission-ledger-selection-faq.md) · [H5](enterprise-data-ai-20261221/saas-billable-usage-submission-ledger/workbench.en.html) · [7-Card](enterprise-data-ai-20261221/saas-billable-usage-submission-ledger/cards.en.html)
> Synthetic SaaS billing design/budgets; no customers/subscriptions, usage submissions, invoices, payments or Marketplace changes. Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric** fits RTI/BI analytics but needs contract allowances and an independent external-submission ledger.[U1][U2][U5]
- **Databricks** fits usage replay; foreachBatch is at-least-once and batch IDs aren't permanent business/API idempotency.[U6]
- **Snowflake** supports warehouse reconciliation, but stream offsets aren't durable submission/receipt/uncertainty ledgers.[U7]
- **BigQuery /AWS** process usage while agreement identities/windows/allowances/API outcomes remain application-owned.[U3][U8][U9]
- **Shared gate**: reconcile raw usage, billable/submitted/accepted quantities, invoices and settlements separately. Internal cost chargeback isn't customer billing.

## 🎯 Customer and architect Q&A

### Q1: How does this differ from internal FinOps?

Cost allocation identifies cloud consumption owners; commercial billing applies agreement units, included allowances and subscription terms. Preserve business event IDs, server-trusted tenant/agreement mappings, units/time/contract versions. Browser customer IDs or cloud bills cannot authorize customer charges.

### Q2: Why two Gold views plus an operational ledger?

Bronze keeps raw usage/dedup evidence; silver validates events/tenants/units/time. Analytics Gold is recomputable; billable Gold freezes contracts/windows for candidate quantities. A submission ledger/outbox records payload versions/scopes/attempts/unknowns/receipts. Report reruns never automatically resend external usage; LLMs explain, not decide allowances or charges.

### Q3: Why not send each request to Microsoft Marketplace?

One event per resource/dimension/calendar hour requires hourly aggregation. Event-age24h and current/past24h plan-validity are independent gates. Publishers compute overage against term/included quantities. Accepted means recorded for further billing, not invoiced/paid. A second same-hour event isn't a delta correction; do not silently relabel old usage with a new timestamp.[U1][U2]

### Q4: What changed in AWS integration assumptions?

Current docs require new SaaS account/license identities for Concurrent Agreements, not copied legacy customer/product identity. License-based integrations must not dual-submit legacy ProductCode for the same customer/hour, which can duplicate billing. Event age must be below24h, and previous-month usage has an earlier next-month06:00UTC cutoff. The old blanket six-hour event-window assumption is not current.[U3]

### Q5: Is AWS HTTP200 or a Stripe event sufficient?

No. Inspect AWS per-record Results/UnprocessedRecords; an out-of-window record can invalidate a batch. Preserve original business identity/payload while resolving errors/uncertainty. Stripe here means v2 synchronous validation/asynchronous processing, rolling24h identifier uniqueness, past35days/up-to5min future. Accepted events aren't updated summaries, invoices or settlement, and other versions have different contracts.[U3][U4]

### Q6: Why doesn't stream exactly-once imply one charge?

Engine checkpoints/transactions cover participating state/sinks, not an arbitrary HTTP call accepted before its receipt is lost. ForeachBatch is at-least-once; Snowflake offset commits don't atomically post Marketplace usage. Use durable business-scope identities, submission states, same-payload retries and provider reconciliation; preserve uncertain status rather than inventing new usage.[U6][U7][U9]

### Q7: How choose platforms and compare PoCs?

Reuse the estate: Fabric operations BI, Databricks replay engineering, Snowflake warehouse controls, BigQuery continuous processing, AWS Flink/Marketplace integration. Match synthetic events/duplicates/late data/plan changes/month boundaries/allowances/fractions/partial results/lost receipts. Include pipelines/history/ledger/outbox/workers/operations/review. The100-million monthly-event crossover is synthetic, not cloud rates.

## 🧭 Architecture, decision tree and sequence

Silver feeds recomputable analytics and contract-frozen billable Gold. Submission ledgers/outboxes isolate API side effects; accepted records, invoices and settlements reconcile independently.

```mermaid
flowchart TD
 A[SaaS usage billing] --> B[Contract/units/term/allowance/agreement]
 B --> C{Existing usage estate?}
 C -->|Fabric| F[RTI/Gold/BI]
 C -->|Databricks| D[Streaming Gold/replay]
 C -->|Snowflake| S[Streams/SQL controls]
 C -->|BigQuery| G[Continuous processing/Gold]
 C -->|AWS| W[Flink/S3 usage engineering]
 F --> L[Independent ledger/outbox/provider worker]
 D --> L
 S --> L
 G --> L
 W --> L
 L --> H[Windows/per-record receipts/invoice controls]
```

```mermaid
flowchart LR
 E[Server usage] --> B[Bronze event identities]
 B --> S[Silver tenant/unit/time quality]
 S --> A[Recomputable analytics Gold]
 S --> G[Contract/window-frozen billable Gold]
 C[Agreement/allowance/term versions] --> G
 G --> L[Submission ledger/outbox]
 L --> W[Provider API worker]
 W --> R[Receipt/error/uncertain]
 R --> L
 L --> F[Accepted/invoice/settlement controls]
 A --> Q[Read-only explanations]
 F --> Q
```

```mermaid
sequenceDiagram
 participant E as Usage
 participant G as Billable Gold
 participant L as Ledger
 participant P as Provider
 participant F as Finance
 E->>G: Trusted event/tenant/unit/time
 G->>L: Frozen agreement/term/hour/quantity
 L->>P: Versioned identity/payload submission
 P-->>L: Per-record accepted/error or unknown outcome
 L->>L: Reconcile uncertainty; don't invent new usage
 L-->>F: Accepted records/source evidence
 F->>F: Invoice/settlement checked separately
 Note over E,F: Isolate analytics reruns from billing effects
```

![SaaS billing separates events, contracts, submissions and financial results](enterprise-data-ai-20261221/saas-billable-usage-submission-ledger/architecture.en.svg)

**Analytic counts, accepted metering, invoices and settlement differ; analytics reruns must not automatically resubmit usage.**

## 📊 Platform and architecture decision matrix

| Platform/path | Buyer | Not automatic | Extra operational components | TCO/acceptance |
| --- | --- | --- | --- | --- |
| Fabric [U5] | Microsoft RTI/BI | Alerts/queries aren't receipts | Contracts/ledger/outbox/workers | RTI/capacity/state/review |
| Databricks [U6] | Usage streams/replay | BatchID isn't permanent billing identity | Business-event/receipt coordination | Streaming/jobs/SQL/ledger ops |
| Snowflake [U7] | Warehouse controls | Offsets aren't submission ledgers | Persistent state/window workers | Warehouse/tasks/history/controls |
| BigQuery [U8] | GCP continuous usage | Export isn't atomic external billing | Agreements/allowances/state/workers | Slots/query/storage/ops services |
| AWS [U3][U9] | Flink/Marketplace teams | Checkpoint isn't billing finality | License/windows/per-record ledger | Flink/S3/ledger/workers/review |

Gold processing and external metering are separate choices; match event/contract/window/receipt semantics rather than engine slogans.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A shared usage analytics versus B dedicated metering coordination; million events/month, matched contracts/dedup/reconciliation. Not rates or customer bills.

`A = 1800 + volume × 45; B = 4800 + volume × 15`

| Million usage events/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 2,250 | 4,950 |
| 100 | 6,300 | 6,300 |
| 500 | 24,300 | 12,300 |

Synthetic metering-path crossover: **100** million usage events/month. Operational ledgers/outboxes/receipts included, not API throughput/billing accuracy/financial returns.

PoC targets, not submissions: duplicates/late data/agreement changes/allowances/month end/fractions/per-record results/uncertainty/invoices/settlement.


## 🛠️ Presales and production checklist

- [ ] Separate internal cost allocation from customer contracts
- [ ] Trust server tenant/agreement/term/units mappings
- [ ] Version raw/analytics/billable Gold independently
- [ ] Durable identities/ledger/outbox isolate replay
- [ ] Check API-specific event/plan/month-end windows
- [ ] Preserve fractions; never dual-submit legacy/license usage
- [ ] Reconcile accepted/errors/unprocessed/uncertain per record
- [ ] Separate invoices/settlement; LLMs only explain

### Daily capability radar (verified vs unverified)

Verified this shift: Microsoft's Dec17 docs distinguish plan and event24h windows; current AWS agreement identity/24h event age/month-end06:00UTC differ from old six-hour assumptions; Stripe v2 synchronous validation/asynchronous processing and24h uniqueness are scoped. No same-day launch or actual API calls.[U1][U3][U4]

### Sources / 来源

- **[U1] [Microsoft Marketplace metering API](https://learn.microsoft.com/en-us/partner-center/marketplace-offers/marketplace-metering-service-apis)** — Dec17 docs: one event/resource/dimension/hour, usage24h window and separate plan-history24h validity. Accepted means recorded for further billing.; accessed 2026-12-22.
- **[U2] [Marketplace metering FAQ](https://learn.microsoft.com/en-us/partner-center/marketplace-offers/marketplace-metering-service-apis-faq)** — Publisher computes overage against subscription term/included quantity; plan changes/cancellation and reporting windows require explicit handling.; accessed 2026-12-22.
- **[U3] [AWS BatchMeterUsage](https://docs.aws.amazon.com/marketplace/latest/APIReference/API_marketplace-metering_BatchMeterUsage.html)** — Current docs: new SaaS integrations use account/license identity,24h event age plus month-end06:00UTC cutoff, per-record Results/UnprocessedRecords; no legacy+license dual submission.; accessed 2026-12-22.
- **[U4] [Stripe v2 meter event](https://docs.stripe.com/api/v2/billing/meter-events/create)** — Synchronous validation/asynchronous processing, identifier uniqueness rolling24h, past35days/up to5min future; not all API versions/products share this contract.; accessed 2026-12-22.
- **[U5] [Fabric Real-Time Intelligence](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/overview)** — Event ingestion/analysis/alerting components, not external billing acceptance, contract eligibility or financial finality.; accessed 2026-12-22.
- **[U6] [Databricks foreachBatch](https://docs.databricks.com/aws/en/structured-streaming/foreach)** — At-least-once writes by default; batch deduplication doesn't automatically cover an external billing API or business event replay.; accessed 2026-12-22.
- **[U7] [Snowflake streams](https://docs.snowflake.com/en/user-guide/streams-intro)** — Stream stores an offset, returns net change set, advances through committed DML consumption; not a durable external submission ledger.; accessed 2026-12-22.
- **[U8] [BigQuery continuous queries](https://docs.cloud.google.com/bigquery/docs/continuous-queries-introduction)** — Continuous processing/export destinations, source/write-mode requirements; external side-effect and agreement semantics remain application-owned.; accessed 2026-12-22.
- **[U9] [Managed Flink fault tolerance](https://docs.aws.amazon.com/managed-flink/latest/java/how-fault.html)** — Checkpoint/snapshot/restore processing semantics; do not extend an engine guarantee to arbitrary Marketplace HTTP submissions.; accessed 2026-12-22.

> Enterprise usage-billing design with synthetic budgets/workflows; no usage submissions, real subscriptions/invoices or financial transactions. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
