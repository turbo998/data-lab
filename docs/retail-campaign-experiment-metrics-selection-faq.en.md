# Retail campaign FAQ:5% versus6% is descriptive, not verified incremental impact

> [中文](retail-campaign-experiment-metrics-selection-faq.md) · [H5](enterprise-data-ai-20261226/retail-campaign-experiment-metrics/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/retail-campaign-experiment-metrics/cards.en.html)
> Campaign Data+AI design with sealed synthetic arm counts/support. No real users/ads/random iz ation/statistical tests/model benchmarks or activation. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Freeze units/assignment/conversion contracts**: users/devices/visits/orders and exposures differ.
- **Descriptive is not causal**: synthetic50/1000=5%,60/1000=6%,+1point/+20% relative. No verified random iz ation/statistics/winner.
- **Semantics do not design experiments**: grain/joins/denominators/current rights/version ing remain required. [E1][E3–E5]
- **Approximation/suppression is not exact zero**: query/output contracts and privacy qualification differ. [E6–E8]
- **Rollout is not stable user assignment**: technical routing and business random iz ation are separate; AI does not activate. [E2][E9]

## 🎯 Customer and architect Q&A

### Q1: What must a conversion experiment freeze?

Experimental units, assignment/version, eligibility/exposure/conversion windows, exclusion s/late/refunds/net revenue and current purpose. Repeat exposures cannot repeat members; joins/order lines can multiply rows. Raw evidence → silver IDs/contamination/versions → gold arms/cutoff. Random iz ation/A-A/sample-ratio/contamination/peeking/statistical plans need qualified review, not just data tables.

### Q2: Why isn't5% versus6% proof of20% growth?

Synthetic control50/1000 and treatment60/1000 give1percentage point and20% relative difference. Descriptive-only: identity/assignment/exposure/maturity/significance unverified. No p-values/CI/power/winner/revenue benefits. Zero baseline has unknown relative; empty/unknown/incomplete/immature HOLD. Real net revenue/refunds/costs need separate evidence.

### Q3: How prevent semantic denominator drift?

Fabric semantic items/default model lifecycle and Direct Lake/Import/Direct Query consumption differ. [E1] UC measures/dimensions need correct joins/array grain/canonical SQL, not averaged segment rates. [E3][E4] Snowflake facts/metrics/dimensions and Cortex physical SQL differ. [E5] Fix gold units/arms/conversion/window/version/current RLS. Semantics don't verify random iz ation or all generated SQL.

### Q4: Are endpoint routing/mirrors A-B assignment?

Azure ML bluegreen/mirrors/traffic validate deployments/requests, not stable business units or complete outcomes. [E2] Define repeat unit arms, cross-device exposure/fallback/model versions. Mirror outputs aren't actual customer exposure. Realtime health monitoring isn't mature-window/winner evidence; rollout/rollback/purpose/activation approvals stay separate. No endpoint deployed.

### Q5: How affect BigQuery/AWS partner results?

APPROX_COUNT_DISTINCT is a statistical estimate, not actual count; error/resource tradeoffs need Po C, full page unverified here. [E6] Clean Rooms rules/templates/output constraints enforce owner scope; missing suppressed rows aren't zero. [E7][E8] Partner purposes/results/retention/current audiences need review. Group thresholds/has he dID s aren't anonymity; executables election isn't causal proof.

### Q6: How compare PoC/TCO honestly?

Approved synthetic/de identified tests cover duplicates/cross arm/missing exposure/late/refunds/fan out/zero/unknown/approx/suppression/roles/caches/exports with fixed canonical s. Actual causal/ROI requires independent experiment evidence; AI only explains counts. [E9] Quote ingestion/history/state/query/BI/AI/experiment platform/partners/review/overlap. Synthetic A5000+50N/B15000+25N crosses400thousand support units/25000 each, not ad/token prices or performance.

## 🧭 Architecture, decision tree and sequence

Approved assignment/exposure/orders → silver units/versions → gold arms/windows/net revenue → semantics/read-only AI. Statistics/rollout/activation authority separate.

```mermaid
flowchart TD
 A[Campaign effects] --> U[Unit/arms/eligibility/window]
 U --> S[Approvedsourceevidence]
 S --> C{Complete mature knowncounts?}
 C -->|No| H[HOLD notzero]
 C -->|Yes| D[Descriptivegold]
 D --> R{Randomization/statistics verified?}
 R -->|No| N[Descriptiveonly nowinner]
 R -->|Yes| E[Independentreview]
 N --> Q[ScopedreadonlyAI]
 E --> Q
 Q --> P[Separateactivation/rollout]
```

```mermaid
flowchart LR
 A[Approvedassignment] --> R[Rawunits/events]
 E[Exposure/conversion] --> R
 O[Orders/refunds] --> R
 R --> S[SilverIDs/versions]
 S --> G[Goldcounts/windows]
 G --> M[Semanticcontract]
 M --> I[CurrentrightsBI/AI]
 T[Statisticalplan] --> P[Independentreview]
 G --> P
 I --> N[Noautomaticwinner]
```

```mermaid
sequenceDiagram
 participant A as Assignmentowner
 participant D as Datapipeline
 participant M as Metrics
 participant R as Reviewer
 A-->>D: Approvedunits/arms
 D-->>M: Counts/cutoff orHOLD
 M-->>R: Descriptiverates/evidence
 R->>R: Independentrandomization/statistics
 Note over A,R: Descriptiveisnotcausalwinner
```

![Campaigns: assignment, observations and causal review](enterprise-data-ai-20261226/retail-campaign-experiment-metrics/architecture.en.svg)

**Assignment/exposure, counts, descriptive rates, causal review, purpose and activation differ. No percentages as winners.**

## 📊 Platform and architecture decision matrix

| Path | Semantics | Data contract | Rights/limits | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [E1][E2][E9] | Semantic/BI/Agent | Units/arms/gold | Routing not assignment | Windows/refresh/roles | CU/BI/AI/experiments |
| Databricks [E3][E4] | Metrics/Genie | Joins/arrays/units | UC/current identity | Fan out/counts/version | DBU/state/query |
| Snowflake [E5] | Semantic/Cortex | Facts/arms/metrics | Roles/physical SQL | Canonical s/window | Credits/storage/AI |
| Google [E6] | Gold/AI/BI | Exact/approx | Estimates not truth | Native/errors/units | Query/storage/AI |
| AWS [E7][E8] | Gold/templates | Partner outputs | Suppression/owners | Allowed denominators | S can/partners/AI |

Not marketing uplift/causal rankings. Semantics/counts/partner controls and random iz ation/activation differ.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N thousand experiment-support units.A5000+50N/B15000+25N. Cross400/25000 each. Not ads/benefits/model prices.

`A = 5000 + volume × 50; B = 15000 + volume × 25`

| Thousand experiment-maintenance units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 10,000 | 17,500 |
| 400 | 25,000 | 25,000 |
| 800 | 45,000 | 35,000 |

Synthetic experiment crossover: **400** thousand experiment-maintenance units. 400 is maintenance, not statistical sample/native price.

No real random iz ation/users/statistical/causal/cloud/AI/activation.P-values/CI/ROI/P95 unknown.


## 🛠️ Presales and production checklist

- [ ] Fix units/arms/exposure
- [ ] Conversion/net revenue/refund windows
- [ ] Raw versions/late evidence
- [ ] Duplicates/cross arm/fan out
- [ ] Empty/zero/unknown HOLD
- [ ] Metric/refresh/current roles
- [ ] Approx/suppression not zero
- [ ] Independent statistical review
- [ ] Separate activation/rollout
- [ ] Quote history/partners/review/overlap

### Synthetic conversion arms / 合成双臂转换

Only declared eligible/converted counts and complete/mature flags.5%/6%,+1point/+20% are descriptive; causal=false, winner=null, activation=false. Unknown/empty/incomplete/immature HOLD; zero baseline has unknown relative.

| Case | State | Control fraction | Treatment fraction | Causal effect verified |
| --- | --- | --- | --- | --- |
| Declared control50/1000 and treatment60/1000 | descriptive-only | 0.05 | 0.06 | false |
| Unknown treatment conversions HOLD | hold | unknown | unknown | false |
| Incomplete cohort HOLDs | hold | unknown | unknown | false |
| Zero control baseline has no relative uplift | descriptive-only | 0 | 0.01 | false |

[Sealed declarations/results](enterprise-data-ai-20261226/retail-campaign-experiment-metrics/summary.json)

### Daily capability radar (verified vs unverified)

Fresh semantic lifecycle/December 23metric grain, Snowflake concepts/approx/Clean Rooms verified; December 11technical rollout not experimentation. [E1–E8] No December 26/27launch/causal benchmark.

### Sources / 来源

- **[E1] [Fabric semantic models](https://learn.microsoft.com/en-us/fabric/data-warehouse/semantic-models)** — Fresh:logicaldomain/metrics/star facts-dimensions;defaultsemanticitems decoupled/notautocreated,DirectLake/Import/DirectQuery differ. Notexperimentalassignment orcausal certification.; accessed 2026-12-27.
- **[E2] [Azure ML safe rollout](https://learn.microsoft.com/en-us/azure/machine-learning/how-to-safely-rollout-online-endpoints?view=azureml-api-2)** — FreshDecember11:bluegreen/mirror/traffic routing foronlineendpoint rollout,notstable businessunitrandomization orvalidatedcampaign experiment. No endpointdeployed.; accessed 2026-12-27.
- **[E3] [Unity Catalog metric views](https://docs.databricks.com/aws/en/uc-semantics/metric-views)** — FreshDecember23:measures/dimensions runtime aggregation,relationships/userjoinsBeta andexternalBI paths;notallclientcausalstatistics.; accessed 2026-12-27.
- **[E4] [Metric views modeling](https://docs.databricks.com/aws/en/uc-semantics/metric-views/basic-modeling)** — Fresh:source/joins/filters/fields/measures,arraysflattenmultiplysourcegrain;per-sourceaggregates/one-to-many modeling separate. Notrandomassignment/identity resolution.; accessed 2026-12-27.
- **[E5] [Snowflake semantic views](https://docs.snowflake.com/en/user-guide/views-semantic/overview)** — Fresh:logicalentities/facts/metrics/dimensions,metadata objects andCortex generatesphysicalSQL;currentsemanticmeaning notexperimentproof.; accessed 2026-12-27.
- **[E6] [BigQuery approximate aggregates](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/approximate_aggregate_functions)** — FreshDecember10officialsearch:APPROX_COUNT_DISTINCT statisticalestimate notnecessarilyactualcount/resource tradeoff. Fullpage transportfailed,noterrorbound orcustomerperformance.; accessed 2026-12-27.
- **[E7] [Clean Rooms analysis rules](https://docs.aws.amazon.com/clean-rooms/latest/userguide/analysis-rules.html)** — Fresh:aggregation/list/custom restrictions,more-restrictivepolicy acrossowners,threshold-suppressedoutputs notshown asremoved;notmissingzero/anonymity.; accessed 2026-12-27.
- **[E8] [Clean Rooms custom analysis](https://docs.aws.amazon.com/clean-rooms/latest/userguide/analysis-rules-custom.html)** — Fresh:SELECT-only templates vsallowedqueryproviders/windows/CTEs,incrementalityusecases notautomaticcausalproof;threshold+comparison/allowedcolumns scope.; accessed 2026-12-27.
- **[E9] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Freshcurrent-user/read-only/structuredsources;notmarketingactivation/experimentwinner orpayment/CRMwrite.; accessed 2026-12-27.

> For retail growth/Data+AI/experimentation/governance. Public/synthetic, no actual marketing/statistical certification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
