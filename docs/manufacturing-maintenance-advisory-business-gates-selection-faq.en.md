# Manufacturing maintenance analytics FAQ: why is an anomaly neither a failure forecast nor work-order authorization?

> [中文](manufacturing-maintenance-advisory-business-gates-selection-faq.md) · [H5](enterprise-data-ai-20261222/manufacturing-maintenance-advisory-business-gates/workbench.en.html) · [7-Card](enterprise-data-ai-20261222/manufacturing-maintenance-advisory-business-gates/cards.en.html)
> Asset-operations data and maintenance-advisory architecture only; public sources/synthetic budgets, no devices, control commands, repair instructions, safety-alarm changes, real work orders or models. Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Separate anomalies, failure forecasts, approved work orders and device operations**: deviation is evidence to review, not failure probability, root cause or action authority.
- **Choose A for qualified native/rule-based advisory plus review** when screening is enough; choose B for validated custom models only with credible labels, observation windows and lifecycle ownership. Anomaly-only paths cannot replace required failure prediction on price.
- **Current lifecycle notices override old tutorials**: Fabric Anomaly Detector items cannot be newly created, with events stopping after 2027-01-01; Eventhouse data and the separate KQL function are not jointly retired. [P1][P2]
- **Do not newly deploy Lookout for Equipment** after its stated discontinuation. SiteWise has a native multivariate anomaly path; SageMaker inference is a different custom-model choice, not validated business prediction. [P7–P9]
- **Data-quality anomaly detection is not asset diagnosis**: Databricks commit freshness/completeness does not establish event-time freshness or equipment health. [P3][P4]
- **Close the business evidence loop, not a device-control loop**: versioned evidence, independent authorized review, qualified business workflow and outcome/label feedback remain separate from existing safety systems and procedures.

## 🎯 Customer and architect Q&A

### Q1: Why is an anomaly score not a forecast of equipment failure?

Anomaly detection identifies deviation from an expected pattern; failure forecasting also needs defined failure events, forecast horizons, available features, observation windows and ground truth. KQL flags/scores/baseline, Snowflake prediction-interval outliers and BigQuery anomaly probabilities do not inherently measure future asset failure. [P2][P5][P6] Operating regimes, planned schedules, collection delays and missing data may change distributions. This study covers advisory/business analytics, not equipment instructions or replacements for established safety alarms.

### Q2: What comes before native versus custom model selection?

Decide whether the contract is reviewed screening or validated failure prediction/lead time. With insufficient labels, start with qualified screening and domain review, preserving evidenced outcomes rather than labeling incomplete observation as healthy. Custom models need features genuinely available at prediction time, not later repair conclusions or closed-ticket facts. Validate across time and asset families; review false-alert workload, missed-event risks and scope. Larger models or real-time endpoints do not create predictive-maintenance validity.

### Q3: Why not follow the Fabric article's old Create instructions?

The current top notice says no new Anomaly Detector items on/after 2026-12-01, events stop after 2027-01-01 and items are subsequently deleted; monitored Eventhouse data is unaffected. [P1] The separate Fabric-applicable KQL series_decompose_anomalies function is another path to qualify, not inherited managed monitoring/event/action behavior. [P2] Revalidate scheduling, permissions, result storage, operations and business review on a currently supported route. Do not generalize item retirement into retirement of Eventhouse or all anomaly analytics.

### Q4: Does a green Databricks anomaly indicator prove timely sensors or healthy assets?

No. Current data-quality anomaly detection checks table commit freshness and expected written-row completeness, not equipment failures. Its current version does not support event-time freshness; percent-null/slicing features have Beta scope. [P3] A fresh commit can contain old events and normal total rows can hide a missing asset. Independently validate asset/event/arrival time, missing/duplicate records and operating scope. Model Serving can host trained models but REST hosting does not certify labels, domain performance or the work-order SLO. [P4]

### Q5: Which Snowflake, BigQuery and AWS capabilities must stay distinct?

Snowflake anomaly model objects are immutable, without that class's native model versioning or instance replication; preserve training/input/deployment/recovery evidence explicitly. [P5] BigQuery anomaly probability/bounds are not maintenance success rates. Official indexed evidence was checked, but direct text/current region/quota verification failed. [P6] AWS's official transition notice states Lookout for Equipment discontinuation on 2026-10-07; SiteWise native multivariate anomalies has a GA announcement, while SageMaker batch/other inference is a different custom choice. [P7–P9] Requalify current region/support/assets/data/operations; vendor examples are not customer measurements.

### Q6: What is a business closed loop rather than unsafe automatic action?

Candidate advisories carry asset IDs, data window/quality, model/rule versions, scope and evidence references. An independently authorized owner reviews qualified work orders/scheduling under existing approved procedures. Models, agents and dashboards receive no device-control authority or power to change safety protection. Record candidate receipt, human disposition, authorized workflow state and final outcome separately; control duplicate/stale candidates by business keys/revisions and retain missing states as review. Feedback retains provenance and observation maturity: a closed ticket is not automatically a confirmed failure. No work-order or physical action was executed.

### Q7: How can TCO avoid hiding capability gaps?

For N matched-scope monitored units/month, synthetic A native/rule advisory with review = 1500 + 12N and B custom-model advisory with review = 7500 + 4N intersect at 750 units. These are not sampling rates, service prices, reduced failures or inevitable scale thresholds. Compare only after both meet the same advisory/data-freshness/review/SLO contract. If failure forecasting is mandatory, an anomaly-only route is ineligible rather than a cheap substitute. Include ingestion/query, features/training/inference, quality/labels, lifecycle migration, result storage, on-call and business queues. Authorized offline PoCs must check leakage, missing/late data, regime changes, unseen assets and alert workload. No measured precision/recall, lead time, downtime benefit or P95 was produced.

## 🧭 Architecture, decision tree and sequence

Read-only approved operations data passes quality/as-known gates into supported analytics. Versioned candidate evidence enters independent authorized business review; qualified outcomes and mature labels return without device-control or safety-system replacement.

```mermaid
flowchart TD
 A[Manufacturing maintenance advisory] --> B[Define screening or failure-forecast contract]
 B --> C[Qualify assets data clocks quality current support]
 C --> D{Data labels and observation windows qualified?}
 D -->|No| E[Explicit review and missing evidence]
 D -->|Yes| F{Qualified native/rule advice meets target?}
 F -->|Yes| G[Native/rule analytics and business review]
 F -->|No with valid evidence| H[Custom training/deployment and independent validation]
 G --> I[Versioned candidate and evidence]
 H --> I
 I --> J[Authorized owner and approved business workflow]
 J --> K[Observed outcomes and mature labels]
 K --> L[Review drift scope and reacceptance]
 N[No device control or safety replacement] -.-> J
```

```mermaid
flowchart LR
 S[Approved asset operations records] --> Q[Quality event/arrival time and scope]
 Q --> H[Governed history and as-known features]
 H --> M[Currently supported qualified analytics/model]
 M --> A[Versioned advisory evidence]
 A --> R[Independent authorized business review]
 R --> W[Approved workflow under existing procedures]
 W --> O[Observed outcomes and mature labels]
 O --> H
 L[Lifecycle ownership model and policy revisions] --> M
 L --> R
 B[No device control or safety replacement] -.-> W
```

```mermaid
sequenceDiagram
 participant D as Data owner
 participant M as Advisory analytics
 participant O as Business owner
 participant W as Approved workflow
 D->>M: Qualified as-known records and revisions
 M->>M: Validate scope quality and current applicability
 M-->>O: Candidate evidence, not action authority
 O->>O: Review under existing approved procedures
 O->>W: Only authorized qualified business intent
 W-->>O: Observed outcome or unresolved state
 O-->>D: Outcome provenance and mature label review
 Note over D,W: No device commands, repair procedures or real work orders executed
```

![Maintenance analytics: data to reviewed business advice](enterprise-data-ai-20261222/manufacturing-maintenance-advisory-business-gates/architecture.en.svg)

**Anomaly scores are not failure probabilities; hosted inference is not business validation; advice authorizes neither work orders nor device operations and does not replace existing safety systems/procedures.**

## 📊 Platform and architecture decision matrix

| Platform | Good fit | Qualified analytics | Required boundary | TCO/PoC focus |
| --- | --- | --- | --- | --- |
| Fabric [P1][P2] | Eventhouse with qualified KQL/other analytics | Separate KQL path; no new retired item | Data survives, not old managed-event support | Scheduling/results/quality/lifecycle/permissions/review |
| Databricks [P3][P4] | Governed features and custom-model teams | DQ input gate separate from MLflow/Serving | Commit freshness is not event time or asset health | Labels/as-known features/inference/drift/operations |
| Snowflake [P5] | SQL time-series screening in warehouse | ML anomaly class plus business review | Immutable/no native class versioning or replication | Training/deploy pointer/recovery/compute/scope |
| BigQuery [P6] | SQL time-series anomalies on GCP | Qualified ML.DETECT_ANOMALIES path | Not failure probability; cloud region/quota untested | SQL/training/quality/model/business validation |
| AWS [P7–P9] | SiteWise assets or custom ML teams | Qualified SiteWise native or SageMaker inference | Lookout discontinued; alternatives requalified | Assets/frequency/models/results/support/business queue |

Compare qualified advisory contracts, not anomaly types, hosting, work orders and equipment safety as one capability.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month; N matched-scope monitored units with the same data/advisory quality, review, protection and SLO. A native/rule advice, B custom models; both include review. Qualify capability first; not vendor rates.

`A = 1500 + volume × 12; B = 7500 + volume × 4`

| Matched-scope monitored units/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 2,700 | 7,900 |
| 750 | 10,500 | 10,500 |
| 3,000 | 37,500 | 19,500 |

Synthetic advisory implementation crossover: **750** matched-scope monitored units/month. 750 units is only a budget intersection, not failure rate, predictive quality, sampling interval or downtime benefit.

No devices/sensors, model training, endpoints, monitoring alerts, work orders or control commands. No measured precision/recall, failure lead time, downtime benefit, safety certification or cloud latency. GCP evidence is official-indexed only.


## 🛠️ Presales and production checklist

- [ ] Separate screening, failure forecasting, work orders and device actions
- [ ] Check current component lifecycle, not only old tutorials
- [ ] Validate assets, event/arrival clocks and input quality
- [ ] Preserve label truth/maturity and prevent future leakage
- [ ] Record model/rule/input/deploy/recovery evidence
- [ ] Owner accepts alert workload, missed risks and scope
- [ ] Independent business review uses existing approved procedures
- [ ] No device control, safety replacement or repair instructions

### Daily capability radar (verified vs unverified)

Current Fabric retirement notice takes precedence over old creation steps: no new items since December 1, events stop after January 1, with Eventhouse data unaffected. [P1] AWS's official transition directs users from discontinued Lookout to alternatives including SiteWise native anomalies. [P7][P8] Current Databricks DQ anomaly does not support event freshness: a green table is not proof of timely asset events. [P3]

### Sources / 来源

- **[P1] [Fabric Real-Time Intelligence Anomaly Detector retirement notice](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/anomaly-detection)** — The top retirement notice overrides old creation instructions below it: no new Anomaly Detector items on/after December 1, 2026; events stop after January 1, 2027, followed by item deletion. Monitored Eventhouse data is not affected. This is not a retirement of all Fabric/KQL analytics.; accessed 2026-12-23.
- **[P2] [KQL series_decompose_anomalies in Fabric](https://learn.microsoft.com/en-us/kusto/query/series-decompose-anomalies-function?view=microsoft-fabric)** — A separate supported KQL function returns anomaly flags, scores and baseline for numerical series. Its score is not a calibrated probability of asset failure or business action authorization. No queries were run.; accessed 2026-12-23.
- **[P3] [Databricks data quality anomaly detection](https://docs.databricks.com/aws/en/data-governance/unity-catalog/data-quality-monitoring/anomaly-detection)** — Current table monitoring checks commit freshness and completeness, not equipment failures. Event-time freshness is not supported in the current version; percent-null and slicing capabilities have Beta scope. Table health is not proof every sensor event is timely.; accessed 2026-12-23.
- **[P4] [Databricks Model Serving](https://docs.databricks.com/aws/en/machine-learning/model-serving/)** — Hosts customer models packaged with MLflow as REST endpoints, with serving/feature/monitoring options. Hosting availability does not validate maintenance labels, domain performance or end-to-end business SLOs.; accessed 2026-12-23.
- **[P5] [Snowflake ML anomaly detection](https://docs.snowflake.com/en/user-guide/ml-functions/anomaly-detection)** — Time-series outlier detection with timestamp/target and optional exogenous/label data. Trained model objects are immutable, without native model versioning or instance replication; new training and explicit deployment/recovery evidence are needed. No vendor example timing was adopted as measurement.; accessed 2026-12-23.
- **[P6] [BigQuery ML.DETECT_ANOMALIES](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/bigqueryml-syntax-detect-anomalies)** — Official indexed documentation describes ARIMA_PLUS time-series anomaly_probability, bounds and is_anomaly. Those describe deviations from the model, not an equipment-failure forecast. Direct retrieval failed; current region/launch-stage/quotas were not verified and no model was invoked.; accessed 2026-12-23.
- **[P7] [AWS Lookout for Equipment transition notice](https://aws.amazon.com/blogs/machine-learning/preserve-access-and-explore-alternatives-for-amazon-lookout-for-equipment/)** — Official post updated October 2025 states new-customer access ended October 7, 2025 and service discontinuation October 7, 2026. Recommends considering SiteWise native anomaly detection or qualified partners. Current old product URL redirects and English guide is 404; not a new-deployment candidate.; accessed 2026-12-23.
- **[P8] [AWS IoT SiteWise native anomaly detection](https://aws.amazon.com/blogs/industries/simplifying-industrial-equipment-monitoring-with-native-anomaly-detection-in-aws-iot-sitewise/)** — Official July 2025 GA announcement describes managed multivariate anomaly training/inference, optional labels, configurable monitoring and result/API/dashboard integration. It is not evidence of this customer's failure prediction, achieved downtime reduction or approved work orders; current regional/contract requirements still need validation.; accessed 2026-12-23.
- **[P9] [SageMaker AI inference options](https://docs.aws.amazon.com/sagemaker/latest/dg/model-deploy-feature-matrix.html)** — Batch transform is an offline inference option; real-time, asynchronous and serverless have different support matrices. Do not infer universal networking/monitoring/scale behavior or new-customer availability of every add-on from the base inference table. No endpoints were created.; accessed 2026-12-23.

> Manufacturing operations/advisory data architecture, not physical procedures, device control, measured failure forecasts, work-order execution or a model benchmark. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
