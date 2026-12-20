# Predictive maintenance FAQ: anomaly scores are not diagnoses; separate model evidence from work-order approval

> [中文](maintenance-model-to-work-order-selection-faq.md) · [H5](enterprise-data-ai-20261220/maintenance-model-to-work-order/workbench.en.html) · [7-Card](enterprise-data-ai-20261220/maintenance-model-to-work-order/cards.en.html)
> Synthetic manufacturing architecture/asset budget; no trained failure model, downtime savings or equipment control. Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric**: Eventhouse/gold analytics + versioned MLflow batch scoring + controlled work orders. Do not create retiring Anomaly Detector items: blocked from Dec 1, events stop after Jan 1, 2027.[M1][M2][M3]
- **Databricks**: point-in-time features, MLflow and Model Serving fit existing ML teams; quality/deployment/latency require separate acceptance.[M4][M5]
- **Snowflake / BigQuery**: warehouse-native trends/anomaly functions fit existing data homes, not guaranteed failure time or root cause.[M6][M7]
- **AWS**: SiteWise context plus custom SageMaker models; Lookout support ended Oct 7, 2026, so old overview references are not availability evidence.[M8][M9][M10]
- **Common boundary**: model evidence supports a reviewed work order; an LLM never independently changes equipment, spare-part or shutdown procedures.

## 🎯 Customer and architect Q&A

### Q1: Is the buyer asking for anomalies or actionable maintenance?

Anomalies flag deviations. Maintenance needs asset identity, failure modes, repair history, spares, shifts and planned outages. Design detection, review, work order, execution record and feedback labels. A score is neither diagnosis nor a shutdown instruction.

### Q2: Can new Fabric Anomaly Detector items be created now?

The dedicated notice says no creation from Dec 1, 2026, with events stopping after Jan 1, 2027 and Eventhouse data unaffected. Do not use old overview creation flows. Evaluate rules, versioned MLflow and documented batch Spark scoring, not an assumed equivalent native online SLA.[M1][M2][M3]

### Q3: Why require point-in-time training?

Post-repair features used to predict pre-repair failures leak future information. Align feature availability, observation, label time and asset key, using only then-known values. Databricks point-in-time feature joins are not Delta file time travel.[M4]

### Q4: How can a PoC start without failure labels?

Start with health trends, engineer-confirmed anomalies and work-order prioritization, not exact failure-time predictions. Separate missing telemetry, offline assets, post-repair resets and real failures. Evaluate independent periods/assets, false/missed alerts, useful lead time and actionability; minimum technical rows do not establish adequate samples.[M6][M7]

### Q5: Can a score automatically stop equipment?

Not in this study. It supports analytics/work-order assistance, not changes to existing safety control. Bind asset/time/model/evidence, obtain authorized human review, and execute through original business/site procedures. High scores do not replace qualifications or safety approval.

### Q6: How are duplicate work orders prevented?

Use an asset/fault/window business idempotency key, existing-order checks, state transitions and cancellation. Reruns/retries must not recreate charges/orders. Original CMMS validates identity/state; analytics tables do not directly drive execution.

### Q7: How are platforms compared meaningfully?

Match assets, temporal splits, labels, feature availability, alert budgets and work-order policy. Measure false/missed alerts, engineer acceptance, useful lead time, feature freshness, scoring P95 and full operations cost. Alert count is not avoided downtime.

### Q8: What shifts the cost crossover?

Asset count is only a teaching denominator. Telemetry, retention/replay, retraining, online/batch scoring, network, review, false-alert orders and support matter. Fabric batch, warehouse SQL and custom endpoints are different deployment modes, not unmatched price/latency ranks.[M2][M5][M6][M7][M9]

## 🧭 Architecture, decision tree and sequence

Telemetry/CMMS labels feed gold data; features reflect their availability time and versioned models score them. Evidence produces reviewed suggestions; execution returns to original business/site controls.

```mermaid
flowchart TD
 A[Maintenance closed loop] --> B{Existing team/data home?}
 B -->|Microsoft analytics| F[Eventhouse + versioned batch model]
 B -->|ML/feature engineering| D[Databricks PIT + Serving]
 B -->|Warehouse trends| S[Snowflake / BigQuery anomaly functions]
 B -->|AWS industrial collection| W[SiteWise + custom SageMaker]
 F --> X[Exclude retiring detector]
 W --> Y[Exclude retired Lookout]
 A --> P[Match false/missed alerts lead time work orders]
 P --> H[Human/original CMMS control]
```

```mermaid
flowchart LR
 T[Telemetry] --> B[Bronze/silver asset time quality]
 C[CMMS repair labels] --> B
 B --> F[Point-in-time features]
 F --> M[Versioned training/scoring]
 M --> E[Risk evidence source watermark]
 E --> H[Work-order owner review]
 H --> W[Original CMMS identity/idempotency]
 W --> R[Repair outcome labels]
 R --> F
 P[Asset scope identity model approval budget] --> M
 P --> H
 S[Independent site safety controls] -.Not changed by models.-> W
```

```mermaid
sequenceDiagram
 participant T as Telemetry
 participant M as Versioned scoring
 participant H as Work-order reviewer
 participant C as CMMS
 T->>M: Asset available features watermark
 M-->>H: Evidence model version window
 H->>C: Approved request and idempotency key
 C->>C: Check identity state existing work order
 C-->>H: Result or explicit rejection
 C-->>M: Repair feedback for evaluation
 Note over H,C: Original site safety procedures control equipment, not model outputs
```

![Maintenance separates asset data, model evidence and work-order control](enterprise-data-ai-20261220/maintenance-model-to-work-order/architecture.en.svg)

**Predictions never directly control equipment; repairs, shutdowns and spares follow original business/site safety processes.**

## 📊 Platform and architecture decision matrix

| Platform/architecture | Fit/path | Model/business/performance acceptance | Build/operate cost | TCO/lifecycle |
| --- | --- | --- | --- | --- |
| Fabric [M1][M2][M3] | Eventhouse/gold + MLflow batch + controlled orders | Quality/freshness/human review; no cloud measurement here | Rules/batch explicit, no new retiring detector | Training/batch/capacity/review; remove retired dependencies |
| Databricks [M4][M5] | PIT features + MLflow + Serving | Independent assets/time, endpoint P95, engineer acceptance | ML reuse; endpoint/features/drift on-call | Training/serving/features/network/labor |
| Snowflake [M6] | Warehouse anomaly function + CMMS app | Technical limits do not prove failure prediction | SQL operations plus immutable-model retraining | Warehouse training/scoring/business app/support |
| GCP [M7] | BigQuery ML anomaly/supervised model + workflow | Anomaly is not RUL/diagnosis; matched labels/features | SQL ML/workflow with distinct model/API prerequisites | Scans/slots/model/workflow/review |
| AWS [M8][M9][M10] | SiteWise + custom SageMaker + orders | Collection/features/endpoint/outcomes separately tested | Edge/cloud assets and model operation | Edge/storage/endpoint/support; retired Lookout excluded |

Anomaly detection, supervised failure prediction and automatic execution are distinct. Match valid data/labels before quality, lead-time and cost claims.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic monitored assets/month for two paths, not full vendor meters. Telemetry, retraining, online/batch, false orders, network and review are omitted from the linear example.

`A = 1000 + volume × 5; B = 4000 + volume × 2`

| Monitored assets/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 200 | 2,000 | 4,400 |
| 1,000 | 6,000 | 6,000 |
| 5,000 | 26,000 | 14,000 |

Hypothetical cost crossover: **1,000** assets/month. A budget crossing proves neither accuracy, lead time nor downtime savings. Match batch/online business requirements first.

PoC targets, not measurements: independent asset/time splits, future-feature leakage, repair state, missing telemetry, duplicate orders and rollback. Measure useful lead time, false/missed alerts, acceptance and scoring P95, not claimed downtime savings.


## 🛠️ Presales and production checklist

- [ ] Define asset/failure modes/repair labels/feature availability time
- [ ] Exclude retiring Fabric detector and retired AWS Lookout
- [ ] Use point-in-time features and independent assets/time
- [ ] Handle missing/offline/post-repair states explicitly
- [ ] Audit model versions/approvals/rollback/drift
- [ ] Original CMMS owns idempotency/identity/state/human approval
- [ ] Keep equipment safety independent from analytics
- [ ] Include telemetry/training/scoring/false alerts/review/support

### Daily capability radar (verified vs unverified)

Lifecycle correction matters: Fabric detector creation is blocked and events will stop; AWS Lookout support ended Oct 7 while SiteWise overview still references it.[M1][M8][M10] Fabric Nov 30 model docs support MLflow versioning and Databricks Dec 14 Serving documents custom endpoints. Snowflake/BigQuery anomaly functions are verified alternatives to evaluate, not seamless equal-quality/SLA replacements.[M2][M5][M6][M7]

### Sources / 来源

- **[M1] [Fabric Anomaly Detector retirement notice](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/anomaly-detection)** — Official notice: no new items from 2026-12-01; events stop after 2027-01-01; monitored Eventhouse data unaffected. Do not recommend new detector items.; accessed 2026-12-21.
- **[M2] [Fabric machine learning models](https://learn.microsoft.com/en-us/fabric/data-science/machine-learning-model)** — MLflow model versions, signatures, metrics and downstream batch Spark inference; registration is not a production-serving SLA.; accessed 2026-12-21.
- **[M3] [Fabric Activator](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/data-activator/activator-introduction)** — Event/condition rules, supported downstream workflows and rule testing; application approval and actuator safety remain separate.; accessed 2026-12-21.
- **[M4] [Databricks point-in-time features](https://docs.databricks.com/aws/en/machine-learning/feature-store/time-series)** — Feature values as of label time prevent future leakage; not equivalent to Delta time travel.; accessed 2026-12-21.
- **[M5] [Databricks Model Serving](https://docs.databricks.com/aws/en/machine-learning/model-serving/)** — Updated 2026-12-14; custom MLflow models, REST endpoints, scaling and monitoring; actual endpoint load tests required.; accessed 2026-12-21.
- **[M6] [Snowflake anomaly detection](https://docs.snowflake.com/en/user-guide/ml-functions/anomaly-detection)** — Time-series model function; technical minimum observations do not prove predictive maintenance quality; models immutable, new training needed.; accessed 2026-12-21.
- **[M7] [BigQuery anomaly detection](https://docs.cloud.google.com/bigquery/docs/anomaly-detection-overview)** — TimesFM/ARIMA and other anomaly functions; an outlier detector is not a failure-time or causal diagnosis model.; accessed 2026-12-21.
- **[M8] [AWS IoT SiteWise](https://docs.aws.amazon.com/iot-sitewise/latest/userguide/what-is-sitewise.html)** — Industrial asset/metric collection and edge/cloud data paths; overview's Lookout references require lifecycle rechecking.; accessed 2026-12-21.
- **[M9] [SageMaker real-time inference](https://docs.aws.amazon.com/sagemaker/latest/dg/realtime-endpoints.html)** — Managed model endpoints with autoscaling and monitoring; no reproduced model latency or quality.; accessed 2026-12-21.
- **[M10] [AWS services in full shutdown](https://docs.aws.amazon.com/general/latest/gr/full_shutdown_services.md)** — Live official list confirms Amazon Lookout for Equipment support ended 2026-10-07. Former product page redirects to AWS homepage; not an available new-solution recommendation.; accessed 2026-12-21.

> Manufacturing/automotive maintenance architecture; no equipment control, failure training or production/safety certification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
