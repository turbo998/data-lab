# Manufacturing demand FAQ: why do a 100-unit forecast and 20 on hand not authorize an 80-unit order?

> [中文](manufacturing-demand-forecast-planning-boundary-selection-faq.md) · [H5](enterprise-data-ai-20261222/manufacturing-demand-forecast-planning-boundary/workbench.en.html) · [7-Card](enterprise-data-ai-20261222/manufacturing-demand-forecast-planning-boundary/cards.en.html)
> Synthetic planning and architecture budgets; no forecast training/inference/benchmark, real inventory queries or purchasing. Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Sales are not demand**: zero with available stock differs from stockout zero. Fix SKU/location/units/calendar/returns/availability and watermarks.
- **Choose A for an in-place governed baseline**: existing Gold plus native SQL/notebook capabilities before moving the entire platform.
- **Choose B for dedicated forecasting needs**: complex revisions, hierarchies and reuse may justify MLOps, while policy, overrides and ERP authority stay separate.
- **Synthetic counterexample**: forecast 100 minus stock 20 gives 80; adding inbound 30 and reserved 10 gives net supply 40/gap 60, still not an approved order.
- **Versions and eligibility matter**: Databricks V2 is GA but default V1 is Preview; BigQuery TimesFM defaults/version previews differ; Amazon Forecast excludes new customers, not existing use. [P2][P4][P6]
- **No quality winner**: nominal 95% intervals do not establish measured customer coverage or inventory service levels.

## 🎯 Customer and architect Q&A

### Q1: Why not train directly on transaction sales?

Define demand, sold units, net sales, shipments or value. Stockouts, missing partner feeds, quotas, closures, returns and unit changes alter observations. Preserve availability/missingness rather than filling everything with zero. Stable group keys, frequency and revisions matter before model sophistication.

### Q2: Why is the order not forecast minus current stock?

Synthetic forecast 100, stock 20, inbound 30 and reserved 10 imply nominal supply 40 and gap 60 rather than 80. Even that omits arrival dates, lead times, pack/MOQ, inspections, capacity, service policies and approval. Forecasting produces scenarios; inventory commitments and POs are authoritative transactions, not Agent text actions.

### Q3: Can future actuals improve a historical evaluation?

Do not insert hindsight into features supposedly available at forecast time. Approved planned prices/holidays can be known; future realized sales/weather and later corrections are not earlier knowledge. Use time-ordered evaluation with data/feature/model/origin/horizon revisions. Changing a covariate provides a conditional scenario, not automatically causal marketing evidence.

### Q4: How do Fabric, Databricks and Snowflake differ?

Fabric's example is a notebook/open-source-model/MLflow/Power BI workflow, not customer accuracy. [P1] Databricks V2 GA adds covariates/holidays/nonnegative/multiple intervals but needs explicit version 2; V1 Preview remains default, and some workspaces require an admin toggle despite GA. [P2] Snowflake creates a forecast model object and then predicts, with future external-feature inputs where required. Govern model/input/output revisions separately from plans. [P3]

### Q5: Which Google/AWS statements are outdated?

BigQuery built-in TimesFM avoids creating a user model, but default 2.5,3.0 Preview and multivariate Preview differ; ARIMA_PLUS/XREG has a trained-model lifecycle. [P4][P5] Amazon Forecast is not available to new customers while existing ones continue normally—not a universal shutdown. Evaluate currently available SageMaker Canvas/AI workflows with account/region and filling-policy checks; default imputation does not decide stockout meaning. [P6][P7]

### Q6: Does a 95% interval mean no stockouts 95% of the time?

No. Model/configuration intervals require empirical coverage checks under the customer's data and drift. Stock service also depends on lead times, supplier reliability, policies and execution. Do not rank providers by nominal interval width or treat a configured parameter as calibration. Evaluate business groups, bias, zeros/missingness and actual cost impacts; none was executed here.

### Q7: When consider dedicated services and TCO?

Start with an auditable baseline and planning loop, then assess features, hierarchies, refresh and reuse. Synthetic A3000+30N and B12000+10N use thousand matched series-refresh units and cross at N450. Include preparation, feature availability, training/inference, cold start, review, monitoring, history, integrations and rollback. This is neither a quote nor a model-scale threshold.

## 🧭 Architecture, decision tree and sequence

As-of Gold feeds versioned forecast scenarios. Planning policies/human overrides are separate, and ERP executes only approved purchasing/reservation actions.

```mermaid
flowchart TD
 A[Demand and replenishment] --> B{Targets/availability/units clear?}
 B -->|No| C[Fix Gold and missing/stockout contract]
 B -->|Yes| D{In-place baseline meets ownership/reuse?}
 D -->|Yes| E[A Native SQL/notebook forecast]
 D -->|No| F[B Dedicated product/MLOps]
 E --> G[Time-ordered evaluation/known-at features]
 F --> G
 G --> H[Separate planning/overrides]
 H --> I[Approved ERP PO/reservation]
```

```mermaid
flowchart LR
 S[Sales/returns/availability] --> B[Bronze event/known time]
 B --> G[As-of Gold series/missingness]
 P[Approved planned features] --> G
 G --> F[Versioned native/custom forecast]
 F --> R[Origin/horizon/interval record]
 R --> L[Planning policy/review]
 I[Stock/inbound/reserves/lead time] --> L
 L --> O[Separate ERP approval/PO]
 A[Authorized analyst/Agent explanation] --> L
 C[Actuals/backfill/monitoring] --> R
```

```mermaid
sequenceDiagram
 participant D as Data product
 participant F as Forecast service
 participant P as Planner
 participant E as ERP
 D->>F: Approved asof targets/known-at features
 F-->>P: Versioned scenario/intervals/failures
 P->>P: Review supply/timing/policy/overrides
 P->>E: Separately approved action
 E-->>P: Authoritative transaction result
 Note over D,E: No model benchmark ran; forecasts do not authorize actions
```

![Manufacturing observations, forecasts, plans and transactions](enterprise-data-ai-20261222/manufacturing-demand-forecast-planning-boundary/architecture.en.svg)

**A point forecast, nominal interval or successful SQL function certifies neither demand, measured coverage, stock service nor purchasing authority.**

## 📊 Platform and architecture decision matrix

| Platform path | Customer fit | Model/version boundary | Engineering/governance | Performance/TCO |
| --- | --- | --- | --- | --- |
| Fabric [P1] | OneLake/notebook/Power BI teams | Tutorial workflow, not universal managed guarantee | Gold/open models/MLflow/time evaluation/planning | Compute/training/history/labor/interfaces; matched tests |
| Databricks [P2] | UC/SQL/native forecasts | Explicit V2 GA; default V1 Preview | Past/future features/frequency/schema/known time | SQL/functions/Gold/monitoring; customer quality unknown |
| Snowflake [P3] | Warehouse/model objects | Create model then forecast; future features separate | Input/model/output revisions/rights/evaluation | Warehouse/training/inference/history/review |
| GCP BigQuery [P4][P5] | Built-in TimesFM or managed ARIMA | Default 2.5 versus 3.0/multivariate Preview | Parameters/context/features/explainability/lifecycle | Queries/models/preparation/recompute/monitoring |
| AWS [P6][P7] | Existing Forecast or new SageMaker plans | New-customer exclusion is not shutdown; Canvas differs | Time/target/item/future values/imputation/plan APIs | Training/inference/workflows/review/history; eligibility first |

Architecture/lifecycle comparison, not a forecasting benchmark. No matched corpus/time split/target/evaluation means no accuracy or speed ranking.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: A in-place governance, B dedicated forecasting; N=thousand series refreshes with fixed history/grain/horizon. These are ownership assumptions, not native meters or quotes.

`A = 3000 + volume × 30; B = 12000 + volume × 10`

| Thousand matched series refreshes/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 4,500 | 12,500 |
| 450 | 16,500 | 16,500 |
| 2,000 | 63,000 | 32,000 |

Synthetic steady-state crossover: **450** thousand matched series-refresh units/month. N450 is only the budget intersection; history, horizon, features, review and governance change TCO. Not throughput or mandatory-MLOps sizing.

100/20/30/10 are synthetic planning inputs, not model outputs. No training, inference, backtesting, calibration or stock-policy test; no measured quality, coverage, benefit or P95.


## 🛠️ Presales and production checklist

- [ ] Separate demand/sales/value/stockout/missing/known-zero
- [ ] Fix entity/units/calendar/target/horizon
- [ ] Preserve asof/known-at without future actual leakage
- [ ] Pin models/functions/regions/GA or Preview
- [ ] Evaluate in time order and business groups
- [ ] Separate nominal intervals from coverage/service levels
- [ ] Version overrides/monitoring/rollback
- [ ] Keep purchasing in authorized ERP services

### Daily capability radar (verified vs unverified)

Current checks: Databricks ai_forecast V2 GA is not the default V1 Preview; BigQuery default TimesFM 2.5 differs from 3.0/multivariate Preview; Amazon Forecast excludes new customers rather than stopping existing use. Architecture changes to validate, not universal same-day launches or reproduced model quality. [P2][P4][P6]

### Sources / 来源

- **[P1] [Fabric sales forecasting workflow](https://learn.microsoft.com/en-us/fabric/data-science/sales-forecasting)** — Notebook/open-source model workflow with MLflow/autologging and Power BI, not a universal one-call managed forecast or customer accuracy result.; accessed 2026-12-23.
- **[P2] [Databricks ai_forecast](https://docs.databricks.com/aws/en/sql/language-manual/functions/ai_forecast)** — Version2 GA is recommended but version1 Preview remains default. Version2 adds covariates/holidays/nonnegative/multiple intervals; selected workspaces need an admin toggle despite GA.; accessed 2026-12-23.
- **[P3] [Snowflake ML forecasting](https://docs.snowflake.com/en/user-guide/ml-functions/forecasting)** — Create a forecast model object, then forecast; external features need future inputs. Prediction intervals and examples are not independently validated customer coverage.; accessed 2026-12-23.
- **[P4] [BigQuery AI.FORECAST](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/bigqueryml-syntax-ai-forecast)** — TimesFM2.5 default, TimesFM3.0 Preview and multivariate Preview have different inputs/context/horizons; model and interval configuration do not imply observed quality.; accessed 2026-12-23.
- **[P5] [BigQuery forecasting overview](https://docs.cloud.google.com/bigquery/docs/forecasting-overview)** — Built-in TimesFM differs from managed ARIMA_PLUS/XREG model lifecycle and explainability/customization. Vendor accuracy labels are not reproduced here.; accessed 2026-12-23.
- **[P6] [Amazon Forecast availability](https://docs.aws.amazon.com/forecast/latest/dg/what-is-forecast.md)** — No longer available to new customers; existing customers may continue normally. Not a shutdown claim or a new-customer deployment recommendation.; accessed 2026-12-23.
- **[P7] [SageMaker Canvas time series](https://docs.aws.amazon.com/sagemaker/latest/dg/canvas-time-series)** — Tabular time/target/item inputs, future features and missing-value policies. Default fills differ from business meaning; stockout zero versus observed zero explicitly matters.; accessed 2026-12-23.

> Manufacturing forecasting-to-planning architecture and budgets; no model benchmark, real stock, purchasing, accuracy or benefit claim. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
