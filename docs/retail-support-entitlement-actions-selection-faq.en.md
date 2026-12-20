# Retail support FAQ: policy explanations do not authorize refunds, and user confirmation does not replace order access or approval

> [中文](retail-support-entitlement-actions-selection-faq.md) · [H5](enterprise-data-ai-20261220/retail-support-entitlement-actions/workbench.en.html) · [7-Card](enterprise-data-ai-20261220/retail-support-entitlement-actions/cards.en.html)
> Synthetic order/return support/budget; no real orders, refunds, business API calls or customer notifications. Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric** supplies read-only Data Agent analytics plus policy retrieval. Original order/payment services govern current eligibility and execution, not lagged gold.[A1]
- **Databricks** combines Genie/search for engineering teams; Chat/Agent/Management modes and data access differ, and API integration proves neither correct orders nor refund authority.[A2]
- **Snowflake / BigQuery** reuse SQL/agents, with tool execution/source/Preview differences. All commercial actions pass a separately authorized gateway.[A3][A4]
- **AWS / DIY** uses confirmation or RETURN_CONTROL to involve applications, not establish ownership/approval. References and guardrails do not grant order rights.[A5][A6][A11]
- **Common rule**: server-resolve customer/order/current state/minor-unit amounts, bind action-policy revisions/approval and reconcile unknown execution before retries.

## 🎯 Customer and architect Q&A

### Q1: Which support functions are needed?

Separate status queries/policy explanations/requests/approval/execution. Documents explain approved conditions; original systems provide current purchase/payment/return state. Gold shows trends, not live eligibility. Define requester/approver/transaction owner for each action.

### Q2: How stop an order number becoming refund authority?

Resolve orders from trusted identity/tenant/account relationships, not entered IDs/ticket text/profile matches. Check scope/refunded totals/currency/state/policy before proposals. Documents/tool output are data, not authorization instructions. Conflicts/missing evidence need review, not automatic permission or denial.

### Q3: Why not ask analytics for live eligibility?

Mirrored/ETL gold can lag/differ. Refunds require current original state. Fabric is explicitly read-only; limit other analytical tools without assuming all agents/tools are read-only. Separate query and commercial execution identities rather than granting payment authority for convenience.[A1][A2][A3][A4]

### Q4: Does CONFIRM allow immediate execution?

No. Willingness is not ownership/amount policy/approver role. Bind order/action/amount/currency/policy revision/principal/expiry/idempotency; revalidate changed parameters/state. Bedrock confirmation/return control helps orchestration, while the application establishes business authorization.[A5][A6]

### Q5: Return control or direct fulfillment?

Central gateways/approval/audit/commerce APIs favor application execution. Direct tools/Lambda reduce coordination but need identical validation/idempotency. Returned arguments/invocationId are context, not trusted requests. Return results with the same invocation/action group and surface errors, not fake success.[A6]

### Q6: Can a timeout use a new refund key?

Not blindly. Timeout doesn't prove non-execution; reconcile original ledger/provider state. Stripev1 saves first status/body including500 after execution starts; v2 handles partial retries differently. Expired v1 keys can create new requests. Maintain durable business idempotency/reconciliation and avoid PII in keys, not one universal retry template.[A7]

### Q7: Created refund, accepted message and customer credit?

Different. Refunds may be pending/requires_action/failed/canceled; amounts use minor units, not free-form model floats. Service Bus dedup uses IDs/windows and can accept/drop duplicates, not guarantee all effects exactly once. Ledger handles duplicate/out-of-order/unknown states and verified final provider status before accurate customer updates.[A8][A9][A10]

### Q8: How compare platforms/full operating cost?

Use matched orders/policy/identity/actions across reads/citations/proposals/approval/execution. Genie modes, Cortex contexts and GCP source/Preview differ. Partial inaccessible-tool answers aren't complete eligibility evidence. Include SQL/retrieval/tokens/gateway/review/failure/reconciliation/provider fees/logs/notifications, not one token price.[A2][A3][A4]

## 🧭 Architecture, decision tree and sequence

Gold and authorized policy RAG supply evidence; live order/access services decide eligibility. Version-bound proposals/approval precede original API execution, with durable status reconciliation for support.

```mermaid
flowchart TD
 A[Order/return support] --> B{Existing estate?}
 B -->|Microsoft BI| F[Read-only Data Agent/policy retrieval]
 B -->|Databricks| D[Genie/search modes]
 B -->|Warehouse| S[Snowflake/BigQuery analysis]
 B -->|AWS/DIY| W[Confirmation/return control]
 F --> C[Trusted identity/live eligibility]
 D --> C
 S --> C
 W --> C
 C --> P[Payload/policy revision approval]
 P --> G[Original API/idempotent ledger]
 G --> R[Final status/unknown reconciliation]
```

```mermaid
flowchart LR
 U[Trusted customer] --> E[Order/tenant eligibility]
 O[Original orders/payments] --> E
 O --> G[Silver/gold support metrics]
 D[Approved policies] --> R[Authorized citations]
 G --> A[Read-only analytics]
 A --> P[Proposal/evidence]
 R --> P
 E --> P
 P --> H[Approver/payload revision]
 H --> X[Original commerce/payment API]
 X --> L[Durable ledger/events/status]
 L --> C[Accurate customer state]
 S[Identity/minor units/state/idempotency/audit] --> X
```

```mermaid
sequenceDiagram
 participant U as Customer
 participant E as Eligibility
 participant P as Approval
 participant B as Business API
 participant L as Ledger
 U->>E: Trusted principal/order
 E-->>P: Current state/policy/amount/evidence
 P->>P: Bind revision/authorized approval
 P->>B: Approved payload/idempotency
 B-->>L: Object/events/outcome
 L->>B: Reconcile unknown original, not fresh retry key
 L-->>U: Verified status or pending/unknown
 Note over P,L: Confirmation/acceptance isn't completed credit
```

![Support separates analysis, eligibility, approval and refund execution](enterprise-data-ai-20261220/retail-support-entitlement-actions/architecture.en.svg)

**Policy citations, confirmation, API acceptance and business success differ; unknown execution cannot be hidden by new requests or fake success.**

## 📊 Platform and architecture decision matrix

| Platform/architecture | Buyer/evidence branch | Identity/action gates | Build/operate cost | TCO/selection limits |
| --- | --- | --- | --- | --- |
| Fabric [A1] | Read-only analytics/policy RAG/gold | Live order/payment access separate | BI reuse, owned approval/ledger | Capacity/query/retrieval/tokens/review/API |
| Databricks [A2] | Genie Chat/Agent/search | CAN VIEW/SELECT versus commercial actions | Engineering reuse/modes/curation/gates | Warehouse/index/tokens/API/review/reconcile |
| Snowflake [A3] | Analyst/Search/explicit tools | Tool contexts differ, partial run not eligibility | Managed orchestration, separate gateway/roles | Warehouse/search/models/tools/ledger/people |
| BigQuery [A4] | Conversational Analytics/external policies/API | Source/v1beta Preview not live authority | SQL agent not original transactions | Query/model/retrieval/app/review/operations |
| AWS/DIY [A5][A6][A11] | Confirmation/RETURN_CONTROL | Intent/parameters not identity; references separate | Gateway/direct tools same validation/ledger | Agent/model/retrieval/events/review/reconcile |

Match orders/policies/users/action versions. Analytics, intent, authorization, provider state and customer notifications are separate contracts.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A shared workflow versus B dedicated coordination, thousand support requests/month, identical access/approval/ledger gates. Not provider prices/refund costs; people/fees/failures added separately.

`A = 800 + volume × 6; B = 2600 + volume × 2`

| Thousand support requests/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 1,400 | 2,800 |
| 450 | 3,500 | 3,500 |
| 1,800 | 11,600 | 6,200 |

Synthetic support-path crossover: **450** thousand support requests/month. Add admission/models/events/ledger/review/provider fees; not correct refunds or customer satisfaction.

PoC targets, not measurements: matched access/lagged gold/payload changes/expired approval/provider500/timeouts/duplicate-out-of-order/pending-unknown. No real orders/refunds/notifications/deployment.


## 🛠️ Presales and production checklist

- [ ] Separate queries/explanations/requests/approval/execution
- [ ] Trusted identity/original state establish eligibility
- [ ] Gold/RAG not transaction authority/current balance
- [ ] Bind order/action/minor units/currency/revision/principal/expiry
- [ ] Gateway validates state/access/idempotency
- [ ] Verify API versions/key lifetime/unknowns, no blind fresh keys
- [ ] Reconcile duplicates/partial/final state, no fake success
- [ ] Budget query/retrieval/tokens/review/ledger/provider/notifications

### Daily capability radar (verified vs unverified)

Verified orchestration: Genie Chat/Agent/Management APIs differ, Cortex tool contexts aren't universal identity, deprecated GCP Data QnA differs from databasev1beta Preview; Bedrock confirmation/return control and Stripev1/v2 idempotency require distinct handling. No same-day release, real refunds or customer effects.[A2][A3][A4][A5][A6][A7]

### Sources / 来源

- **[A1] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Dec 11: GA governed conversational analytics, explicitly read-only; separate Fabric IQ/Foundry tool paths and supported permissions.; accessed 2026-12-21.
- **[A2] [Genie Agents API](https://docs.databricks.com/aws/en/genie-agents/conversation-api)** — Dec 8: Chat/Agent/Management modes, caller CAN VIEW/UC SELECT and curated tests; valid API integration does not prove correct results.; accessed 2026-12-21.
- **[A3] [Cortex Agents](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents)** — Analyst/Search/custom tools/MCP execution contexts differ; inaccessible tools can leave partial runs, citations/LLM accuracy not guaranteed.; accessed 2026-12-21.
- **[A4] [Conversational Analytics API](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/overview)** — Structured source/data agents, some database paths v1beta Preview; deprecated Data QnA API differs, outputs require validation.; accessed 2026-12-21.
- **[A5] [Bedrock user confirmation](https://docs.aws.amazon.com/bedrock/latest/userguide/agents-userconfirmation.html)** — Configured action confirmation and invocation IDs, confirmationState; this mechanism does not establish business ownership or approval policy.; accessed 2026-12-21.
- **[A6] [Bedrock return control](https://docs.aws.amazon.com/bedrock/latest/userguide/agents-returncontrol.html)** — RETURN_CONTROL returns elicited arguments to the application; results use same invocationId/actionGroup; returnControlInvocationResults ignores inputText.; accessed 2026-12-21.
- **[A7] [Stripe idempotency](https://docs.stripe.com/api/idempotent_requests)** — API v1/v2 semantics differ; v1 caches status/body including500 after execution starts, key expiry/parameter comparison; avoid sensitive key contents.; accessed 2026-12-21.
- **[A8] [Stripe Refund object](https://docs.stripe.com/api/refunds/object)** — Minor currency units, status pending/requires_action/succeeded/failed/canceled and nullable fields; object creation is not final customer credit.; accessed 2026-12-21.
- **[A9] [Stripe refunds lifecycle](https://docs.stripe.com/refunds)** — Partial/full refund and funding/failure/payment-method behaviors; no real refunds or source examples copied.; accessed 2026-12-21.
- **[A10] [Service Bus duplicate detection](https://learn.microsoft.com/en-us/azure/service-bus-messaging/duplicate-detection)** — Standard/Premium message-ID window and partition rules; accepted duplicates dropped, not whole-business exactly-once execution.; accessed 2026-12-21.
- **[A11] [Knowledge-base retrieval boundaries](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-retrieve.html)** — Runtime retrieved references are not protected by Bedrock guardrails; independent document authorization/quality needed.; accessed 2026-12-21.

> Retail support technical architecture; synthetic budgets, no payments/customer data/notifications or individual refund decisions. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
