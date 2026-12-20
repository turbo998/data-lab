# Supplier data sharing FAQ: detailed products, controlled aggregates and cross-region copies have different contracts

> [中文](supplier-data-sharing-contracts-selection-faq.md) · [H5](enterprise-data-ai-20261220/supplier-data-sharing-contracts/workbench.en.html) · [7-Card](enterprise-data-ai-20261220/supplier-data-sharing-contracts/cards.en.html)
> Synthetic sharing architecture/budget; no real data shares, invitations or cloud collaborations created. Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric** offers cross-tenant read-only shortcuts, not an invited-user-only guarantee. Consumer ACL/labels/DLP remain independent, while source restrictions may prevent access.[S1]
- **Databricks** now documents OpenSharing for open clients/D2D; validate asset/client/identity surfaces. Email Beta is delivery, not a new protocol or OIDC invitation.[S2][S3]
- **Snowflake / BigQuery** support read-only products, but regional listing fulfillment replicates and linked BigQuery tables cannot be snapshotted by subscribers.[S4][S5][S6]
- **Controlled aggregates** need clean room rules/templates/output, not unrestricted order/stock delivery. Verify AWS rules and Snowflake API/Preview scope.[S7][S8][S9]
- **Common rule**: define SKU/units/as-of/schema/purpose/organization/output/payer. Revocation does not recall saved copies; inventory reports do not reserve supply.

## 🎯 Customer and architect Q&A

### Q1: Detailed stock or joint statistics?

Replenishment needs interpretable SKU/units/quantity/time/supply status. Joint attribution may allow only aggregates, not individual orders. Define grain/purpose/output/retention before live sharing/materialized delivery/clean rooms. Aggregates do not replace SKU availability or procurement transactions.

### Q2: What belongs in the data-product contract?

Owner/schema/version/units/business time/watermark/quality/missing semantics/refresh/restatements/consumer organizations/purpose/export/payer. Consumers check source/replica state at query time. Discovery/invitation acceptance is not freshness, and stable versions differ from latest data.

### Q3: Does a Fabric invitation restrict access to that person?

No assumption. Fabric-to-Fabric external sharing differs from Power BI semantic B2B sharing. The consumer governs final tenant ACLs; provider controls do not automatically transfer, although source restrictions can prevent consumption. Review organizational boundaries, not only the invited address.[S1]

### Q4: Do open clients have all D2D features?

No assumption across protocols/assets/clients/data features or managed UC/self-managed servers. Bearer and OIDC differ. Email invitation is Beta delivery, not a new protocol or OIDC invitation. If direct underlying reads are forbidden, verify materialization/filtering paths, not only displayed views.[S2][S3]

### Q5: Does zero-copy mean zero cross-cloud fees?

No. Same-region Snowflake direct shares avoid copying; cross-region listings fulfill replicas in SSAs with refresh/costs. OpenSharing egress and SecureConnect payers differ. BigQuery sharing management has no additional fee, but storage/query/network/replication paths remain. Diagram logical sharing, physical flow and billing separately.[S2][S4][S5][S6]

### Q6: Is empty clean room output zero stock/overlap?

No. AWS aggregation/list/custom rules have different SQL/output surfaces, combine restrictive controls and don't mark threshold-suppressed results. Empty output can mean suppression or other states. Keep unknowns rather than writing business zeros; controls do not replace rights/identity/quality review.[S7][S8]

### Q7: Can native Snowflake take over old clean rooms?

Native SQL is Preview. Collaboration/offerings/templates/code use3.0.0, analyses2.0.0. Existing app resources work but aren't directly managed/interchanged by native commands; upgrade comes later. Preview excludes local offerings/result activation/government/VPS. Legacy retirement is separate, and background create/join needs completion status.[S9][S10][S11]

### Q8: How test exit and costs?

Future access revocation does not recall downloads/exports. Check caches/tokens/saved results/retention/downstream handling. Attribute each party's compute/storage/filter/materialization/replica/egress. AWS query runner/payer can differ, with different CloudTrail visibility; BigQuery metrics omit some read APIs.[S2][S6][S7]

## 🧭 Architecture, decision tree and sequence

Gold defines grain/versions. Control planes approve organizations/purpose/output/payers. Data planes show live reads, replicas/approved exports and aggregates separately, with consumer evidence before planning.

```mermaid
flowchart TD
 A[Supplier collaboration] --> B{Allowed output?}
 B -->|SKU/order details| D{Consumer estate?}
 D -->|Fabric| F[OneLake external shortcut]
 D -->|Databricks/open| O[OpenSharing compatibility]
 D -->|Snowflake / BigQuery| S[Direct share / linked dataset]
 B -->|Joint statistics| C[Clean room rules/templates/output]
 B -->|Regional/approved delivery| R[Replica/export purpose and costs]
 F --> G[Contract/source state/consumer ACL]
 O --> G
 S --> G
 C --> G
 R --> G
 G --> P[Authorized planning/original execution]
```

```mermaid
flowchart LR
 S[Transactions/history] --> G[Gold SKU/orders/quality]
 G --> C[Owner contract/org/purpose/output/payer]
 C --> L[In-place read-only]
 C --> R[Regional replica/approved export]
 C --> A[Controlled aggregate]
 L --> Q[Consumer identity/ACL/watermarks]
 R --> Q
 A --> Q
 Q --> B[Authorized planning]
 B --> E[Original ERP approval/transaction]
 P[Source restrictions/consumer governance/audit] --> C
 P --> Q
```

```mermaid
sequenceDiagram
 participant P as Owner
 participant C as Sharing control
 participant R as Consumer
 participant B as Planning
 P->>C: Schema/purpose/org/output/state/payer
 C-->>R: Invitation, not completed acceptance proof
 R->>R: Check completed status/roles/quality
 R->>C: Authorized query/template
 C-->>R: Data/aggregate and source evidence
 R->>B: Evidence-backed plan, not supply reservation
 Note over C,R: Revocation does not recall saved copies
```

![Supplier sharing separates control plane, data paths and consumer governance](enterprise-data-ai-20261220/supplier-data-sharing-contracts/architecture.en.svg)

**Details/aggregates differ; zero-copy is not zero cost, and invitations/revocation do not prove every consumer/copy state.**

## 📊 Platform and architecture decision matrix

| Platform/architecture | Business/consumer path | Governance/output limits | Build/operate cost | TCO/region responsibility |
| --- | --- | --- | --- | --- |
| Fabric [S1] | Cross-tenant OneLake details | Consumer governance separate, source restrictions remain | Less staging, organizational ACL review | Query/storage/geographic reads/governance |
| Databricks [S2][S3] | D2D or open read-only clients | Protocol/assets differ, direct/view access acceptance | UC/self-managed, bearer/OIDC/email Beta separate | Filter/materialization payers vary; egress |
| Snowflake [S4][S5][S9] | Regional shares/listings/controlled analysis | Detailed shares differ from clean rooms, native Preview | SQL/catalog, legacy/native/specs separate | Consumer compute, regional SSA copies/refresh/costs |
| BigQuery [S6] | Linked datasets/PubSub | RLS/CLS edition gates, linked snapshots unsupported | IAM at linked dataset/reader paths | Publisher storage/subscriber queries/metric gaps |
| AWS Clean Rooms [S7][S8] | Controlled Glue/S3/Snowflake/Databricks | Rule types/suppressed output not zero | Shared rules/templates/identity/audit negotiation | Clean room/source compute/egress, runner/payer separate |

Match SKU grain/cutoff/output/consumer organizations. A link is not all-user access proof; sharing is not a procurement reservation.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A controlled live versus B approved materialized delivery, GB logical consumption/month, not necessarily transferred bytes. Identical purpose/output gates; forbidden copies cannot win on price.

`A = 400 + volume × 3; B = 1600 + volume × 1`

| GB logical consumption/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 300 | 1,300 | 1,900 |
| 600 | 2,200 | 2,200 |
| 2,400 | 7,600 | 4,000 |

Synthetic sharing-path crossover: **600** GB logical consumption/month. Add storage/query/filter/replica/egress/contracts/governance; no all-platform zero-copy/free claim.

PoC targets, not measurements: matched schema/cutoff/org/identity/output/source-replica states/suppression/completion/exit/caches/copies/payers. No real shares/invitations/deletion/deployment.


## 🛠️ Presales and production checklist

- [ ] Separate details from joint statistics
- [ ] Version units/as-of/schema/quality/source-replica states
- [ ] Review source organizations/consumer ACL/labels/purpose
- [ ] Accept protocol/client/asset/identity compatibility
- [ ] Diagram live/replica/export and regional costs separately
- [ ] Keep suppression/empty output unknown, not zero stock
- [ ] Verify legacy/native/Preview/specs/completion
- [ ] Evidence revocation/copies/runner-payer/full costs

### Daily capability radar (verified vs unverified)

Verified evolution: legacy Databricks sharing entry redirects to Dec18 OpenSharing, email Beta lacks OIDC invitations; native Snowflake SQL is Preview with3.0.0/2.0.0 specs and no direct existing-resource management; BigQuery sharing has edition/usage-capture limits. Names/documentation dates aren't protocol upgrades or same-day GA releases.[S2][S6][S9]

### Sources / 来源

- **[S1] [Fabric external sharing](https://learn.microsoft.com/en-us/fabric/governance/external-data-sharing-overview)** — Nov 24: cross-tenant read-only shortcuts, dedicated Fabric authentication; consumer governance independent, source restrictions may still prevent consumption.; accessed 2026-12-21.
- **[S2] [Databricks OpenSharing](https://docs.databricks.com/aws/en/opensharing)** — Dec 18 live entry, legacy delta-sharing URL redirects; protocol/asset/client support differs; email invitations Beta and not OIDC; view billing/materialization and egress vary.; accessed 2026-12-21.
- **[S3] [Databricks-to-Open](https://docs.databricks.com/aws/en/opensharing/share-data-open)** — UC provider, open clients, bearer versus OIDC, eligible direct storage cloud tokens; client/data-feature compatibility needs review.; accessed 2026-12-21.
- **[S4] [Snowflake secure sharing](https://docs.snowflake.com/en/user-guide/data-sharing-intro)** — Read-only account shares, same-region direct sharing without copy; consumer compute, object access and recipient roles remain.; accessed 2026-12-21.
- **[S5] [Snowflake auto-fulfillment](https://docs.snowflake.com/en/collaboration/provider-listings-auto-fulfillment)** — Cross-region listing fulfillment replicates to secure share areas with extra costs and refresh configuration; not same-region no-copy sharing.; accessed 2026-12-21.
- **[S6] [BigQuery sharing](https://docs.cloud.google.com/bigquery/docs/analytics-hub-introduction)** — Former Analytics Hub, linked datasets; publisher storage/subscriber query charges; security/edition constraints, linked-table snapshots unsupported, usage capture gaps.; accessed 2026-12-21.
- **[S7] [AWS Clean Rooms](https://docs.aws.amazon.com/clean-rooms/latest/userguide/what-is.html)** — Configured source data and analysis controls; Snowflake/Databricks sources, source compute/egress costs, query runner and payer can differ.; accessed 2026-12-21.
- **[S8] [AWS analysis rules](https://docs.aws.amazon.com/clean-rooms/latest/userguide/analysis-rules.html)** — Aggregation/list/custom types differ; no rule means no query, restrictive rules combined; suppressed output not marked as removed.; accessed 2026-12-21.
- **[S9] [Snowflake native clean rooms](https://docs.snowflake.com/en/user-guide/cleanrooms/native/overview)** — Native SQL Preview, specification 3.0.0 versus analysis 2.0.0; existing app resources not interchangeable; local offerings/result activation not supported in Preview; government/VPS excluded.; accessed 2026-12-21.
- **[S10] [Snowflake native reference](https://docs.snowflake.com/en/user-guide/cleanrooms/native/reference)** — Background creation/join needs status verification, share approvals and roles; admission is not completed provisioning.; accessed 2026-12-21.
- **[S11] [Snowflake legacy retirement](https://docs.snowflake.com/en/user-guide/cleanrooms/pc-eol)** — Legacy UI creation ended Oct1,2026; UI/new legacy API creation ends Feb1,2027; final legacy access ends Jun1,2027.; accessed 2026-12-21.
- **[S12] [Snowflake sharing options](https://docs.snowflake.com/en/guides-overview-sharing)** — Direct share versus listing versus controlled clean room; Open Data Sharing supported format/engine routes must be verified separately.; accessed 2026-12-21.

> Retail/manufacturing sharing architecture; no real invitations/data/commitments, legal or privacy certification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
