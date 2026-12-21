# Customer analytics streaming FAQ: acceptance, partial output, terminal status and approved delivery differ

> [中文](saas-data-agent-stream-recovery-selection-faq.md) · [H5](enterprise-data-ai-20261221/saas-data-agent-stream-recovery/workbench.en.html) · [7-Card](enterprise-data-ai-20261221/saas-data-agent-stream-recovery/cards.en.html)
> Synthetic recovery design/offline JSON events; no HTTP/SSE/gRPC, tokens, agents/queries, cloud disconnects/cancellation or customer data. Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Application states first**: progress/HTTP200 isn't a complete answer. Preserve unknown, partial, failed/incomplete and approved delivery.
- **Fabric/Foundry composition** query tools and response execution are different APIs; streaming doesn't change rights. [R1][R2]
- **Databricks** Beta full snapshots replace by index; terminal output is authoritative. Recover accepted IDs with GET, not blind POST. [R3]
- **Snowflake** typed SSE/JSON/error/done and GA thread-backed background runs differ. [R4]
- **GCP/AWS** typed text/data/charts, Preview A2A capabilities and content-type/runtime schemas need separate adapters. [R5–R7]
- **Shared gate**: bind actors/tenants/IDs, source completeness/watermarks, cancellation evidence, liability and minimal diagnostics.

## 🎯 Customer and architect Q&A

### Q1: Why isn't typing progress business completion?

Sources/tools/controls/rights can still be unresolved. Separate drafts/progress from final outputs and explicitly show errors, partial/incomplete/stale results rather than zero/default-success substitutions. Approved audiences and business scope remain final delivery gates.

### Q2: How avoid mixing Microsoft components?

A Fabric data-query component can feed an independent app/orchestrator; it isn't thereby a Foundry Responses endpoint. Foundry agents define behavior, conversations store history and responses execute. Use the actual SDK/version/event/status/IDs; management/query/MCP rights remain separate. This comparison doesn't assert one streaming contract for every Fabric channel. [R1][R2]

### Q3: Why not append every Genie message update?

Added/updated/done item events carry full snapshots. Appending duplicates old paragraphs/tables; terminal output replaces previews authoritatively. Save created response/conversation IDs. Disconnect doesn't cancel work; use GET after acceptance. Pre-creation gateway errors can leave acceptance uncertain. Completed, failed and incomplete differ, including failed responses inside HTTP200. [R3]

### Q4: Can Cortex use the same event names?

No. It has typed SSE/non-stream JSON, and post-start errors can retain HTTP200 with error/partial/done events. Aggregated response content isn't automatically error-free. Current GA background runs require threads/native run recovery, not a new run for each reconnect. Preserve warnings/source completeness rather than approving any natural-language output. [R4]

### Q5: Why separate GCP/AWS adapters?

Google messages can contain text/data/charts, while Preview A2A advertises capabilities and status/artifact updates—not just string tokens. AgentCore response handling depends on content type/runtime schema and SDK/direct-HTTPS auth paths. Sessions preserve context, not a general business deduplication promise. Use provider schemas and official clients rather than this demo everywhere. [R5–R7]

### Q6: What does the local reference cover?

The [sealed fixture/result](enterprise-data-ai-20261221/saas-data-agent-stream-recovery/stream-evidence.json) declares HTTP200 yet ends failed with no final-text availability. genie-response-events.cjs handles a declared Genie JSON subset: snapshot replacement, terminal authority, identical replay, conflicting/out-of-order/crossed-ID rejection, GET-required partial state and unknown empty observations. It implements no HTTP/SSE framing/auth/persistence/API/cancellation, and final text never authorizes business delivery.

### Q7: How plan retry, cancellation, retention and costs?

Distinguish definite pre-accept rejection, accepted work, uncertain acceptance, retryable terminal errors and business recomputation. Follow native IDs/contracts and owner policy, not blind POSTs. Disconnect/cancel requests don't confirm cloud termination or release liabilities. Govern saved responses/current rights/as-of/costs separately and minimize logs rather than storing credentials/private tool payloads.

### Q8: What makes the PoC/TCO comparable?

Match payloads/identities/data/tools/results and measure progress-to-terminal-to-approved-delivery with failures/recovery/replays/state retention. Distributed versus response-broker coordination crosses 700 thousand checks/month synthetically, not token/query/GET prices or measured latency. Quote native usage, in-flight work, duplicate execution, history and operations separately.

## 🧭 Architecture, decision tree and sequence

Adapters preserve native identity/IDs/events/errors while mapping application states; business delivery still checks current rights, completeness and watermarks.

```mermaid
flowchart TD
 A[Customer question] --> B[Trusted scope/identity]
 B --> C[Native adapter/IDs]
 C --> D{Acceptance?}
 D -->|Unknown| U[Reconcile/no blind POST]
 D -->|Accepted| P[Buffer progress/snapshots]
 P --> T{Terminal?}
 T -->|Missing/disconnected| G[Authorized native-ID recovery]
 T -->|Failed/incomplete| F[Visible failure/partial]
 T -->|Completed| V[Authority/completeness/rights/as-of]
 V --> O[Approved final]
 G --> T
```

```mermaid
flowchart LR
 U[Authorized client] --> B[Trusted request broker]
 B --> A[Native adapter]
 A --> P[Provider execution]
 P --> S[Preview buffer]
 P --> I[Accepted native IDs]
 P --> T[Terminal output/errors/warnings]
 I --> R[Authorized existing-response recovery]
 R --> T
 S --> G[Business gate]
 T --> G
 V[Current rights/controls/as-of] --> G
 G --> U
 I --> L[State/retention/liability ledger]
 T --> L
```

```mermaid
sequenceDiagram
 participant U as Client
 participant B as Broker
 participant P as Provider
 participant S as Reducer
 participant G as Delivery
 U->>B: Approved scoped question
 B->>P: New request under native contract
 P-->>S: IDs/progress/snapshots
 Note over B,S: Save IDs before stream completion
 B->>P: Recover existing response when allowed
 P-->>S: Authoritative output or error
 S->>G: Explicit status/content/source evidence
 G-->>U: Approved final or visible failure
 Note over S,G: Terminal text isn't business approval
```

![Long analytics responses: acceptance, partials, terminal states and recovery](enterprise-data-ai-20261221/saas-data-agent-stream-recovery/architecture.en.svg)

**Stream closure/done/HTTP200 isn't business success; uncertain acceptance, in-flight work and partials aren't zero-cost failures or final answers.**

## 📊 Platform and architecture decision matrix

| Platform/path | Buyer | Transport/state boundary | Engineering/operations | TCO/checks |
| --- | --- | --- | --- | --- |
| Fabric/Foundry [R1][R2] | Composed portals | Query tools versus orchestrator responses | SDK/version/history/business gate | Queries/models/state/retention |
| Databricks [R3] | Genie API Beta | Snapshots/terminal/HTTP200 failure | Index replacement/IDs/GET/uncertainty | Chat/query/recovery/duplicates |
| Snowflake [R4] | Cortex apps | Typed SSE/JSON/threaded background | Errors/partials/run IDs/rights | Warehouse/model/background/state |
| GCP [R5][R6] | CA/API/A2A | Typed outputs/Preview capabilities | Artifacts/protocol/citations/context | API/query/structures/state |
| AWS [R7] | AgentCore apps | Content types/SDK/sessions differ | Framing/app schema/identity/retry scope | Runtime/model/in-flight/state |

Unified application states don't mean one wire schema or certified provider interoperability.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A distributed streaming coordination versus B response-state broker, thousand matched checks/month. Native rates/latency/interoperability unmeasured.

`A = 4500 + volume × 24; B = 18500 + volume × 4`

| Thousand response-state checks/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 6,900 | 18,900 |
| 700 | 21,300 | 21,300 |
| 3,000 | 76,500 | 30,500 |

Synthetic response coordination crossover: **700** thousand matched response-state checks/month. 700 thousand checks is governance arithmetic, not faster responses, lower failures or one universal client.

Match identities/questions/data/tool scopes; cover snapshots/replays/order, HTTP200 failures, missing terminal/unknown acceptance, recovery/cancel and saved output rights. Offline events only here.


## 🛠️ Presales and production checklist

- [ ] Version each provider SDK/content type/schema
- [ ] Persist accepted IDs with tenants/actors
- [ ] Apply snapshot/delta semantics correctly
- [ ] Keep completed/failed/incomplete/unknown distinct
- [ ] Recover existing work, not timeout-as-rejection
- [ ] Check final sources/rights/as-of independently
- [ ] Keep liabilities until terminal cancellation evidence
- [ ] Minimize logs/retention/private payload exposure

### Daily capability radar (verified vs unverified)

Current evidence: Genie Beta snapshots/GET/HTTP200 failures; Cortex GA background with threads; Preview Google A2A; AgentCore content-type/runtime schemas. No same-day launch, SDK interoperability tests or actual cloud execution. [R3][R4][R6][R7]

### Sources / 来源

- **[R1] [Fabric Data Agent component scope](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Governed data-query component can participate in external orchestration; this study doesn't assert its query endpoint is the same API as Foundry Responses.; accessed 2026-12-22.
- **[R2] [Foundry agents, conversations and responses](https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/runtime-components)** — Separate persisted configuration/history and response execution; streaming/background change delivery, not identity or business approval.; accessed 2026-12-22.
- **[R3] [Genie One API stream/recovery contract](https://learn.microsoft.com/en-us/azure/databricks/genie-one/api)** — Beta; replace full message snapshots by output_index, authoritative terminal output, failed/incomplete versus HTTP200, GET recovery with accepted IDs and uncertain pre-creation errors.; accessed 2026-12-22.
- **[R4] [Cortex Agents Run API](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents-run)** — SSE or JSON, typed events, partial/error/done semantics; durable background GA requires threads and has native run recovery, not a generic new POST.; accessed 2026-12-22.
- **[R5] [Conversational Analytics stream architecture](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/key-concepts)** — Responses can interleave text/data/charts and stateful/stateless context; don't flatten every message into final answer text.; accessed 2026-12-22.
- **[R6] [Conversational Analytics A2A](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/orchestrate-agents-a2a)** — Preview; inspect agent-card streaming/protocol capabilities and typed status/artifact updates separately from core chat transport.; accessed 2026-12-22.
- **[R7] [Invoke AgentCore Runtime](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-invoke-agent.html)** — Content-type-dependent streaming/JSON and runtime sessions; application payload and SDK framing aren't Genie events or an automatic business idempotency guarantee.; accessed 2026-12-22.

> Enterprise streaming design/offline provider subset; no networking/auth/framing tests, cloud queries/models/cancellation or configuration. Not an API/model performance benchmark. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
