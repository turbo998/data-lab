# SaaS embedded analytics FAQ: why can isolated customer data still compete for the same compute?

> [中文](saas-embedded-analytics-workload-isolation-selection-faq.md) · [H5](enterprise-data-ai-20261222/saas-embedded-analytics-workload-isolation/workbench.en.html) · [7-Card](enterprise-data-ai-20261222/saas-embedded-analytics-workload-isolation/cards.en.html)
> Architecture/synthetic budgets only; no tokens, RLS/roles/capacities/warehouses/reservations/WLM changes, customer traffic or P95 tests. Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Data, compute and chargeback are separate axes**: RLS/workspaces control visibility, pools/schedulers control resources and tags assign costs. [P1–P7]
- **Choose A for an eligible shared governed pool with trusted admission**, or B for tier-isolated resources justified by SLO/recovery/control requirements, retaining data permissions.
- **Workspace-per-tenant is not capacity-per-tenant**; clusters do not automatically fix one bad query or guarantee tenant P95. [P1][P3][P4]
- **Queues/rejections are explicit states**, not empty data or zero money; unbounded retries amplify load and bills.
- **Native maxima/autoscaling are not universal hard SLAs**; baseline, borrowing, admission caps and timeouts differ.
- **This model has no nonnegative cost intersection**: A=4000+30N, B=7000+60N, so B costs more at every modeled N≥0. Justify isolation with evidence, not invented savings.

## 🎯 Customer and architect Q&A

### Q1: Why can noisy neighbors remain after RLS?

RLS controls rows, not reserved tenant CPU/memory/queues. Separate workspaces/models isolate objects/configuration but can share capacity; warehouses/reservations can host multiple workloads. [P1][P2][P4][P5] Verify identity/scope, compute pools, admission, failure domains and cost ownership separately rather than declaring every axis isolated from two tenant boxes.

### Q2: When share and when isolate critical tiers?

Approve per-tier scope/peaks/query complexity/queue/recovery/SLO and test the shared pool with authorized traffic. Shared admission and workload routing can improve utilization; critical boundaries may justify separate/tiered pools. Both retain identical data/metric controls. Dedicated pools can still cold-start, hit their own caps or depend on shared sources/model services, so they do not prove zero queues or justify cross-tenant caches/privileged identities.

### Q3: Does Fabric interactive mean a user clicked a button?

Not necessarily. Actual operation categories/chains apply; most Warehouse/SQL-endpoint work is background with exceptions. [P1][P7] Smoothing evaluates consumption, not response time or tenant reservations. Capacities can delay/reject new operations, with in-flight behavior differing. Enabled on-demand categories run outside the shared provisioned limit and bill separately. [P1] Use actual request chains/Capacity Metrics to identify consumers, not workspace counts. No capacities/billing settings were changed.

### Q4: Do Databricks/Snowflake clusters fix every slow query?

Separate queue wait, single-query execution and downstream/model time. Databricks serverless IWM differs from classic/pro settings; spilling and concurrency need different remedies, and warehouse-timeout changes can restart compute. [P3] Snowflake multi-cluster targets concurrency, while query shape/size/QAS need separate checks. New multi-cluster creation can enable QAS by default unlike converting an existing warehouse, so count actual configurations rather than clusters alone. [P4] None is a measured project result.

### Q5: Are BQ/Redshift maxima hard per-tenant limits?

No field-name inference. BQ regional project/folder/org assignments support authorized runtime overrides; one project per tenant is not mandatory. Baseline/autoscaling/borrowed idle slots differ, project max-slots is approximate and concurrency caps gate admission without canceling running work. [P5] Provisioned Redshift Auto WLM uses priorities/roles/groups/labels and eligible scaling, not data permissions or guaranteed tenant P95. [P6] Trusted gateways map approved tiers to pools, never arbitrary caller-selected priority.

### Q6: What must gateways/caches/failures do?

Map tenant/role/policy revisions to approved scopes and pools; bound concurrency/queues/time/cost/retries. Reject unknown mappings rather than widening default access. Cache keys preserve audiences/parameters/metric revisions/watermarks. Record stage and true end-to-end timings; summed stage P95s are not end-to-end P95. Distinguish busy/rejected/cancelled/timeout/partial from no business data, never success-shaped zero. Validate cancellation/retry/idempotency through supported APIs. No production gateway or load test was implemented.

### Q7: Why not invent a tenant-count savings threshold?

Under fixed synthetic A=4000+30N and B=7000+60N, isolation has higher fixed/marginal costs and no nonnegative intersection. At N=100, modeled costs are 7000 and 13000, not SKU quotes. Failed shared SLOs make A ineligible despite price; unmeasured isolation value does not justify invented revenue/risk benefits. Include licenses/compute/storage/refresh/history/AI/gateways/HA/recovery/monitoring/chargeback/on-call. Real quotes/mix/utilization may change the model, not justify fabricated crossing coordinates.

## 🧭 Architecture, decision tree and sequence

Trusted gateways separate identity/data scope, admission/compute routing and chargeback. Every pool still validates permissions, coverage, cache scope and failures.

```mermaid
flowchart TD
 A[SaaS embedded analytics] --> B[Approve tenant data tiers SLO recovery]
 B --> C[Separate data compute cost axes]
 C --> D{Shared pool passes approved peaks?}
 D -->|Yes| E[Governed shared pool with admission]
 D -->|No or required boundary| F[Tier-isolated pools and qualified baseline]
 E --> G[Test allows denials queues execution failures]
 F --> G
 G --> H{Data/SLO hard gates pass?}
 H -->|No| I[Explicit ineligible/limited service; no broader access]
 H -->|Yes| J[Compare full TCO and business value]
 J --> K[Monitor actual routing watermarks bills]
```

```mermaid
flowchart LR
 U[Tenant request and authenticated identity] --> G[Trusted SaaS gateway]
 G --> D[Approved data/role/policy scope]
 G --> A[Admission queue timeout retry and cost budget]
 A --> S[Shared governed compute pool]
 A --> T[Tier-isolated compute pools]
 D --> S
 D --> T
 S --> R[Result coverage and scoped cache]
 T --> R
 R --> O[Bounded embedded BI/agent response]
 S --> M[Queue execution and chargeback telemetry]
 T --> M
 M --> V[Per-tier observed SLO and cost review]
```

```mermaid
sequenceDiagram
 participant U as Tenant user
 participant G as Trusted gateway
 participant P as Qualified compute pool
 participant R as Result gate
 U->>G: Analytical request with authenticated identity
 G->>G: Resolve scope tier pool budget
 alt Admission unavailable or mapping invalid
 G-->>U: Explicit queue/rejection/unavailable state
 else Qualified admission
 G->>P: Scoped query with approved routing
 P-->>R: Execution state and coverage
 R->>R: Check policy revision watermark completeness
 R-->>U: Qualified result or explicit failure/partial state
 end
 Note over G,P: Labels and separate pools never replace data authorization
 Note over U,R: No tokens, roles, compute settings or tenant traffic changed
```

![Multi-tenant analytics: data, compute and bills](enterprise-data-ai-20261222/saas-embedded-analytics-workload-isolation/architecture.en.svg)

**Data isolation is not compute reservation; tags are not authorization; scaling maxima are not tenant SLAs; rejection is not zero data.**

## 📊 Platform and architecture decision matrix

| Platform path | Customer fit | Compute/queue contract | Data/routing boundary | TCO/PoC focus |
| --- | --- | --- | --- | --- |
| Fabric/Embedded [P1][P2][P7] | Power BI/Fabric SaaS analytics | Capacity/operation chains/smoothing/throttling; on-demand separate | RLS/OLS/workspaces/embed identities differ from capacity | Licenses/capacity/overage/on-demand/admission/recovery; queues possible |
| Databricks SQL [P3] | UC/SQL products with dynamic work | Serverless IWM versus classic/pro; spilling versus concurrency | Warehouse routing does not replace caller/UC row-column access | Warehouse/clusters/queues/AI/gateway; timeout/cold-warm tests |
| Snowflake [P4] | SQL SaaS with workload routing | Multi-cluster concurrency; query shape/size/QAS separate | Warehouse is not tenant authorization or whole-app SLO | Active clusters/QAS/cache/queries/on-call all counted |
| BigQuery [P5] | Regional reservations/authorized runtime routing | Baseline/autoscale/idle/assignments/project caps differ | Authorized overrides; approximate project slots; data scope separate | Baseline/autoscale/idle dependence/AI/admission; borrowing not guaranteed |
| Redshift Auto WLM [P6] | Provisioned SQL SaaS workloads | Dynamic concurrency/memory/priorities/scaling/rules | Roles/groups/labels route work, not data isolation; other modes differ | Clusters/scaling/queues/gateway/recovery; no native tenant-P95 proof |

Compare data/compute/chargeback separately; capacities/warehouses/reservations/queues and their maxima are not equivalent permission/SLA units.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month; N matched tenants at fixed queries/AI/peaks/SLO/rights/freshness/recovery. A governed shared, B tier-isolated. B costs more throughout this fixed model; actual quotes may differ.

`A = 4000 + volume × 30; B = 7000 + volume × 60`

| Eligible matched active tenants/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 4,300 | 7,600 |
| 100 | 7,000 | 13,000 |
| 500 | 19,000 | 37,000 |

No nonnegative synthetic intersection: **No nonnegative intersection** matched active SaaS tenants/month. A=4000+30N and B=7000+60N imply B>A for N≥0. Justify isolation with qualified evidence, not fabricated price crossings.

No embed tokens/roles/RLS/capacities/warehouses/reservations/WLM or customer traffic. No measured P95/isolation/queues/native scaling/real bills.


## 🛠️ Presales and production checklist

- [ ] Separate data/compute/cost axes and owners
- [ ] Never broaden identity/scope/cache audiences for routing
- [ ] Qualify actual operation/warehouse/reservation/WLM modes
- [ ] Bound admission/concurrency/queues/time/retries/cost
- [ ] Diagnose query shape versus concurrency/coverage/model time
- [ ] Busy/rejected/timeout/partial are not successful empty/zero
- [ ] Test matched tier peaks, allows/denials and full end-to-end SLOs
- [ ] Price actual defaults/add-ons and never force an intersection

### Daily capability radar (verified vs unverified)

Current Fabric guidance separates enabled on-demand categories from provisioned limits. BQ supports authorized runtime reservation overrides and approximate project caps. [P1][P5] Snowflake distinguishes default QAS on new multi-cluster creation from converting existing warehouses. [P4] No scaling or load test reproduced these behaviors here.

### Sources / 来源

- **[P1] [Fabric capacity throttling and smoothing](https://learn.microsoft.com/en-us/fabric/enterprise/throttling)** — Throttling is capacity-scoped with delay/rejection states, carryforward and operation chains. On-demand categories operate outside the provisioned limit and bill separately. No native timing/performance figures are adopted as our measurements.; accessed 2026-12-23.
- **[P2] [Power BI embedded data-security choices](https://learn.microsoft.com/en-us/power-bi/developer/embedded/embedded-row-level-security)** — RLS/OLS and workspace isolation are data-access patterns. App-owns-data embed identity differs from simply assigning service roles; none establishes separate compute capacity by itself.; accessed 2026-12-23.
- **[P3] [Databricks SQL warehouse scheduling](https://docs.databricks.com/aws/en/compute/sql-warehouse/warehouse-behavior)** — Serverless IWM, queuing and classic/pro cluster settings differ. Query complexity/spilling and concurrency need different remedies. Warehouse timeout updates can restart the warehouse.; accessed 2026-12-23.
- **[P4] [Snowflake multi-cluster warehouses](https://docs.snowflake.com/en/user-guide/warehouses-multicluster)** — More clusters target concurrency, not automatically a slow individual query. New multi-cluster creation can enable Query Acceleration by default, unlike converting an existing warehouse; inspect actual settings/costs.; accessed 2026-12-23.
- **[P5] [BigQuery reservations and project caps](https://docs.cloud.google.com/bigquery/docs/reservations-workload-management)** — Regional baseline/autoscaling/idle sharing, default assignments and authorized runtime overrides differ. Project max slots is approximate; concurrency caps affect admission, not cancellation of running work.; accessed 2026-12-23.
- **[P6] [Redshift automatic WLM](https://docs.aws.amazon.com/redshift/latest/dg/automatic-wlm.html)** — Provisioned-cluster WLM manages concurrency/memory and queue priorities/groups/roles, with eligible concurrency scaling. Query group labels are workload routing, not data-access permissions or guaranteed tenant latency.; accessed 2026-12-23.
- **[P7] [Fabric warehouse-specific throttling](https://learn.microsoft.com/en-us/fabric/data-warehouse/compute-capacity-smoothing-throttling)** — Warehouse/SQL endpoint operation categories differ from a user's intuitive interactive action; most are background, with specific exceptions. In-flight operations and newly admitted requests behave differently.; accessed 2026-12-23.

> SaaS resource/access/cost architecture, not identity configuration, isolation testing, customer traffic, a model benchmark or service certification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
