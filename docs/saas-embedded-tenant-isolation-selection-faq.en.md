# B2B SaaS embedded analytics FAQ: token issuance is not tenant isolation

> [中文](saas-embedded-tenant-isolation-selection-faq.md) · [H5](enterprise-data-ai-20261220/saas-embedded-tenant-isolation/workbench.en.html) · [7-Card](enterprise-data-ai-20261220/saas-embedded-tenant-isolation/cards.en.html)
> Synthetic SaaS architecture/session budget; no deployed embedding system, access certification or cloud performance conclusion. Verified: 2026-12-20. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric / Power BI** fits existing semantic models. Evaluate dynamic RLS versus customer workspaces/models. New solutions should assess dedicated customer principals; profiles remain optional and are not deprecated.[E1][E2][E3]
- **Databricks** fits Unity Catalog-backed AI/BI. Shared data runs with publisher rights; external-service identity and viewer filters need distinct design, and Ask Genie is not available in external embedding.[E4][E5]
- **Snowflake** Native Apps install into consumer accounts, a different operating model from shared SaaS dashboards. Private Streamlit embedding is a separate path.[E6][E7]
- **GCP / AWS** Looker signed embedding or Quick Sight can fit the existing ecosystem. Signatures/tags, dataset policy and routing must come from a trusted backend.[E8][E9][E10]
- **Common rule**: data isolation and noisy-neighbor compute isolation are separate. Correct RLS does not impose tenant resource quotas.

## 🎯 Customer and architect Q&A

### Q1: Which isolation boundary does the customer require?

Separate identity, allowed data, compute interference, and exports/caches/audits. Determine whether a customer is a logical application tenant or an independent directory/region/account. A tenant_id is not an independent Entra tenant.

### Q2: Shared RLS or customer workspaces?

Similar customers with common semantics can evaluate shared models with dynamic RLS, testing effective identity and all exports. Customization, residency or independent operations favor customer models/workspaces but increase provisioning, versioning, rollback and capacity work. Workspace separation does not isolate shared runtime/compute.[E1][E3]

### Q3: Are profiles independent customer identities?

No. Profiles depend on a parent service principal and do not support Fabric REST APIs or independent Entra sign-in/Conditional Access. New guidance recommends dedicated customer principals; profiles remain a valid alternative. A shared managed identity may represent every trusting customer application, so protect runtime and trusted routing.[E2][E3]

### Q4: Does external Databricks embedding query as the real user?

Distinguish publication modes: shared data uses publisher permissions, while individual-data and app principal API permissions differ. external_viewer_id supports audit and external_value filters data; both must derive from backend entitlements. External embedding lacks Ask Genie; a separate Conversation API design needs access acceptance.[E4][E5]

### Q5: How is Native App delivery different?

Packages install in a Snowflake consumer account, fitting customer residency and account operations. Providers own version/patch and consumer upgrades/support. Shared SaaS dashboards retain centralized service/tenant responsibilities. Compare account/contract/support boundaries, not unlike iframe and consumer-compute fees.[E6]

### Q6: Are Looker signatures and AWS tags authorization by themselves?

Signed URLs carry application-selected identity/permissions with backend signing and closed-system/cookieless configuration. Anonymous Quick Sight session tags participate in dataset RLS but depend on trusted mapping. Browser-supplied tags/URL parameters must never expand data scope; hidden filters are not security.[E8][E9][E10]

### Q7: Why not size capacity from 500 users?

Active sessions, simultaneous starts, query mix, refresh/export and cache matter more. Databricks documents 20 dashboard starts/second for external embedding; that is not total concurrency or query QPS. Test login storms, resource pools and per-tenant P95 separately.[E5]

### Q8: What negative paths must be tested?

Wrong tenant/resource mapping, expired/revoked tokens, customer switching, cache collisions, exports/subscriptions, parameter tampering and expanded publisher rights. Verify old sessions cannot expose revoked data. Public demos must contain no real secrets, embed URLs or customer screenshots.

## 🧭 Architecture, decision tree and sequence

Backend identity/routing chooses the customer principal, workspace and semantic version before minimal token issuance. Query policies enforce data access; quotas and cache scope remain independent.

```mermaid
flowchart TD
 A[B2B SaaS embedding] --> B{Data and deployment boundary?}
 B -->|Existing Power BI| P{Shared or customer-specific semantics?}
 P -->|Shared and testable| R[Dynamic RLS + effective identity]
 P -->|Independent customer operation| W[Customer workspace/model + dedicated identity]
 B -->|Unity Catalog| D[Databricks external embedding]
 B -->|Consumer Snowflake account| S[Native App deployment]
 B -->|GCP / AWS| G[Looker signed / Quick Sight]
 R --> T[Test routing tokens data exports caches quotas]
 W --> T
 D --> T
 S --> T
 G --> T
```

```mermaid
flowchart LR
 U[Customer user] --> A[SaaS authentication]
 A --> R[Trusted backend tenant/resource map]
 R --> T[Scoped embed token]
 T --> B[Embedded BI]
 B --> Q[Model/database policies]
 Q --> D[Customer data]
 C[Customer identity workspace semantic version] --> R
 P[Quotas resource pools cost monitoring] --> Q
 X[Revocation/offboarding] --> R
 X --> K[Invalidate tenant caches exports subscriptions]
 K --> B
```

```mermaid
sequenceDiagram
 participant U as SaaS user
 participant A as App backend
 participant I as Identity/token service
 participant B as Embedded BI
 participant Q as Governed query
 U->>A: Authenticated dashboard request
 A->>A: Resolve trusted customer resources/entitlements
 A->>I: Minimal principal and resource scope
 I-->>A: Short-lived embed token
 A-->>U: Allowed dashboard configuration
 U->>B: Load embed
 B->>Q: Effective data permissions and tenant scope
 Q-->>B: Allowed results
 Note over A,Q: Routing, data policy and resource quotas require separate acceptance
```

![SaaS embedding separates trusted routing, data access and resource quotas](enterprise-data-ai-20261220/saas-embedded-tenant-isolation/architecture.en.svg)

**The browser cannot choose tenant permissions; a valid token proves neither data isolation nor resource quotas.**

## 📊 Platform and architecture decision matrix

| Platform/architecture | Buyer/deployment model | Access/concurrency acceptance | Build/operate cost | TCO/migration |
| --- | --- | --- | --- | --- |
| Fabric / Power BI [E1][E2][E3] | Shared RLS or customer models/workspaces + dedicated identities | Effective identity/token/export; capacity separately measured | Identity/model/template lifecycle; profiles not standalone | Capacity/licenses/customer maintenance/export; viewers not sizing |
| Databricks [E4][E5] | Published AI/BI external embed + trusted filters | Shared/individual permissions; 20 starts/s is not total concurrency | Scoped viewer tokens; no external Ask Genie button | Warehouse/query/app operations; revalidate identity/semantics |
| Snowflake [E6][E7] | Native App in consumer account or Streamlit embed | Deployment/audience/private connections separately tested | Package/version/patch/consumer support | Consumer compute/provider support; not equivalent shared iframe SKU |
| GCP [E8] | BigQuery/SQL + Looker signed embed | Model access/closed system/cookieless/trusted signing | LookML/app backend/identity lifecycle | Embed edition/contracts/queries; permissions migrate separately |
| AWS [E9][E10] | Lakehouse + Quick Sight registered/anonymous embed | Trusted tags + dataset RLS; reader/owner behavior differs | Datasets/roles/session packs/backend mapping | Session/capacity and underlying queries priced together |

Separate data permissions, runtime identity, compute resources and output channels. Consumer-account deployment and shared SaaS have different responsibility models.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic monthly embedded sessions for two hypothetical paths. Not license/session-pack pricing or cloud capacity sizing. Add peak capacity, tenant operations and source-query costs for full TCO.

`A = 700 + volume × 0.01; B = 2100 + volume × 0.004`

| Embedded sessions/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50,000 | 1,200 | 2,300 |
| 250,000 | 3,200 | 3,100 |
| 1,000,000 | 10,700 | 6,100 |

Hypothetical cost crossover: **233,333.33** sessions/month. Monthly cost and instantaneous start rate are distinct; session count cannot establish load capacity or isolation.

PoC targets, not measurements: customer switching, wrong routing, publisher expansion, token expiry, parameter tampering, caches/exports. Test 1/5/20 starts per second while independently recording sustained concurrency, tenant P95 and throttling.


## 🛠️ Presales and production checklist

- [ ] Define logical customer versus directory/account/region boundaries
- [ ] Resolve tenant to identity/workspace/model/policy server-side
- [ ] Validate Power BI profile/dedicated identity API support
- [ ] Validate Databricks shared/individual rights and external Genie differences
- [ ] Prevent browser-controlled signed URL/session-tag privilege expansion
- [ ] Test customer switching/revocations/caches/exports/subscriptions/audit
- [ ] Test quotas/resource pools and tenant costs independently from RLS
- [ ] Never publish real secrets/embed URLs/customer screenshots

### Daily capability radar (verified vs unverified)

Verified: Nov 3 Power BI guidance recommends dedicated customer principals while profiles remain valid; Dec 15 Databricks external-embed docs specify scoped tokens and no Ask Genie; Dec 14 Snowflake private Streamlit embedding GA leaves container connections separately configured.[E2][E3][E5][E7] Looker/AWS editions and access are current baselines, not claimed Dec 20 launches or measured performance.[E8][E9][E10]

### Sources / 来源

- **[E1] [Power BI embedded security](https://learn.microsoft.com/en-us/power-bi/developer/embedded/embedded-row-level-security)** — RLS/OLS and workspace isolation; app-owns-data embed-token effective identity differs from Power BI service role membership.; accessed 2026-12-20.
- **[E2] [Power BI dedicated customer service principals](https://learn.microsoft.com/en-us/power-bi/developer/embedded/multitenancy-service-principals)** — Updated 2026-11-03; recommended for new solutions; managed identity/federation has same-directory trust requirements; profiles remain optional, not deprecated.; accessed 2026-12-20.
- **[E3] [Power BI service principal profiles](https://learn.microsoft.com/en-us/power-bi/developer/embedded/embed-multi-tenancy)** — Profiles are not Entra identities, do not support Fabric REST APIs, and do not create cryptographic isolation; correct routing/token/workspace scope required.; accessed 2026-12-20.
- **[E4] [Databricks dashboard embedding](https://docs.databricks.com/aws/en/dashboards/share/embedding)** — Shared data uses publisher identity; individual-data and service-principal API permissions differ; only published dashboards embedded.; accessed 2026-12-20.
- **[E5] [Databricks external embedding](https://docs.databricks.com/aws/en/dashboards/share/embedding/external-embed)** — Updated 2026-12-15; scoped external-viewer tokens, external_value filtering, no Ask Genie button, documented 20 dashboard starts/second rate limit.; accessed 2026-12-20.
- **[E6] [Snowflake Native App Framework](https://docs.snowflake.com/en/developer-guide/native-apps/native-apps-about)** — Provider package/listing installed in consumer account; distinct deployment model from a shared browser dashboard.; accessed 2026-12-20.
- **[E7] [Snowflake private Streamlit embedding GA](https://docs.snowflake.com/en/release-notes/2026/other/2026-12-14-sis-embedding-private-connectivity-ga)** — Dated 2026-12-14; private mint URL/viewer hostname; application container connections require separate SNOWFLAKE_HOST configuration.; accessed 2026-12-20.
- **[E8] [Looker signed embedding](https://docs.cloud.google.com/looker/docs/signed-embedding)** — Embed edition/enablement, server-signed permissions, closed-system and cookieless configuration; signed identity is not a universal data entitlement.; accessed 2026-12-20.
- **[E9] [AWS Quick Sight embedded analytics](https://docs.aws.amazon.com/quick/latest/userguide/embedded-analytics.html)** — Enterprise edition; registered and anonymous embedding APIs; anonymous viewers require capacity session packs.; accessed 2026-12-20.
- **[E10] [AWS Quick row-level security](https://docs.aws.amazon.com/quick/latest/userguide/row-level-security.html)** — Reader RLS vs owner behavior; anonymous embedding tag-based RLS requires trusted session tag values.; accessed 2026-12-20.

> Enterprise SaaS architecture/PoC only; production identity, isolation, licensing and performance require actual validation. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
