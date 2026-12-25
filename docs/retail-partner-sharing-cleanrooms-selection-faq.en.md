# Retail partner collaboration FAQ: data sharing, controlled analysis and natural-language questions are different contracts

> [中文](retail-partner-sharing-cleanrooms-selection-faq.md) · [H5](enterprise-data-ai-20261225/retail-partner-sharing-cleanrooms/workbench.en.html) · [7-Card](enterprise-data-ai-20261225/retail-partner-sharing-cleanrooms/cards.en.html)
> Enterprise retail partner reference and synthetic support budgets. No real members/channels shared, clean rooms or matching run; no anonymity or marketing authority certified. Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Use native sharing for approved readable products**: fix grain/audience/purpose/regions/updates/exit. Read-only/zero-copy does not prevent copied results. [C1–C3][C6][C9]
- **Use clean rooms when computation must be controlled without raw access**: qualify participants/code/templates/joins/aggregation/output/storage. Different rules permit different results, not automatically aggregates only. [C4][C8][C10]
- **Review partner language questions separately**: Genie Clean Room Beta prompt frequency is not information-volume control;answers can contain rows and download-disabled content remains copyable. [C5]
- **Separate tenant/region identities and data paths**: Fabric provider controls do not automatically run in consumer tenants;Snowflake direct shares differ from regional replicas;Databricks native/open protocols differ. [C1][C3][C6][C7]
- **Matching/aggregates/cohort thresholds do not prove anonymity, causality or activation rights**: analysis, disclosure and CRM/ad activation have separate approvals.

## 🎯 Customer and architect Q&A

### Q1: Should a brand/retailer choose sharing or a clean room?

Decide whether partners may directly read a specific approved data product. SKU/period sales or inventory sharing can be appropriate;allowed joint statistics but forbidden raw member lists need controlled-compute/output contracts. Language questions change UX, not disclosure authority. Define keys/grain/columns/queries/recipients/purpose/retention/exit/activation first.

### Q2: Does Fabric cross-tenant sharing transfer source RLS/labels/DLP?

In-place read-only shortcuts do not turn provider governance into consumer-local policies;consumers control their readers/guests and access may cross regions. [C1] Source access-blocking policies can still apply without establishing identical labels/export encryption. OneLake identity paths differ:Direct Lake overSQL/T-SQL delegated modes use calling-owner rights, unlike User identity/Direct Lake overOneLake. [C2] Zero-copy plus source access is not a complete partner-audience design.

### Q3: How do OpenSharing, standard Clean Rooms and Genie differ?

Native Databricks-to-Databricks/open protocols differ in assets and identities. [C3] Standard central serverless/code approval controls execution, but outputs need content review and packaged/Genie models differ from equal collaborator privileges. [C4] Genie Beta requires provider sync;prompt limits are frequency, not answer-volume constraints. Answers can contain rows/instructions and disabling downloads does not prevent reading/copying. [C5] Chat/clean-room branding does not establish aggregation-only.

### Q4: How do Snowflake, BigQuery and AWS compare?

Snowflake same-region direct shares avoid consumer copies and charge consumer query compute;cross-region replicas/auto-fulfillment add storage/refresh/region costs. [C6][C7] Clean Rooms separates owner/provider/runner and edition/template/output requirements;owner is not automatically a runner. [C8] BigQuerylinked datasets were verified through official search only;complete egress/region rules were not fetched, so no universal export prevention claimed. [C9] AWSaggregation/list/custom differ:lists can expose rows, custom templates need approval and restrictive controls combine;no rule means no queries. [C10]

### Q5: How can approved analysis avoid becoming unapproved disclosure/marketing lists?

Separate execution, disclosure and activation. Constrain columns/joins/templates and review output grain, inference risk, source/period/version, recipients/purpose. Contract export/retention/downstream computation/revocation. Pseudonyms, hash matching and minimum cohorts do not alone prove anonymity;descriptive results do not prove causal lift. Questions consume approved results, not automatic CRM/ad lists. This study implements no privacy mechanism or certification.

### Q6: What belongs in PoC/TCO, and when is sharing simpler?

Native sharing can reduce pipelines when readable grain is already approved, but regions/replicas/query compute/consumer governance/contracts remain costs. Do not choose cheap sharing by weakening disclosure. Test partner roles, unapproved templates, output grain, source updates/agent sync/revocation/exported results/regions. Budget preparation/compute/query/AI/results/network/approvals/audit/support. SyntheticA=3200+160N/B=11200+60N model native-sharing versus controlled-compute support;80partners is arithmetic, not privacy or performance.

## 🧭 Architecture, decision tree and sequence

Providers prepare approved products or controlled inputs. Sharing and central computation have distinct identity/execution contracts;review disclosure then separate activation/lifecycle. Consumer governance is not assumed inherited.

```mermaid
flowchart TD
 A[Retail partner analytics] --> B[Fix purpose grain output recipients]
 B --> C{Approved direct product reads?}
 C -->|Yes| S[Native sharing;consumer identity policy region]
 C -->|No| R[Controlled analysis;template join output]
 S --> V[Updates revocation exported-result lifecycle]
 R --> V
 V --> Q{Language questions needed?}
 Q -->|Yes| G[Approved results;Agent sync/information scope]
 Q -->|No| O[Reviewed output contract]
 G --> O
 O --> P{CRM/ad activation?}
 P -->|Yes| H[Separate consent purpose approval]
 P -->|No| N[Keep analytical disclosure scope]
```

```mermaid
flowchart LR
 B[Partner purpose/disclosure contract] --> D[Approved products/inputs]
 D --> S[Native read-only sharing]
 D --> C[Approved central computation]
 S --> V[Consumer identities/governance]
 C --> O[Reviewed output]
 V --> O
 O --> A[BI/scoped language questions]
 A --> R[Approved disclosure/retention]
 R --> X[Separate activation authority]
 P[Regions versions revocation audit] -.-> S
 P -.-> C
 P -.-> R
```

```mermaid
sequenceDiagram
 participant P as Provider
 participant C as Consumer
 participant A as Share/analysis service
 participant R as Disclosure reviewer
 P->>C: Approved purpose grain fields retention region
 P->>A: Product or controlled analysis inputs
 C->>A: Authorized read/permitted analysis
 A-->>R: Output source/template/version scope
 R-->>C: Approved disclosure or HOLD
 Note over P,C: Live read-only access does not erase exports or authorize activation
```

![Retail partners: sharing,analysis and questions](enterprise-data-ai-20261225/retail-partner-sharing-cleanrooms/architecture.en.svg)

**Raw reads, controlled computation, disclosure and activation differ. Provider/consumer policies, code/agent versions, replicas and result lifecycle need separate acceptance.**

## 📊 Platform and architecture decision matrix

| Platform | Sharing/compute path | Identity/governance boundary | Output/AI boundary | Acceptance/regions | TCO ownership |
| --- | --- | --- | --- | --- | --- |
| Fabric [C1][C2] | In-place external shortcuts | Source/consumer controls differ;identity modes | Not aggregate-only;consumer output review | Guests/regions/revocation/delegated/user | Preparation/query/BI/AI/consumer support |
| Databricks [C3–C5] | OpenSharing/central Clean Rooms | Native/open/packaged/Genie differ | Code/output/Agent sync;prompt not volume cap | Protocols/assets/templates/outputs/region | Serverless/query/AI/results/approvals/support |
| Snowflake [C6–C8] | Direct share/replica/Clean Rooms | Provider/consumer vsowner/provider/runner | Data offerings/templates/activation separate | Region replicas/editions/output/revocation | Query/storage/replicas/templates/support |
| BigQuery [C9] | Listings/linked read-only datasets | Subscriber/consumer policies qualified | Complete egress/AI contracts not fetched | Official search evidence;native PoC pending | Preparation/query/BI/network/governance |
| AWS [C10] | Configured tables/analysis rules | Restrictive rules combine;no rule/noquery | Aggregation/list/custom differ | Templates/joins/rows/thresholds/lifecycle | Compute/preparation/query/output/audit |

Not an anonymity/privacy-strength leaderboard. Products authorize different reads/computation/results. No source copy does not mean no output copy.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month:Npartners;native-sharing supportA=3200+160N, controlled-compute supportB=11200+60N. Not privacy strength, compute prices or partner benefit.

`A = 3200 + volume × 160; B = 11200 + volume × 60`

| Collaboration partners N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 4,800 | 11,800 |
| 80 | 16,000 | 16,000 |
| 200 | 35,200 | 23,200 |

Synthetic support-budget crossover: **80** collaboration partners. 80 is teaching arithmetic, not anonymity/security/region/performance thresholds.

No real sharing, clean rooms, questions or matching executed. No anonymity/region/output confidentiality/marketing outcomes validated.


## 🛠️ Presales and production checklist

- [ ] Fix purpose fields joins grain outputs recipients
- [ ] Decide direct reads versus controlled analysis
- [ ] Qualify provider/consumer identities/local policy
- [ ] Version and sync templates/code/Agent configs
- [ ] Approve aggregation/list/custom outputs separately
- [ ] Prompt/download controls are not confidentiality mechanisms
- [ ] Qualify direct-region references versus replicas/network
- [ ] Revocation is not exported-result deletion
- [ ] Separate activation consent/purpose/authority
- [ ] Quote preparation/compute/AI/results/regions/audit/support

### Daily capability radar (verified vs unverified)

No verified December 25/26 launch. Current Databricks uses OpenSharing;Genie Clean Room Beta can return rows and prompt limits don't cap information. [C3][C5] Fabric consumer-governance and Snowflake region-replica contracts verified. [C1][C7] These are current boundaries, not same-day anonymity breakthroughs.

### Sources / 来源

- **[C1] [Fabric external data sharing](https://learn.microsoft.com/en-us/fabric/governance/external-data-sharing-overview)** — Official page fetched: in-place cross-tenant read-only shortcuts; provider governance does not automatically execute in consumer tenant, recipient controls local access and data may cross regions.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[C2] [OneLake shortcut identities](https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcuts)** — Official page fetched: internal/external paths and source identity; Direct Lake over SQL/T-SQL delegated mode differs from user identity/Direct Lake over OneLake. Shortcut deletion does not delete source.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[C3] [Databricks OpenSharing](https://docs.databricks.com/aws/en/delta-sharing/)** — Official page fetched: current OpenSharing name, Databricks-to-Databricks versus open protocols, recipient/authentication and supported assets differ. Email delivery Beta is not a new protocol.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[C4] [Databricks Clean Rooms](https://docs.databricks.com/aws/en/clean-rooms/)** — Official page fetched: central serverless compute, collaborator/notebook approvals and output tables; packaged/Genie provider-consumer models differ. Approved output can contain row data.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[C5] [Genie Clean Rooms](https://docs.databricks.com/aws/en/clean-rooms/clean-room-genie-agent)** — Official page fetched: Beta, provider agent sync, prompts/day limit not information-volume control; answers can include row-level data/instructions and disabling downloads doesn't prevent copying.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[C6] [Snowflake secure sharing](https://docs.snowflake.com/en/user-guide/data-sharing-intro)** — Official page fetched: same-region direct shares/read-only imported DBs and consumer query compute; cross-region uses replication/auto-fulfillment, not universal no-copy.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[C7] [Snowflake cross-region sharing](https://docs.snowflake.com/en/user-guide/secure-data-sharing-across-regions-platforms)** — Official page fetched: replica data per region, refresh/replication and residency restrictions; sharing transport is distinct from consumer permissions/purpose.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[C8] [Snowflake Data Clean Rooms](https://docs.snowflake.com/en/user-guide/cleanrooms/overview)** — Official page fetched: owner/provider/analysis-runner roles, edition/policy requirements, versioned resources and analysis/activation outputs; owner not automatically runner.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[C9] [BigQuery sharing](https://docs.cloud.google.com/bigquery/docs/analytics-hub-introduction)** — Official search excerpts verified: listings/linked read-only datasets reference shared datasets without replication. Direct fetch encountered transport failures; no unverified egress/region guarantee inferred.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[C10] [AWS Clean Rooms analysis rules](https://docs.aws.amazon.com/clean-rooms/latest/userguide/analysis-rules.html)** — Official page fetched: aggregation/list/custom rules and restrictive controls across tables; list rules can return row lists; no rule means tables cannot be queried.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> Retail partner reference for data/identity/privacy/application review. Public sources and synthetic budgets;no disclosure/anonymity/marketing approval. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
