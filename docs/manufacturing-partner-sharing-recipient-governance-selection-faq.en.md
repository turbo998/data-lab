# Partner sharing FAQ: why do zero-copy, read-only and revocation not control every recipient output?

> [中文](manufacturing-partner-sharing-recipient-governance-selection-faq.md) · [H5](enterprise-data-ai-20261222/manufacturing-partner-sharing-recipient-governance/workbench.en.html) · [7-Card](enterprise-data-ai-20261222/manufacturing-partner-sharing-recipient-governance/cards.en.html)
> Supply-chain architecture and synthetic budgets only; no shares, recipients, invitations, transfers, permission changes or tenant/protection tests. Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Approve a minimized Gold product first**: partner-specific fields, grain, purpose, release and retention, not the raw lake just because sharing is supported.
- **Choose A for qualified native recipients and sustained consumption**: governed native sharing. Choose B for a few heterogeneous partners and approved version delivery: controlled snapshots/files. Both need downstream obligations.
- **Read-only protects shared source objects, not every derivative**; revoking future source reads does not establish disposition of prior authorized outputs.
- **Scope zero-copy claims**: Fabric shortcuts, BigQuery linked datasets and same-region Snowflake shares have distinct contracts; Snowflake cross-region/cloud auto-fulfillment replicates and refreshes products. [P1][P3–P5]
- **Governance does not automatically cross boundaries**: Fabric source restrictions can still block reads, but provider labels/DLP do not execute in the recipient tenant by implication; AWS catalog visibility is not data authorization. [P1][P6][P7]
- **Qualify recipients across five platforms**, including OpenSharing protocol differences and BigQuery egress/consumer-edition rules. [P2][P5]

## 🎯 Customer and architect Q&A

### Q1: Why publish partner Gold rather than raw inventory tables?

Suppliers generally need approved SKU/location/period/grain, not every partner, purchasing price or raw transaction. Owners approve scope, purpose, audiences, releases and retention before selecting views/tables or a delivery product. If a channel cannot meet required row/column/identity controls, publish an approved minimized product or stop that path, never weaken controls or substitute recipient promises for technical requirements. Analytical sharing does not authorize reservations or purchasing.

### Q2: Why are read-only and revocable not universal recall?

Read-only limits modification of shared source objects; future-source-access revocation is another control. Prior authorized reports, exports, caches, features and model artifacts need their own audiences, retention and disposition evidence. Revoking a share alone does not prove complete multi-copy deletion. This study provides no export-control bypass and attempted no access. If row-level delivery is disallowed, evaluate qualified restricted-query/collaboration and output approval rather than promising ordinary shares are inherently uncopyable.

### Q3: Is Fabric external sharing Power BI B2B permission passthrough?

No. Fabric uses a OneLake shortcut in the recipient lakehouse, with both tenant administrators enabling create/accept capabilities, distinct from Power BI semantic-model B2B sharing. [P1] Provider source restrictions can still block reads, while labels/inheritance/export encryption and related Purview/DLP behaviors do not automatically execute in the consumer tenant. That tenant governs audiences and may grant further access. Inviting one person is not proof that only that person ultimately consumes data. Qualify the recipient organization, downstream owner and geography explicitly.

### Q4: Is cross-cloud always zero-copy and free of network cost?

No. Snowflake same-region direct shares use services/metadata, whereas cross-region/cloud listing auto-fulfillment replicates into regional secure share areas with refresh/additional costs. [P3][P4] Fabric warns consumption can cross geographical boundaries. [P1] OpenSharing client location and actual read/network paths also matter. [P2] BigQuery linked datasets and cross-region/Omni configurations need actual location/support checks. Separately account for source storage, consumer compute, necessary replication and network; do not convert billing units into invented equivalents.

### Q5: Which Databricks, BigQuery and AWS recipient gates are easy to miss?

Databricks' current entry redirects to OpenSharing; platform-to-platform and open paths differ in assets/identity/governance, not every dynamic view/model/audit capability applies to arbitrary clients. [P2] BigQuery separates listings/subscriptions/linked datasets and can restrict supported export/copy/destination operations explicitly, not retrospectively dispose of every artifact. Protected tables may reject Standard-reservation consumer queries; qualify on-demand/Enterprise requirements. [P5] Lake Formation spans RAM/LF/Catalog/IAM and resource links; visible metadata is not SELECT, and direct/account grants may coexist. [P6][P7]

### Q6: How should revocation and schema changes be accepted?

Inventory effective source grants, recipient roles/regrants, objects, artifacts, workloads and owners. An approved sandbox PoC should distinguish new reads, existing jobs, cached/exported outputs and disposition workflows. AWS effective grants can include direct and cascaded account permissions, so one revoked grant is not proof every path closed. [P6] Review new tables/columns/views/releases to prevent unintended scope growth. Block failed new releases explicitly; retained approved releases need accurate watermarks, not silent claims of latest/complete data. Revocation timing and permission outcomes require tests that were not run here.

### Q7: How is native sharing compared fairly with snapshots?

Match approved partner products, release freshness, volume, queries, geography, audiences and disposition obligations: this study concerns versioned collaboration, not instant inventory promises. N active partners/month gives synthetic A native=6000+20N and B controlled delivery=1000+120N, crossing at 50, not a mandatory migration rule. Include both sides' licenses/capacity, onboarding, storage, consumer compute, necessary replication/network, delivery, monitoring, audit/disposition and support. Never compare provider-only billing against both-side TCO or let cheap budgets compensate for failed governance/residency.

## 🧭 Architecture, decision tree and sequence

Approve partner-minimized Gold, then choose native shares or controlled releases. Record source access, recipient-local governance and downstream lifecycles separately.

```mermaid
flowchart TD
 A[Manufacturing partner collaboration] --> B[Approve minimized scope purpose release region audience]
 B --> C{Delivery at this grain permitted?}
 C -->|No| D[Qualify restricted queries/collaboration and output approval]
 C -->|Yes| E{Recipient identity engine region match?}
 E -->|Yes| F[Governed native sharing]
 E -->|Heterogeneous or fixed delivery| G[Controlled release snapshots/files]
 F --> H[Qualify source/recipient controls and replication/network costs]
 G --> H
 H --> I[Separate revocation and artifact-disposition evidence]
 I --> J{Contract and sandbox acceptance pass?}
 J -->|No| K[Stop ineligible path]
 J -->|Yes| L[Owner approves release and monitors scope]
```

```mermaid
flowchart LR
 R[Protected inventory/demand sources] --> G[Partner-scoped approved Gold release]
 G --> N[Qualified native share]
 G --> S[Controlled versioned snapshot]
 N --> C[Recipient local roles and workload]
 S --> C
 P[Provider source access and region policy] --> N
 Q[Recipient governance and purpose owner] --> C
 C --> B[BI exports features and derived artifacts]
 B --> L[Audience retention and disposition evidence]
 V[Release/schema review and effective-grant inventory] --> G
 V --> C
 C --> A[Separate inventory/purchase authority]
```

```mermaid
sequenceDiagram
 participant P as Provider owner
 participant S as Approved share/delivery
 participant R as Recipient owner
 participant D as Derived artifact register
 P->>P: Approve partner scope region purpose release
 P->>S: Publish only qualified approved product
 R->>S: Authorized consumption under recipient controls
 S-->>R: Read-only source/version with watermark
 R->>D: Register approved outputs and lifecycle
 P->>S: Authorized stop of future source access
 S-->>P: Path-specific revocation evidence
 P->>R: Separate disposition/retention obligations
 R-->>D: Record verified artifact-specific actions
 Note over P,D: Conceptual only; no invitations, shares, transfers or revocations executed
```

![Partner products: source, recipient organization and outputs](enterprise-data-ai-20261222/manufacturing-partner-sharing-recipient-governance/architecture.en.svg)

**Read-only is not no derivatives; revocation is not complete disposition; zero-copy and policy propagation are path/region-specific.**

## 📊 Platform and architecture decision matrix

| Platform path | Customer fit | Source/recipient boundary | Governance/geography | TCO/acceptance |
| --- | --- | --- | --- | --- |
| Fabric external [P1] | Qualified Fabric tenants and objects | Read-only OneLake shortcut, not Power BI B2B models | Source controls remain; provider labels/DLP do not auto-execute remotely | Both capacities/geography/recipient governance; separate disposition |
| Databricks OpenSharing [P2] | UC recipients or open clients | Platform/open assets/identity/governance differ | Recipient scope/objects/deployment/network; email invitation Beta | Source/consumer compute/network/onboarding/ops; no asset equivalence |
| Snowflake [P3][P4] | Accounts, listings or reader accounts | Same-region direct versus replicated auto-fulfillment | Cross-region refresh/copies; reader accounts provider-owned/paid | Storage/consumer warehouse/replication/network/readers/support |
| BigQuery sharing [P5] | Listings/subscriptions/linked datasets | Read-only reference; explicit egress restrictions | Protected-table consumer editions/regions/object limits | Source storage/consumer queries/traffic/governance; not zero total cost |
| AWS Lake Formation [P6][P7] | AWS accounts/organizations/principals | RAM/LF/Catalog/IAM/resource-link layers | Direct/account grants, underlying reads and recipient regrants | S3/queries/network/access operations/audit; metadata is not data rights |

Qualify recipients and approved scope; source access, recipient roles, artifact disposition and regional replication are not one switch.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month; N matched active partners at fixed release freshness/volume/queries/regions and both-side obligations. A native sharing, B controlled releases; real licenses/compute/replication/network/support need quotes.

`A = 6000 + volume × 20; B = 1000 + volume × 120`

| Active partners/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 6,200 | 2,200 |
| 50 | 7,000 | 7,000 |
| 250 | 11,000 | 31,000 |

Synthetic both-side delivery-budget intersection: **50** active matched partners/month. 50 partners is a hypothetical intersection, not a sharing limit, native charge or compliance verdict.

No shares/recipients/invitations/cross-tenant queries/transfers/revocations/disposition tests; no measured revocation time, leakage rate or cross-cloud network bill.


## 🛠️ Presales and production checklist

- [ ] Approve minimized partner scope/purpose/audience/region
- [ ] Separate native shares/B2B models/open protocols/snapshots
- [ ] Qualify recipient identity/engine/edition/object support
- [ ] Validate provider source and recipient-local governance separately
- [ ] Identify regional replication/refresh/query/network costs
- [ ] Inventory effective grants and parallel paths
- [ ] Do not replace artifact lifecycle evidence with source revocation
- [ ] Review schema/releases and pass approved PoCs before publishing

### Daily capability radar (verified vs unverified)

Current Delta Sharing docs redirect to OpenSharing; by-email invitations are separately Beta delivery, not a new protocol, and none was sent. BigQuery sharing replaces Analytics Hub naming and documents egress/consumer-edition boundaries. Fabric distinguishes source restrictions from recipient-tenant governance. [P1][P2][P5] Current-source verification is not a claim that everything launched today.

### Sources / 来源

- **[P1] [Fabric external sharing and cross-tenant governance](https://learn.microsoft.com/en-us/fabric/governance/external-data-sharing-overview)** — Cross-tenant read-only OneLake shortcuts differ from Power BI B2B model sharing. Provider source restrictions can still block access, but provider labels/DLP do not automatically execute in the consumer tenant, which controls downstream audiences.; accessed 2026-12-23.
- **[P2] [Databricks OpenSharing overview](https://docs.databricks.com/aws/en/opensharing)** — The former Delta Sharing docs entry currently redirects here. Databricks-to-Databricks, Databricks-to-Open and customer-managed protocol paths differ in assets, governance and recipient integration; email invitation is separately Beta.; accessed 2026-12-23.
- **[P3] [Snowflake Secure Data Sharing](https://docs.snowflake.com/en/user-guide/data-sharing-intro)** — Read-only imported databases and provider grants differ from reader accounts and listings. Direct shares are same-region; reader accounts are provider-owned/paid.; accessed 2026-12-23.
- **[P4] [Snowflake listing auto-fulfillment](https://docs.snowflake.com/en/collaboration/provider-listings-auto-fulfillment)** — Cross-cloud/region auto-fulfillment physically replicates products into regional secure share areas with additional costs and refresh contracts. Do not generalize same-region metadata sharing to every geography.; accessed 2026-12-23.
- **[P5] [BigQuery sharing architecture and egress options](https://docs.cloud.google.com/bigquery/docs/analytics-hub-introduction)** — Former Analytics Hub uses listings/subscriptions/linked datasets. Explicit egress restrictions can disable specified export/copy/destination operations. Protected shared tables have on-demand or Enterprise/Enterprise Plus consumer query requirements; Standard reservations are not equivalent.; accessed 2026-12-23.
- **[P6] [Lake Formation cross-account sharing](https://docs.aws.amazon.com/lake-formation/latest/dg/cross-account-permissions.html)** — AWS RAM, Data Catalog/LF grants, direct-principal versus account grants and integrated-engine resource links matter. Effective permissions may include both direct and cascaded account grants.; accessed 2026-12-23.
- **[P7] [Lake Formation underlying shared data access](https://docs.aws.amazon.com/lake-formation/latest/dg/cross-account-read-data.html)** — Catalog visibility alone does not grant data access; recipient acceptance/regrant and applicable IAM/DataAccess permissions remain distinct.; accessed 2026-12-23.

> Partner data-product architecture; no access attempts, permission changes, transfers, protection bypass, compliance certification or cloud benchmark. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
