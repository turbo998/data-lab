# Manufacturing maintenance Data/AI FAQ: events, model signals, work-order approval and closed feedback are four layers

> [中文](manufacturing-maintenance-operations-selection-faq.md) · [H5](enterprise-data-ai-20261226/manufacturing-maintenance-operations/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/manufacturing-maintenance-operations/cards.en.html)
> Asset status, work orders, shifts and parts analytics with synthetic budgets. No device/employee/sensor data, inference, equipment control, mechanical parameters, safety or downtime-return measurements. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Start with business contracts.** Assets, work orders, statuses, times, shifts, parts, costs and owners differ from device-control authority.
- **Batch PREDICT and online serving are different paths.** Models, signatures, versions, inputs, readers and operating responsibilities need qualification. [A1–A6]
- **Endpoint health is not maintenance-model quality.** Logs, capture, delayed closed labels, drift and business outcomes require separate evidence. [A4–A9]
- **Five Data/ML/CMMS compositions need end-to-end acceptance.** A reference diagram does not certify SLA or ROI.
- **Unknown/stale context and model errors HOLD.** Do not assume health or automatically execute work orders or device actions.

## 🎯 Customer and architect Q&A

### Q1: How keep predictive maintenance focused on business operations?

Study assets/work-order IDs, states/times, planning windows, parts, approved shifts/costs and completed outcomes—not equipment parameters or control instructions. Approved events/context → trusted silver → canonical work-order gold → model signals and SQL/RAG evidence for planners. Formal CMMS approval, on-site safety, equipment operation and qualified personnel authority are separate. Missing data is not zero or healthy; workforce data also needs approved minimization.

### Q2: Why aren't live events and daily context one freshness guarantee?

The Fabric reference joins events with CMMS, shifts, parts and asset context, using KQL/OneLake/ML/BI; vendor latency and outcomes were not reproduced. [A1] Freeze event/arrival/as-of times, keys, source completeness and late corrections. A live event can join stale staffing or parts facts. Capture, commit, query visibility and executable maintenance plans differ. Green endpoints do not prove resources or safety.

### Q3: How choose batch/online responsibilities?

PREDICT is batch scoring with MLflow, signatures, supported flavors and tensor limits; input/output mappings and generated notebooks need review. [A2] Azure online endpoints separately host customer models with deployment/auth/network/monitoring/cost responsibilities. [A3] Databricks MLflow/features/Serving/cold/limits differ from batch pipelines. [A5] Existing platforms help, but versions, roles, inputs, timeouts, rollback, evidence and planner authority require independent PoCs.

### Q4: How connect monitoring to closed work orders?

Databricks health metrics/build/service logs differ from opt-in UC requests, responses and traces; logging levels, retention and capture matter. [A4] Snowflake versions/metrics/roles and warehouse/SPCS inference do not manage every ML/UI model through one API. Metrics need genuine sealed evidence. [A6] Ground truth can arrive only after work-order closure and review. Unclosed cases are not negatives; missing capture is not no anomaly. Link outcomes to model/source versions and separate service health, model drift and business returns.

### Q5: What Google/AWS monitoring boundaries matter?

Dataflow commits, lateness and external effects differ from BQ gold, customer models and CMMS authority. [A7] AWS Model Monitor is closed to new customers; existing features/capture limits are not a new-platform default. [A8] Replacement AIops/MLflow/Evidently/Quick/CloudWatch examples need customer data, thresholds, permissions and operating work—not production certification here. [A9] No email subscriptions, maintenance execution or device-control actions were performed.

### Q6: What should PoC/TCO separate?

Approved business cases test assets/keys/context/as-of, source coverage/late corrections, features/labels/models/signatures, batch/online mappings, capture/drift, mature closed labels, readers/CMMS approval/feedback and cold/error/recovery behavior. Quality, safety, availability, downtime, ROI and P95 were not measured. Synthetic A9000+24N/B22600+7N cross at800 thousand support units and USD28200 each, not native rates. Include events/context/models/BI/AI, storage/audit, people, migration and overlap; AI gains no device authority.

## 🧭 Architecture, decision tree and sequence

Approved maintenance events/context → versioned gold/features → signals/evidence → planner/CMMS approval → closed feedback. Model quality and equipment authority differ.

```mermaid
flowchart TD
 A[Maintenance Data/AI] --> B[Business keys/context/purpose]
 B --> V{Valid sources/times/labels/rights?}
 V -->|No/unknown| H[HOLD/no health guesses]
 V -->|Yes| M[Batch/online/model contracts]
 M --> Q[Signals/evidence]
 Q --> P[Qualified planner/CMMS approval]
 P --> R[Closed feedback]
 Q -.-> N[No device control]
```

```mermaid
flowchart LR
 E[Approved events] --> G[Gold work orders]
 C[Shifts/parts/as-of] --> G
 G --> F[Features/models]
 F --> S[Reviewed signals]
 G --> Q[SQL/RAG]
 Q --> P[Planner/approval]
 S --> P
 I[Rights/retention] -.-> P
 P --> R[Closed labels]
 R -.-> F
```

```mermaid
sequenceDiagram
 participant D as Data
 participant M as Model
 participant P as Planner
 participant C as CMMS
 D->>M: Features/context/version
 M-->>P: Signal/unknown/evidence
 P->>C: Formal approval
 C-->>P: Closed results
 P-->>D: Approved labels
 Note over D,C: Signals are not device authority
```

![Maintenance: events, signals, approval and feedback](enterprise-data-ai-20261226/manufacturing-maintenance-operations/architecture.en.svg)

**Events/context, signals, health/quality, work-order approval, labels and equipment/safety authority differ.**

## 📊 Platform and architecture decision matrix

| Composition | Data/context | Models/monitor | Feedback | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Microsoft [A1–A3] | Events/gold/context | Batch/online | Planner/closed labels | Signatures/as-of/roles | CU/model/BI |
| Databricks [A4][A5] | UC/features/versions | Serving/opt-in capture | Planner/quality labels | Health/timeout/quality | Compute/model/logs |
| Snowflake [A6] | Gold/roles | Registry/inference | Planner/observability | API/model/labels | Query/model/audit |
| Google [A7] | Dataflow/BQ | Own models/monitor | Planner/CMMS | Late/effects/context | Process/store/model |
| AWS [A8][A9] | Lake/features | Legacy/replacements | Delayed labels | Availability/capture | Model/monitor/ops |

No equipment, accuracy, safety or ROI rankings. Qualified planners and CMMS retain authority.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N thousand maintenance-support units. A9000+24N/B22600+7N cross at800/28200 each, not prices, safety or downtime returns.

`A = 9000 + volume × 24; B = 22600 + volume × 7`

| Thousand maintenance-support units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 11,400 | 23,300 |
| 800 | 28,200 | 28,200 |
| 1,500 | 45,000 | 33,100 |

Synthetic maintenance-support crossover: **800** thousand maintenance-support units. 800 is not model, device-health, safety, ROI or price proof.

No devices, people, sensors, models or CMMS runs. Business quality, labels, rights, regions and costs need qualified PoCs.


## 🛠️ Presales and production checklist

- [ ] Business purposes/owners
- [ ] Event/context/as-of/keys
- [ ] Sources/late/quality/coverage
- [ ] Feature/label/model signatures
- [ ] Batch/online mappings
- [ ] Health/capture/quality
- [ ] Mature labels/no missing negatives
- [ ] Readers/planner/CMMS approval
- [ ] Errors/recovery/retention/audit
- [ ] Full quotes/no equipment control

### Daily capability radar (verified vs unverified)

Fresh PREDICT batch/signatures, reference context, December23 monitoring, Snowflake registry and AWS monitor availability/replacements. [A1–A9] Reference/sample outcomes are not research measurements.

### Sources / 来源

- **[A1] [Fabric maintenance architecture](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/architectures/predictive-maintenance)** — Freshreferenceevents/CMMS/shift/parts/context/KQL/ML/BI/notifiedtechnicians;vendorsubsecond/outcomesnotreproduced,noequipmentparamsorcontrolinstructionscopied.; accessed 2026-12-27.
- **[A2] [Fabric PREDICT](https://learn.microsoft.com/en-us/fabric/data-science/model-scoring-predict)** — FreshNovember30batch/MLflow/signatures/flavors/multi-tensorunsupported/mapinputoutput/notebookwizard;notrealtimeHTTPorvalidatedmaintenancemodel.; accessed 2026-12-27.
- **[A3] [Azure ML online endpoints](https://learn.microsoft.com/en-us/azure/machine-learning/concept-endpoints-online?view=azureml-api-2)** — Freshcustommodel/scoring/environment/deployment/auth/monitor/network/cost;notnativeworkorderapproval orphysicalcontrol.; accessed 2026-12-27.
- **[A4] [Databricks model monitoring](https://docs.databricks.com/aws/en/machine-learning/model-serving/monitor-diagnose-endpoints)** — FreshDecember23healthmetrics/buildservicelogs/opt-inUCrequests-responses-traces/retention/loglevels;endpointhealthnotqualityorclosedworkorderlabels.; accessed 2026-12-27.
- **[A5] [Databricks serving](https://docs.databricks.com/aws/en/machine-learning/model-serving/)** — FreshownMLflowmodels/serverless/onlinefeatures/scalezero/limits/metrics;notallLLMsorvalidatedmaintenancequality.; accessed 2026-12-27.
- **[A6] [Snowflake Model Registry](https://docs.snowflake.com/en/developer-guide/snowflake-ml/model-registry/overview)** — Freshversions/metrics/roles/warehouseSPCSinference/supportedmodels/MLfunctionsnotAPI/metadata;registryready notmodeltruth.; accessed 2026-12-27.
- **[A7] [Dataflow pipeline semantics](https://docs.cloud.google.com/dataflow/docs/concepts/exactly-once)** — Freshinternalcommit-vslate/sinksideeffects/logs;custommaintenancequery/model/CMMS authority separate.; accessed 2026-12-27.
- **[A8] [SageMaker monitor availability](https://docs.aws.amazon.com/sagemaker/latest/dg/model-monitor.html)** — Freshclosednewcustomers/existingonly/data-modeldrift/capture limitations;notnewcustomerdefault/labelscomplete.; accessed 2026-12-27.
- **[A9] [AWS monitoring replacements](https://docs.aws.amazon.com/sagemaker/latest/dg/model-monitor-availability-change.html)** — Freshopen-sourceAIops/MLflowEvidently/QuickCloudWatch/examples/customdatasets/delayedgroundtruth;notproductionqual/ROI/requiredemailenrollment.; accessed 2026-12-27.

> For manufacturing operations, Data/ML, platforms, planners and identity. No mechanical parameters or equipment-operation advice. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
