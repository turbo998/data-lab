# Inference residency FAQ: storage location is not processing location, and identical EU/Geo labels define different boundaries

> [中文](enterprise-inference-residency-contract-selection-faq.md) · [H5](enterprise-data-ai-20261220/enterprise-inference-residency-contract/workbench.en.html) · [7-Card](enterprise-data-ai-20261220/enterprise-inference-residency-contract/cards.en.html)
> Synthetic multinational SaaS/budget; no real data transfer, model calls or regional/account/organization policy changes. Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Microsoft/Fabric** separates home/capacity/storage and Foundry Global/DataZone/geography processing, plus external orchestrator/history settings.[G1][G2][G3]
- **Databricks** regional compute differs from Designated Services Geo/cross-Geo/defaults. Europe includes UK/Switzerland, not one EU-country list.[G4][G5]
- **Snowflake** account-level Cortex routing/defaults differ from tenant contracts; storage/transient inference/mTLS don't prove no geographic crossing.[G6]
- **GCP/BigQuery** source/API/model endpoints have distinct at-rest/jurisdictional ML/service-data/transit commitments, not equivalent global residency.[G7][G8][G9]
- **AWS** profile candidate Regions/IAM/SCP/abuse logs/fallback matter; manual Region enablement is not a routing deny control. Price never expands allowed locations.[G10][G11]

## 🎯 Customer and architect Q&A

### Q1: Which state must remain in the jurisdiction?

Inventory OLTP/lake/agent context-history/docs-index/prompts-results/logs-abuse/backups/support data. Separate at rest/in use/transit/allowed countries/contract scope with privacy owners. Resource locations/encryption/no-training alone don't prove all-state country residency. No legal certification.

### Q2: How serve tenants with different allowed regions?

Trusted contracts define allowed source/model/storage/processing sets, not client tags/temporary consent. Filter models/types/endpoints before price/quota. Account-scoped controls can't pretend to tighten independently per request. Use common approved bounds or separate accounts/resources and verify cache/history/logs.[G6]

### Q3: Why not only check Fabric capacity?

Some home metadata remains outside Multi-Geo capacity; agent storage/processing and external services differ. Foundry Global can process anywhere, DataZone stays within zone, Standard/Regional within geography rather than one region. Verify models/types/terms; AzureEU can include EFTA, unlike other EU definitions.[G1][G2][G3]

### Q4: Are all Databricks AI requests workspace-regional?

No. Regional compute and designated Geo differ. Features/models/cross-Geo and some non-US/EU defaults matter; Europe includes UK/Switzerland. Unity Search setup Geo can differ from workspaces. Preview usually respects settings, not proof every AI feature is locally available.[G4][G5]

### Q5: Does Snowflake regional billing/storage imply local inference?

No. Account parameter controls global/cloud/geography/disabled. Some new commercial cohorts default ANY_REGION; verify effective values. Payload is transient/nonpersisted in processing region per docs, but crosses regions/clouds. Same-cloud backbone/cross-cloud public mTLS and no inference egress fee don't make all architecture transfers free.[G6]

### Q6: Does GCP regional mean every source/model same-region?

No blanket claim. DataAgent/Conversation storage/jurisdictional ML varies by source/endpoint, excludes service data/transit, and global differs. Match hostname/path; Lookerus-east4 ML can be USmulti-region while sources remain elsewhere. Model endpoint/processing differs and EUmulti-region excludes UK/Switzerland. Thinking can select Preview models, requiring review.[G7][G8][G9]

### Q7: Does disabled manual Region access prevent Bedrock routing?

No. Profiles can use Regions not manually enabled. Geographic/global candidates and source/profile/destination IAM/SCP need checks, not blind ORG allowlist expansion. Source CloudTrail can show inferenceRegion; some abuse data persists at destination. Only approved profiles/fallbacks, not silent global retries.[G10][G11]

### Q8: How compare availability/TCO?

Fix allowed bounds/service/model/version/data/retention first. Then compare PAYG/provisioned/batch/quota/standby/network/source-index/log/review. Multiregion improves options, not application SLA/country certification. No specific routing surcharge/egress isn't all-system free transfer; no measured latency from vendor discounts.[G2][G6][G9][G10]

### Q9: What evidence supports rollout/changes?

Keep approved country-region maps/endpoint-path/model-type-profile/effective parameters/clientfallback/source-access/history-log versions. Re-review model/Preview/Geo membership/external tools. Test denials/unknowns/cache isolation, keep logs in approved scope, never real prompts/PII in public research. Diagrams/budgets don't certify residency.

## 🧭 Architecture, decision tree and sequence

Trusted tenant contracts constrain source/storage/processing/log locations before supported endpoint/model selection. Verify actual routes, separate SQL/RAG/tools/fallback and compare only allowed costs.

```mermaid
flowchart TD
 A[Multinational Data+AI] --> B[At-rest/in-use/transit/log bounds]
 B --> C{Existing platform?}
 C -->|Microsoft| M[Home/capacity/Foundrytype]
 C -->|Databricks| D[Regional compute/designated Geo]
 C -->|Snowflake| S[Account routing/effective defaults]
 C -->|GCP| G[Source/API/model commitments]
 C -->|AWS| W[Profiles/source-destination IAM/SCP]
 M --> V[Approved maps/models/versions/fallback]
 D --> V
 S --> V
 G --> V
 W --> V
 V --> T[Routing/log/denial/cost acceptance]
```

```mermaid
flowchart LR
 U[Trusted tenant/purpose] --> P[Location contract]
 P --> S[Source/gold/docs/index]
 P --> A[Agent context/history]
 P --> M[Model/type/profile/endpoint]
 S --> Q[SQL/RAG data]
 A --> Q
 Q --> M
 M --> R[Actual processing/response]
 R --> L[Approved log/abuse/retention]
 R --> O[Allowed output/cache]
 F[Approved fallback/deny/unknown] --> M
 C[Effective routing/version evidence] --> P
```

```mermaid
sequenceDiagram
 participant T as Contract
 participant R as Router
 participant S as Source
 participant M as Model
 participant L as Audit
 T->>R: Approved storage/processing/log bounds
 R->>R: Verify endpoint/model/profile/settings
 R->>S: Authorized minimal source data/location
 S-->>M: Allowed prompt/context
 M-->>L: Actual region/status/approved logs
 M-->>R: Result or denial/unknown
 Note over R,M: No unapproved global fallback
```

![Inference separates sources, storage, processing, logs and fallback](enterprise-data-ai-20261220/enterprise-inference-residency-contract/architecture.en.svg)

**Storage, processing, transit and logs differ; identical Geo/encryption isn't country proof and price/availability doesn't authorize wider routing.**

## 📊 Platform and architecture decision matrix

| Platform/architecture | Buyer/control point | Residency/identity scope | Build/operate cost | TCO/selection gate |
| --- | --- | --- | --- | --- |
| Microsoft/Fabric [G1][G2][G3] | Home/capacity/tenant/Foundrytype | Rest/processing differ, zones not countries | Types/tools/history/access coordination | Tokens/PTU/batch/source/log/backup/network/review |
| Databricks [G4][G5] | Regional compute/designated Geo | Features/models/crossGeo/default/Europe | Settings/feature matrix/Unity Search location | Compute/inference/index/Geo dependencies/operations |
| Snowflake [G6] | Account Cortex routing | Default cohorts/transient/store differ | Account controls/tenant contracts/client evidence | Request-region credits, inference fee scope only |
| GCP/BigQuery [G7][G8][G9] | Source/API/model endpoints | Global versus jurisdiction/source/transit | Hostname-path/source/model/log validation | Queries/models/throughput/storage/network/review |
| Bedrock [G10][G11] | Profile/source-destination IAM/SCP | Manual Region not routing deny, abuse scope | Approved candidates/fallback/audit | Source-region prices/no routing surcharge, other costs remain |

Match actual allowed countries/regions, service terms and data states, not equal-label residency certificates.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A regional shared versus B approved Geo-routing, thousand requests/month, identical tenant location contract. Forbidden paths cannot win on price; not provider rates/latency.

`A = 1500 + volume × 8; B = 4500 + volume × 2`

| Thousand inference requests/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 2,300 | 4,700 |
| 500 | 5,500 | 5,500 |
| 2,000 | 17,500 | 8,500 |

Synthetic allowed-path crossover: **500** thousand inference requests/month. Add source/SQL/RAG/history/log/network/provisioned/standby/review, not residency/SLA proof.

PoC targets, not measurements: approved locations/models/profiles/identity/hostname-path/effective routes/fallback/history/log/denial. No real prompts/transfer/policy/model calls.


## 🛠️ Presales and production checklist

- [ ] Inventory states/service-data scope
- [ ] Approve country-region sets, not Geo names alone
- [ ] Map home/capacity/source/agent/model/log locations
- [ ] Version endpoints/models/types/profiles/effective settings
- [ ] Verify model/region/IAM/SCP without weakening bounds
- [ ] Restrict fallback/cache/history to approved sets
- [ ] Re-review model/Preview/Geo/tools changes
- [ ] Compare allowed TCO, no unmeasured compliance/SLA claims

### Daily capability radar (verified vs unverified)

Verified: Foundry processing/storage types differ; Dec18 designated/Unity Search Geo versus regional compute; Cortex default/account routing; GCPsource/API/model commitments; Bedrock unenabled destinations/abuse scope. No same-day launch/legal certificate/real transfer measurement.[G1][G2][G4][G5][G6][G8][G9][G10][G11]

### Sources / 来源

- **[G1] [Fabric data-agent settings](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-tenant-settings)** — Nov30: processing/storing settings and non-Fabric orchestrator boundaries; outside EU/US requirements differ, not all data local by capacity.; accessed 2026-12-21.
- **[G2] [Foundry deployment types](https://learn.microsoft.com/en-us/azure/foundry/foundry-models/concepts/deployment-types)** — Global/DataZone/geography processing versus at-rest geography, model/type availability; EU boundary can include EFTA, APAC not one country.; accessed 2026-12-21.
- **[G3] [Fabric home/Multi-Geo](https://learn.microsoft.com/en-us/fabric/security/reliability-fabric)** — Some home-region data remains despite capacity Multi-Geo, OneLake DR/source scopes differ; not universal relocation.; accessed 2026-12-21.
- **[G4] [Databricks Geos](https://docs.databricks.com/aws/en/resources/databricks-geos)** — Designated Services use Geo boundaries, some cross-Geo defaults; regional compute and designated service processing differ; Europe includes UK/Switzerland.; accessed 2026-12-21.
- **[G5] [Databricks Designated Services](https://docs.databricks.com/aws/en/resources/designated-services)** — Dec18: feature/model Geo matrix, cross-Geo and Unity Search setup-location scope; not every AI feature in every workspace region.; accessed 2026-12-21.
- **[G6] [Cortex cross-region inference](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cross-region-inference)** — Account-scoped routing/default cohorts, transient payload versus account storage; same-cloud backbone/cross-cloud mTLS, no inference egress fee per source.; accessed 2026-12-21.
- **[G7] [GCP data-agent endpoints](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/locations)** — Global doesn't constrain at-rest location; regional/multiregional endpoint/path must match, BigQuery/Looker support differs.; accessed 2026-12-21.
- **[G8] [GCP data-agent residency](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/data-residency)** — DataAgent/Conversation at-rest/jurisdictional ML scope excludes service data/transit; Looker us-east4 ML in US, source location independent; thinking can use Preview model.; accessed 2026-12-21.
- **[G9] [Gemini platform residency](https://docs.cloud.google.com/gemini/platform/resources/data-residency)** — Global processing unrestricted, jurisdictional/model-specific boundaries; EU member states exclude UK/Switzerland; not all endpoints guarantee same country.; accessed 2026-12-21.
- **[G10] [Bedrock cross-region inference](https://docs.aws.amazon.com/bedrock/latest/userguide/cross-region-inference.html)** — Geographic/global profiles, source-region pricing/no routing surcharge, manual Region enablement not routing deny; source CloudTrail destination metadata.; accessed 2026-12-21.
- **[G11] [Bedrock geographic profiles](https://docs.aws.amazon.com/bedrock/latest/userguide/geographic-cross-region-inference.html)** — Destination IAM/SCP/profile scopes, prompts/results may move and abuse-detection storage can be destination-specific; no settings changed.; accessed 2026-12-21.

> Multinational SaaS architecture; synthetic budgets, no real prompts/transfer or legal-residency certification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
