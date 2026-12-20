# Demand forecasting FAQ: forecast sales are not purchase quantities; distinguish stockouts, missing data and zero demand

> [中文](demand-forecast-to-procurement-selection-faq.md) · [H5](enterprise-data-ai-20261220/demand-forecast-to-procurement/workbench.en.html) · [7-Card](enterprise-data-ai-20261220/demand-forecast-to-procurement/cards.en.html)
> Synthetic supply-chain architecture/budget; no real demand training, procurement or inventory-savings measurement. Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric** fits existing gold/BI teams using notebook/MLflow batch forecasts and versioned output. Tutorials do not establish production accuracy; Q&A consumes forecasts rather than training/ordering automatically.[D1][D2]
- **Databricks** fits multi-series/feature engineering; classic/serverless differ and the live serverless page is Preview, not GA because the UI defaults to it.[D3][D4]
- **Snowflake / BigQuery** reduce data movement with SQL forecasts; compare customization/explainability/pretrained models, future covariates and Preview support.[D5][D6][D7]
- **AWS** new buyers evaluate Canvas/custom SageMaker; Forecast is closed to new customers, not shut down for existing customers.[D8][D9][D10]
- **Common rule**: procurement also needs stock, inbound supply, lead times, MOQ, budgets and approval. Intervals/scores never authorize orders.

## 🎯 Customer and architect Q&A

### Q1: What is the actual demand target?

SKU/store/region demand differs from purchasing. Define gross/net sales, unmet demand, returns, units and business periods. Stockouts censor observable sales; missing reports are not zeros. Models otherwise learn data failures as demand changes.

### Q2: How avoid inflated offline quality?

Use rolling temporal backtests with then-available data/features and later labels. Record promotion/price/supply/calendar availability; realized future sales/stock cannot fill covariates. Evaluate new/low-volume/stockout series separately.

### Q3: Why not convert forecasts directly to orders?

Planning independently combines current stock, inbound supply, lead time, MOQ, budgets and approved risk policies. Owners review; original ERP validates amount/state/identity/idempotency. Forecast intervals are not service-level guarantees or payment authority.

### Q4: Fabric versus Databricks?

Fabric reuses gold/BI and MLflow batch tasks; Databricks suits stronger multi-series/feature teams. Classic/serverless differ in splits/weights/artifacts/features. Compare identical histories/frequency/horizon/backtests/business metrics, not one low-error demo.[D1][D2][D3][D4]

### Q5: Warehouse functions versus pretrained forecasts?

Snowflake needs explicit schema/warehouse/frequency/series/future features. BigQuery offers pretrained TimesFM versus interpretable ARIMA routes, with TimesFM3/multivariate Preview. Easy calls do not remove temporal quality/access requirements or prove commercial demand.[D5][D6][D7]

### Q6: Does imputation solve stockouts?

No. Forward-fill/zero-fill changes labels/trends. Distinguish transport gaps, closed stores, stockouts and zero sales. Preserve raw values/imputation flags and evaluate anomalous cohorts. Filled rows do not reconstruct unmet demand.[D3][D4]

### Q7: What is Forecast's lifecycle?

No new customers; existing users can continue, not full shutdown. Evaluate Canvas/custom SageMaker and align datasets/invocation/artifacts/validation/costs on migration. The 2024 vendor speed/cost claims are not this study's 2026 measurements.[D8][D9][D10]

### Q8: How compare TCO/business effect?

Match series/history/frequency/horizon/retraining/scoring/covariates/batch-online paths. Include query/train/inference/storage/preparation/review/overstock-stockout losses and a seasonal naive baseline. Lowest training price is not lowest business cost.

## 🧭 Architecture, decision tree and sequence

Silver reconciles sales/stock, gold builds time-available histories/backtests. Versioned forecasts feed reviewed planning, while original ERP executes purchases.

```mermaid
flowchart TD
 A[Demand planning] --> B{Existing data/team?}
 B -->|Microsoft BI| F[Notebook/MLflow batch]
 B -->|ML/multiple series| D[Classic/serverless separately]
 B -->|SQL warehouse| S[Snowflake / BigQuery]
 B -->|New AWS buyer| W[Canvas/custom SageMaker]
 W --> X[No new Forecast assumption]
 A --> P[Define demand gaps stockouts temporal tests]
 F --> T[Match series/horizon/business costs]
 D --> T
 S --> T
 T --> H[ERP approval/transactions]
```

```mermaid
flowchart LR
 S[Sales] --> Q[Silver units/time/gaps/stockouts]
 I[Stock/inbound/supply plan] --> Q
 Q --> H[Gold demand history]
 H --> B[Rolling backtests/baseline]
 B --> M[Versioned model/function]
 M --> F[Forecasts/interval/error evidence]
 F --> P[Reviewed procurement plan]
 I --> P
 P --> E[ERP identity/state/idempotency]
 C[Purpose identity feature availability versions] --> B
 C --> M
```

```mermaid
sequenceDiagram
 participant D as Demand data
 participant M as Versioned forecast
 participant P as Planning
 participant H as Reviewer
 participant E as ERP
 D->>M: Then-available history/features and flags
 M-->>P: Forecast/interval/version/error
 P->>P: Stock/inbound/MOQ/lead time/budget
 P->>H: Plan and uncertainty, not approval
 H->>E: Approved purchase request
 E->>E: Identity state amount idempotency
 Note over M,E: Forecast intervals do not replace procurement/payment policy
```

![Demand-to-procurement separates evidence, forecasts and ERP transactions](enterprise-data-ai-20261220/demand-forecast-to-procurement/architecture.en.svg)

**Forecasts do not authorize procurement/payments; missing/stockout is not zero demand and plans require review.**

## 📊 Platform and architecture decision matrix

| Platform/architecture | Buyer/forecast route | Quality/support acceptance | Build/operate cost | TCO/lifecycle |
| --- | --- | --- | --- | --- |
| Fabric [D1][D2] | Gold + notebook/MLflow batch + BI | Tutorial not demand proof; temporal/series/horizon tests | BI/batch reuse; data/model/planning lifecycle | Capacity/query/train/batch/review, not free forecasts |
| Databricks [D3][D4] | Classic/serverless AutoML + gold | Serverless Preview; split/features/artifacts differ | ML/multi-series reuse; support/imputation explicit | Compute/trials/features/scoring/operations |
| Snowflake [D5] | Warehouse forecasting + planning app | Frequency/series/future features/interval calibration | Less movement; model/planning/review remain | Warehouse training/inference/storage/app |
| BigQuery [D6][D7] | TimesFM or ARIMA/ARIMA-XREG | TimesFM3/multivariate Preview; history/explanation differ | Simple SQL versus owned models | Scans/slots/functions/features/planning |
| AWS [D8][D9][D10] | Canvas/custom SageMaker; existing Forecast separate | No new Forecast; migration/input/invocation validation | Managed low-code/custom responsibilities | Training/inference/storage/review/migration; no assumed old free tier |

Forecast quality, feasible planning and procurement transactions are separate. Intervals/technical sample minima do not guarantee business service.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A/B thousand forecast series-runs/month, not vendor meters. Add history/horizon/retraining/scoring/query/features/planning/review.

`A = 1600 + volume × 8; B = 4000 + volume × 2`

| Thousand series-runs/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 2,400 | 4,200 |
| 400 | 4,800 | 4,800 |
| 1,600 | 14,400 | 7,200 |

Synthetic forecast crossover: **400** thousand forecast series-runs/month. Budget only, not accuracy/inventory savings/eligibility; business costs need backtesting and review.

PoC targets, not measurements: matched temporal series/history/horizon, cold-start/gaps/stockouts/future leakage/cohort errors. Measure training/scoring/full costs and planning effects, not claimed inventory lift.


## 🛠️ Presales and production checklist

- [ ] Define demand/net sales/unmet demand/units/business time
- [ ] Separate gaps/stockouts/closures/zeros and keep flags
- [ ] Use then-available temporal features and naive baseline
- [ ] Evaluate mature/new/low-volume series and inventory effects
- [ ] Verify classic/serverless/functions/Preview support
- [ ] No new Forecast assumption; existing migration separate
- [ ] Version forecasts/intervals, no automatic purchases/payments
- [ ] ERP approvals/identity/state/idempotency; complete TCO

### Daily capability radar (verified vs unverified)

Verified boundaries: BigQuery default TimesFM2.5 differs from TimesFM3/multivariate Preview; serverless Databricks page remains Preview with old update date, not a daily launch; Fabric Nov 30 tutorial teaches methods only; AWS closed new access July29,2024 while existing users continue.[D1][D4][D7][D8][D9] No same-day launch or independently reproduced accuracy is claimed.

### Sources / 来源

- **[D1] [Fabric time-series training/evaluation](https://learn.microsoft.com/en-us/fabric/data-science/time-series-forecasting)** — Nov 30 docs: notebook/lakehouse forecasting sample; not demand-planning accuracy or a production managed forecast SLA. No example property records copied.; accessed 2026-12-21.
- **[D2] [Fabric model versions](https://learn.microsoft.com/en-us/fabric/data-science/machine-learning-model)** — MLflow versions/signatures/metrics and batch Spark scoring; business purchase approval independent.; accessed 2026-12-21.
- **[D3] [Databricks classic forecasting](https://docs.databricks.com/aws/en/machine-learning/automl/forecasting)** — Classic compute requirements, time-series identifiers/horizon/frequency, imputation and output models; UI defaults to separate serverless path.; accessed 2026-12-21.
- **[D4] [Databricks serverless forecasting](https://docs.databricks.com/aws/en/machine-learning/train-model/serverless-forecasting)** — Live page marked Public Preview, last updated 2024-12-16; UC registration and custom splits differ from classic. Reverify current workspace support.; accessed 2026-12-21.
- **[D5] [Snowflake forecasting](https://docs.snowflake.com/en/user-guide/ml-functions/forecasting)** — Warehouse/schema privileges, fixed-interval series, features/future feature values and forecast intervals; sample outputs not reproduced.; accessed 2026-12-21.
- **[D6] [BigQuery forecasting overview](https://docs.cloud.google.com/bigquery/docs/forecasting-overview)** — TimesFM without per-series model creation versus managed ARIMA/ARIMA-XREG; explainability/customization differ.; accessed 2026-12-21.
- **[D7] [BigQuery AI.FORECAST](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/bigqueryml-syntax-ai-forecast)** — Default TimesFM 2.5; TimesFM 3.0/multivariate features Preview; horizon/context/covariate/interval contract.; accessed 2026-12-21.
- **[D8] [Amazon Forecast availability](https://docs.aws.amazon.com/forecast/latest/dg/what-is-forecast.html)** — No new customers; existing customers may continue. Not full shutdown.; accessed 2026-12-21.
- **[D9] [Forecast to SageMaker Canvas transition](https://aws.amazon.com/blogs/machine-learning/transition-your-amazon-forecast-usage-to-amazon-sagemaker-canvas/)** — Official 2024-07-29 closure/new-feature notice and Canvas transition; vendor speed claims not reproduced or used.; accessed 2026-12-21.
- **[D10] [SageMaker model training](https://docs.aws.amazon.com/sagemaker/latest/dg/how-it-works-training.html)** — Canvas versus built-in/custom training options, infrastructure and customization responsibilities.; accessed 2026-12-21.

> Retail/manufacturing planning architecture; no real sales/procurement data, training, orders or inventory benefit proof. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
