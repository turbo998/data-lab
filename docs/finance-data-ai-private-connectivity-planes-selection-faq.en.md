# Financial Data+AI connectivity FAQ: inbound, outbound, identity and processing location are four different designs

> [中文](finance-data-ai-private-connectivity-planes-selection-faq.md) · [H5](enterprise-data-ai-20261221/finance-data-ai-private-connectivity-planes/workbench.en.html) · [7-Card](enterprise-data-ai-20261221/finance-data-ai-private-connectivity-planes/cards.en.html)
> Synthetic network design/budgets; no deployments, DNS/firewall changes, probing or actual financial-data access. Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric** workspace/tenant inbound and managed outbound have item/source/client constraints; private Data Agent sources don't imply all Copilot, semantic-model or deployment paths. [N1][N2]
- **Databricks** Azure gateway GA, region and plan support doesn't override higher-priority storage paths. [N3][N9]
- **Snowflake** DCP outbound public-host tunnels differ from CSP-native private endpoints despite no inbound listeners. [N4][N5]
- **BigQuery/AWS** service perimeters, API/session endpoints and data permissions are different layers. [N6][N7][N8]
- **Shared gate**: diagram frontend ingress, serverless egress, each identity and processing/log/output region; don't enable public access for a demo.

## 🎯 Customer and architect Q&A

### Q1: What does all-private mean to finance clients?

Define user/platform inbound, compute/source/model outbound, control metadata/admin versus content planes, and processing/log/output locations. Include DNS/proxies/regions/hybrid approvals. Private endpoints, no inbound ports and no public traffic differ; routing alone doesn't prove authorization/residency.

### Q2: How design identities and data flows?

Frontends authenticate users/purposes; orchestrators retain minimal scopes. Structured queries/retrieval use authorized user/service identities and source row/document controls. Model processing regions/retention are separate. Annotate each hop with route/DNS/identity/content/observability; apply rights to outputs/caches/exports. Network failures aren't empty success or unfiltered service-user fallbacks.

### Q3: Which Fabric private concepts differ?

Workspace inbound differs from tenant links; managed endpoints are workload-specific outbound. Current workspace paths exclude semantic models/deployment pipelines and have different metadata/admin scopes. Agents reach supported sources with explicit cross-workspace/token/region paths, while cross-region SQL and Copilot/Studio integrations have unsupported cases. Agent support isn't an end-to-end private Copilot promise. [N1][N2]

### Q4: Does the Databricks gateway capture all egress?

No. Premium/region support and routable VNet/on-prem paths apply. Specific Private Link rules and service endpoints precede gateways/default egress; Azure Storage traffic isn't overridden. Dec 15 GA and Dec 1 billing differ. Validate network connectivity configuration (NCC), regions, DNS, policies and source rights; a stable IP isn't a database identity. [N3][N9]

### Q5: Why might Snowflake DCP fail a strict private-only requirement?

The agent initiates outbound connections without inbound listeners, but current docs require public DCP hostnames and don't support connecting that agent via PrivateLink. CSP-native endpoints have different editions/prerequisites/topologies. Evaluate permitted egress/proxies/processing policy; include endpoint, data, agent operations and recovery costs. [N4][N5]

### Q6: How do GCP/AWS layers interact?

BigQuery VPC-SC restricts service ingress/egress independently of IAM; private-IP access is another layer. AWS endpoint policies don't replace identity/resource policies; Glue API access doesn't cover every Spark Connect, source, S3, KMS or output path. Review every authorized hop and test synthetic positive/negative scopes, not endpoint existence as complete protection. [N6][N7][N8]

### Q7: How evaluate without production probing?

This study only validates public sources/static artifacts. Authorized isolated PoCs need DNS, routes, identities, row/document scope, client, region, failure, revocation and log/output tests. Shared versus isolated network/identity coordination crosses 375 thousand checks/month synthetically; actual endpoint hours, bytes, queries, models, operations and recovery require separate quotes.

## 🧭 Architecture, decision tree and sequence

Separate enterprise ingress and serverless egress. Validate network, identity, region and scopes for every ERP/document/model hop; one private link doesn't unify control/data planes.

```mermaid
flowchart TD
 A[Finance ERP/document questions] --> B[Inbound/outbound/identity/location contracts]
 B --> C{Platform/approved topology?}
 C -->|Fabric| F[Tenant/workspace/managed endpoints/item matrix]
 C -->|Databricks| D[Serverless gateways/route priority]
 C -->|Snowflake| S[CSP endpoints versusDCP]
 C -->|GCP| G[Perimeters/IAM/private access]
 C -->|AWS| W[API/session/source-output endpoints]
 F --> V[Per-hopDNS/rights/regions/clients/logs]
 D --> V
 S --> V
 G --> V
 W --> V
 V --> H[Approved paths/explicit unsupported]
```

```mermaid
flowchart LR
 U[Enterprise user/network] --> I[Approved inbound app]
 I --> O[Control-plane orchestrator scope]
 O --> C[Serverless data compute]
 C --> N[Approved outbound routing/DNS]
 N --> E[Private ERP/Gold]
 N --> D[Authorized document index]
 N --> M[Approved model endpoint]
 E --> R[Scoped results]
 D --> R
 M --> R
 P[Identity/ACL/region/retention] --> C
 P --> R
 R --> A[Audit/cache/export controls]
```

```mermaid
sequenceDiagram
 participant U as Frontend
 participant O as Orchestrator
 participant N as Network
 participant S as Sources/models
 participant R as Results
 U->>O: Authenticated user/purpose/scope
 O->>N: Approved workload/client route
 N->>S: Source-authenticated scoped request
 S-->>R: Authorized result or explicit failure
 R->>R: Scope/version/output/log checks
 R-->>U: Approved response/source evidence
 Note over O,S: Network doesn't replace identity/region rules
```

![Finance questions separate ingress, egress, identity and processing location](enterprise-data-ai-20261221/finance-data-ai-private-connectivity-planes/architecture.en.svg)

**Connectivity/privateIPs/stable egress/no listeners prove neither source rights, no-public traffic, residency nor complete support.**

## 📊 Platform and architecture decision matrix

| Platform/path | Buyer | Network/identity boundary | Engineering responsibility | TCO/acceptance |
| --- | --- | --- | --- | --- |
| Fabric [N1][N2] | Microsoft finance data/BI | Tenant/workspace/inbound/outbound differ | Items/clients/tokens/regions/DNS/metadata | Endpoints/capacity/query/ops |
| Databricks [N3][N9] | Azure serverless/hybrid | Gateway isn't every storage route | Premium/NCC/regions/source policies | Gateway/bytes/compute/network ops |
| Snowflake [N4][N5] | Private-source warehouse | DCP public outbound vs CSP-private | Features/editions/agents/credentials | Endpoints/data/agent operations |
| GCP [N6] | BigQuery perimeters | VPC-SC isn't IAM/private-IP access | Service ingress/identities/storage/models | Queries/network/multiproject governance |
| AWS [N7][N8] | Glue/private sources | API/session/data; endpoint policies aren't IAM | DNS/roles/buckets/sources/outputs | Endpoints/data/compute/state |

No security scores from private labels; validate each hop against the client's actual network/purpose contract.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A shared approved routes versus B isolated network/identity coordination; thousand checks/month,fixed sources/regions/rights/logs,not product rates.

`A = 4000 + volume × 22; B = 10000 + volume × 6`

| Thousand access checks/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 5,100 | 10,300 |
| 375 | 12,250 | 12,250 |
| 1,200 | 30,400 | 17,200 |

Synthetic connectivity crossover: **375** thousand data-access checks/month. Coordination budgets only; actual gateway, endpoint, data, query, model and recovery bills require separate estimates. No bandwidth, SLA or no-public guarantees.

PoC targets, not probes: per-hop DNS, routes, source rights, ACLs, unsupported items/clients, tokens, regions, failures, revocation and log/output residency.


## 🛠️ Presales and production checklist

- [ ] Separate inbound/outbound/control/data scopes
- [ ] List DNS/regions/identities/content for every hop
- [ ] Don't borrow capabilities across different endpoint types
- [ ] Block unsupported paths; don't enable public access
- [ ] Static IPs/private IPs don't replace authorization
- [ ] Separate DCP public-outbound tunnels from CSP-private paths
- [ ] Test perimeters/endpoints/IAM/data rights independently
- [ ] Review model/log/output locations, full costs and recovery

### Daily capability radar (verified vs unverified)

Verified current capability: Azure gateway Dec 15 GA / billing Dec 1 with routing/storage exceptions; Fabric Dec 16 matrix retains semantic/deployment/client limitations; Snowflake DCP differs from native endpoints. No Dec 22 launch, live connectivity or security certification claimed. [N1][N3][N5][N9]

### Sources / 来源

- **[N1] [Fabric workspace private-link support](https://learn.microsoft.com/en-us/fabric/security/security-workspace-level-private-links-support)** — Dec16 support matrix: Data Agent/source/client/region restrictions, semantic-model/deployment-pipeline gaps and metadata/control-plane scopes. Workspace and tenant policies differ.; accessed 2026-12-22.
- **[N2] [Fabric managed private endpoints](https://learn.microsoft.com/en-us/fabric/security/security-managed-private-endpoints-overview)** — Outbound support limited to listed workloads/paths; Eventstream path Preview, shortcut/storage limitations. Not the same scope as inbound workspace links.; accessed 2026-12-22.
- **[N3] [Azure Databricks private network gateway](https://learn.microsoft.com/en-us/azure/databricks/security/network/serverless-network-security/private-network-gateway)** — Premium/region requirements, PrivateLink→service-endpoint→gateway routing priority; AzureStorage path isn't overridden. Billing beganDec1.; accessed 2026-12-22.
- **[N4] [Snowflake outbound private connectivity](https://docs.snowflake.com/en/user-guide/private-connectivity-outbound)** — Feature-specific prerequisites and endpoint/data-processed charges; private networking is configured per supported feature/path.; accessed 2026-12-22.
- **[N5] [Snowflake Data Connectivity Proxy](https://docs.snowflake.com/en/user-guide/data-connectivity-proxy)** — DCP differs from CSP-native private endpoints: outbound agent tunnel to public DCP hostnames; PrivateLink connection for the agent isn't supported. Editions/cost/topology differ.; accessed 2026-12-22.
- **[N6] [BigQuery VPC Service Controls](https://docs.cloud.google.com/bigquery/docs/vpc-sc)** — Service perimeters restrict ingress/egress independently of IAM; not identical to private-IP connectivity or row/column permissions.; accessed 2026-12-22.
- **[N7] [AWS Glue interface endpoints](https://docs.aws.amazon.com/glue/latest/dg/vpc-interface-endpoints.html)** — Glue API and glue.sessions SparkConnect paths differ; private API access isn't a complete job data-source/output topology.; accessed 2026-12-22.
- **[N8] [AWS endpoint policies](https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints-access.html)** — Endpoint policies don't replace identity/resource policies; policies/support/propagation need explicit review.; accessed 2026-12-22.
- **[N9] [Databricks December release notes](https://learn.microsoft.com/en-us/azure/databricks/release-notes/product/2026/december)** — Dec15 private network gateway GA in supported regions; staged enablement and billing date are separate facts.; accessed 2026-12-22.

> Enterprise finance connectivity/defensive design with synthetic budgets; no vulnerability probing,network deployments,data access or authorization/residency certification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
