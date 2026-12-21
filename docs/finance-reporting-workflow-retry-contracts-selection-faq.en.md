# Finance workflow FAQ: retries, repairs and backfills differ, and successful orchestration does not guarantee one business effect

> [中文](finance-reporting-workflow-retry-contracts-selection-faq.md) · [H5](enterprise-data-ai-20261221/finance-reporting-workflow-retry-contracts/workbench.en.html) · [7-Card](enterprise-data-ai-20261221/finance-reporting-workflow-retry-contracts/cards.en.html)
> Synthetic reporting orchestration/budgets; no schedules/workflows/jobs/repairs/graph changes/postings or report messages. Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric** pipelines support activity retries with Preview conditional policies and deadline-relevant waits, not universal idempotency.[W1]
- **Databricks** repairs selected terminal tasks using current settings/parameters; preserve run/repair versions and business identities.[W2]
- **Snowflake** now has staged/committed Task Graph definitions, not an automatic schedule start or financial approval.[W3]
- **GCP/AWS** require method/LRO retry or Standard/SyncExpress/AsyncExpress scopes, not blanket external exactly-once claims.[W4][W5][W6]
- **Shared gate**: company/period/source/code/parameter run contracts, classified reads/writes/effects/approvals, explicit partial/unknown/terminal states and actual receipts.

## 🎯 Customer and architect Q&A

### Q1: Why isn't month-end reporting just scheduled SQL?

ERP arrivals, quality, computation, evidence, approval and delivery differ. Pin periods/snapshots/watermarks/releases and real dependencies; separate data writes and publication. Green tasks/model suggestions don't prove complete finance data/approval. No ledger postings or report sends are performed.

### Q2: How distinguish retries, repairs and backfills?

Retry repeats a transient operation; repair reruns selected tasks/dependencies within a run; backfill recalculates declared history. Preserve original scope/source/code/parameters/output versions. New sources/parameters require explicit restatements/releases; analytical reruns must not repeat completed external business effects.

### Q3: Do Fabric backoff/conditions prevent duplication?

Backoff reduces transient upstream load, not side effects. Enabled retries without conditions can retry all failures; authentication/data defects won't necessarily recover. Conditions are Preview and activity/error-field specific. Wait occurs before predicate evaluation, so even skipped retries can consume deadlines. Use absolute deadlines/status/idempotent outputs, not only retry counts.[W1]

### Q4: Does Lakeflow repair resume original code at failure?

No. Terminal tasks may be repaired while others run, but running targets must finish/cancel first. Repairs restart tasks using current settings/overrides while preserving original graph shape. Partial appends/APIs aren't automatically idempotent. Record repairIDs/source/code/parameter/control evidence, not current reruns as original-snapshot reproduction.[W2]

### Q5: What is atomic Task Graph deployment?

Staged graph edits become a committed definition for subsequent runs; in-flight runs keep their original committed version. COMMIT doesn't start schedules; RESUME/SUSPEND affect lifecycle. This is definition atomicity, not SQL/external/report-send business atomicity. Current staged definitions aren't necessarily deployed.[W3]

### Q6: How cite GCP/AWS guarantees correctly?

Google method-based policies distinguish LRO poll failures from starting jobs and individual request from operation timeouts; service-account rights remain required. AWSStandard exactly-once has explicit Retry scope; AsyncExpress is at-least-once, SyncExpress at-most-once with different duration/history/integrations. New executions/manual backfills/external uncertainty still need business identities/receipts.[W4][W5][W6]

### Q7: How compare TCO/acceptance?

Match sources/tasks/dependencies/waits/approvals/history/concurrency/deadlines. Test partial outputs/lost receipts/cancellation/polls/version changes/isolation. Include orchestration steps/polling/execution/downstream compute/state/evidence/review. Synthetic shared versus dedicated cross-ERP paths cross300-thousand checks/month, not productionSLA or cheapest-cloud proof.

## 🧭 Architecture, decision tree and sequence

Versioned run contracts orchestrate ERP inputs/calculations. Readiness/owner approval gates publication; retries/repairs/backfills coordinate effects through independent states/receipts.

```mermaid
flowchart TD
 A[Cross-ERP financial reporting] --> B[Inputs/code/parameters/run identity/deadline]
 B --> C{Orchestration estate?}
 C -->|Fabric| F[Activities/Preview conditional retries]
 C -->|Databricks| D[Multitask repairs/current settings]
 C -->|Snowflake| S[Staged/committed Task Graph]
 C -->|GCP| G[Retry/LRO/service accounts]
 C -->|AWS| W[Standard vs Sync-AsyncExpress]
 F --> V[Partials/uncertainty/versions/effects/approval]
 D --> V
 S --> V
 G --> V
 W --> V
 V --> H[Auditable publication/scoped guarantees]
```

```mermaid
flowchart LR
 E[ERP sources/controls] --> M[Run manifest/period/snapshot/code]
 M --> O[Orchestrator dependencies]
 O --> R[Read/transform tasks]
 R --> W[Idempotent scoped outputs]
 W --> G[Readiness/owner approval]
 G --> P[Independent publish/delivery]
 P --> L[Receipts/uncertainty ledger]
 F[Retry/repair/backfill policy] --> O
 F --> L
 A[Audit/cancel/terminal/deadline] --> O
 A --> G
```

```mermaid
sequenceDiagram
 participant M as Run contract
 participant O as Orchestrator
 participant T as Task
 participant R as Readiness
 participant P as Publish
 M->>O: Scope/snapshot/code/params/deadline
 O->>T: Versioned attempt
 T-->>O: Terminal/partial/unknown/outputIDs
 O->>O: Classify retry/repair/backfill
 O-->>R: Complete controls/versioned outputs
 R->>P: Authorized release only
 P-->>R: Actual receipt or uncertainty
 Note over O,P: Definition commits/retries aren't approvals
```

![Finance orchestration separates run versions, recovery and approvals](enterprise-data-ai-20261221/finance-reporting-workflow-retry-contracts/architecture.en.svg)

**Definition commits, scheduling retries and business approval differ; uncertain outcomes aren't fixed by inventing fresh full reruns.**

## 📊 Platform and architecture decision matrix

| Platform/path | Buyer | Retry/version boundary | Engineering ownership | TCO/acceptance |
| --- | --- | --- | --- | --- |
| Fabric [W1] | Data Factory/BI | Preview conditions/wait-before-check | Activities/errors/deadlines/idempotent outputs | Pipelines/compute/waits/review |
| Databricks [W2] | Multitask engineers | Repair restarts/current settings | Run-repairIDs/source/code/partial controls | Jobs/compute/reruns/evidence |
| Snowflake [W3] | Warehouse task chains | Graphcommit isn't data transaction/schedule | Versions/overlap/effects/approval | Warehouse/serverless/tasks/history |
| GCP [W4][W5] | Workflow/API teams | Method retries/LROpoll/timeouts differ | SA/operationIDs/terminal/effect states | Steps/polls/jobs/state |
| AWS [W6] | Serverless workflows | Standard/Sync-AsyncExpress guarantees differ | Types/history/callbacks/identities/effects | Transitions or execution resources/downstream |

Match business dependencies/recovery contracts, not execution labels extended to fresh runs/external systems/financial finality.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A shared data pipelines versus B dedicated cross-ERP coordination; thousand checks/month with matched waits/history/approval/retention, not rates orSLAs.

`A = 1800 + volume × 16; B = 5400 + volume × 4`

| Thousand workflow checks/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 2,600 | 5,600 |
| 300 | 6,600 | 6,600 |
| 1,200 | 21,000 | 10,200 |

Synthetic orchestration crossover: **300** thousand workflow checks/month. Orchestration/polls/compute/state/review included, not business exactly-once or recovery-success guarantees.

PoC targets, not runs: partial writes/terminal cancellation/lost receipts/source-code-parameter changes/parallel repair/waits/deadlines/effect isolation.


## 🛠️ Presales and production checklist

- [ ] Pin company/period/snapshot/code/parameters
- [ ] Classify reads/idempotent writes/effects/approvals
- [ ] Version retry/repair/backfill outputs separately
- [ ] Don't blindly retry auth/data defects;respect deadlines
- [ ] Reconcile terminal/partial/unknown operations before resend
- [ ] Current-setting repairs aren't original-version reproduction
- [ ] Separate definition COMMIT/RESUME from publication approval
- [ ] Keep actual/unknown receipts;no replay-triggered sends

### Daily capability radar (verified vs unverified)

Verified current capability: Dec10 Lakeflow repairs terminal tasks during ongoing runs using current settings/non-idempotent task logic; Snowflake first-class graphs stage/commit edits without blanket suspension; Fabric conditions remain Preview. No same-day launch or actual month-end execution.[W1][W2][W3]

### Sources / 来源

- **[W1] [Fabric activity retries](https://learn.microsoft.com/en-us/fabric/data-factory/activity-retries)** — Most activities support retries/backoff; conditional retry Preview, selected activity/error fields. Wait occurs before condition evaluation.; accessed 2026-12-22.
- **[W2] [Lakeflow Jobs repairs](https://docs.databricks.com/aws/en/jobs/repair-job-failures)** — Dec10: repair terminal tasks while other tasks run, current settings/parameters, original graph shape, repair IDs. Tasks aren't automatically idempotent.; accessed 2026-12-22.
- **[W3] [Snowflake task graph object](https://docs.snowflake.com/en/user-guide/task-graph-object)** — First-class graph settings/staged edits/committed versions; COMMIT doesn't start scheduling, SUSPEND stops new scheduling. Definition atomicity isn't external business transaction atomicity.; accessed 2026-12-22.
- **[W4] [Google Workflows retry steps](https://docs.cloud.google.com/workflows/docs/reference/syntax/retrying)** — Idempotent/non-idempotent policies differ; policy selection doesn't manufacture an external operation's business idempotency.; accessed 2026-12-22.
- **[W5] [Google Workflows connectors](https://docs.cloud.google.com/workflows/docs/connectors)** — Service-account permissions, method-based retries and LRO polling/operation timeouts differ; polling attempts are billable steps.; accessed 2026-12-22.
- **[W6] [AWS Step Functions workflow types](https://docs.aws.amazon.com/step-functions/latest/dg/choosing-workflow-type.html)** — Standard exactly-once except configuredRetry; asynchronousExpress at-least-once, synchronousExpress at-most-once. Types/duration/integration/history/billing differ.; accessed 2026-12-22.

> Enterprise reporting orchestration with synthetic budgets/workflows; no new schedulers/cloud workflows/runs/repairs/postings or notifications. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
