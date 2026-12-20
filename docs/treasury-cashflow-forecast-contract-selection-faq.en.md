# Treasury forecasting FAQ: expected receipts are not cash, and Finance insights retirement does not remove core cash management

> [中文](treasury-cashflow-forecast-contract-selection-faq.md) · [H5](enterprise-data-ai-20261220/treasury-cashflow-forecast-contract/workbench.en.html) · [7-Card](enterprise-data-ai-20261220/treasury-cashflow-forecast-contract/cards.en.html)
> Synthetic design/recalculation budgets; no financial records, forecasts, model training, bank access or payments. Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric** reuses ERP/gold/BI with separately governed models and read-only explanations, not payment authority.[C1][C4]
- **Databricks** fits feature/version/backtest engineering; serverless forecasting remains Public Preview, not a treasury SLA.[C5]
- **Snowflake / BigQuery** offer warehouse forecasting paths whose inputs, intervals and lifecycle need business validation.[C6][C7]
- **AWS** new customers cannot select Amazon Forecast; existing use and alternative model designs require separate review.[C8]
- **Lifecycle**: no new Finance insights installations since Dec8,2026; AI forecasting/payment predictions and stored assets removed June8,2027. Core cash management stays; no direct replacement.[C2][C3]

## 🎯 Customer and architect Q&A

### Q1: Which three answers does treasury need?

Separate reconciled actual cash, expected receipts/payments, and authorized actions. Bind company/currency/account scope/cutoff/source. Expected receipts are not settled funds; prediction intervals are not bank commitments.

### Q2: Why define accounting contracts before models?

GL/AP/AR/orders/tax/plans have creation, due, expected-payment and settlement times. Bronze retains changes, silver normalizes company/currency/status/known-at, gold separates actuals/forecasts. Shipping isn't collection; plans and posted vouchers must not double count. List unknowns and reconciliation gaps.[C1]

### Q3: Can new clients install Finance insights?

No. Dec8,2026 ends new installations; existing supported use continues until removal. June8,2027 deletes payment/AI cash forecasting and related models/history/configuration. Core Cash and bank management stays; budget proposals were removed Jan31,2026. There is no direct replacement. Export authorized snapshots/external data/Dataverse history before removal.[C2][C3]

### Q4: How backtest a 13-week planning scenario?

Thirteen weeks is our planning assumption, not vendor evidence. Preserve as-of releases, horizon and series, using only then-known features. Roll training/test cutoffs; exclude later payment confirmations and revised FX. Compare accounting baselines, errors, interval coverage and explanations. Zero, absent records and unsettled receipts differ; never automatically turn unknowns into zero.

### Q5: Can currencies and companies be summed?

Retain source currency/company/account and FX date/version/purpose before approved conversion. Remove intercompany double counting; distinguish book/restricted/available balances. Explain FX and flow effects separately. Company row and sensitive-account column controls apply to SQL/results/exports/chat, not inferred model context.

### Q6: Native forecasts versus Data Agents?

Models publish versioned predictions/intervals; semantic gold explains actual/forecast/horizon; read-only SQL and approved-policy RAG answer questions. Fabric agents don't train, Databricks Preview needs maturity review, Snowflake/BigQuery input and lifecycle contracts differ. New AWS designs cannot rely on Amazon Forecast enrollment.[C4][C5][C6][C7][C8]

### Q7: May a predicted deficit trigger payments?

Not in this design. Treasury owners review scenarios/limits/separation of duties and current original-system balances. Authorized actions retain revisions/idempotency/results/explicit failures. Yesterday's gold, model explanations or accepted messages don't prove payment execution. No bank or financial action is performed here.

### Q8: When use a dedicated engineering path?

Shared daily batch/BI fits stable series and limited reruns; dedicated features/retraining/backtests suit complex teams. Match series/frequency/retention/access and include CDC/storage/train/infer/reruns/review. The 500-thousand recalculation crossover below is synthetic, not provider prices, profit or accuracy evidence.

## 🧭 Architecture, decision tree and sequence

Separate transactions/plans in bronze/silver/gold; models consume then-known features and publish versions. SQL/policy RAG explain; treasury approval and original ERP/bank actions remain separate.

```mermaid
flowchart TD
 A[Treasury forecasts] --> B[Actual/forecast/company/currency/cutoff]
 B --> C{Data estate?}
 C -->|Fabric| F[Gold/BI +separate models]
 C -->|Databricks| D[Features/versions/Preview gate]
 C -->|Snowflake| S[Native forecast/SQL]
 C -->|BigQuery| G[Model/features/lifecycle]
 C -->|AWS| W[No new Amazon Forecast customers]
 F --> V[Reconcile/as-of/access/intervals]
 D --> V
 S --> V
 G --> V
 W --> V
 V --> H[Treasury owner/current system]
```

```mermaid
flowchart LR
 E[ERP actuals/plans] --> B[Bronze sources/versions]
 B --> S[Silver company/currency/known-at]
 S --> G[Gold actual/forecast contracts]
 G --> M[Versioned train/rolling backtest]
 M --> P[Forecast horizon/intervals]
 G --> Q[Authorized read-only SQL]
 P --> Q
 D[Approved treasury policies] --> R[RAG citations]
 Q --> H[Treasury review]
 R --> H
 H --> A[Authorized ERP/bank system]
 A --> L[Actual receipts/audit]
```

```mermaid
sequenceDiagram
 participant E as Accounting
 participant M as Forecast
 participant Q as SQL
 participant H as Treasury
 participant A as Original system
 E->>M: Then-known company/currency/snapshot
 M-->>Q: Model/as-of/horizon/intervals
 Q-->>H: Separate actual/forecast/gaps
 H->>A: Authorized action/revision
 A->>A: Current balances/access/idempotency
 A-->>H: Actual receipt or failure
 Note over M,A: Forecasts aren't settlement or authority
```

![Treasury separates accounting facts, model results and authorized actions](enterprise-data-ai-20261220/treasury-cashflow-forecast-contract/architecture.en.svg)

**Actual cash, expected flows and authorized actions are distinct contracts; forecasts are neither settlement nor execution.**

## 📊 Platform and architecture decision matrix

| Platform/architecture | Buyer/team | Model/lifecycle limit | Build/operate | TCO/acceptance |
| --- | --- | --- | --- | --- |
| Fabric [C4] | ERP/gold/BI reuse | Read-only agent isn't forecasting | Gold/models/semantic governance | CDC/train/BI/review |
| Databricks [C5] | Feature/retraining engineers | Serverless forecasting Preview | Series/missing/version/backtest | Compute/reruns/governance |
| Snowflake [C6] | Warehouse native models | Validate inputs/intervals | Data/model/SQL versions | Warehouse/train/review |
| BigQuery [C7] | GCP warehouse series | Model/features/lifecycle differ | As-of/cost/backtest contracts | Scans/slots/model/storage |
| AWS [C8] | AWS data/model teams | Forecast closed to new customers | Separate existing/migration/new design | Pipeline/train/migrate/operate |

Match company/currency/series/horizon/known-at/access, not native models/intervals as funds/action certification.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A shared batch/BI versus B dedicated feature/backtest coordination, thousand scenario recalculations/month; not provider rates or accuracy.

`A = 1800 + volume × 9; B = 4800 + volume × 3`

| Thousand scenario recalculations/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 2,700 | 5,100 |
| 500 | 6,300 | 6,300 |
| 2,000 | 19,800 | 10,800 |

Synthetic recalculation crossover: **500** thousand scenario recalculations/month. Train/rerun/backtest/review included; 500 thousand is not product concurrency or actual financial return.

PoC targets, not measurements: matched series/horizon/as-of, late revisions/FX, actual-plan reconciliation, zero/unknown, access/export, backtests/lifecycle. No real forecasts/payments.


## 🛠️ Presales and production checklist

- [ ] Separate actual/forecast/action contracts
- [ ] Retain company/currency/account/cutoff/known-at
- [ ] Reconcile AP/AR/plans/vouchers and gaps
- [ ] Check FX versions/intercompany duplication
- [ ] Rolling as-of tests without future leakage
- [ ] Explain missing values/models/intervals/versions
- [ ] Export authorized retiring assets/dependencies
- [ ] Original approval/current balance/access/receipts

### Daily capability radar (verified vs unverified)

Verified Finance insights Dec8,2026 installation cutoff/June8,2027 removal/no direct replacement; core cash management unaffected. Databricks serverless forecasting remains Preview; Amazon Forecast closed to new customers. No same-day release/accuracy claims.[C1][C2][C3][C5][C8]

### Sources / 来源

- **[C1] [Dynamics cash and bank forecasting](https://learn.microsoft.com/en-us/dynamics365/finance/cash-bank-management/cash-flow-forecasting)** — Cash/liquidity account configuration and expected AP/AR/project/inventory/external cash schedules; forecasts are not settled bank funds.; accessed 2026-12-21.
- **[C2] [Finance insights removal plan](https://learn.microsoft.com/en-us/dynamics365/finance/finance-insights/finance-insights-removal)** — Dec8,2026 no new installations; June8,2027 AI cash forecasting/payment predictions and stored models/history/configuration removed. Core Cash and bank management remains; no direct replacement.; accessed 2026-12-21.
- **[C3] [Cash forecast lifecycle](https://learn.microsoft.com/en-us/dynamics365/finance/finance-insights/cash-flow-forecast-intro)** — Dec16 documentation repeats deprecation; historical snapshots/multiple currencies do not make the feature a new supported installation.; accessed 2026-12-21.
- **[C4] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Read-only structured analytics, not model training, bank settlement evidence or payment approval.; accessed 2026-12-21.
- **[C5] [Databricks serverless forecasting](https://docs.databricks.com/aws/en/machine-learning/train-model/serverless-forecasting)** — Public Preview managed forecasting experimentation; regular-frequency/missing-step handling needs business validation, not a production cash-flow guarantee.; accessed 2026-12-21.
- **[C6] [Snowflake forecasting functions](https://docs.snowflake.com/en/user-guide/ml-functions/forecasting)** — Native time-series models/series/features/intervals; model output still needs as-of validation, accounting reconciliation and governance.; accessed 2026-12-21.
- **[C7] [BigQuery forecasting overview](https://docs.cloud.google.com/bigquery/docs/forecasting-overview)** — Forecasting paths have different model/features/lifecycle contracts; platform documentation examples are not reproduced financial benchmarks.; accessed 2026-12-21.
- **[C8] [Amazon Forecast lifecycle](https://docs.aws.amazon.com/forecast/latest/dg/what-is-forecast.html)** — Closed to new customers, existing customers may continue. No assumption of a direct replacement or new-customer free tier.; accessed 2026-12-21.

> Enterprise treasury architecture; synthetic budgets, no actual finance/account/customer data, training or financial actions. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
