# Retail media collaboration FAQ: sharing, restricted computation and result activation are three different contracts

> [中文](retail-media-clean-room-output-contracts-selection-faq.md) · [H5](enterprise-data-ai-20261221/retail-media-clean-room-output-contracts/workbench.en.html) · [7-Card](enterprise-data-ai-20261221/retail-media-clean-room-output-contracts/cards.en.html)
> Synthetic collaboration design/budgets; no identifiers, partner data, queries, individual lists, ad activation or real transfers. Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric** can deliver approved Gold aggregates, but read-only shortcuts aren't dedicated clean-room query/output controls.[C1]
- **Databricks** fits UC/serverless partners; general, packaged and Genie Beta models differ in roles/approvals/results.[C2][C3][C4]
- **Snowflake** new designs use Collaboration API roles/versioned resources, not retiring Provider/Consumer UI tutorials.[C5][C6]
- **BigQuery /AWS** require actual template restrictions/rules and query/receiver/payer configuration, not room names as aggregate-only guarantees.[C7][C8][C9][C10]
- **Shared gate**: approved purposes/joins/templates/parameters/versions/recipients/audit/retention. Overlap isn't incremental ad lift or individual activation authority.

## 🎯 Customer and architect Q&A

### Q1: What are retailer and brand measuring together?

Only approved aggregate campaign reach/overlap and product-sales outcomes, not individual lists or sensitive profiles. Agree purposes/retention/windows/product-order definitions/receivers. Matching or attribution isn't randomized incremental ROI; causal claims require separate evidence.

### Q2: Why isn't ordinary sharing a clean room?

Sharing selects readable data; restricted computation selects permitted code/templates/results; activation saves/sends results to designated systems. Fabric external sharing is live read-only cross-tenant shortcuts, not Power BI B2B sharing. Provider labels/DLP don't automatically run in consumers and geographic access may cross boundaries. Share only approved Gold, not a promise of restricted computation.[C1]

### Q3: Does Databricks no-trust remove output review?

No. General rooms approve notebooks; column metadata is visible and approved code can produce data-bearing run results/output tables. Runner-only/shared output have different scopes/timing. Packaged/Genie use provider-consumer exceptions, not the general equal-privilege model. Partners still need Databricks/UC/serverless/OpenSharing and reachable assets.[C2][C3]

### Q4: Is a Genie prompt limit a privacy budget?

No. Current Genie Clean Rooms are Beta; provider changes require sync. Daily prompt counts restrict frequency, not information per answer; disabled download doesn't prevent reading/copying answers. Curate only assets permitted in recipient answers and review instructions/data scope rather than delegating output policy to chat.[C4]

### Q5: Why distinguish Snowflake versions?

Legacy UI stopped new roomsOct1,2026; UI retiresFeb1,2027 and all legacy accessJune1,2027. Current owners aren't automatically runners/providers. Resources are versioned, collaborations aren't; offerings are live, not snapshots. Retain input watermarks/resource versions/approvals/output contracts. Provider Enterprise and activation requirements affect TCO.[C5][C6]

### Q6: Are GCP/AWS always aggregate-only by default?

No cross-product blanket claim. BigQuery template-only defaults roll out by project/region and creation-time settings matter; view analysis rules/templates/egress still need checking. AWS aggregation/list/custom outputs differ and tables without analysis rules aren't queryable. Validate actual restrictive rules/configurations, not names or budget alerts as privacy certification.[C7][C8][C9]

### Q7: How review production and TCO across partners?

Assign owners/approvers/runners/receivers/payers; specify data/compute/output regions, metadata, rejected/suppressed outputs, versions/revocation/copies. Synthetic PoCs test approved/unapproved scopes, parameter/resource changes, output retention/audit, not reidentification or bypasses. Shared approved aggregates versus dedicated collaboration cross400-thousand checks/month under synthetic budgets, not feature equivalence or lowest-price claims.[C5][C10]

## 🧭 Architecture, decision tree and sequence

Partners retain their own bronze/silver, share minimal approved Gold/templates to controlled compute, review versioned results and separately authorize activation.

```mermaid
flowchart TD
 A[Retail media aggregate measurement] --> B{Only approved aggregate delivery?}
 B -->|Yes| F[Fabric/Gold sharing/consumer governance]
 B -->|Restricted joint compute| C[Purpose/roles/templates/output]
 C --> D{Partner estate?}
 D -->|Databricks| U[General/packaged/Genie Beta]
 D -->|Snowflake| S[Collaboration API/versions/migration]
 D -->|BigQuery| G[Template rollout/rules]
 D -->|AWS| W[Rule types/runner-receiver-payer]
 F --> V[Output/region/retention/audit acceptance]
 U --> V
 S --> V
 G --> V
 W --> V
 V --> H[Approved delivery/independent activation]
```

```mermaid
flowchart LR
 A[Retailer bronze/silver] --> AG[Approved minimal Gold A]
 B[Brand bronze/silver] --> BG[Approved minimal Gold B]
 AG --> C[Controlled collaboration compute]
 BG --> C
 T[Approved templates/parameters/resource versions] --> C
 P[Purpose/roles/output/region policies] --> C
 C --> R[Run result or explicit restriction]
 R --> H[Authorized output review]
 H --> O[Designated aggregate recipient]
 O --> X[Separately approved activation]
 L[Audit/retention/revocation/copy contracts] --> H
```

```mermaid
sequenceDiagram
 participant A as Owner A
 participant B as Owner B
 participant C as Collaboration
 participant H as Output review
 participant R as Recipient
 A->>C: Approved asset/policy/version
 B->>C: Approved asset/policy/version
 A->>C: Reviewed template/parameters
 B->>C: Required approval
 C-->>H: Versioned results or restrictions
 H->>R: Authorized output/scope only
 Note over C,R: Activation/copies require separate authority
```

![Collaboration separates owner data, approved compute, outputs and activation](enterprise-data-ai-20261221/retail-media-clean-room-output-contracts/architecture.en.svg)

**Read-only/no-copy/no-trust/prompt limits don't prove anonymity, aggregate-only output or activation authority; validate variants/configurations.**

## 📊 Platform and architecture decision matrix

| Platform/path | Buyer | Compute/output limits | Collaboration ownership | TCO/migration |
| --- | --- | --- | --- | --- |
| Fabric sharing [C1] | Approved aggregate delivery | Not dedicated clean-room templates | Consumer rights/regions/labels/contracts | Gold/query/governance; not equivalent |
| Databricks [C2][C3][C4] | UC/serverless partners | General notebooks vs Genie Beta roles | Code/sync/metadata/output review | Serverless/retention/onboarding |
| Snowflake [C5][C6] | Collaboration API partners | Owner/provider/runner/activation differ | Resource versions/live data/migration | Editions/warehouses/regions/migration |
| BigQuery [C7][C8] | GCP sharing/templates | Phased defaults/creation-time settings | Views/rules/TVF approvals/egress | Queries/retention/regions/template ops |
| AWS [C9][C10] | Configured-table partners | Aggregation/list/custom differ | Runner/receiver/payer/result regions | Compute/results/logs/review |

Approved aggregate sharing and restricted joint compute aren't feature-equivalent price comparisons. Satisfy purpose/output contracts first.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A approved aggregate delivery versus B dedicated coordination; thousand checks/month under the same approved output scope, not equal privacy capabilities or rates.

`A = 3000 + volume × 30; B = 9000 + volume × 15`

| Thousand collaboration checks/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 6,000 | 10,500 |
| 400 | 15,000 | 15,000 |
| 1,200 | 39,000 | 27,000 |

Synthetic collaboration crossover: **400** thousand collaboration checks/month. Onboarding/template review/compute/results/retention/migration included, not privacy efficacy or ad lift.

PoC targets, not partner analytics: approved templates/parameters/versions/roles/output scopes/rejection/suppression/regions/retention/copies/revocation/migration/sync.


## 🛠️ Presales and production checklist

- [ ] Restrict approved aggregate purposes; no individual lists
- [ ] Assign owners/approvers/runners/receivers/payers
- [ ] Minimize assets/metadata with approved versions
- [ ] Separate sharing/general/Genie Beta/Collaboration API
- [ ] Verify templates/parameters/rules/actual egress
- [ ] Approve source/compute/results regions and copy retention
- [ ] Record live watermarks/resources/runs/audits
- [ ] Authorize activation separately; don't claim all copies recalled

### Daily capability radar (verified vs unverified)

Verified this shift: Snowflake legacy retirement requires Collaboration API migration; Genie Clean Rooms remain Beta with frequency limits not answer-information limits; BigQuery template-only defaults are phased; Fabric Nov24 docs scope consumer governance. No same-day launch, anonymity certification or actual campaign results.[C1][C4][C5][C6][C7]

### Sources / 来源

- **[C1] [Fabric external data sharing](https://learn.microsoft.com/en-us/fabric/governance/external-data-sharing-overview)** — Live read-only OneLake shortcut sharing, not B2B semantic-model sharing or clean-room query restrictions. Provider governance doesn't automatically transfer to consumer.; accessed 2026-12-22.
- **[C2] [Databricks Clean Rooms](https://docs.databricks.com/aws/en/clean-rooms/)** — UC/serverless/OpenSharing requirements; approved notebooks/metadata/results visible by defined scopes. Packaged/Genie variants differ from general equal-privilege model.; accessed 2026-12-22.
- **[C3] [Databricks output tables](https://docs.databricks.com/aws/en/clean-rooms/output-tables)** — Temporary read-only outputs, runner-only versus shared output schemas differ; copied outputs need their own retention/access contract.; accessed 2026-12-22.
- **[C4] [Genie Clean Room Beta](https://docs.databricks.com/aws/en/clean-rooms/clean-room-genie-agent)** — Provider/recipient roles, synced agent changes and prompt frequency limit; daily prompt count doesn't bound information per answer or enforce aggregation.; accessed 2026-12-22.
- **[C5] [Snowflake collaboration overview](https://docs.snowflake.com/en/user-guide/cleanrooms/overview)** — Owner/provider/runner roles, YAML resources/versioning, live data offerings, runner pays analysis. Data providers need Enterprise; activation has separate conditions.; accessed 2026-12-22.
- **[C6] [Snowflake legacy clean-room retirement](https://docs.snowflake.com/en/user-guide/cleanrooms/pc-eol)** — Legacy UI new creation stoppedOct1,2026; UI retiresFeb1,2027, all legacy accessJune1,2027. Plan Collaboration API migration, not old provider/consumer tutorials.; accessed 2026-12-22.
- **[C7] [BigQuery data clean rooms](https://docs.cloud.google.com/bigquery/docs/data-clean-rooms)** — Default approved-template restrictions phased by project/region; creation-time setting, analysis rules on views and output controls require exact configuration.; accessed 2026-12-22.
- **[C8] [BigQuery approved query templates](https://docs.cloud.google.com/bigquery/docs/query-templates)** — TVF-based approved templates, creator/approver/subscriber and reference restrictions; policies aren't complete privacy certification.; accessed 2026-12-22.
- **[C9] [AWS Clean Rooms analysis rules](https://docs.aws.amazon.com/clean-rooms/latest/userguide/analysis-rules.html)** — Configured-table aggregation/list/custom rule types differ; no rule means no queries. Cross-table restrictive controls and template approval apply.; accessed 2026-12-22.
- **[C10] [AWS collaboration abilities and payer](https://docs.aws.amazon.com/clean-rooms/latest/userguide/create-collab-queries.html)** — Query/receive/pay abilities and allowed result regions are distinct; result delivery may cross regions. Documentation contains evolving membership guidance, so no blanket immutability assertion here.; accessed 2026-12-22.

> Retail aggregate-collaboration design; no actual identifiers/partner data, reidentification, rule bypass, individual outputs or ad activation/privacy certification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
