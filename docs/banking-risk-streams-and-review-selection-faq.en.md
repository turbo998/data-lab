# Banking fraud-pipeline FAQ: transaction authority, feature time, risk signals and human review are separate layers

> [中文](banking-risk-streams-and-review-selection-faq.md) · [H5](enterprise-data-ai-20261226/banking-risk-streams-and-review/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/banking-risk-streams-and-review/cards.en.html)
> Risk-signal and investigation analytics with synthetic budgets. No real customers/transactions, model runs, measured fraud losses or account freezes, declines, credit/payment decisions. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Keep transaction authority in the approved system.** Events, features and predictions are signals; missing inputs or timeouts do not imply low risk or automatic allow/decline.
- **Freeze feature time and versions first.** Identity, event/availability time, PIT/latest, labels, corrections and age need approval. [A4][A8][A10]
- **Data, models and investigation are different paths.** Five compositions require their own contracts and PoCs. [A1–A11]
- **EOS or ready endpoints do not prove risk quality or business-once effects.** Cases, evidence, current rights and approvals are independent.
- **Do not default new customers to legacy Fraud Detector.** Its availability has changed; alternatives are not validated bank models here. [A9]

## 🎯 Customer and architect Q&A

### Q1: How keep Data/AI inside a fraud-investigation boundary?

Separate transaction/funds authority, risk signals, investigation evidence and approved disposition. Authorized OLTP → retained facts → trusted silver → versioned features/models → cases/current-rights review. Gold SQL and approved policy RAG explain facts and sources, not financial authorization. Missing/stale inputs and model errors need explicit states and approved fallback, never risk-zero or arbitrary LLM allow/decline rules.

### Q2: What time and feature contracts matter?

Approve entity keys, event/arrival/availability time, transaction status, feature/label/model/rule versions, corrections/deletions and completeness. PIT training and online latest are different; exact timestamps/history are not arbitrary ASOF, and NULL is not an older value or zero. [A4][A8][A10] Consistent definitions do not prove complete publication or risk quality. Overrides require trusted callers. Outputs are signals, with rights and policy review separate.

### Q3: How choose Microsoft and Databricks integrations?

The Azure generated-Telco tutorial demonstrates streaming/BI, not bank labels, quality or SLA; demo management keys are not a production least-privilege design. [A1] Eventstreams and Azure ML model/scoring/environment/auth/deployment/network/monitoring are separate layers; self-managed Kubernetes changes responsibilities. [A2][A11] Databricks requires customer MLflow models, limits/regions/features and traces; LLM paths differ. [A3] Automatic lookup, cold starts, timeouts, overrides and routing require PoCs, not ready-platform quality claims. [A4]

### Q4: What Snowflake, Google and AWS boundaries matter?

Online Postgres features, refresh/sync, stream/request views, roles, clouds, HA and billing differ from models and cases. [A5] Dataflow internal committed output is not all late completeness or external-once effects. [A6] Managed Flink recovery and SageMaker latest/history/identifiers need their own time/model/coverage tests. [A7][A8] Fraud Detector is closed to new customers since November7,2025; existing-service descriptions do not justify new deployments or validated alternative quality. [A9]

### Q5: How preserve consistent case evidence?

Bind trusted request/case IDs, source positions, feature/model/policy versions, current readers, purposes, errors/age/coverage, approval owners and audit. Replay and case dispatch need approved idempotence without repeating funds actions. RAG reads policy sources; SQL verifies structured facts. Neither logs, ACKs, checkpoints nor endpoint readiness certify commit, completeness or risk correctness. External effects are separate. [A6][A7] Missing evidence HOLD; isolate readers/publishers and qualify caches/revocation/retention.

### Q6: What does PoC/TCO need to prove?

Approved cases test identity/time/PIT/labels/versions, missing/expired/late/corrected inputs, duplicates/replay, models/schemas, timeouts/cold starts/mirroring/rollback, cases/current roles, sources/policies/approval and audit. Model quality, false positives/negatives, business losses/returns, P50/P95/P99 and authority were not measured. Synthetic A14500+45N/B34500+5N cross at500 thousand support units and USD37000 each, not native rates or fraud results. Include buses/history, features/models, online baseline, queries/BI/RAG, network, audit, reviewers and overlap.

## 🧭 Architecture, decision tree and sequence

Authorized transactions → retained facts → versioned features/models → cases/evidence/current rights → policy/human review. Funds authority remains separate.

```mermaid
flowchart TD
 A[Fraud signals] --> S[Sources/identity/time/version]
 S --> F{Valid inputs/features/models?}
 F -->|No/unknown| H[HOLD/no risk-zero]
 F -->|Yes| M[Approved signals]
 M --> C[Cases/evidence/rights/policy]
 C --> R{Review/authority qualified?}
 R -->|No| H
 R -->|Yes| P[Formal transaction policy]
 M -.-> N[No LLM rule/funds changes]
```

```mermaid
flowchart LR
 T[Authorized transactions] --> E[Retained facts]
 E --> F[Versioned features]
 F --> M[Approved signals]
 M --> C[Cases/evidence]
 G[Canonical SQL] --> C
 D[Approved policy RAG] --> C
 I[Current readers/policy] -.-> C
 C --> R[Human review/audit]
 R -.-> T
```

```mermaid
sequenceDiagram
 participant T as Transaction service
 participant F as Features
 participant M as Model
 participant R as Reviewer
 T->>F: Authorized facts/keys/time
 F-->>M: Features/age/version/error
 M-->>R: Signal/unknown/evidence
 R-->>T: Formal policy/authority
 Note over T,R: Signals are not financial authorization
```

![Fraud signals: features, cases, review and transaction authority](enterprise-data-ai-20261226/banking-risk-streams-and-review/architecture.en.svg)

**Authority, capture/commit, feature time, signals, evidence/current rights, review and financial effects differ.**

## 📊 Platform and architecture decision matrix

| Composition | Data/features | Models/evidence | Limits/ops | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Microsoft [A1][A2][A11] | Events/gold/features | Own Azure ML/SQL/RAG | Auth/deployment/network | Inputs/coverage/errors | CU/model/query/review |
| Databricks [A3][A4][A10] | UC/PIT/online | Own MLflow/Serving | Lookup/override/cold | Labels/time/roles | Compute/store/review |
| Snowflake [A5] | Gold/Postgres features | Approved models/RAG | Cloud/lag/HA/billing | Features/rights | Store/query/review |
| Google [A6] | Dataflow/BQ | Own models/SQL/RAG | Late/effects/sinks | Completeness/cases | Process/store/review |
| AWS [A7–A9] | Flink/latest/history | SageMaker/custom | Recovery/legacy scope | Versions/authority | KPU/store/review |

Not risk-accuracy, losses or latency rankings. Platforms do not supply bank-validated models or authority here.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N thousand risk-workload support units. A14500+45N/B34500+5N cross at500/37000 each, not prices, risk or ROI.

`A = 14500 + volume × 45; B = 34500 + volume × 5`

| Thousand risk-workload support units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 19,000 | 35,000 |
| 500 | 37,000 | 37,000 |
| 1,000 | 59,500 | 39,500 |

Synthetic risk-pipeline support crossover: **500** thousand risk-workload support units. 500 is not model, SLA, financial eligibility or pricing proof.

No real transactions/models/features/freezes/declines or investigations. Quality, timing, rights, policies and quotes need customer PoCs.


## 🛠️ Presales and production checklist

- [ ] Authority/approved purpose
- [ ] Sources/entities/event/availability
- [ ] PIT/labels/features/model versions
- [ ] NULL/expired/late/corrections
- [ ] Trusted inputs/overrides
- [ ] Timeout/cold/rollback/fallback
- [ ] Case IDs/replay/idempotence
- [ ] Current readers/SQL/RAG
- [ ] Policy/review/audit/retention
- [ ] Quality/costs/timing versus funds

### Daily capability radar (verified vs unverified)

Fresh endpoint/demo scopes, December23 own-model serving/features, Postgres/PIT and streaming/recovery semantics. Legacy availability verified. [A1–A11] No day-launch, risk or performance benchmark claims.

### Sources / 来源

- **[A1] [Azure streaming fraud tutorial](https://learn.microsoft.com/en-us/azure/stream-analytics/stream-analytics-real-time-fraud-detection)** — FreshOctober13generatedTelco/EventHubs/StreamAnalytics/BI demonstration,notbanklabels/modelquality/SLA;samplemanage-keynotproductionleastprivilege.; accessed 2026-12-27.
- **[A2] [Azure ML online endpoints](https://learn.microsoft.com/en-us/azure/machine-learning/concept-endpoints-online?view=azureml-api-2)** — FreshmanagedvKubernetes/auth/endpointdeployment/scoring/env/network/monitor/cost/trafficmirroring;notbuilt-infraudlogic orcompletefinancialapproval.; accessed 2026-12-27.
- **[A3] [Databricks Model Serving](https://docs.databricks.com/aws/en/machine-learning/model-serving/)** — FreshDecember23ownMLmodels/MLflow/serverless/onlinefeatures/monitoring/limits/scalezero;notallLLMs/customriskmodelsameprotocol orquality.; accessed 2026-12-27.
- **[A4] [Databricks feature lookup](https://docs.databricks.com/aws/en/machine-learning/feature-store/automatic-feature-lookup)** — Freshloggedmodel/featuretypes/readcredentials/requestoverride/inferencetraces;notuntrustedcallerinputsorfinancialtruth.; accessed 2026-12-27.
- **[A5] [Snowflake online Feature Store](https://docs.snowflake.com/en/developer-guide/snowflake-ml/feature-store/online-feature-store)** — FreshPostgres/batchstreamrealtime/refreshsync/roles/cloud/GA/billing/HA;vendorP50notreproduced orriskcorrectness.; accessed 2026-12-27.
- **[A6] [Dataflow exactly-once](https://docs.cloud.google.com/dataflow/docs/concepts/exactly-once)** — Freshfullpageinternalresults/lateincomplete/external effects/logsnotcommit;notend-to-endfinancialonce.; accessed 2026-12-27.
- **[A7] [Managed Flink recovery](https://docs.aws.amazon.com/managed-flink/latest/java/how-fault.html)** — Freshcheckpoints/snapshots/config/updates-scaling semantics;notcomplete riskfeatures/businesssideeffects.; accessed 2026-12-27.
- **[A8] [SageMaker feature concepts](https://docs.aws.amazon.com/sagemaker/latest/dg/feature-store-concepts.html)** — Freshonline latestEventTime/offlinehistory/IDs/schema/ingest;nottraining-timeoravailabilityproof.; accessed 2026-12-27.
- **[A9] [Amazon Fraud Detector availability](https://docs.aws.amazon.com/frauddetector/latest/ug/what-is-frauddetector.html)** — FreshnoNewCustomersasofNovember7_2025/existingserviceMLdescription;notrecommendnewdeploymentormodelsbenchmark.; accessed 2026-12-27.
- **[A10] [Databricks PIT](https://docs.databricks.com/aws/en/machine-learning/feature-store/time-series)** — FreshPIT/labeltimestamp/notDeltaTimeTravel/noNULLskip/latestvexact;notfuturedata/usecorrectnessguarantee.; accessed 2026-12-27.
- **[A11] [Fabric Eventstreams](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/overview)** — FreshDecember24managedprotocols/capture-transform-route/Previewlimits/CU;notbanktransactionauthority orfraudquality.; accessed 2026-12-27.

> For banking Data/ML, platform, risk operations, identity and policy owners. Public/synthetic; no customer data, financial disposition or advice. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
