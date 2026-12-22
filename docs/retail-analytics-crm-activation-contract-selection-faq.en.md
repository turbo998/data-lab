# Retail CRM activation FAQ: why is a lakehouse audience not authorization to write an agent's answer into business systems?

> [中文](retail-analytics-crm-activation-contract-selection-faq.md) · [H5](enterprise-data-ai-20261222/retail-analytics-crm-activation-contract/workbench.en.html) · [7-Card](enterprise-data-ai-20261222/retail-analytics-crm-activation-contract/cards.en.html)
> Controlled activation/synthetic budgets only; no customer data, audience generation, CRM writes, flow authorization, email/Teams or marketing delivery. Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Analytics is not action authority**; candidates need approved purpose/current eligibility/target fields/identity/revisions.
- **Choose A for qualified low-code outbound**, or B for controlled API gateways with engineering for concurrency/review/reconciliation. Neither grants admin writes to LLMs.
- **Connector direction/actions matter**: cited Lakeflow/Openflow paths ingest, while Fabric Copy/AppFlow document destinations. [P2–P6]
- **Upsert is not complete business idempotency**; keys, stale revisions, partial failures, clearing/removal/deletion and readback differ.
- **Triggers, record application and business completion are separate evidence**, not one successful flow.
- **Five-platform components do not automatically inherit rights/purpose or loop-safe synchronization**.

## 🎯 Customer and architect Q&A

### Q1: Why may an analyst read a segment but not update CRM?

Read access and business mutations have different rights/owners. Candidates need approved purpose/audiences/regions, target-field ownership and current eligibility/consent evidence, including changes while queued. Fabric Data Agent is read-only; adding a writer does not make its answer authorization. [P7] This study designs controlled service/tag updates without customer profiles, messages or sensitive personal inferences.

### Q2: Why does a Salesforce connector not prove writeback?

Each has source/destination/action scope. Cited Lakeflow/Openflow connectors replicate Salesforce into platforms; Datastream describes a Salesforce source. [P3–P5] Fabric Copy supports Insert/Upsert and AppFlow source/destination, subject to object/API/auth/network/business qualification. [P2][P6] Do not declare entire platforms lack outbound options from one ingestion page, or confuse Snowflake Data Cloud bidirectional sharing with arbitrary CRM-object writes.

### Q3: Does External-ID upsert prevent duplicates, stale work and loops?

Not by itself. Fabric requires a configured non-null Salesforce External ID; still validate keys, duplicate inputs, target scope, stale revisions, concurrency and retries. [P2] Link candidate/policy/intent versions to record outcomes and readback. Reingested writes need field authority/provenance/revision rules, not become fresh instructions endlessly. Bidirectional connectivity is not automatic loop-safe merging.

### Q4: How map NULL, segment exit, ineligibility and deletion?

Approve distinct operations rather than deleting contacts by default. Fabric ignore-null retains existing update/upsert values; disabling it can write NULL, with insert-specific behavior. [P2] Missing rows are not automatic deletion authority. Business/privacy owners define clear/removal/revocation/disposition/unknown semantics. Unsupported required operations need a qualified alternative or explicit stop, not stale eligibility or broader access. No protection/consent bypass is provided.

### Q5: Why read back after a successful trigger/flow?

Detection/start does not prove every record was accepted, business validation completed or latest target state reconciled. [P1] Separate acceptance/record failures/asynchronous completion/readback and bounded retries. Review dry-run impacts/stop conditions before activation. Vendor detection latency is not full activation SLA, and none was measured here.

### Q6: How do five platforms close the loop without universal write agents?

Fabric combines approved products/triggers with independent Copy/Power Automate/API writers; Databricks Gold needs separately qualified outbound; Snowflake separates Bulk ingestion, Data Cloud sharing and target APIs; GCP products/source sync need approved outbound; AppFlow qualifies destination operations with business gates. [P1–P7] Approve authors/runtime connections/targets/audiences separately. Managed reverse-ETL candidates also need verified actions/NULL/deletes/receipts/protection/licenses. One candidate's docs required sign-in, so details were not verified or accessed by alternate routes.

### Q7: How compare TCO/PoCs fairly?

At matched approved target changes/objects/fields/eligibility/partial failures/readback/protection/recovery, synthetic A low-code=1200+9000N and B API gateway=4200+3000N cross at N=0.5 million changes/month, not API prices. Missing required removals/deletes makes a cheaper path ineligible until re-scoped. Include queries/candidates/triggers/connections/API quotas/queues/retries/writes/readback/review/logging/recovery/on-call. Approved synthetic/sandbox tests cover changed eligibility, duplicates/NULL, stale work, partial errors, feedback loops and stops/compensation. None ran, so no success or business lift claims.

## 🧭 Architecture, decision tree and sequence

Approved candidates pass purpose/eligibility/change-plan review, then an independent least-privilege writer with record receipts/readback. Analytics and triggers do not approve effects.

```mermaid
flowchart TD
 A[Retail analytics to CRM service tags] --> B[Approve purpose objects fields eligibility region identity]
 B --> C[Version candidate diffs and impact]
 C --> D{Low-code target supports all mandatory actions?}
 D -->|Yes| E[Qualified workflow and business gate]
 D -->|Fine control or another capability| F[Controlled API writer or approved alternative]
 E --> G[Review bounded queue/retry plan]
 F --> G
 G --> H{Current eligibility/version/scope valid?}
 H -->|No| I[Explicit stop/limit; no broader access]
 H -->|Yes| J[Approved operations with record results]
 J --> K[Readback/reconciliation/loop prevention]
 K --> L[Qualified completed scope or explicit failures]
```

```mermaid
flowchart LR
 G[Approved Gold candidate revision] --> P[Purpose eligibility and field-ownership gate]
 P --> D[Versioned change plan and dry run]
 D --> A[Authorized review and bounded queue]
 A --> W[Least-privilege destination writer]
 W --> C[Qualified CRM object/field operation]
 C --> R[Per-record status and readback]
 R --> V[Reconciliation and explicit partial/failure state]
 V --> L[Approved operational evidence]
 C --> I[Independent governed ingestion back to analytics]
 I --> G
 F[Field authority revision and loop prevention] --> I
```

```mermaid
sequenceDiagram
 participant O as Business owner
 participant G as Activation gate
 participant W as Qualified writer
 participant C as CRM destination
 O->>G: Approved purpose fields scope candidate revision
 G->>G: Check current eligibility keys version impact
 G->>W: Authorized bounded intent
 W->>C: Supported least-privilege operation
 C-->>W: Record outcomes or explicit errors
 W->>C: Authorized readback/reconciliation
 C-->>G: Target state and unresolved records
 G-->>O: Qualified scope or explicit partial/failure
 Note over O,C: No customer data, profiles, CRM calls, credentials or messages
```

![Retail activation: candidates to qualified target state](enterprise-data-ai-20261222/retail-analytics-crm-activation-contract/architecture.en.svg)

**Segments are not write authority; ingestion is not writeback; upsert is not all idempotency; triggers are not business completion.**

## 📊 Platform and architecture decision matrix

| Platform path | Customer fit | Direction/action contract | Business/access boundary | TCO/PoC focus |
| --- | --- | --- | --- | --- |
| Fabric [P1][P2][P7] | Gold/Activator with qualified workflows | Triggers/read-only agents versus Salesforce Copy destinations | External IDs/NULL/candidates/runtime purpose/target gates | Queries/triggers/APIs/readback/review/recovery; no notifications sent |
| Databricks [P3] | UC/Gold with approved outbound integration | Cited Lakeflow ingests, not writeback proof | Separate target APIs/field authority/eligibility/receipts | Pipelines/candidates/connections/gateways/review/ops |
| Snowflake [P4] | Warehouse products/Salesforce integration | Bulk ingestion differs from Data Cloud bidirectional sharing | Zero-copy names do not establish target-object actions | Warehouse/sync/sharing/API/readback/governance; no universal writes |
| GCP [P5] | BQ products with approved outbound | Datastream Salesforce is source ingestion | Official excerpts; target API/identity/eligibility/receipts separate | Queries/orchestration/calls/errors/ops; no inferred native equivalence |
| AWS AppFlow [P6] | Qualified Salesforce/AWS flows | Source and destination documented; actions/API/network matter | Bidirectional is not field authority/loop safety/eligibility | Flows/APIs/queues/readback/licenses/monitoring/recovery/ops |

Compare controlled activation pipelines, not ingestion/sharing/triggers/writes/business consent as one permission.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month; N million matched approved target changes with all required operations/eligibility/readback/protection/recovery. A low-code, B controlled gateway; missing capability requires re-scoping, not brand rates.

`A = 1200 + volume × 9000; B = 4200 + volume × 3000`

| Million eligible target changes/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 0.1 | 2,100 | 4,500 |
| 1 | 10,200 | 7,200 |
| 5 | 46,200 | 19,200 |

Synthetic activation implementation intersection: **0.5** million matched approved target changes/month. 0.5 million/month is hypothetical, not API quota, throughput or campaign-effect threshold.

No customer records/connections/grants/upserts/deletes/flows/emails/Teams/marketing. No measured application/eligibility/readback rates, latency or lift. GCP uses official indexed excerpts.


## 🛠️ Presales and production checklist

- [ ] Approve purpose/audience/objects/fields/region/runtime identity
- [ ] Separate ingestion/sharing/triggers/destination operations
- [ ] Validate execution-time eligibility, not just old candidates
- [ ] Define IDs/duplicates/NULL/stale revisions/concurrency
- [ ] Approve removal/revocation/clear/delete mappings separately
- [ ] Separate acceptance/records/business completion/readback/partial errors
- [ ] Test field authority/feedback/retries/stops/recovery
- [ ] Include API quotas/readback/review/logs/errors/on-call

### Daily capability radar (verified vs unverified)

Fabric Copy documents Insert/Upsert and NULL semantics, not every removal/delete. [P2] Openflow distinguishes Bulk ingestion from Data Cloud bidirectional sharing; AppFlow explicitly supports Salesforce sources/destinations. [P4][P6] Some Activator business-event actions retain Preview scope. [P1] No activation/notifications ran.

### Sources / 来源

- **[P1] [Fabric Activator detection and actions](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/data-activator/activator-introduction)** — Rules can trigger qualified workflows/actions; a detection trigger is not itself proof of CRM destination authorization, per-record success or marketing permission. No rules/notifications were activated.; accessed 2026-12-23.
- **[P2] [Fabric Salesforce copy source and destination](https://learn.microsoft.com/en-us/fabric/data-factory/connector-salesforce-copy-activity)** — This specific connector supports destination Insert/Upsert, with non-null configured External ID and explicit ignore-null behavior. This is separate from mirroring/ingestion-only connectors and from generic delete/segment-removal semantics.; accessed 2026-12-23.
- **[P3] [Lakeflow Salesforce ingestion](https://docs.databricks.com/aws/en/ingestion/lakeflow-connect/salesforce-concepts)** — The described connector ingests Salesforce into Databricks. It does not by itself establish reverse-ETL writeback, nor prove that the entire platform lacks other approved outbound options.; accessed 2026-12-23.
- **[P4] [Openflow Salesforce Bulk API direction](https://docs.snowflake.com/en/user-guide/data-integration/openflow/connectors/salesforce-bulk-api/about)** — This connector replicates Salesforce to Snowflake. The page separately describes Salesforce Data Cloud zero-copy bidirectional integration; do not conflate that distinct data-sharing contract with arbitrary Sales Cloud object mutations.; accessed 2026-12-23.
- **[P5] [Datastream Salesforce source](https://docs.cloud.google.com/datastream/docs/sources-salesforce)** — Official indexed excerpts describe Salesforce as a source with REST/Bulk APIs and configured polling. Direct retrieval failed; this evidence does not establish an outbound CRM write interface or its current project limits.; accessed 2026-12-23.
- **[P6] [Amazon AppFlow Salesforce source and destination](https://docs.aws.amazon.com/appflow/latest/userguide/salesforce.html)** — Source and destination are both documented, with account/API/authentication/network/operation requirements. Bidirectionality is connector-specific, not automatic field ownership or loop-safe two-way synchronization.; accessed 2026-12-23.
- **[P7] [Fabric Data Agent read-only scope](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Analytical Data Agent connections are read-only. Composing its outputs with a writer requires a separate authorized workflow and business gate, not permission inherited from a natural-language answer.; accessed 2026-12-23.

> Controlled retail activation, not individual profiling, campaign delivery, target writes, privacy/legal approval or a model benchmark. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
