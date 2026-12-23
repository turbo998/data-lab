# Enterprise data-agent follow-up FAQ: conversation continuity is not access to earlier SQL results or a locked business scope

> [中文](enterprise-data-agent-followup-selection-faq.md) · [H5](enterprise-data-ai-20261223/enterprise-data-agent-followup/workbench.en.html) · [7-Card](enterprise-data-ai-20261223/enterprise-data-agent-followup/cards.en.html)
> Public native contracts and synthetic integration budgets. Guidance only: no conversation API, SQL, model or actual history; no accuracy, authorization or cross-cloud interoperability test. Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Separate three layers**: history helps interpret language; analysis scope defines metric/period/units/filters; result snapshot identifies data/version. One conversation_id represents none of these universally.
- **Choose A, one native entry plus explicit scope**, for a few apps and one governed platform. Current caller rights, generated queries and answer scope still require review.
- **Choose B, shared scope/orchestration**, for multiple apps/providers, adapting native history/job lifecycles rather than inventing a universal messages/session DTO. [H1–H7]
- **Respect native limits**: Cortex Analyst supports follow-ups but cannot access earlier SQL results to resolve a second-product reference. Use an approved entity/result reference or clarify. [H4]
- **Saved agent is not saved conversation**: BigQuery ConversationReference is stateful; DataAgentContext/InlineContext remain stateless at the API. Framework memory does not change that contract. [H6]

## 🎯 Customer and architect Q&A

### Q1: What must remain explicit when Q4 East-region net sales becomes what about Shanghai?

Propose a full analysis scope: metric/version, calendar/period, units/currency, allowed filters, source/result watermark and effective caller. Changing city must not silently remove Q4 or substitute gross order value. Show the interpretation and inspect generated SQL/DAX/KQL and publication scope. This is design guidance, not an NLP parser or measured proof that a model inherited fields.

### Q2: What do Fabric, Genie and Cortex Analyst actually retain?

Fabric documents cross-session history/clearance/retention while source queries keep permission/read-only contracts; history is not a database snapshot or one TTL across all APIs. [H1][H2] Genie Chat mode provides stateful follow-ups, separate from other runtime/management modes, with required agent/Unity Catalog rights. [H3] Cortex Analyst receives chronological messages; its main guide says full history is processed per request. SQL generation is not one universal state/execution API for all Cortex products. [H4][H5]

### Q3: Why can the second product in the last table require clarification?

Language history and actual query rows are different data. Cortex Analyst explicitly cannot inspect prior SQL results. [H4] An application retaining rows still needs stable result/entity identity, query scope, sort order, source revision, audience and current rights. Pagination, ties, refresh or user changes can alter a display position. Do not treat row position as a business key or an old result handle as new query authorization.

### Q4: Why not wrap BigQuery and AWS in one sessionId field?

BigQuery ConversationReference continues API-managed history; a saved-agent DataAgentContext remains stateless, as does InlineContext. Framework state is separate. [H6] The AWS evidence is specifically Bedrock KB RetrieveAndGenerate: server creates the first sessionId, reused for that conversation; managed knowledge bases currently require other operations. [H7] These are not interchangeable fields or universal AWS lakehouse/agent lifetimes.

### Q5: Should a thread automatically continue after identity, intent or source changes?

No thread is a permission token. A trusted backend resolves current identity/rights/scope; clarify ambiguity or rebuild scope/start a new conversation for changed intent. History is not authoritative business policy. Freshness requires actual source/result/cache contracts, not an inference from sessionId. Clearing history also does not certify deletion of independent logs, exports or derived copies.

### Q6: What should PoC and TCO establish beyond a chat demo?

Test city-only edits, explicit period changes, filter removal, same-name metrics, positional result references, user/rights changes, refreshed sources and cleared/restarted histories. Inspect interpretation, query scope, native state, result range and audit separately. Include history/token/query/retention/identity costs. Synthetic A=2000+300N and B=8600+80N intersect at 30 consuming apps, an engineering budget only—not native prices, context limits or orchestration efficacy.

## 🧭 Architecture, decision tree and sequence

Trusted identity and explicit analysis scope stay separate from chat history. Native adapters supply the correct history mode; reviewed queries yield versioned result references; scope/audience/freshness checks precede publication.

```mermaid
flowchart TD
 A[Enterprise data follow-up] --> B{One platform and few apps?}
 B -->|Yes| C[Native entry plus explicit analysis scope]
 B -->|Many entries/platforms| D[Shared scope with native adapters]
 C --> E[Correct history mode and current identity]
 D --> E
 E --> F{Follow-up scope and result reference clear?}
 F -->|No| G[Clarify/rebuild; no guessed defaults]
 F -->|Yes| H[Reviewed query and versioned result reference]
 H --> I[Publish with scope audience and watermark]
```

```mermaid
flowchart LR
 U[Authenticated follow-up] --> S[Explicit analysis-scope proposal]
 H[Native or application-owned history] --> A[Version-specific conversation adapter]
 S --> A
 C[Current identity and source permissions] --> Q[Reviewed read-only query path]
 A --> Q
 Q --> R[Native job and typed result reference]
 R --> V[Scope audience freshness and entity-reference review]
 V --> O[Answer with full scope and evidence]
 M[Metric and source versions] -.-> V
```

```mermaid
sequenceDiagram
 participant U as Business user
 participant B as Trusted application
 participant N as Native conversation API
 participant Q as Query/result path
 U->>B: Follow-up question
 B->>B: Resolve current identity and explicit scope proposal
 B->>N: Correct native history/context mode
 N-->>B: Query proposal or native response
 B->>Q: Approved read path under effective permissions
 Q-->>B: Versioned result and scope evidence
 B-->>U: Supported scoped answer or clarification
 Note over B,Q: History is not permission, a snapshot or a result-position key
```

![Follow-ups: separate history, business scope and result snapshots](enterprise-data-ai-20261223/enterprise-data-agent-followup/architecture.en.svg)

**Conversation ID, saved agent, framework state, historical text or an old result alone certifies neither current rights, scope, freshness nor result references.**

## 📊 Platform and architecture decision matrix

| Entry point | Customer fit | History/state contract | Engineering/governance | TCO/PoC to validate |
| --- | --- | --- | --- | --- |
| Fabric data agent [H1][H2] | OneLake/semantic-model estate | Native history/clearance differs from source rights | Check actual consumer entry, region and scope versions | Capacity/history/source compute/logs; no live PoC |
| Genie Chat mode API [H3] | Unity Catalog/native Chat apps | Stateful follow-ups; other modes/APIs differ | Separate caller/conversation/SQL result identities | SQL/API/history/adapters; thread is not certification |
| Cortex Analyst [H4][H5] | Semantic-view/SQL generation apps | Caller supplies history; prior result rows unavailable | Separate generated SQL and authorized result path | History/query compute/app result management |
| BigQuery Conversational Analytics [H6] | BigQuery plus ADK/apps | Conversation reference stateful; saved-agent context stateless | Framework state differs from API state | History/token/query/adapters; search-excerpt scope |
| AWS Bedrock KB path [H7] | Structured/document KB apps | This API server-creates sessionId; managed KB uses other ops | Not every AWS session; identity/scope separate | Inference/retrieval/query/history/audit |

These are specific verified entry points, not interchangeable agent APIs or complete vendor catalogs. Semantic models, conversations, jobs, results and permissions are different objects.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N consuming apps. A single-platform integration 2000+300N; B shared multi-entry orchestration 8600+80N. Both need explicit scope/current authorization; native inference/query/history prices are incomplete and no quality gain is assumed.

`A = 2000 + volume × 300; B = 8600 + volume × 80`

| Consuming applications | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 3 | 2,900 | 8,840 |
| 30 | 11,000 | 11,000 |
| 100 | 32,000 | 16,600 |

Synthetic integration-budget crossover: **30** consuming applications. 30 equates teaching budgets only; it is not context length, concurrency, native cost or a shared-layer mandate.

Public contracts, FAQs, diagrams and budget interactions only. No NLP scope parser, actual history/API/SQL/authorization or model-accuracy experiment. Local page acceptance cannot certify real follow-up inheritance.


## 🛠️ Presales and production checklist

- [ ] Separate history, analysis scope, native job and result snapshot
- [ ] Verify who owns history and what each turn supplies
- [ ] Record metric/period/units/filters and source versions
- [ ] Bind every turn to effective user and source rights
- [ ] Resolve result references through approved entity/result IDs
- [ ] Rebuild scope or clarify identity/intent/source changes
- [ ] Show full scope, watermark and exact/approx method
- [ ] Review native retention/clearance and independent derivatives
- [ ] PoC real follow-ups, not HTTP/session ID or fluent language

### Daily capability radar (verified vs unverified)

Current contracts verified: Genie separates stateful Chat from other modes; BigQuery saved-agent context can still be stateless; Cortex Analyst cannot inspect earlier SQL rows. [H3–H6] These are contract checks, not invented Dec 23 launches or customer deployment receipts. Continuation and business/result correctness remain separate.

### Sources / 来源

- **[H1] [Fabric data agent tenant settings](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-tenant-settings)** — Official page fetched. Describes cross-session history, up to28days if not cleared, regional handling and non-Fabric consumer boundaries. Not an API/session lifetime guarantee for every entry point.; accessed 2026-12-24.
- **[H2] [Fabric data agent concepts](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Official page fetched earlier this shift. Query generation, effective user permissions and read-only source access are distinct from conversation history and business-scope correctness.; accessed 2026-12-24.
- **[H3] [Genie Agents API](https://docs.databricks.com/aws/en/genie-agents/conversation-api)** — Official page fetched. Chat mode supports stateful history/follow-ups; mode/management APIs differ, and runtime access uses required agent and Unity Catalog permissions.; accessed 2026-12-24.
- **[H4] [Cortex Analyst multi-turn conversation](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst#label-analyst-multi-turn-conversation)** — Official main-page section fetched. Supply chronological messages; full history is processed per request. Analyst does not have access to results of earlier SQL queries for result-position references.; accessed 2026-12-24.
- **[H5] [Cortex Analyst REST API](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst/rest-api)** — Official page fetched. Generates SQL using semantic model/view and returns typed text/suggestions/sql blocks; the selected execution path and endpoint/SDK schema require separate validation.; accessed 2026-12-24.
- **[H6] [Conversational Analytics API state management](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/state-management)** — Official search excerpts verified; direct fetch failed. ConversationReference is stateful; DataAgentContext/InlineContext are stateless. Framework session state is not automatically API state.; accessed 2026-12-24.
- **[H7] [Bedrock RetrieveAndGenerate API](https://docs.aws.amazon.com/bedrock/latest/APIReference/API_agent-runtime_RetrieveAndGenerate.html)** — Official page fetched. Server generates first sessionId, reused for that conversation. Current API notes managed knowledge bases need other operations. This is a KB path, not a generic AWS lakehouse conversation API.; accessed 2026-12-24.

> Enterprise multi-turn data-app reference design. Public sources/synthetic budgets; AI-assisted synthesis requiring app/data/identity review, not a model benchmark, actual authorization or five-cloud interoperability proof. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
