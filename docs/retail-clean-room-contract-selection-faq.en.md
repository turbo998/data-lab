# Retail collaboration FAQ: read-only sharing, controlled joint computation and natural-language answers are different contracts

> [中文](retail-clean-room-contract-selection-faq.md) · [H5](enterprise-data-ai-20261223/retail-clean-room-contract/workbench.en.html) · [7-Card](enterprise-data-ai-20261223/retail-clean-room-contract/cards.en.html)
> Public official sources and synthetic orchestration budgets. Architecture only: no clean room, identity matching, privacy algorithm, live query or model execution; no anonymity, compliance, disclosure or activation approval. Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Ask what may be disclosed first**: can a brand/retailer read approved detail, or only run controlled analyses and receive permitted outputs? Sharing is not one interchangeable architecture.
- **Choose A, governed data sharing**, when approved data access and recipient-governance responsibilities are acceptable. Fabric external sharing is read-only live access, not controlled computation or automatic downstream-policy propagation. [C1]
- **Choose B, a verified native clean-room contract**, when collaborators should not directly browse each other's underlying data. Specify code/templates, roles, outputs, retention, withdrawal and region rather than treating a product name as a privacy proof. [C2][C4–C7]
- **Choose C, separately reviewed natural-language access**, only with answer-boundary review. Genie Clean Room is Beta; answers can contain row-level/instruction information. Prompt counts do not bound answer information, and disabling downloads does not prevent reading/copying answers. [C3]
- **No threshold-anonymity simulator** is provided. The H5 shows contract guidance and explicit synthetic budgets, never production authorization.

## 🎯 Customer and architect Q&A

### Q1: Why not share both detailed datasets for a category-level promotion report?

Data/privacy owners first agree purpose, necessary fields, collaborators, permitted outputs and lifecycle. If only controlled results are allowed, do not start with general detail access and expect a report to repair the disclosure contract. The control plane defines roles, approved code/templates, versions and recipients; the native runtime computes; disclosure and marketing activation are reviewed separately. This study determines neither a customer's legal basis nor anonymity sufficiency. Qualified teams decide whether a formal privacy/legal assessment is needed.

### Q2: Why is Fabric no-copy read-only sharing not simply the same clean-room feature?

The verified contracts differ. Fabric external sharing creates a recipient OneLake shortcut with live read-only source access. Provider downstream labeling/DLP does not automatically propagate into the consumer tenant, while source access restrictions can still block consumption. [C1] Read-only restricts source modification; it does not mean approved aggregates only or automatically detail-free outputs. Fabric is a governed-sharing baseline here, not a claim of native equivalence or a claim that no other Azure/Fabric composition exists.

### Q3: Can default Databricks Clean Rooms and Genie Clean Rooms share one approval model?

No. Default collaboration runs approved notebooks in central serverless compute with Databricks/Unity Catalog/OpenSharing prerequisites; approved code can still emit data in its results. [C2] Genie Clean Room is a Beta provider-consumer agent path, not the default notebook/JAR workflow. Its documentation explicitly allows row-level/instruction information in answers. Prompt caps control frequency, and download controls do not establish an answer-disclosure boundary. Providers must curate allowed data and sync agent changes through the product mechanism. [C3] These are documented selection/configuration boundaries, not attack experiments.

### Q4: Which layer matters most in Snowflake, BigQuery and AWS?

Snowflake separates owner/provider/runner, offerings, templates, code specs, versions and edition/activation conditions; owner does not imply every run privilege. [C4] BigQuery's current full documentation describes approved-template defaults with phased project/region rollout: inspect the actual room mode. Room-level restrictions differ from resource analysis rules, so an older table-sharing excerpt cannot be generalized to a room with query restrictions enabled. [C5] AWS aggregation/list/custom rules differ; permitted list outputs can be row-level overlaps. Configured tables without a rule cannot be queried, and runner/payer can differ. [C6][C7]

### Q5: Do successful execution, aggregate output or a large threshold prove anonymity/compliance?

No threshold or privacy proof is supplied here. Record input rights, minimization, allowed analyses/parameters, output meaning, recipients, permitted reuse and retention/withdrawal evidence for qualified review. Results can exist in output tables, activation targets, BI caches and agent conversations; source revocation does not itself prove all derivatives deleted. Keep a proposed agent within reviewed templates/results rather than arbitrary execution. That is a reference design, not verified five-cloud agent interoperability.

### Q6: How compare TCO without treating no-copy as the only criterion?

First satisfy the disclosure contract, then compare participant accounts/formats, execution regions, code/template approvals, output recipients/deletion, audit and paying roles. Databricks has collaborator ecosystem prerequisites; Snowflake has edition/role conditions; BigQuery requires actual-mode checks; AWS external sources can incur source compute/egress; Fabric requires consumer governance. [C1–C7] Synthetic A=4000+10N and B=12000+2N intersect at 1000 jobs/month solely for distributed bilateral versus controlled orchestration assumptions, not equivalent vendor compute, quotes or permission to weaken disclosure.

## 🧭 Architecture, decision tree and sequence

Brand and retailer retain authorized sources. A control plane defines purpose, roles, region, allowed analysis and recipients. Native execution precedes independent disclosure/lifecycle review, then approved artifacts reach BI/agents.

```mermaid
flowchart TD
 A[Brand and retailer collaboration] --> B{Direct access to approved detail allowed?}
 B -->|Yes with clear responsibilities| C[Governed sharing plus consumer controls]
 B -->|No; controlled analyses only| D[Verify native clean-room analysis/runtime/output]
 B -->|Unknown| E[Owners define disclosure contract first]
 D --> F{Natural-language entry needed?}
 F -->|Yes| G[Review agent data answers sync and output]
 F -->|No| H[Reviewed templates or code]
 C --> I[Independent output recipient and retention review]
 G --> I
 H --> I
 I --> J[Publish permitted artifacts; separate activation approval]
```

```mermaid
flowchart LR
 B[Brand authorized source] --> X[Native resource registration]
 R[Retailer authorized source] --> X
 C[Control plane: purpose roles region templates code and output] --> Q[Allowed analysis scope]
 X --> E[Product-specific collaborative runtime]
 Q --> E
 E --> O[Results output tables or activation candidate]
 O --> V[Independent disclosure and lifecycle review]
 V --> G[Approved aggregate or other explicitly allowed product]
 G --> A[BI or curated agent explanation]
 L[Audit payer and retention records] -.-> V
```

```mermaid
sequenceDiagram
 participant D as Data providers
 participant C as Collaboration control
 participant E as Native runtime
 participant R as Output reviewer
 participant A as Authorized consumer
 D->>C: Purpose, permitted resources and recipient scope
 C->>C: Verify native roles, analysis mode, region and versions
 C->>E: Approved code/template or separately reviewed agent path
 E-->>R: Result and execution evidence
 R->>R: Check disclosure, recipient, retention and activation scope
 R-->>A: Approved output or explicit hold
 Note over D,A: Guidance only; no real data, privacy proof or activation
```

![Joint analysis: separate input access, execution and disclosure](enterprise-data-ai-20261223/retail-clean-room-contract/architecture.en.svg)

**Read-only, no-copy, clean-room naming, prompt quotas or successful execution alone prove neither aggregate-only disclosure, anonymity nor activation approval.**

## 📊 Platform and architecture decision matrix

| Platform/contract | Customer fit | Key boundary | Ecosystem/operations | TCO/PoC to validate |
| --- | --- | --- | --- | --- |
| Fabric external sharing [C1] | Approved cross-tenant source access | Read-only access; governance does not all propagate | Consumer policy, region and derived-output duties | Data/compute/transfer/review; not a native-equivalence claim |
| Databricks Clean Rooms / Genie [C2][C3] | Collaborators meet Databricks prerequisites | Default notebook approval differs from Genie Beta | Central serverless/output tables/agent scope and sync | Execution/source access/storage/code and answer review |
| Snowflake Data Clean Rooms [C4] | Snowflake data and template governance | Owner/provider/runner and edition/activation differ | Resource revisions, collaboration changes and recipients | Runner compute/licensing/cross-cloud/review |
| Google BigQuery clean rooms [C5] | BigQuery data and sharing ecosystem | Phased room-template defaults differ from resource rules | Inspect actual query mode, resources and output egress | Queries/slots/storage/governance; no native run |
| AWS Clean Rooms [C6][C7] | AWS or supported external sources | Aggregation/list/custom differ; runner may not pay | Configured tables/templates/rules/logs/output duties | Collaboration compute plus source compute/egress and review |

Compare disclosure/execution contracts, not abstract privacy scores. Native prerequisites, analysis mode and actual settings outrank the brand name; output rules are not legal conclusions.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N collaborative analysis jobs. A distributed bilateral orchestration 4000+10N; B controlled orchestration 12000+2N. Teaching engineering/governance budgets, not any cloud SKU; native licenses, compute, egress and legal assessment are incomplete.

`A = 4000 + volume × 10; B = 12000 + volume × 2`

| Collaborative analysis jobs/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 5,000 | 12,200 |
| 1,000 | 14,000 | 14,000 |
| 5,000 | 54,000 | 22,000 |

Synthetic orchestration-budget crossover: **1,000** collaborative analysis jobs/month. 1000 only equates assumptions. A path forbidden by disclosure requirements is not acceptable because cheaper. Complete region/source/runner/payer/output-specific quotes.

Documents, architecture and budget interactions only: no privacy checker, identity matching, threshold proof, native clean room or agent call. PoC native roles, analysis mode, region, output/download/activation, withdrawal and audit separately. Local page success cannot accept these controls.


## 🛠️ Presales and production checklist

- [ ] Approve purpose, classification, minimization and disclosure first
- [ ] Separate source sharing, allowed execution and result publication
- [ ] Check native accounts/edition/preview/region
- [ ] Separate owner/provider/runner/payer/output-recipient roles
- [ ] Record actual query mode, resource/code/template revisions and sync
- [ ] Require explicit secureDcrEnabled=true for mandatory BigQuery templates; HOLD if unsupported rather than omitting or setting false [C5]
- [ ] Review row-level answer possibilities; prompts/downloads are not proofs
- [ ] Cover output tables, activation, BI caches and agent history
- [ ] Decide formal privacy/legal review from actual data and purpose
- [ ] Never label a threshold/product/successful run an anonymity certificate

### Daily capability radar (verified vs unverified)

Shift tracking verified the current Genie Clean Room Beta contract: answers can expose row-level/instruction information and prompt caps control frequency only. [C3] The full current BigQuery page was fetched this round and confirms phased approved-template defaults, updating how older search excerpts must be read. [C5] Access dates are not launch dates; no deployed-customer claim is made.

### Sources / 来源

- **[C1] [Fabric external data sharing](https://learn.microsoft.com/en-us/fabric/governance/external-data-sharing-overview)** — Official page fetched. Read-only live OneLake sharing differs from restricted joint computation. Provider governance does not automatically flow into the consumer tenant; source access restrictions remain enforced.; accessed 2026-12-24.
- **[C2] [Databricks Clean Rooms overview](https://docs.databricks.com/aws/en/clean-rooms/)** — Official page fetched. Default collaboration uses central serverless compute and approved notebooks; participants require Databricks/Unity Catalog/OpenSharing. Approved notebook results/output tables can contain data.; accessed 2026-12-24.
- **[C3] [Genie Clean Rooms](https://docs.databricks.com/aws/en/clean-rooms/clean-room-genie-agent)** — Official page fetched. Beta provider-consumer model differs from default notebooks. Answers can include row-level data/instruction information; daily prompt limits do not bound answer information.; accessed 2026-12-24.
- **[C4] [Snowflake Data Clean Rooms overview](https://docs.snowflake.com/en/user-guide/cleanrooms/overview)** — Official page fetched. Owner/provider/analysis-runner roles differ; templates/data offerings/code specs are resources. Edition, activation, resource-version and collaboration-change boundaries require separate review.; accessed 2026-12-24.
- **[C5] [BigQuery data clean rooms](https://docs.cloud.google.com/bigquery/docs/data-clean-rooms)** — Full official page independently read over HTTPS during canonical review. Approved-template defaults are phased by project/region and differ from resource rules. When unavailable, omitting secureDcrEnabled can create an unrestricted room; require explicit true when restrictions are mandatory and hold on FAILED_PRECONDITION. No room creation or API was executed.; accessed 2026-12-24.
- **[C6] [AWS Clean Rooms overview](https://docs.aws.amazon.com/clean-rooms/latest/userguide/what-is.html)** — Official page fetched. Analysis runner/payer can differ. Supported source paths include S3/Glue and documented external sources; external Snowflake queries can incur source compute and egress.; accessed 2026-12-24.
- **[C7] [AWS Clean Rooms analysis rules](https://docs.aws.amazon.com/clean-rooms/latest/userguide/analysis-rules.html)** — Official page fetched. Aggregation, list and custom contracts differ. A configured table without an analysis rule cannot be queried; permitted list outputs are not necessarily aggregates.; accessed 2026-12-24.

> Retail collaboration architecture/privacy-review preparation, not legal advice, formal DPIA, anonymity proof or production authorization. Public sources and synthetic budgets only; AI-assisted synthesis. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
