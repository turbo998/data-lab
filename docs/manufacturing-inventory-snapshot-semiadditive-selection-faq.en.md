# Inventory analytics FAQ: if yesterday was 1000 and today 100, why is period inventory not 1100?

> [中文](manufacturing-inventory-snapshot-semiadditive-selection-faq.md) · [H5](enterprise-data-ai-20261222/manufacturing-inventory-snapshot-semiadditive/workbench.en.html) · [7-Card](enterprise-data-ai-20261222/manufacturing-inventory-snapshot-semiadditive/cards.en.html)
> Synthetic two-day inventory valuations and dashboards; no commitments, accounting certification, cloud queries or model evaluation. Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Balances differ from flows**: period sales/issue costs may sum; inventory is a point-in-time balance. Add nonoverlapping warehouses at the same cutoff, not dates.
- **Choose A for current/closing questions**: define calendar/cutoff and a reviewed closing measure. Last calendar date differs from last observed snapshot.
- **Choose B for average occupancy/turnover**: approve sampling, complete dates, missingness and valuation before defining averages and period costs.
- **Choose C for reusable BI/agents**: publish separate balance, closing, average and coverage measures rather than leaving a numeric column at default SUM.
- **Synthetic counterexample**: two complete daily closings of $1000 and $100 yield closing $100 and an equal-weight sample mean of $550, not a balance of $1100.
- **Configure native features correctly**: DAX context, Databricks semiadditive rollup, Snowflake non-additive dimensions and SQL frames have different duties. [P1–P6]

## 🎯 Customer and architect Q&A

### Q1: Why are inventory dashboards easy to aggregate incorrectly?

Sales or issue cost is a period flow; stock is a balance at a time. Two closing valuations of 1000 and 100 do not mean inventory 1100; closing is 100. Warehouse totals require a common cutoff, currency/valuation and nonoverlapping ownership. Transfers, consignment and pending returns need explicit contracts. A chart's default SUM is not a metric definition.

### Q2: How explain average stock and turnover?

For exactly two complete daily closings with equal weights, the sample mean is(1000+100)/2=$550. It is not automatically time-weighted inventory or an accounting-approved monthly average. With hypothetical same-period issue cost $1000, turnover under this convention is about 1.82 for that period, not automatically annualized. Recompute overall ratios from compatible costs/average stock rather than averaging warehouse ratios.

### Q3: Is last non-null always correct when month-end is missing?

No. Missing rows can mean delays, closure, unchanged source state or failure—not zero inventory. Carry values forward only under an approved persistence/staleness policy, retaining observation time and imputation flags. Closing, last-observed and estimated stock need different names. Linear interpolation is not a substitute for stock movements. Test calendar gaps, duplicates, NULL and known zero explicitly.

### Q4: What can Fabric, Databricks and Snowflake simplify?

DAX CLOSINGBALANCEMONTH evaluates at the context's final month date, not automatically the last observed snapshot. [P1] Fabric agents should consume tested named measures; DAX generation GA differs from configuration/template Preview. [P2] Databricks window measures use order/range, with first/last semiadditive rollup when order is absent; offset is independent and feature versions matter. [P3] Snowflake non_additive_dimensions carries dimension/sort/null rules; derived ratios, objects and rights remain separate duties. [P4]

### Q5: Is SQL on GCP/AWS inherently less correct?

No. BigQuery bucketing/alignment/GAP_FILL provides NULL, LOCF or linear tools, not approved inventory assumptions. [P5] Redshift LAST_VALUE selects the frame's last row; partitions, order, complete frames, ties and NULL behavior require review. IGNORE NULLS is not a business filling policy. [P6] Both can serve governed Gold metrics with complete calendars/coverage. Choose semantics by reuse, teams and audit rather than SQL versus low-code slogans.

### Q6: How compare TCO and performance fairly?

Freeze SKU/warehouse/ownership/calendar/time-zone/currency/valuation/cutoff and metrics. Reconcile zeros, missing days, duplicate/late snapshots, missing month-end, mismatched warehouse times and zero denominators. Measure values, coverage, denials, P95 and refresh/interactive contention. A on-demand metric queries and B dedicated snapshot/metric products use synthetic budgets, not provider labels; quote actual capacity, history, backfills, semantics, licenses and operations.

## 🧭 Architecture, decision tree and sequence

Keep movements and snapshots separate in Bronze, normalize entity/cutoff/valuation/calendar coverage in Silver, and publish closing, average, turnover and unknown states separately in Gold.

```mermaid
flowchart TD
 A[Inventory question] --> B{Which business measure?}
 B -->|Closing| C[Fix calendar/cutoff; verify coverage]
 B -->|Average/turnover| D[Approve sampling/weights/period cost]
 B -->|Reusable agents/BI| E[Publish governed separate metrics]
 C --> F[Separate observed/imputed/unknown]
 D --> F
 E --> F
 F --> G[Reconcile entity/currency/cutoff]
 G --> H[Owner review; no automatic replenishment]
```

```mermaid
flowchart LR
 S[Stock snapshots] --> B[Bronze snapshots]
 M[Receipts/issues] --> C[Bronze movements]
 B --> V[Silver entity/cutoff/valuation]
 C --> V
 K[Calendar/coverage contract] --> V
 V --> G[Gold closing/average/turnover/coverage]
 R[Native semantics/current rights] --> G
 G --> A[BI or Data Agent]
 A --> O[Owner review/asof/unknowns]
```

```mermaid
sequenceDiagram
 participant U as Inventory analyst
 participant A as Agent/BI
 participant S as Semantic source
 participant G as Gold snapshots
 U->>A: Closing or average question
 A->>S: Metric/calendar/cutoff/scope
 S->>G: Reviewed rollup and coverage
 G-->>S: Balance with observed/imputed/unknown
 S-->>A: Value/valuation/asof/coverage
 A-->>U: Caveated answer; no replenishment
```

![Inventory snapshots, flows and semiadditive metrics](enterprise-data-ai-20261222/manufacturing-inventory-snapshot-semiadditive/architecture.en.svg)

**Stock balances must not sum across dates; windows, last-non-null and gap filling do not prove complete closing observations or approved imputation.**

## 📊 Platform and architecture decision matrix

| Platform | Team fit | Temporal rollup boundary | Engineering/governance | Latency/concurrency/TCO |
| --- | --- | --- | --- | --- |
| Fabric/Power BI [P1][P2] | Existing DAX/business metrics | Context month-end is not last observation | Calendars/measures/coverage/source settings/rights | Refresh/capacity/licenses/AI/backfill; matched tests |
| Databricks [P3] | UC Gold/metric views | Window/order/range and first/last rollup | Versions/boundaries/snapshots/reusable measures | Pipelines/SQL/history/definitions; P95 pending |
| Snowflake [P4] | Semantic views/Cortex | Non-additive dimension/sort/null and ratios | Native objects/valuation/calendar/current rights | Warehouse/history/governance; not snapshot certification |
| GCP BigQuery [P5] | SQL/calendar data products | GAP_FILL rules do not create inventory facts | Buckets/coverage/approved LOCF/metric context | Scans/slots/backfill/storage/semantics |
| AWS Redshift [P6] | Existing warehouse/SQL/BI | LAST_VALUE is frame-relative; ties/NULL matter | Partitions/order/cutoff/Gold/current scope | Compute/refresh/history/BI/on-call; matched load |

Semiadditive means additive across some dimensions, not across time. Native semantics reduce duplication but do not decide calendar, valuation, coverage or filling policy.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: A on-demand metrics, B dedicated snapshots/metrics; N=thousand matched queries. Planned fixed engineering/governance and variable compute are assumptions; unquoted costs are not zero.

`A = 2500 + volume × 10; B = 7500 + volume × 5`

| Thousand matched inventory queries/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 3,500 | 8,000 |
| 1,000 | 12,500 | 12,500 |
| 5,000 | 52,500 | 32,500 |

Synthetic steady-state crossover: **1,000** thousand matched inventory queries/month. N1000 is only the assumed budget crossover, not a dataset size, concurrency limit or mandatory semantic-platform threshold.

The two-day values are explicit synthetic explanation, not native execution. An approved PoC must test temporal rollup, coverage, rights and cold/warm/P95; this round checks generation/arithmetic/seals/pages only.


## 🛠️ Presales and production checklist

- [ ] Separate balances from period movements
- [ ] Fix SKU/ownership/warehouse/currency/valuation
- [ ] Name closing/last-observed/average/estimated separately
- [ ] Define full calendar/NULL/zero/gaps/late data
- [ ] Approve carry-forward and retain observation times
- [ ] Recompute ratios from compatible base quantities
- [ ] Specify native windows/order/frames/versions
- [ ] Expose cutoff/coverage; no automatic replenishment

### Daily capability radar (verified vs unverified)

Current checks: Databricks' November 25 page documents default-last semiadditive rollup, first/last and independent offsets; Snowflake includes non_additive_dimensions; Fabric separates DAX-generation GA from configuration/template Preview. Capability tracking, not same-day releases or inventory validation. [P2][P3][P4]

### Sources / 来源

- **[P1] [DAX CLOSINGBALANCEMONTH](https://learn.microsoft.com/en-us/dax/closingbalancemonth-function-dax)** — Evaluates the expression at the last calendar/context date, not an automatic last-observed inventory fill. Fiscal-calendar form and DirectQuery calculated-column/RLS limitations are separate.; accessed 2026-12-23.
- **[P2] [Configure Fabric semantic model sources](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-semantic-model-sources)** — Advanced DAX generation GA versus configuration/template Preview; authored model measures, scope and examples remain necessary. Schema selection is not authorization.; accessed 2026-12-23.
- **[P3] [Databricks window/semiadditive metric views](https://docs.databricks.com/aws/en/uc-semantics/metric-views/advanced-techniques)** — Window order/range and semiadditive first/last control rollup when order is absent from GROUP BY. Range/offset and runtime/YAML feature availability must be checked.; accessed 2026-12-23.
- **[P4] [Snowflake semantic view YAML](https://docs.snowflake.com/en/user-guide/views-semantic/semantic-view-yaml-spec)** — Native non_additive_dimensions include dimension, sort direction and null order; derived metrics and rights mode are separate. Not a portable cross-vendor metric file.; accessed 2026-12-23.
- **[P5] [BigQuery time-series processing](https://docs.cloud.google.com/bigquery/docs/working-with-time-series)** — Bucketing/alignment/GAP_FILL with NULL, LOCF or linear methods are SQL tools, not inventory truth or approved imputation policies.; accessed 2026-12-23.
- **[P6] [Amazon Redshift LAST_VALUE](https://docs.aws.amazon.com/redshift/latest/dg/r_WF_last_value.html)** — Last row is relative to an explicit frame; ordering ties can be nondeterministic. RESPECT/IGNORE NULLS changes results and is not a missing-inventory policy.; accessed 2026-12-23.

> Manufacturing inventory semantics and hypothetical budgets; no native cloud/model benchmark, commitment or financial certification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
