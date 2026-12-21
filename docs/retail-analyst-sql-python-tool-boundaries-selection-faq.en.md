# Retail analyst-agent FAQ: separate SQL access, Python execution and report-delivery rights

> [中文](retail-analyst-sql-python-tool-boundaries-selection-faq.md) · [H5](enterprise-data-ai-20261221/retail-analyst-sql-python-tool-boundaries/workbench.en.html) · [7-Card](enterprise-data-ai-20261221/retail-analyst-sql-python-tool-boundaries/cards.en.html)
> Synthetic read-only analysis/runtime design; no cloud code, real uploads, sandbox configuration/probing, agent creation or business writes. Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric** GA Data Agents provide governed read-only queries, not automatic notebook/workflow execution; external Python workers need separate contracts. [X1][X2]
- **Databricks** Dec 17 Genie code GA still needs workspace entitlement and read-only UC rights. [X3][X4]
- **Snowflake** Python versus full coding tools, restricted SQL, mounts/approvals and pending sandbox defaults differ. [X5]
- **GCP** Data Studio Pro interpreter is Preview; API analysis options, SDK language and source/job rights are separate. [X6–X8]
- **AWS** Classic no longer accepts new signups; assess AgentCore network/role/session scope, not old interpreter specifications. [X9–X11]
- **Shared gate**: query approved minimal data first, then execute with explicit input, code, dependency and output evidence—not charts as correctness proof.

## 🎯 Customer and architect Q&A

### Q1: Why separate SQL and Python for business analysis?

For margin drivers, cohorts and promotion what-ifs, SQL first aggregates under approved tenants, periods, currencies and cancellation/refund definitions. Python computes/visualizes explicit inputs, not default full-member exports. Preserve complete/truncated/sample status. Read-only analysis doesn't activate discounts or orders; owners review assumptions and conclusions.

### Q2: Is Fabric Data Agent a general Python executor?

No such promise follows from its current read-only query scope. Platform notebooks/Eventhouse workflows aren't automatically agent actions. A custom orchestrator can pass approved query results to a separately governed worker, whose identity, network, dependencies, limits and outputs require their own authorization. The native agent's read-only label doesn't cover that additional application. [X1][X2]

### Q3: Why can Genie code GA still be unavailable to consumers?

Workspace access is required; consumer/SQL entitlement alone isn't sufficient. Code doesn't grant permissions and UC access remains read-only. Interactive and scheduled execution confirmations differ, so scheduled purposes need explicit approval. Serverless sandbox compute is also a separate meter. GA, entitlements, data rights and billing aren't interchangeable. [X3][X4]

### Q4: Does Snowflake provide only one Python sandbox capability?

Single Python and full coding toolsets differ and are mutually exclusive. The Python path uses restricted SQL to read prior SQL-tool results, not direct table queries or DDL/DML. Mounted workspace files can outlive a sandbox. Pending default-sandbox changes depend on parameters/call surfaces; owner-rights invocations can remove code tools with warnings. Inspect actual configuration and execution, not plain-model answers presented as completed computations. [X5]

### Q5: How do Google's SDK, API analysis and UI differ?

A Python SDK is a client language, not proof of remote Python execution. Verify analysis options, locations, sources and receipts. Agent rights, BigQuery jobs and data reads are separate. Data Studio Pro Code Interpreter is Preview, needs enablement and supports listed libraries; Looker row limits don't become blanket BigQuery limits. Truncated inputs aren't complete business populations. [X6–X8]

### Q6: Should new AWS solutions follow only legacy Agents tutorials?

No. Current Classic docs restrict new signups while existing customers continue; assess AgentCore/current support for new designs. Managed code sessions have execution roles and network modes. Sandbox mode can still use S3; Public/VPC paths differ. Bound sources, roles, files, sessions and observability rather than assuming no egress or inherited database access. [X9–X11]

### Q7: What should acceptance and total cost include?

Match approved questions/data, truncation/missingness, dependencies/code/parameters, identities/networks/regions, SQL controls and actual Python executions. Verify warnings/timeouts/partial outputs and persistent-artifact audiences. Exit zero/model self-checks aren't owner approval. Native versus independent-worker coordination crosses 500 analyses/month synthetically; query, sandbox, tokens, storage, Pro/entitlements and operations need separate quotes. No accuracy/runtime benchmark ran.

## 🧭 Architecture, decision tree and sequence

Enforce source authorization before computation; separately govern approved inputs, sandbox/network/mount scope, native tool types, execution and artifact delivery.

```mermaid
flowchart TD
 A[Retail what-if/chart] --> B[Rights/metrics/input completeness]
 B --> C{Python needed?}
 C -->|No| Q[Governed query answer]
 C -->|Yes| T{Approved runtime?}
 T -->|Fabric composition| F[Read-only agent+worker]
 T -->|Databricks| D[Genie GA/workspace entitlement]
 T -->|Snowflake| S[Python versus full tools]
 T -->|GCP| G[API options/Pro Preview]
 T -->|AWS| W[AgentCore roles/networks/sessions]
 F --> V[Matched input/execution/output review]
 D --> V
 S --> V
 G --> V
 W --> V
 Q --> V
```

```mermaid
flowchart LR
 U[Approved question] --> I[Trusted purpose/tenant/identity]
 I --> Q[Scoped SQL/retrieval]
 G[Gold semantics/watermarks] --> Q
 Q --> C[Minimal typed complete input]
 C --> P[Approved Python runtime]
 L[Dependencies/code/parameters] --> P
 N[Role/network/files/time/cost policy] --> P
 P --> E[Execution/partial/warning evidence]
 E --> R[Scoped artifact]
 R --> O[Owner review]
 A[Audience/retention/persistence] --> R
 O --> X[Separately authorized business actions]
```

```mermaid
sequenceDiagram
 participant U as Analyst
 participant Q as Query tool
 participant P as Python runtime
 participant E as Evidence
 participant O as Owner
 U->>Q: Approved question/effective identity
 Q-->>P: Scoped input/schema/watermark/completeness
 P->>P: Authorized libraries/code/parameters
 P-->>E: Actual result or explicit failure
 E-->>O: Code/data/output scope and assumptions
 O->>O: Review business meaning
 Note over Q,O: Runtime availability isn't extra source/action rights
```

![Retail analysis: governed SQL inputs, Python runtime and report rights](enterprise-data-ai-20261221/retail-analyst-sql-python-tool-boundaries/architecture.en.svg)

**Read-only SQL, isolated code, no additional permissions and shareable outputs are different guarantees; exit zero isn't business correctness.**

## 📊 Platform and architecture decision matrix

| Platform/path | Team | Code/identity boundary | Engineering/operations | TCO/checks |
| --- | --- | --- | --- | --- |
| Fabric [X1][X2] | Governed questions/apps | Native read-only, not general worker | Separate worker/data/network/output contract | Capacity/query/worker/governance |
| Databricks [X3][X4] | Workspace analysts | Genie GA/read-only UC/entitlements | Caller scope/confirmation/execution evidence | Sandbox/query/model/licensing |
| Snowflake [X5] | Warehouse agents | Python/full tools/SQL/stages differ | Configuration/approval/call context/warnings | Warehouse/sandbox/model/storage |
| GCP [X6–X8] | BQ/API or Pro UI | API options/UI Preview/libraries differ | IAM/location/completeness/Python receipts | Query/runtime/Pro/model/storage |
| AWS [X9–X11] | Custom enterprise agents | Classic availability/AgentCore modes | Current product/roles/S3/sessions/outputs | Runtime/model/transfer/retention/ops |

Compare specific analyst runtimes/composition, not SQL assistants, Python client SDKs and full coding agents as identical products.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A native restricted-analysis coordination versus B independent-worker coordination, analyses/month with matched inputs/dependencies/networks/outputs/review. Native query/runtime/model/entitlement rates are unquoted extras.

`A = 3000 + volume × 30; B = 15000 + volume × 6`

| Approved analyses/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 6,000 | 15,600 |
| 500 | 18,000 | 18,000 |
| 2,000 | 63,000 | 27,000 |

Synthetic analysis coordination crossover: **500** approved analysis runs/month. 500 runs is governance arithmetic, not Python speed, forecast accuracy or cheapest-cloud proof.

Matched approved inputs, metrics/completeness, dependencies, identity/network and actual code receipts, warnings/timeouts/partial failures, artifact rights and owner review. No runtime tests executed here.


## 🛠️ Presales and production checklist

- [ ] Fix business semantics/identities/approved data
- [ ] Carry schema/watermark/completeness/truncation
- [ ] Verify tools/maturity/entitlements separately
- [ ] SDK language isn't execution proof
- [ ] Bound roles/networks/dependencies/files/costs
- [ ] Keep actual code/parameters/warnings/status
- [ ] Govern persistent artifacts by audience/retention
- [ ] Separate read analysis from business approval/writes

### Daily capability radar (verified vs unverified)

Recent breakthrough: Dec 17 Genie code GA isn't consumer entitlement; current Cortex single/full tools and pending defaults differ; Classic restricts new signups, so verify AgentCore/current paths; Pro UI interpreter remains Preview. No Dec 22 launch, security certification or cloud analysis benchmark claimed. [X3][X4][X5][X6][X9]

### Sources / 来源

- **[X1] [Fabric data agent capability and governance](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — GA governed read-only queries; not an implicit notebook/job/write-workflow trigger. Individual examples, runtime and governance features have separate Preview status.; accessed 2026-12-22.
- **[X2] [Fabric NL2SQL runtime scope](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-sql-sources)** — Standard read-only SQL capabilities versus Preview templates/datetime improvements; source permissions and selected schema constrain query tools.; accessed 2026-12-22.
- **[X3] [Genie One code execution](https://learn.microsoft.com/en-us/azure/databricks/genie-one/code-execution)** — Runs as caller with read-only UC access; workspace entitlement required, not consumer/SQL-only. Sandbox compute billed separately; scheduled-use behavior differs.; accessed 2026-12-22.
- **[X4] [Databricks December releases](https://learn.microsoft.com/en-us/azure/databricks/release-notes/product/2026/december)** — Dec17 Genie One code execution GA doesn't make every neighboring feature/entitlement generally available.; accessed 2026-12-22.
- **[X5] [Cortex Agent code execution tool](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents-code-execution-tool)** — Python code_execution versus full code_toolset_all are exclusive; restricted SQL/session scope, workspace persistence, approvals and pending default-sandbox behavior differ by configuration/call surface.; accessed 2026-12-22.
- **[X6] [Data Studio Conversational Analytics Code Interpreter](https://docs.cloud.google.com/data-studio/conversational-analytics-code-interpreter)** — Preview/Pro/admin enablement, supported libraries and Looker-specific row limits; not arbitrary local Python or a blanket BigQuery limit.; accessed 2026-12-22.
- **[X7] [Conversational Analytics API SDK](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/build-agent-sdk)** — Source/context/location configuration and explicit Python-analysis options differ from merely using a Python client SDK.; accessed 2026-12-22.
- **[X8] [BigQuery data-agent source access](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/connect-bigquery)** — Data-agent rights, BigQuery job rights and dataset/table/graph reads are separate; external compute doesn't automatically inherit source authorization.; accessed 2026-12-22.
- **[X9] [Bedrock Agents Classic code interpretation](https://docs.aws.amazon.com/bedrock/latest/userguide/agents-code-interpretation.html)** — Current notice: Agents Classic isn't accepting new signups; existing customers continue. Don't design new accounts solely from legacy code-interpreter tutorials.; accessed 2026-12-22.
- **[X10] [AgentCore Code Interpreter](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/code-interpreter-tool.html)** — Managed code sessions/runtimes, file handling, execution duration and observability; not automatic correctness or data-source permissions.; accessed 2026-12-22.
- **[X11] [AgentCore resource/network configuration](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/code-interpreter-resource-management.html)** — System/custom resources, execution roles and Sandbox/S3 versus Public/VPC modes differ. Sandbox isn't a universal no-egress statement.; accessed 2026-12-22.

> Enterprise analysis and defensive runtime design, public sources/synthetic budgets; no code execution, sandbox testing, real uploads, cloud configuration or business actions. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
