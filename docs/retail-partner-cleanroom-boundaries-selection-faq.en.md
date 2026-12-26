# Retail partner analysis FAQ: clean rooms, direct sharing and authorized activation differ

> [中文](retail-partner-cleanroom-boundaries-selection-faq.md) · [H5](enterprise-data-ai-20261226/retail-partner-cleanroom-boundaries/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/retail-partner-cleanroom-boundaries/cards.en.html)
> Brand/channel collaboration architecture and synthetic budgets. No members/PII/customers/rooms, notebooks/SQL/ML or privacy/causal ROI measurements. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Approve purpose and outputs before raw member exchange.** Bind entities/grain/period/sources/retention and contributor/runner/payer/recipient/activation.
- **Rooms are not direct sharing.** Code/templates/rules/outputs differ; Fabric sharing is an alternative, not a verified native room. [C1–C5]
- **Owner/provider/runner/payer differ.** Snowflake owners are not automatically providers/runners; AWS payers and runners can differ; DBX room models differ. [C1–C3]
- **Approved aggregates are not automatic anonymity or legality.** Metadata/repeated queries/outputs/activation/cache/log/retention remain governed. [C1–C6]
- **Qualify copies, costs and snapshots.** Live offerings, fulfillment and external compute/egress do not disappear behind green room status.

## 🎯 Customer and architect Q&A

### Q1: What must a brand/channel collaboration approve?

Define reach/overlap/association versus causal incrementality, entity matching/purpose/consent, campaign/member grain/period/refunds/corrections, sources/as-of/coverage/fields, approved code/templates/outputs and small-cohort risk. Separate providers, owner, runner, payer, recipients/activation and retention/revocation/audit. Hashed IDs, aggregation and room names are not anonymity or authority. Joint analysis does not prove causal ROI or authorize targeting. BI/AI reads approved outputs; no personal data was processed.

### Q2: Can any partner join a Databricks room and owners run arbitrary code?

All collaborators currently need Databricks/serverless/UC/OpenSharing. Participants see metadata and approved-notebook results, not direct peer data; assets/formats have conditions. [C1] Ordinary no-trust rooms require approved latest notebooks, while packaged/Genie Beta provider-consumer models differ. Qualify networking/SecureConnect/regions,10 collaborators and lifecycle. Outputs can contain data: approved code is not automatic anonymity, no exports or universal participation.

### Q3: How do Snowflake roles and live data differ?

Owners create/invite, not automatically run/provide or gain elevated run privileges. Providers share offerings; runners execute templates. [C2] Providers/activation need Enterprise, Standard participation is conditional, trials unsupported. Offerings are live views, not snapshots; runners pay analysis, cross-region fulfillment differs. Collaborations are not versioned. Preserve source/time/spec/code/roles/output/approval evidence outside green status; no compliance or causal proof.

### Q4: How distinguish AWS/BQ rules from raw sharing?

AWS uses configured assets, approved templates/SQL/PySpark, analysis/output rules, logs and optional DP/ML/entity functions; runner/payer may differ. Snowflake/Databricks sources have conditions and provider compute/egress. [C3] Official BQ indexing says rules apply to views only; tables/materialized views/unruled views expose raw access despite room placement. [C4] Full body transport failed: only indexed scope is verified, not all engines/rights/egress. DP/repeated-query budgets and outputs need customer qualification.

### Q5: Is Fabric sharing a fifth native clean room?

Not from these sources. Cross-tenant in-place sharing/consumer lakehouse/recipient governance is direct sharing, not verified approved-code/aggregation clean-room capability. [C5] Share provider-approved minimal aggregates or approved copies to a qualified partner room as a reference alternative. Consumer permissions/derived exports/cache/AI/retention are separate; provider policies do not universally propagate. Raw members/prices/activation need explicit approval.

### Q6: What do PoCs and costs prove?

Approved cases qualify purposes/entities/periods/source/as-of, participants/editions/regions/network, providers/runners/payers, assets/rules/code versions, raw/metadata/outputs/repeated queries/retention/revocation/logs/activation/consumers and costs. No native privacy/DP/quality/P95/causal ROI or compliance tests ran. Synthetic A14000+28N/B26000+4N cross at500 thousand support units and USD28000, not rates or ROI. Include room/serverless/query/source/replica/egress/licenses/identity/log/governance/review/overlap. Missing approvals HOLD.

## 🧭 Architecture, decision tree and sequence

Partner gold → purpose/roles → share or approved-room analysis → scoped outputs → consumer BI/AI → review/separate activation.

```mermaid
flowchart TD
 A[Partner analysis] --> P[Purpose/entities/sources/outputs]
 P --> D{Direct data access approved?}
 D -->|Yes| S[Minimized share/copy]
 D -->|No| C[Qualified room/rules/code]
 C --> R[Participants/roles/editions/regions]
 S --> O[Approved outputs/consumer]
 R --> O
 O --> V{Privacy/lifecycle/quality/activation pass?}
 V -->|No| H[HOLD no raw or ROI assumptions]
 V -->|Yes| B[BI/AI review]
```

```mermaid
flowchart LR
 G[Partner gold] --> P[Purpose/roles/scope]
 P --> D[Direct share alternative]
 P --> C[Approved room analysis]
 C --> O[Scoped outputs]
 D --> O
 I[Identity/rules/region/network] -.-> C
 O --> B[BI/AI consumer]
 L[Privacy/retention/audit] -.-> O
 B --> R[Review]
 R --> A[Separate activation approval]
```

```mermaid
sequenceDiagram
 participant P as Providers
 participant C as Collaboration
 participant Q as Runner
 participant R as Reviewer
 P->>C: Scope/rules/code
 C->>Q: Allowed analysis
 Q-->>R: Output/source/time/cost
 R-->>P: Review/HOLD
 Note over P,R: Owner/payer/runner/activation/privacy differ
```

![Partner analysis: data, approved analysis and outputs/activation](enterprise-data-ai-20261226/retail-partner-cleanroom-boundaries/architecture.en.svg)

**Sharing, room analysis/metadata/outputs, live data/snapshots, payer/runner, activation and privacy/legal approval differ.**

## 📊 Platform and architecture decision matrix

| Composition | Data/analysis | Roles/outputs | Limits/ops | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [C5] | Aggregate/share alternative | Consumer tenant | Not verified native room | Product/exports/rights | CU/query/copy/BI |
| Databricks [C1] | Approved notebooks | UC/participants/outputs | All DBX/10/models/network | Code/versions/metadata | Serverless/network/controls |
| Snowflake [C2] | Templates/live offerings | Owner/provider/runner | Edition/activation/region | Spec/source/time/output | Query/fulfill/license |
| Google [C4] | Linked views/rules | Subscriber/aggregates | Raw tables/indexed only | View rules/exports | Query/controls/quotes |
| AWS [C3] | Assets/rules | Runner/payer/outputs | Sources/DP/ML/egress | Rules/code/lifecycle | Query/provider/network |

Not privacy/accuracy/causal ROI/price rankings. Fabric is an alternative; Google evidence is officially indexed only.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month, N thousand collaboration units. A14000+28N/B26000+4N cross at500/28000, not prices/anonymity/ROI.

`A = 14000 + volume × 28; B = 26000 + volume × 4`

| Thousand collaboration-support units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 16,800 | 26,400 |
| 500 | 28,000 | 28,000 |
| 1,000 | 42,000 | 30,000 |

Synthetic partner-support crossover: **500** thousand collaboration-support units. 500 is not privacy, activation, performance or rate evidence.

No PII/rooms/SQL/notebooks/DP/ML. Privacy/legal/causality/quality/regions/costs require customer PoCs.


## 🛠️ Presales and production checklist

- [ ] Purpose/consent/entities/period/sources
- [ ] Minimal gold/raw/metadata
- [ ] Owner/provider/runner/payer
- [ ] Platforms/editions/regions/network
- [ ] Approved rules/code/spec versions
- [ ] Views/outputs/repeated queries
- [ ] Live/snapshots/corrections
- [ ] Exports/retention/revocation/audit
- [ ] BI/AI and separate activation
- [ ] Quotes/no anonymity or ROI certification

### Daily capability radar (verified vs unverified)

Fresh DBX December23 approvals/Genie Beta exceptions, SF live/nonversioned roles/editions, AWS sources/payers and BQ indexed view-rule boundaries. [C1–C6] Not native privacy benchmarks or launch claims.

### Sources / 来源

- **[C1] [Databricks Clean Rooms](https://docs.databricks.com/aws/en/clean-rooms/)** — FreshDecember23allcollaboratorsDatabricks/serverless/UC/OpenSharing/approvednotebooks/metadata/outputtables/network;10collaborators;packaged/GenieBetaexceptions;notautomaticanonymousoutputs.; accessed 2026-12-27.
- **[C2] [Snowflake Clean Rooms](https://docs.snowflake.com/en/user-guide/cleanrooms/overview)** — Freshcurrentcollaborationroles/spec/templates/liveofferings/providerEnterprise/activationEnterprise/nottrial/runnercosts/nonversionedcollaborations/regionfulfillment;notallownerprivileges orfrozenresults.; accessed 2026-12-27.
- **[C3] [AWS Clean Rooms](https://docs.aws.amazon.com/clean-rooms/latest/userguide/what-is.html)** — Freshrules/templates/SQLPySpark/logs/DP/ML/entities/configuredsources/S3SnowflakeDatabricks/providercomputeegress/payerseparate;notallnodata-movement/free.; accessed 2026-12-27.
- **[C4] [BigQuery Data Clean Rooms](https://docs.cloud.google.com/bigquery/docs/data-clean-rooms)** — OfficialindexedNovember10/21linkedreadonly/noinitialcopy/analysisrulesonviewsonly;tables/matviews/unruledviewsrawaccess. Twofullbodytransportfailures,notfullnativeverification.; accessed 2026-12-27.
- **[C5] [Fabric external data sharing](https://learn.microsoft.com/en-us/fabric/governance/external-data-sharing-overview)** — FreshNovember24inplaceread/crossTenant/consumerlakehouse/providergovernancenotfullflow/recipientscopereshare/geo;externalsharingnotcleanroomapprovaloraggregateguarantee.; accessed 2026-12-27.
- **[C6] [NIST Privacy Framework](https://www.nist.gov/privacy-framework)** — Currentpublicvoluntaryframework/privacyrisk/lifecycle;notlegaladvice,anonymitycertificateorcustomercompliance.; accessed 2026-12-27.

> Retail brand/channel Data/AI, identity, privacy/legal and marketing owners. Public/synthetic, no members or personal information. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
