# Manufacturing maintenance FAQ: close the work-order evidence loop before treating anomalies as failure predictions

> [中文](manufacturing-maintenance-business-loop-selection-faq.md) · [H5](enterprise-data-ai-20261225/manufacturing-maintenance-business-loop/workbench.en.html) · [7-Card](enterprise-data-ai-20261225/manufacturing-maintenance-business-loop/cards.en.html)
> Manufacturing reference design and synthetic support budgets. No equipment data, failure training or control commands; no downtime/model-accuracy claims. Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Start with assets/work orders/outcomes, not anomaly curves**: fix asset/mode/event time/status/confirmed outcomes and rule/model versions. Limited labels may favor explainable operations rules.
- **Do not create retiring Fabric Anomaly Detector items**: new creation stoppedDecember 1;events stop afterJanuary 1,2027 and items are removed;Eventhouse data remains. KQL functions are a different path. [P1][P2]
- **Separate Databricks PIT training and online feature/model serving**: label-time as-of/future leakage, online latest/historical lookups and Delta time travel differ. [P4][P5]
- **Snowflake/BigQuery anomalies are candidates, not remaining-life/failure forecasts**: qualify training/target split, versions/status/null and approved business labels. [P6][P7]
- **Preserve AWS SiteWise/native data paths but exclude retired/restricted components**: Lookout support ended, Model Monitor excludes new customers; old integration descriptions are not current availability. [P8–P10]

## 🎯 Customer and architect Q&A

### Q1: What maintenance outcome should be clarified first?

Work-order prioritization, inspection recommendations, parts planning or authoritative field-safety processes differ. This study assists maintenance evidence/review, not safety systems or equipment control. Define assets/modes/work-order initiation/completion/confirmed outcomes/inspection/time/version facts. Evaluate explainable rules before promising RUL or downtime benefits.

### Q2: What closes an end-to-end maintenance loop?

Archive equipment/business events and work orders;silver normalizes asset/time/status/quality;gold produces qualified labels/metrics. Versioned rule/model candidates link documents and evidence for qualified review. Authorized CMMS/EAM workflows record plans/work orders/actual results and feed labels back. Authoritative field controls remain separate; analytics/Agents have no equipment-command authority.

### Q3: How does the Fabric retirement change new designs?

Detector items cannot be created now;events stop afterJanuary 1 and items are then removed without deleting monitored Eventhouse tables. [P1] Evaluate Eventhouse/KQL rules or independently tested models, not new retiring items. series_decompose_anomalies returns flags/scores/baselines and is not the item or a failure probability. [P2] Agent recommendations/actions retain creator delegation and business review, not field control. [P3]

### Q4: Why isn't support for time travel enough for training/serving?

Train with features available by label time, excluding future repairs/outcomes or late information. [P4] PIT joins differ from Delta Time Travel, online latest publication and exact historical lookup. [P4][P5] Record feature effective/recorded times, lookup cutoff, missingness, freshness and model version;training as-of does not imply arbitrary historical online queries. Snowflake immutable models and BigQueryhistory/target/status/null have their own contracts. [P6][P7]

### Q5: How should candidates be validated beyond scores?

Use approved labels with temporal/asset/mode splits to evaluate false alerts/misses/lead time/workload/coverage. Missing/delayed labels are not negative outcomes. Check drift, feature/model versions, duplicate notifications, closed/reopened work orders and changed plans. Without model experiments, keep accuracy/lead-time/benefits unknown. An anomaly does not prove failure or authorize work/equipment operations.

### Q6: How should five platforms and TCO be chosen?

Fabric/BI estates may start with explainable Eventhouse rules;Databricks engineering/ML assets favor qualified features/serving;Snowflake/BigQuery can start in-warehouse, with online services separately designed;AWS can preserve SiteWise/current ML but exclude Lookout and new-customer Model Monitor assumptions. [P1–P10] Include ingestion/storage/state/labels/work orders/features/models/inference/monitoring/BI/audit/support/recovery. SyntheticA=3500+240N/B=13100+80N model native-rule versus reusable ML support;60sites is arithmetic, not a reliability/scale threshold.

## 🧭 Architecture, decision tree and sequence

Events and work orders share normalized asset/time facts. Versioned features/rules/models yield evidence for maintenance review;authorized CMMS/EAM records work and outcomes. Field controls are not the analytics path.

```mermaid
flowchart TD
 A[Maintenance business outcome] --> B[Limit work-order/plan advice, no field control]
 B --> C{Qualified failure/repair labels?}
 C -->|Insufficient| R[Explainable rules quality evidence]
 C -->|Enough| M[Time-split PIT training/evaluation]
 R --> P{Primary platform/assets?}
 M --> P
 P -->|Fabric| F[Eventhouse KQL;exclude retiring Detector]
 P -->|Databricks| D[Separate PIT online model versions]
 P -->|Snowflake/BigQuery| S[Native analytics;online separate]
 P -->|AWS| W[SiteWise/current ML;exclude old services]
 F --> V[Review candidates versions access duplicate orders]
 D --> V
 S --> V
 W --> V
 V --> H[Qualified approval CMMS/EAM feedback]
```

```mermaid
flowchart LR
 E[Equipment/business events] --> B[Bronze evidence]
 W[Work orders/outcomes] --> B
 B --> S[Silver assets time status quality]
 S --> L[Qualified labels PIT training]
 S --> F[Versioned online features]
 L --> M[Reviewed model]
 F --> C[Candidate evidence]
 M --> C
 C --> H[Qualified maintenance review]
 H --> O[Authorized CMMS/EAM]
 O --> R[Observed outcomes]
 R --> L
 P[Identity versions rule/model audit] -.-> C
 X[Authoritative field controls] -.-> O
```

```mermaid
sequenceDiagram
 participant D as Data platform
 participant M as Rule/model service
 participant H as Maintenance reviewer
 participant W as CMMS/EAM
 D->>M: Qualified versioned features/asset scope
 M-->>D: Candidate model/rule evidence
 D->>H: Recommendation and uncertainty
 H->>W: Separately authorized work-order decision
 W-->>D: Actual status/confirmed outcome
 D->>D: Qualified labels without future leakage
 Note over M,W: No equipment control;anomalies are not failure facts
```

![Manufacturing: data-to-work-order evidence paths](enterprise-data-ai-20261225/manufacturing-maintenance-business-loop/architecture.en.svg)

**Failure labels, anomalies, maintenance orders and physical controls have distinct authority. Time versions and product lifecycle must be qualified per path.**

## 📊 Platform and architecture decision matrix

| Platform | Team fit | Data/model path | Time/lifecycle boundary | Business acceptance | TCO ownership |
| --- | --- | --- | --- | --- | --- |
| Fabric [P1–P3] | Eventhouse/BI operations | KQL or separate models/work-order evidence | Detector retires;function/Agent differ | Labels/leads/duplicates/creator rights/timing | Events/query/models/BI/CMMS/support |
| Databricks [P4][P5] | Engineering/ML/UC | PIT+online features/serving | Training as-of/DeltaTT/latest/historical differ | Time splits/freshness/versions/work orders | Features/models/endpoints/labels/support |
| Snowflake [P6] | Warehouse/SQL operations | ML anomaly and business app | Immutable models;analysis not field control | Training target/labels/versions/timing | Warehouse/models/storage/BI/CMMS |
| BigQuery [P7] | Google operations/data | AI anomaly/history-target split | TimesFM/preview/status/null qualified | Splits/missingness/applicability/review | Queries/slots/models/BI/work support |
| AWS [P8–P10] | SiteWise/AWS data/apps | Assets/lakehouse/current ML | Lookout retired;Monitor new-customer restriction | Eligibility/features/leads/recovery/orders | Ingestion/storage/ML/monitoring/CMMS |

Not a failure-accuracy leaderboard. Analytics, online features, work orders and field control are not interchangeable. Qualify lifecycle before PoC/TCO.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month:Nsites;native-rule supportA=3500+240N, reusable ML supportB=13100+80N. Not full bills/labels/inference or evidence of downtime reduction.

`A = 3500 + volume × 240; B = 13100 + volume × 80`

| Maintenance sites N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 5 | 4,700 | 13,500 |
| 60 | 17,900 | 17,900 |
| 200 | 51,500 | 29,100 |

Synthetic support-budget crossover: **60** maintenance sites. 60 is arithmetic, not model reliability, work-order or safety thresholds.

No equipment/work-order data, training, cloud or field controls executed. Accuracy/lead-time/downtime/fullP95 remain unknown.


## 🛠️ Presales and production checklist

- [ ] Limit work orders/plans, no equipment control
- [ ] Fix asset/event/work-order/time/status versions
- [ ] Qualify failure/repair labels and delays
- [ ] Use temporal/PIT training to avoid future leakage
- [ ] Separate online latest/historical from training as-of
- [ ] Qualify retirement/new-customer/preview eligibility
- [ ] Anomaly scores are not failure probabilities/RUL
- [ ] Qualified review and authoritative CMMS/EAM receipts
- [ ] Track duplicate/closed/reopened orders/outcomes
- [ ] Quote labels/features/models/monitoring/orders/recovery

### Daily capability radar (verified vs unverified)

No verified December 25/26 launch. Current lifecycle gates:Fabric Detector creation stoppedDecember 1/events stop afterJanuary 1;Lookout endedOctober 7;Model Monitor excludes new customers. [P1][P9][P10] These are risk/migration findings, not same-day capability gains. Old integration descriptions cannot override explicit lifecycle notices.

### Sources / 来源

- **[P1] [Fabric anomaly detection lifecycle](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/anomaly-detection)** — Official page fetched: Anomaly Detector items cannot be created on/afterDecember1,2026; events stop afterJanuary1,2027 and items are then removed. Existing Eventhouse data is unaffected. Do not recommend new detector items.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P2] [KQL series_decompose_anomalies](https://learn.microsoft.com/en-us/kusto/query/series-decompose-anomalies-function)** — Official function page fetched: returns anomaly flags/scores/baselines. This KQL function is separate from retiring Fabric Anomaly Detector items, and scores are not equipment-failure probabilities.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P3] [Fabric operations agent actions](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/operations-agent-actions)** — Official page fetched this shift: configured recommendations/actions, creator-delegated identity and Investigator insights preview; not autonomous physical equipment control.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P4] [Databricks point-in-time feature joins](https://docs.databricks.com/aws/en/machine-learning/feature-store/time-series)** — Official page fetched: label-time feature joins/lookup windows, nulls and time-series keys; training PIT is distinct from Delta time travel and online-store lookup behavior.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P5] [Databricks Online Feature Stores](https://docs.databricks.com/aws/en/machine-learning/feature-store/online-feature-store)** — Official page fetched this shift: Lakebase-backed stores and feature publication; time-series-designated offline rows publish latest entity values. Exact historical lookup and training as-of are distinct.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P6] [Snowflake ML anomaly detection](https://docs.snowflake.com/en/user-guide/ml-functions/anomaly-detection)** — Official page fetched: timestamp/target data, training/inference split, immutable models and lifecycle limitations. Vendor examples are not measured maintenance outcomes here.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P7] [BigQuery AI.DETECT_ANOMALIES](https://cloud.google.com/bigquery/docs/reference/standard-sql/bigqueryml-syntax-ai-detect-anomalies)** — Official page fetched: historical/target split, TimesFM variants and status/null outputs; TimesFM3.0 preview is distinct. Anomaly probability is not an equipment failure-risk forecast.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P8] [AWS IoT SiteWise](https://docs.aws.amazon.com/iot-sitewise/latest/userguide/what-is-sitewise.html)** — Official page fetched: industrial data/asset/metric/monitoring infrastructure. Its older Lookout integration references require separate current lifecycle checks.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P9] [Amazon Lookout for Equipment lifecycle](https://aws.amazon.com/lookout-for-equipment/)** — Official search excerpt verified: support discontinuedOctober7,2026, console/resources no longer accessible after that date. Not a new deployment candidate.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P10] [SageMaker Model Monitor availability](https://docs.aws.amazon.com/sagemaker/latest/dg/model-monitor.html)** — Official page fetched: no longer open to new customers; existing use continues. Do not build a new architecture assuming new-customer availability.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> Manufacturing business reference for operations/data/ML/apps/identity review. Preserve field authority and qualified work-order decisions;no control or model-benefit promises. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
