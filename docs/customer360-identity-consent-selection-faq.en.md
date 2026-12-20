# Customer 360 FAQ: matched profiles are not login identities; merging customers does not merge purpose authorization

> [中文](customer360-identity-consent-selection-faq.md) · [H5](enterprise-data-ai-20261220/customer360-identity-consent/workbench.en.html) · [7-Card](enterprise-data-ai-20261220/customer360-identity-consent/cards.en.html)
> Synthetic retail profiles/budget; no real personal records, customer matching or campaign activation. Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric** reuses mirrored data and silver/gold with Microsoft BI; Customer Insights is a separately evaluated application. Replication does not resolve entities or grant purposes.[C1][C3][C4]
- **Databricks** supports versioned profile/link dimensions with Lakeflow; AUTO CDC maintains SCD history, not proof that similar records are one person.[C5]
- **Snowflake / BigQuery** minimize warehouse movement, but providers need access/contract/validation and legacy clean room lifecycle review.[C6][C7][C8][C11]
- **AWS** offers rule/ML/provider matching over Glue/S3; GetMatchId looks up processed rule-workflow relationships, not authentication or consent.[C9][C10]
- **Common rule**: retain source keys/evidence/rules/merge-split history, review ambiguous links and check current purpose/channel policies at activation.

## 🎯 Customer and architect Q&A

### Q1: Why not join CRM, loyalty and orders on one field?

People/accounts/households/devices differ. Shared identifiers/re-registration/channel changes cause false merges. Define entities/keys first; one-to-many purchases remain activities rather than duplicate profiles. Matching ownership precedes platform choice.[C1]

### Q2: Deduplication, matching and merging?

Dedup removes within-source duplicates; matching builds cross-source links; merging chooses fields. Independent field winners can create inconsistent combinations, so group related fields under coherent policies. Preserve originals/provenance/rule versions; newest is not automatically verified.[C1][C2]

### Q3: Is unified CustomerId a permanent transaction key?

No assumption. Customer Insights generally preserves IDs, but merge/split exceptions use PreviousCustomerId. Retain original transaction IDs and effective-time mappings; trace profile versions without silently changing historical ownership or online account authorization.[C1]

### Q4: Is higher matching rate always better?

False merges mix another person's activities/preferences/permissions; false splits harm attribution/service. Evaluate authorized reviewable samples and business losses across shared identifiers/missing fields/rule changes. Confidence/provider IDs do not authenticate users. Ambiguous links require review, not automatic account access.

### Q5: How stop activation after withdrawal?

Separate gold profiles from current purpose/channel policy. The gateway verifies a trusted current principal, applicable purpose/lawful basis/preferences/withdrawal/suppression and records policy versions. Unknown/conflicting policy pauses activation. Consent is not the only possible lawful basis; privacy owners decide. Merges never propagate all source permissions.

### Q6: Does in-place mean no third-party review?

No. BigQuery provider accounts read input/write output; remote functions orchestrate provider-specific, sometimes batch processes with separate billing. Snowflake connector docs retain customer rights/consent responsibilities. Review fields/purpose/region/roles/contracts, without exporting real personal examples.[C6][C7][C8]

### Q7: Can SCD/lookup replace MDM?

Not directly. AUTO CDC updates existing keys/history with supported editions/common sequence domains; entity rules remain separate. GetMatchId concerns processed rule-workflow relationships, not proof of fresh matching/current user/current authorization. Keep matching/data/policy watermarks separate.[C5][C9][C10]

### Q8: What costs/lifecycle matter?

Match profiles/source records/comparison links/reruns/incremental-full/provider/history/review. Free mirror replication scopes do not remove query/source costs or provider licenses. Legacy Snowflake UI creation already ended; Feb1/Jun1,2027 are further retirement milestones. Validate migration and current Collaboration/native support, not old tutorials.[C4][C8][C9][C11]

## 🧭 Architecture, decision tree and sequence

Bronze retains source keys; silver builds quality/reviewed links; gold stores profiles/activity mappings/history. Current purpose/channel policies execute independently at activation.

```mermaid
flowchart TD
 A[Customer profiles] --> B{Existing team/data?}
 B -->|Microsoft BI| F[Fabric gold / Customer Insights separate]
 B -->|Engineering| D[Databricks versioned links]
 B -->|SQL warehouse| S[Snowflake / BigQuery provider review]
 B -->|Glue/S3| W[AWS rule/ML/provider]
 F --> C[Entity rules review merge split]
 D --> C
 S --> C
 W --> C
 C --> P[Source keys/profile history]
 P --> G[Current identity/purpose/channel gate]
 G --> H[Authorized activation or pause]
 A --> N[Hash/provider ID not anonymity/login/consent]
```

```mermaid
flowchart LR
 S[CRM/loyalty/channels] --> B[Bronze keys/time]
 T[Order activities] --> B
 B --> Q[Silver quality/dedup/grain]
 Q --> L[Links/evidence/rule version]
 L --> H[Ambiguous review]
 H --> G[Gold profiles/merge-split history]
 Q --> A[Activity facts]
 G --> R[BI/recommendation candidates]
 A --> R
 R --> X[Current identity/purpose/channel gate]
 P[Policy/withdrawal/suppression] --> X
 X --> E[Authorized activation]
 C[Original keys/mappings/evidence] --> G
```

```mermaid
sequenceDiagram
 participant S as Source
 participant M as Matching/review
 participant G as Gold
 participant A as Gateway
 participant P as Policy
 S->>M: Keys/grain/quality/rules
 M-->>G: Reviewed links/merge-split versions
 G-->>A: Candidates/activities/data watermark
 A->>P: Trusted current principal/purpose/channel
 P-->>A: Applicable policy/withdrawal/suppression
 A->>A: Allow or pause with policy version
 Note over G,A: Profile merges do not propagate all purpose rights
```

![Customer 360 separates entity links, profile fields and purpose authorization](enterprise-data-ai-20261220/customer360-identity-consent/architecture.en.svg)

**Profile IDs do not authenticate users; matching/merging never automatically authorize new purposes, account access or activation.**

## 📊 Platform and architecture decision matrix

| Platform/architecture | Buyer/profile path | Identity/policy acceptance | Build/operate cost | TCO/lock-in |
| --- | --- | --- | --- | --- |
| Fabric [C1][C3][C4] | Mirroring/silver/gold, separate Customer Insights | Replication not matching; profiles/activities/keys | BI reuse, rules/review/current policy remain | Capacity/query/source costs/separate licenses |
| Databricks [C5] | Lakeflow profile/link dimensions | SCD not entity matching; sequence/version/identity | Engineering control, owned rules/policy services | Compute/jobs/history/review/API editions |
| Snowflake [C6][C11] | Warehouse profiles/provider review | Third-party rights/consent/legacy retirement | SQL reuse/provider/Collaboration support review | Warehouse/provider/migration/operations |
| BigQuery [C7][C8] | SQL/in-place provider resolution | Provider reads input/writes output; invocation varies | Less ETL, still provider/purpose/roles/contracts | Scans/slots/provider/history/review |
| AWS [C9][C10] | Glue/S3 rule/ML/provider matching | Match ID not authentication/policy; full/incremental | Managed matching, preparation/rules/activation remain | Records/workflows/provider/storage/review |

Match entity definitions, false merges/splits and activation policies. Linkable hashed/encoded IDs are not automatically anonymous; no legal certification.[C12]

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A shared versus B dedicated versioned link jobs, thousand links/month. Identical review/purpose gates, not provider prices or measured matching quality.

`A = 800 + volume × 6; B = 3200 + volume × 2`

| Thousand link records/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 200 | 2,000 | 3,600 |
| 600 | 4,400 | 4,400 |
| 2,400 | 15,200 | 8,000 |

Synthetic profile-job crossover: **600** thousand link records/month. Add source/comparison volumes/reruns/provider/history/review; crossover does not prove entity accuracy.

PoC targets, not measurements: authorized-sample false merges/splits/shared identifiers/gaps/merge-split mappings/current withdrawal/conflicts/isolation. Measure complete data/matching/activation watermarks/costs; no real personal data or activation.


## 🛠️ Presales and production checklist

- [ ] Define person/account/household/device and original keys
- [ ] Keep one-to-many purchases separate from profiles
- [ ] Separate dedup/cross-source matching/field merge policy
- [ ] Version rules/evidence/effective-time/merge-split maps
- [ ] Review ambiguity, no automatic account authorization
- [ ] Check current purpose/channel/withdrawal/suppression
- [ ] Review provider fields/region/roles/contracts/billing
- [ ] Verify mirroring/SCD/lookup/retirement and full rerun/history/review costs

### Daily capability radar (verified vs unverified)

Verified evolution: Fabric BigQuery mirroring overview/detail say GA but still replicate with source/query costs; Lakeflow Dec16 covers SCD/bitemporal/snapshot-feed ordering, not MDM; Snowflake legacy UI creation ended Oct1,2026, with Feb1/Jun1,2027 retirement milestones. No access-date-as-launch or same-day release/matching-quality claim.[C3][C4][C5][C11]

### Sources / 来源

- **[C1] [Customer Insights data unification](https://learn.microsoft.com/en-us/dynamics365/customer-insights/data/data-unification)** — Nov 11 documentation: profile tables versus one-to-many activities, deduplication/matching/merge, CustomerId merge/split exceptions and PreviousCustomerId.; accessed 2026-12-21.
- **[C2] [Customer Insights merge policies](https://learn.microsoft.com/en-us/dynamics365/customer-insights/data/data-unification-merge-tables)** — Importance/recency policies and grouped fields avoid mixed-source field combinations; no vendor personal example copied.; accessed 2026-12-21.
- **[C3] [Fabric mirroring](https://learn.microsoft.com/en-us/fabric/mirroring/overview)** — Dec 2 documentation: physical database replication versus metadata shortcuts, not an entity-matching or consent guarantee.; accessed 2026-12-21.
- **[C4] [Fabric BigQuery mirroring](https://learn.microsoft.com/en-us/fabric/mirroring/google-bigquery)** — Live overview and detail both say GA; OneLake replication, query charges/source-side costs, not zero-copy or zero total cost.; accessed 2026-12-21.
- **[C5] [Databricks AUTO CDC](https://docs.databricks.com/aws/en/ldp/cdc)** — Dec 16 documentation: SCD1/2 and bitemporal/feed-versus-snapshot APIs, editions and common sequence domain. SCD updates are not cross-record identity resolution.; accessed 2026-12-21.
- **[C6] [Snowflake identity connectors](https://docs.snowflake.com/en/user-guide/cleanrooms/connector-identity)** — Legacy connector documentation warns no data-subject consent management, third-party terms and customer responsibilities; not a current native-product support guarantee.; accessed 2026-12-21.
- **[C7] [BigQuery entity resolution](https://docs.cloud.google.com/bigquery/docs/entity-resolution-intro)** — In-place provider resolution, remote-function control plane, provider input read/output write access; no data copy does not mean no third-party access.; accessed 2026-12-21.
- **[C8] [BigQuery entity provider setup](https://docs.cloud.google.com/bigquery/docs/entity-resolution-setup)** — Provider-specific invocation and billing: LiveRamp job requests versus TransUnion procedure; not uniform synchronous matching.; accessed 2026-12-21.
- **[C9] [AWS Entity Resolution](https://docs.aws.amazon.com/entityresolution/latest/userguide/what-is-service.html)** — Rule/ML/provider workflows, Glue inputs/S3 outputs, incremental rule processing and provider license requirements; no scores reproduced.; accessed 2026-12-21.
- **[C10] [AWS GetMatchId](https://docs.aws.amazon.com/entityresolution/latest/apireference/API_GetMatchId.html)** — Returns a corresponding ID for a record processed in a rule-based matching workflow; not authentication or consent.; accessed 2026-12-21.
- **[C11] [Snowflake legacy clean room retirement](https://docs.snowflake.com/en/user-guide/cleanrooms/pc-eol)** — Legacy UI creation ended 2026-10-01; UI access/new API creation ends 2027-02-01; all legacy access ends 2027-06-01. Collaboration API migration distinct from native feature support.; accessed 2026-12-21.
- **[C12] [GDPR Article 4 definitions](https://gdpr-info.eu/art-4-gdpr/)** — Attributed privacy definitions, paraphrased only: pseudonymisation is distinct from guaranteed anonymity. Planning guidance, not legal advice.; accessed 2026-12-21.

> Retail profile architecture learning; no real PII, matching experiments or activation; privacy guidance needs formal review. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
