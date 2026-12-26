# SaaS embedded questions FAQ: read-only Data Agents do not imply parent tools, tenant identity or ticket authority

> [中文](saas-data-agent-tool-boundaries-selection-faq.md) · [H5](enterprise-data-ai-20261226/saas-data-agent-tool-boundaries/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/saas-data-agent-tool-boundaries/cards.en.html)
> Tenant analytics/action-separation architecture and synthetic budgets. No users/tokens/customers, native Agents/SQL/MCP/tools/tickets or permission runs. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Bind trusted purpose, tenant and current reader.** App auth, sources, management, models/tools and ticket approval differ.
- **Read-only children do not make parents read-only.** Tickets/notifications/refunds/exports require independent authority. [T1–T7]
- **Fabric principal support is scoped to ALM.** It does not prove arbitrary non-ALM query support. [T1][T2]
- **Five management/read/execution contracts differ.** Genie modes, Analyst SQL, BQ roles/Quick RLS and database permissions need tests.
- **Denials/unknown do not widen roles.** Scope/cache/history/source errors HOLD; approved action targets/payloads and receipts remain separate.

## 🎯 Customer and architect Q&A

### Q1: What trust chain handles 'retention fell; create a ticket'?

Trusted app auth binds tenant/current reader/scope/purpose; prompts/pages/documents cannot self-grant tenants or tools. Query services return approved metric/source/as-of/coverage evidence. Parents explain; tickets separately check tenant/target/fields/recipients/minimization, actor authority, approval/idempotency/audit/receipt. Separate publishers/ETL/readers/models/children/actions. Cache/history bind tenants/readers/scopes/source/policy versions. Read-only SQL/children do not make exports/logs/writes read-only. No tokens/tickets were processed.

### Q2: Can one principal/wrapper cover every native entry?

No. Fabric requesting-user/source-read/readonly/language/region/consumer and ALM-only service-principal support differ; publication grants no data. [T1][T2] Genie Chat/Agent files/MCP, UC/context/trusted and consumers differ. [T3] Analyst returns SQL/text/suggestions with API callers/query execution/source SELECT separate. [T4] BQ author/user/source/knowledge/log roles/caller/publish differ; Quick datasets/modes/RLS and open SQL DB permissions are distinct. [T5–T7] LLM checks/prompts/retries/HITL are not independent data boundaries. Do not assume common principal/OBO/managed-identity support; missing evidence HOLD.

### Q3: How test isolation, errors and action costs?

Approved cases qualify entry/auth/tenant/readers/sources/current rights/results, tenant mismatch/denial/expiry/unknown, cache/history contexts, missing coverage, unexpected tools, params/regions/languages. Errors do not retry broad/unfiltered or owner caches. Reads and approved/repeated actions/receipts differ. No native identity/isolation/quality/P95 tests ran. Synthetic A18000+22N/B28000+2N cross at500 thousand units and USD29000, not rates/ROI. Include query/BI/AI/SDK/gateway/cache/log/governance/review/actions/overlap; customer approval remains required.

## 🧭 Architecture, decision tree and sequence

Trusted auth/tenant → read-only query → current evidence → parent review → separate action approval/target → receipt.

```mermaid
flowchart TD
 A[Trusted tenant/auth] --> R[Current reader/scope]
 R --> Q[Readonly query/evidence]
 Q --> V{Rights/source/coverage clear?}
 V -->|No| H[HOLD no broad fallback]
 V -->|Yes| P[Parent review]
 P --> D{Independent action authority?}
 D -->|No| E[Explain only]
 D -->|Yes| T[Approved target/payload/receipt]
```

```mermaid
flowchart LR
 A[App auth/tenant] --> R[Reader]
 R --> Q[Readonly Data Agent]
 S[Approved source/metric] --> Q
 Q --> E[Current evidence]
 E --> P[Parent review]
 I[Separate action identity/approval] -.-> P
 P --> T[Scoped ticket tool]
 T --> L[Actual receipt/audit]
 C[Tenant/cache/history/policy] -.-> E
```

```mermaid
sequenceDiagram
 participant U as App user
 participant Q as Reader
 participant P as Parent
 participant T as Tool
 U->>Q: Trusted tenant/current reader
 Q-->>P: Evidence or denial/HOLD
 P-->>U: Explain/request approval
 U->>P: Independent approval
 P->>T: Approved target/payload
 T-->>P: Actual receipt
 Note over U,T: No real tool calls; child read-only is not parent authority
```

![SaaS questions: separate readers and parent actions](enterprise-data-ai-20261226/saas-data-agent-tool-boundaries/architecture.en.svg)

**App auth/tenants, management/publishers/readers, models/children/parent tools, caches/exports, ticket authority and receipts differ.**

## 📊 Platform and architecture decision matrix

| Composition | Read entry | Management/consumer | Tools/limits | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [T1][T2] | Current user/readonly | ALM scope/publication | Parent actions separate | Entry/reader/region | CU/query/AI/controls |
| Databricks [T3] | UC/Genie mode | Context/consumer | Files/MCP qualification | Identity/scope/tools | Query/AI/ops |
| Snowflake [T4] | Analyst/SQL execute | API/source SELECT | Parent not automatically readonly | Readers/results/target | Query/AI/gateway |
| Google [T5] | Caller/source | Owner/User/logs/knowledge | Publish not data grants | Roles/consumer/cache | Query/AI/logs |
| AWS/Open [T6][T7] | RLS/DB permissions | Datasets/app reader | Prompts not boundaries | Tenants/tools/errors | BI/models/guards |

Not auth/isolation/quality/price rankings. Actual entries/management identities need qualification; no universal principal support.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month, N thousand tenant units. A18000+22N/B28000+2N cross at500/29000, not rates/ROI.

`A = 18000 + volume × 22; B = 28000 + volume × 2`

| Thousand tenant-support units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 20,200 | 28,200 |
| 500 | 29,000 | 29,000 |
| 1,000 | 40,000 | 30,000 |

Synthetic tenant-support crossover: **500** thousand tenant-support units. 500 is not isolation/quality/rights/latency/rate proof.

No tenants/tokens/Agents/SQL/MCP/actions. Identity/isolation/quality/regions/quotes need PoCs.


## 🛠️ Presales and production checklist

- [ ] Trusted auth/tenant/purpose
- [ ] Managers/publishers/readers/actions
- [ ] Current sources/metrics/policies
- [ ] Actual consumers/regions/languages
- [ ] Cache/history/exports/log scope
- [ ] Denials/unknown/no broad fallback
- [ ] Readonly versus action approval
- [ ] Targets/payloads/idempotency
- [ ] Actual receipts/audit/retention
- [ ] Quotes/no native certification

### Daily capability radar (verified vs unverified)

Fresh Fabric users/ALM principal limits, Genie modes/files/MCP, Cortex execution, BQ roles/Quick RLS and SQL tutorial boundaries. [T1–T7] No native identity/tools invoked.

### Sources / 来源

- **[T1] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Freshcurrentuser/readonly/sourceRead/Purview/consumerintegration/history/English/region;childreadonlynotallparenttools.; accessed 2026-12-27.
- **[T2] [Fabric Data Agent ALM](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-source-control)** — FreshPreview/SPNALMonlynototherfeatures/publishedconsumer/workspace/stages;noquerySPN assumption.; accessed 2026-12-27.
- **[T3] [Genie agents](https://docs.databricks.com/aws/en/genie-agents/concepts)** — FreshChatstructuredvsAgentfilesMCP/UC/context/trusted/evalonly/modes/consumers;toolscopeandactualidentitymustqualify.; accessed 2026-12-27.
- **[T4] [Cortex Analyst API](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst/rest-api)** — FreshSQL/text/suggestions/APIcaller/queryexecution/sourceSELECTseparate;notallorchestratorsreadonly.; accessed 2026-12-27.
- **[T5] [BigQuery Data Agents](https://docs.cloud.google.com/bigquery/docs/create-data-agents)** — FreshCreator/Owner/Editor/Viewer/User/source/knowledge/log/currentcaller/billing;publishnotdatagrant.; accessed 2026-12-27.
- **[T6] [Quick Topics](https://docs.aws.amazon.com/quick/latest/userguide/topics-how-it-works.html)** — Freshdataset/owner-viewer/RLS/modes/relationships;notappwriteauthority.; accessed 2026-12-27.
- **[T7] [SQL Agent tutorial](https://docs.langchain.com/oss/python/langchain/sql-agent)** — FreshgeneratedSQL/minimumdatabasepermissions/check/retry/HITL examples;LLMcheckerreadonlypromptnotsufficientboundary.; accessed 2026-12-27.

> SaaS Data/AI/BI, app/identity and tenant/ticket owners. Public/synthetic; no tokens/customers. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
