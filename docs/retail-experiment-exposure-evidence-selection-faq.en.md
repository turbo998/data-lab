# Retail rollout evidence FAQ: model scores are not conversion lift; align assignment, actual exposure and order outcomes

> [中文](retail-experiment-exposure-evidence-selection-faq.md) · [H5](enterprise-data-ai-20261221/retail-experiment-exposure-evidence/workbench.en.html) · [7-Card](enterprise-data-ai-20261221/retail-experiment-exposure-evidence/cards.en.html)
> Synthetic experiment design/budgets; no model benchmark, real A/B test, customer routing, promotion rollout or measured conversion effects. Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric** supports Gold/BI and model-run evidence, not automatic randomized customer execution from an MLflow experiment.[E3]
- **Databricks** fits engineering but requires separate prod/dev/judge traces; judge scores aren't orders.[E4]
- **Snowflake** now has Gateway inference split/shadow/monitoring, but shadow outputs don't reach customers or establish business lift.[E5]
- **BigQuery /AWS** provide model-fit evaluation or stable flag execution, not complete causal evidence without exposure/outcome contracts.[E6][E7]
- **Shared gate**: predefine hypothesis/unit/versions/populations/windows/guardrails, validate telemetry/SRM, then authorize rollout/rollback.[E1][E2]

## 🎯 Customer and architect Q&A

### Q1: Are we evaluating a ranker or the business experience?

Offline evaluation tests predictions/ranking on fixed data; online experiments assess declared customer populations and outcome windows with complaint/return/latency/eligibility guardrails. More clicks need not mean higher net sales. Inventory/promotions/seasonality can confound observed differences. No actual lift numbers are supplied.

### Q2: Why keep separate assignment and exposure logs?

Assignment is the intended group; exposure is the version actually displayed. Errors/cache/fallback/shadow/non-rendered clients can differ. Bronze keeps experiment/unit/version events; silver deduplicates/validates time/completeness; Gold separates assigned populations, exposures and orders/refunds. Never keep only purchasers or silently drop failures.

### Q3: How avoid multiple requests/devices corrupting denominators?

Predefine account/session/request units and trusted stable identifiers/versioned assignments, including anonymous-to-login/device rules. Separate per-user and per-request metrics; repeated inference calls aren't independent customers. Missing assignment/exposure coverage is an explicit quality gap, not a winner.

### Q4: Does Snowflake Gateway A/B prove business lift?

It provides actual traffic_split/shadow_traffic/Auto Capture/late ground-truth joins. In shadow mode the primary answers customers, so challenger calls aren't customer exposures and orders cannot count in both groups. Traffic splits still need validated business units/stickiness/UI exposures/outcome IDs. Accuracy/drift/latency aren't automatic causal net conversion.[E5]

### Q5: Why aren't model experiments enough?

Fabric/Databricks record runs/versions/models/traces; BigQuery ML.EVALUATE measures fit. None automatically supplies merchandising exposure/order contracts. Databricks' recent guidance separates trace locations and warns that evaluating existing prod traces updates those traces even with dev active. Use versioned copies for judge experiments, preserving production evidence.[E3][E4][E6]

### Q6: How do AWS flags connect to analysis?

AppConfig selects variants from context with consistent traffic splitting, an execution component. Applications log actual variants/rules/default/fallback/exposure; analytics handles missing/late data, ratio mismatch and guardrails. A mutable rollout percentage isn't an end-to-end certified statistical winner. No AppConfig or live traffic is changed here.[E7]

### Q7: How review winners and TCO without obscure mathematics?

Predeclare business outcomes, guardrails, maturation windows and stopping/rollout rules. Investigate SRM/logging/duplication/version/late refunds before conclusions; avoid changing metrics/populations after seeing results. Shared BI fits limited experiments, dedicated coordination fits many teams. Include routing/logs/models/SQL/history/review;400-thousand checks/month is a synthetic cost crossover, not lift/significance.[E1][E2]

## 🧭 Architecture, decision tree and sequence

Application assignments and actual exposures feed medallion logs; orders/refunds align to predeclared windows. Model traces are separate evidence and business owners control rollouts.

```mermaid
flowchart TD
 A[Retail assistant experience test] --> B[Units/assignment/exposure/outcomes]
 B --> C{Data/execution estate?}
 C -->|Fabric| F[Gold/BI/MLflow runs]
 C -->|Databricks| D[Gold/MLflow trace isolation]
 C -->|Snowflake| S[Gateway split-shadow/monitors]
 C -->|BigQuery| G[SQL outcomes/model fit separated]
 C -->|AWS| W[AppConfig execution/analytics]
 F --> V[Assignment/exposure/outcomes/quality]
 D --> V
 S --> V
 G --> V
 W --> V
 V --> H[Owner-approved rollout/rollback]
```

```mermaid
flowchart LR
 C[Predeclared contract] --> A[Assignment/flags]
 A --> U[Actual customer UI]
 A --> B[Bronze assignment logs]
 U --> E[Exposures/orders/refunds]
 E --> B
 B --> S[Silver units/versions/watermarks]
 S --> G[Gold populations/outcome windows]
 M[Model runs/traces/predictions/labels] --> Q[Independent model evidence]
 G --> R[Quality/SRM/business review]
 Q --> R
 R --> H[Owner-controlled rollout/rollback]
```

```mermaid
sequenceDiagram
 participant C as Contract
 participant A as Application
 participant G as Gold
 participant R as Reviewer
 participant P as Rollout
 C->>A: Unit/variant/rule versions
 A->>G: Assignment and real exposure separately
 A->>G: Orders/refunds/outcome times
 G-->>R: Denominators/gaps/windows/guardrails
 R->>R: Resolve quality issues before decisions
 R->>P: Authorized rollout or rollback
 Note over A,P: Shadow isn't exposure; model scores aren't lift
```

![Retail tests separate assignments, exposure, outcomes and rollout decisions](enterprise-data-ai-20261221/retail-experiment-exposure-evidence/architecture.en.svg)

**Model runs, shadow requests and customer exposure differ; no denominators/windows/quality evidence means no business-lift claim.**

## 📊 Platform and architecture decision matrix

| Platform/path | Buyer | Capability/boundary | Engineering responsibility | TCO/acceptance |
| --- | --- | --- | --- | --- |
| Fabric [E3] | Gold/BI/model teams | MLflow runs aren't randomized execution | Assignments/exposures/Gold/windows | Logs/compute/BI/review |
| Databricks [E4] | Frequent model/test engineering | Separate prod/dev/judge trace locations | Exposures/trace copies/outcomes | Jobs/SQL/models/history/review |
| Snowflake [E5] | Warehouse inference services | Real split/shadow, not automatic causal lift | Business units/exposure IDs/labels/SQL | Gateway/monitor warehouse/storage |
| BigQuery [E6] | GCP SQL/model teams | ML.EVALUATE is model fit | Logs/Gold/business analysis/access | Ingest/query/models/reruns |
| AWS [E7] | AppConfig execution teams | Stable context split isn't full analysis | Flags/exposures/quality/review | Flag/log/pipeline/SQL/review |

Separate execution, model monitoring and causal business analysis; do not describe any vendor as only offline or fully automatic.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A shared experiment Gold/BI versus B dedicated multiteam coordination; thousand checks/month, matched logs/windows/review.

`A = 2000 + volume × 18; B = 6000 + volume × 8`

| Thousand experiment checks/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 3,800 | 6,800 |
| 400 | 9,200 | 9,200 |
| 1,500 | 29,000 | 18,000 |

Synthetic experiment-path crossover: **400** thousand experiment checks/month. Assignment/exposure/outcome storage, models/SQL/review included, not cloud rates or revenue gains.

PoC targets, not A/B results: stable units/rendering/shadow/fallback, duplicate/missing logs, late outcomes/refunds, versions/denominators/SRM/manual rollout.


## 🛠️ Presales and production checklist

- [ ] Predefine hypothesis/units/populations/outcomes/guardrails
- [ ] Log versioned assignment separately from actual exposure
- [ ] Never call shadow/fallback challenger exposure
- [ ] Join mature outcomes/refunds by declared IDs/windows
- [ ] Retain duplicates/missing/late/unknown/watermarks
- [ ] Isolate model/prod/dev/judge evidence and copies
- [ ] Investigate SRM/logging before winners; no post-hoc criteria
- [ ] Authorized owners control rollout/rollback with receipts

### Daily capability radar (verified vs unverified)

Verified this shift: Dec16 Databricks guidance emphasizes separate UC trace locations/prod copies; production monitoring remains Beta. Current Snowflake supports Gateway inference A/B/shadow/late labels, not only offline analysis. Fabric MLflow3 surfaces and BigQuery fit metrics don't supply retail exposure contracts. No same-day launch or actual conversion claims.[E3][E4][E5][E6]

### Sources / 来源

- **[E1] [Microsoft experimentation platform architecture](https://www.microsoft.com/en-us/research/publication/the-anatomy-of-a-large-scale-experimentation-platform/)** — Portal/execution/log-processing/analysis separation; architectural prior art, not a current cloud-product feature or reproduced performance result.; accessed 2026-12-22.
- **[E2] [PlayFab experiment trustworthiness](https://docs.xbox.com/services/playfab/live-service-management/game-configuration/experiments/experimentation-keys)** — Current docs.xbox.com replacement for archived Learn page; SRM/data quality and preplanned experiment integrity principles, not a retail service compatibility claim.; accessed 2026-12-22.
- **[E3] [Fabric ML experiments](https://learn.microsoft.com/fabric/data-science/machine-learning-experiment)** — Runs/parameters/code/metrics and MLflow3 logged models/traces. Tracking model executions is different from randomized customer exposure.; accessed 2026-12-22.
- **[E4] [Databricks production/development/judge experiments](https://docs.databricks.com/aws/en/mlflow3/genai/recipes/set-up-experiments)** — Dec16 guidance: independent trace locations; evaluating existing production traces can update those traces even if development experiment active. Production monitoring Beta.; accessed 2026-12-22.
- **[E5] [Snowflake gateway A/B and shadow tests](https://docs.snowflake.com/en/developer-guide/snowflake-ml/inference/gateway-monitor-and-ab-testing)** — Real-time inference traffic split/shadow, Auto Capture and late labels; shadow responses aren't returned to clients. Model metrics aren't automatic merchandising causal outcomes.; accessed 2026-12-22.
- **[E6] [BigQuery ML evaluation](https://docs.cloud.google.com/bigquery/docs/evaluate-overview)** — Held-out model fit/quality metrics differ from randomized business experiment estimands and exposure/outcome contracts.; accessed 2026-12-22.
- **[E7] [AWS AppConfig multivariant flags](https://docs.aws.amazon.com/appconfig/latest/userguide/appconfig-creating-multi-variant-feature-flags-concepts.html)** — Consistent traffic splitting based on supplied context; flags/rules/rollout don't provide complete experiment logging or causal decision evidence.; accessed 2026-12-22.

> Enterprise rollout-evidence design; no actual customers/assignments/orders, model benchmarks/traffic changes or invented p-values/lift/revenue. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
