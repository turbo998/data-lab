# Customer-facing SaaS Data Agent APIs: separate user delegation, backend identities, tools and stored-content access

> [中文](saas-data-agent-api-identity-contracts-selection-faq.md) · [H5](enterprise-data-ai-20261221/saas-data-agent-api-identity-contracts/workbench.en.html) · [7-Card](enterprise-data-ai-20261221/saas-data-agent-api-identity-contracts/cards.en.html)
> Synthetic integration design; no app/token/IAM/gateway/agent/MCP changes or customer cloud calls. Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Identity first**: supported user delegation and scoped automation identities have different rights; prompt tenant labels aren't authentication.
- **Fabric** product GA doesn't make SP query GA: current SP Preview has source/managed-identity limitations. [A1][A8]
- **Databricks** Genie One API Beta uses actual U2M/M2M callers; saved history doesn't rerun/recheck source access. [A2]
- **Snowflake/GCP** active roles and tool/job/data permissions remain separate. [A3][A4]
- **AWS/Foundry composition** inbound/runtime/gateway and outbound tool identities differ; shared authentication isn't user-context passthrough. [A5–A7]
- **Shared gate**: bind trusted tenants/users, actual actors, sources, conversations/responses and artifact audiences before delivery.

## 🎯 Customer and architect Q&A

### Q1: What changes when an internal agent enters a customer portal?

Authenticate real users/tenants/purposes in a trusted backend, select supported delegated/scoped-service modes and retain least-privilege source controls. Request fields and model instructions aren't principals. Never place shared credentials in browsers or equate a broad service identity with every customer's scope. Management, queries, MCP, exports and stored content need separate authorization.

### Q2: Does Fabric SP support imply every identity/source works?

No. Current published query SP authentication is Preview with tenant/workspace/source requirements; sharing the item isn't enough. Limitations exclude managed identities and SP paths attached to KQL sources. Use the endpoint's documented audience/roles, not arbitrary embed/MCP tokens. No credentials are acquired here. [A1][A8]

### Q3: Why separately authorize Genie history?

The API is Beta; U2M uses users, M2M uses the service principal with required data/warehouse access. Consumer query access isn't code-execution entitlement. Conversations belong to the caller, so multiplexed applications still need tenant/response bindings. Reading saved content doesn't requery or recheck source rights; govern its audience/retention independently rather than calling it a fresh result. [A2]

### Q4: Why aren't agent USAGE or project login sufficient?

Cortex uses actual primary/secondary roles; one primary-role label may not describe effective rights. Agent/warehouse/tools/sources differ, and unavailable tools can become warnings/partial answers. Google creation/chat/stateless, billing jobs and source reads are separate permissions. Explicitly identify production callers rather than assuming SDK language conveys user rights. [A3][A4]

### Q5: How avoid mixing Foundry/AWS component rules?

Foundry shared identities aren't individual user context; delegated/OBO/passthrough modes need specific downstream support/consent. Authenticated MCP tools also constrain Agent Service inbound authentication, unlike a generic API-key assumption. That doesn't remove Fabric-specific MI restrictions. AWS runtime/gateway inbound and target outbound identities also differ, and current CLI authorizers must be checked instead of old auto-JWT starter assumptions. [A1][A5–A7]

### Q6: Can successful HTTP calls be shown as answers immediately?

Acceptance, terminal execution, complete sources, current output rights and business correctness differ. Bind authorized native IDs to actors/tenants/source revisions and inspect status/warnings/completeness. Don't turn HTTP200/partial text into final success or blindly POST uncertain retries. History/downloads need separate audience checks. Use established auth libraries, not homemade token verification or credentials in logs.

### Q7: What should platform acceptance and total cost include?

Match customers/tenants/users, delegation/consent, regions, sources/tools, retention/revocation/recovery and actual actors/results. Distributed versus unified-broker coordination crosses 800 thousand authorized calls/month synthetically. Quote native API/model/query/identity/history/review/ops separately; UI access isn't production API permission.

## 🧭 Architecture, decision tree and sequence

Separate users, platform query actors, per-tool data rights and saved-content audiences. Shared services need tenant contracts, not prompt-based RLS.

```mermaid
flowchart TD
 A[Customer questions] --> B[Trusted user/tenant/purpose]
 B --> C{Supported identity?}
 C -->|User delegation| U[Approved OAuth/consent]
 C -->|Automation| S[Scoped service actor]
 U --> P[Endpoint audience/entitlements]
 S --> P
 P --> T[Per-tool/source rights]
 T --> R[Terminal/warnings/watermarks]
 R --> H[History/artifact audience/retention]
 H --> O[Current authorized delivery]
```

```mermaid
flowchart LR
 U[Authenticated customer] --> B[Trusted tenant broker]
 B --> D[Supported delegation]
 B --> S[Scoped service identity]
 D --> A[Agent query API]
 S --> A
 A --> T[Authorized tools]
 P[Source/data rights] --> T
 T --> R[Actual terminal result]
 A --> C[Conversation/response IDs]
 C --> H[Tenant/owner/retention binding]
 R --> O[Current delivery gate]
 H --> O
 O --> U
 M[Separate management/MCP/export authority] --> B
```

```mermaid
sequenceDiagram
 participant U as Customer
 participant B as Broker
 participant A as Agent
 participant T as Tools/sources
 participant H as History/output
 U->>B: Authenticated tenant/purpose
 B->>A: Supported scoped identity
 A->>T: Actual execution context
 T-->>A: Data or explicit warnings
 A-->>B: IDs/status/evidence
 B->>H: Tenant/owner/output binding
 H-->>U: Current authorized delivery
 Note over A,H: Saved retrieval isn't source reauthorization
```

![Customer portal: users, brokers, agents, sources and stored outputs](enterprise-data-ai-20261221/saas-data-agent-api-identity-contracts/architecture.en.svg)

**Read-only, agent access, login and HTTP200 aren't tenant-data authorization; saved content isn't a freshly revalidated query.**

## 📊 Platform and architecture decision matrix

| Platform/path | Buyer | Identity/data boundary | Engineering/operations | TCO/checks |
| --- | --- | --- | --- | --- |
| Fabric [A1][A8] | Published agents | SP Preview/MI-KQL restrictions | Tenant/workspace/source/audience/role | Capacity/query/identity/integration |
| Databricks [A2] | Genie portals | Beta/U2M-M2M/saved content | Entitlements/data/warehouses/tenant histories | Chat/query/history/consent/ops |
| Snowflake [A3] | Cortex apps | Active roles/tool/source rights | Roles/warnings/output scopes | Warehouse/model/identity/logs |
| GCP [A4] | BQ/API apps | Agent/chat/job/data scopes | Actual callers/projects/fields/history | API/query/identity/storage/governance |
| AWS [A5][A6] | AgentCore composition | Inbound/outbound scopes differ | Authorizers/trusted users/target IAM | Runtime/model/tools/identity/ops |

Foundry MCP [A7] is a separate orchestrator contract; its managed/user identities don't override other endpoints' support limits.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A distributed identity coordination versus B broker governance, thousand authorized calls/month. Native rates/auth interoperability unmeasured; not security/compliance certification.

`A = 4500 + volume × 18; B = 16500 + volume × 3`

| Thousand authorized calls/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 6,300 | 16,800 |
| 800 | 18,900 | 18,900 |
| 4,000 | 76,500 | 28,500 |

Synthetic identity coordination crossover: **800** thousand authorized agent calls/month. 800 thousand calls is governance arithmetic, not proven authentication, isolation or native API pricing.

Matched users/tenants/services/actual roles/source rights; validate delegation/consent, missing permissions, revocation, stored output delivery, statuses/warnings and retention. No real auth/API tests.


## 🛠️ Presales and production checklist

- [ ] Bind tenants/purposes in trusted backends
- [ ] Verify query/management/MCP/export scopes
- [ ] Check individual maturity/entitlement/source limits
- [ ] Service rights aren't end-user rights
- [ ] Record actual tool roles/source policies
- [ ] Govern history/artifact audiences separately
- [ ] HTTP200/partial/warnings aren't complete success
- [ ] Keep credentials out of browsers/logs; use official auth

### Daily capability radar (verified vs unverified)

Recent evidence: Fabric SP remains Preview/MI-KQL limited; Genie API Beta separates new queries from history; Dec 18 Foundry docs distinguish delegated/shared methods and inbound requirements; current AgentCore CLI isn't the old auto-auth starter. No same-day launch, real tenant authorization or vulnerability certification. [A1][A2][A6][A7]

### Sources / 来源

- **[A1] [Fabric Data Agent service-principal authentication](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-service-principal)** — Preview query identity, source/workspace access, endpoint audience; current limitations exclude managed identity and SPN agents attached to KQL sources.; accessed 2026-12-22.
- **[A2] [Genie One API](https://learn.microsoft.com/en-us/azure/databricks/genie-one/api)** — Beta, OAuth U2M/M2M, consumer entitlement for query API, caller-owned conversations and stored-history/source-recheck distinction.; accessed 2026-12-22.
- **[A3] [Cortex Agent authentication and active roles](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents-setup)** — Caller authentication, primary/secondary roles, agent/tool/source rights and inaccessible-tool warnings differ; no production role changes performed.; accessed 2026-12-22.
- **[A4] [BigQuery Conversational Analytics source permissions](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/connect-bigquery)** — Agent creation/chat/stateless, billing-project jobs and dataset/table/graph reads are separate authorization scopes.; accessed 2026-12-22.
- **[A5] [AgentCore inbound and outbound authentication](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-oauth.html)** — Runtime IAM/JWT, trusted user-identity delegation and downstream OAuth credentials are distinct; user-id labels aren't independent authentication.; accessed 2026-12-22.
- **[A6] [Current AgentCore gateway CLI auth example](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway-using-auth-ex-starter.html)** — Current CLI requires explicit authorizer selection for authenticated gateways, unlike old auto-JWT assumptions; target outbound auth is separate. No gateway created.; accessed 2026-12-22.
- **[A7] [Foundry MCP authentication](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/mcp-authentication)** — Shared/individual methods and user-context persistence differ; authenticated MCP tool calls require appropriate Entra-authenticated Agent Service requests, not a blanket API-key assumption.; accessed 2026-12-22.
- **[A8] [Fabric Data Agent capability scopes](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Product GA/read-only querying doesn't make every SPN/channel/source/governance feature GA or grant underlying data rights.; accessed 2026-12-22.

> Enterprise API/defensive identity architecture, public sources/static artifacts/synthetic budgets; no app registrations, tokens, role changes, authorization probes or cloud calls. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
