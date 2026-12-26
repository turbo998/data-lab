# Retail campaign FAQ:5% versus6% is descriptive, not verified incremental impact

> [中文](retail-campaign-experiment-metrics-selection-faq.md) · [H5](enterprise-data-ai-20261226/retail-campaign-experiment-metrics/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/retail-campaign-experiment-metrics/cards.en.html)
> Campaign Data+AI design with sealed synthetic arm counts/support. No real users/ads/randomization/statistical tests/model benchmarks or activation. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Freeze units/assignment/conversion contracts**: users/devices/visits/orders andexposures differ.
- **Descriptive is notcausal**: synthetic50/1000=5%,60/1000=6%,+1point/+20% relative. No verified randomization/statistics/winner.
- **Semantics do notdesign experiments**: grain/joins/denominators/current rights/versioning remain required. [E1][E3–E5]
- **Approximation/suppression is notexactzero**: query/output contracts andprivacy qualification differ. [E6–E8]
- **Rollout is notstable user assignment**: technicalrouting andbusinessrandomization areseparate; AI doesnotactivate. [E2][E9]

## 🎯 Customer and architect Q&A

### Q1: What must a conversion experiment freeze?

Experimentalunits, assignment/version, eligibility/exposure/conversion windows, exclusions/late/refunds/netrevenue andcurrentpurpose. Repeat exposures cannotrepeatmembers; joins/orderlines canmultiplyrows. Raw evidence → silver IDs/contamination/versions → goldarms/cutoff. Randomization/A-A/sample-ratio/contamination/peeking/statistical plans needqualified review, not justdata tables.

### Q2: Why isn't5% versus6% proof of20% growth?

Syntheticcontrol50/1000 andtreatment60/1000 give1percentagepoint and20% relative difference. Descriptive-only:identity/assignment/exposure/maturity/significance unverified. No p-values/CI/power/winner/revenuebenefits. Zero baseline hasunknownrelative; empty/unknown/incomplete/immatureHOLD. Real netrevenue/refunds/costs needseparate evidence.

### Q3: How prevent semantic denominator drift?

Fabricsemanticitems/defaultmodel lifecycle andDirectLake/Import/DirectQuery consumption differ. [E1] UCmeasures/dimensions needcorrectjoins/arraygrain/canonicalSQL, not averagedsegmentrates. [E3][E4] Snowflakefacts/metrics/dimensions andCortexphysicalSQL differ. [E5] Fix goldunits/arms/conversion/window/version/currentRLS. Semantics don'tverifyrandomization orallgeneratedSQL.

### Q4: Are endpoint routing/mirrors A-B assignment?

AzureMLbluegreen/mirrors/traffic validate deployments/requests, not stablebusinessunits orcomplete outcomes. [E2] Define repeatunitarms, cross-device exposure/fallback/model versions. Mirroroutputs aren'tactualcustomerexposure. Realtimehealthmonitoring isn'tmature-window/winner evidence; rollout/rollback/purpose/activation approvals stayseparate. No endpointdeployed.

### Q5: How affect BigQuery/AWS partner results?

APPROX_COUNT_DISTINCT isastatisticalestimate, notactualcount; error/resource tradeoffs needPoC, full pageunverifiedhere. [E6] CleanRoomsrules/templates/outputconstraints enforceownerscope; missing suppressedrows aren'tzero. [E7][E8] Partnerpurposes/results/retention/currentaudiences needreview. Group thresholds/hashedIDs aren'tanonymity; executableselection isn'tcausalproof.

### Q6: How compare PoC/TCO honestly?

Approvedsynthetic/deidentifiedtests coverduplicates/crossarm/missingexposure/late/refunds/fanout/zero/unknown/approx/suppression/roles/caches/exports withfixedcanonicals. Actualcausal/ROI requiresindependentexperiment evidence; AIonlyexplainscounts. [E9] Quote ingestion/history/state/query/BI/AI/experimentplatform/partners/review/overlap. Synthetic A5000+50N/B15000+25N crosses400thousandsupportunits/25000 each, notad/tokenprices orperformance.

## 🧭 Architecture, decision tree and sequence

Approvedassignment/exposure/orders → silverunits/versions → goldarms/windows/netrevenue → semantics/read-onlyAI. Statistics/rollout/activation authority separate.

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

**Assignment/exposure, counts, descriptive rates, causal review, purpose andactivation differ. No percentages aswinners.**

## 📊 Platform and architecture decision matrix

| Path | Semantics | Data contract | Rights/limits | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [E1][E2][E9] | Semantic/BI/Agent | Units/arms/gold | Routingnotassignment | Windows/refresh/roles | CU/BI/AI/experiments |
| Databricks [E3][E4] | Metrics/Genie | Joins/arrays/units | UC/current identity | Fanout/counts/version | DBU/state/query |
| Snowflake [E5] | Semantic/Cortex | Facts/arms/metrics | Roles/physicalSQL | Canonicals/window | Credits/storage/AI |
| Google [E6] | Gold/AI/BI | Exact/approx | Estimatesnottruth | Native/errors/units | Query/storage/AI |
| AWS [E7][E8] | Gold/templates | Partneroutputs | Suppression/owners | Alloweddenominators | Scan/partners/AI |

Not marketinguplift/causal rankings. Semantics/counts/partnercontrols andrandomization/activation differ.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month:Nthousandexperiment-supportunits.A5000+50N/B15000+25N. Cross400/25000 each. Notads/benefits/modelprices.

`A = 5000 + volume × 50; B = 15000 + volume × 25`

| Thousand experiment-maintenance units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 10,000 | 17,500 |
| 400 | 25,000 | 25,000 |
| 800 | 45,000 | 35,000 |

Synthetic experiment crossover: **400** thousand experiment-maintenance units. 400 ismaintenance, notstatisticalsample/native price.

No realrandomization/users/statistical/causal/cloud/AI/activation.P-values/CI/ROI/P95 unknown.


## 🛠️ Presales and production checklist

- [ ] Fix units/arms/exposure
- [ ] Conversion/netrevenue/refund windows
- [ ] Rawversions/late evidence
- [ ] Duplicates/crossarm/fanout
- [ ] Empty/zero/unknown HOLD
- [ ] Metric/refresh/current roles
- [ ] Approx/suppressionnotzero
- [ ] Independentstatisticalreview
- [ ] Separateactivation/rollout
- [ ] Quotehistory/partners/review/overlap

### Synthetic conversion arms / 合成双臂转换

Only declared eligible/converted counts andcomplete/mature flags.5%/6%,+1point/+20% aredescriptive; causal=false, winner=null, activation=false. Unknown/empty/incomplete/immature HOLD; zerobaselinehasunknownrelative.

| Case | State | Control fraction | Treatment fraction | Causal effect verified |
| --- | --- | --- | --- | --- |
| Declared control50/1000 and treatment60/1000 | descriptive-only | 0.05 | 0.06 | false |
| Unknown treatment conversions HOLD | hold | unknown | unknown | false |
| Incomplete cohort HOLDs | hold | unknown | unknown | false |
| Zero control baseline has no relative uplift | descriptive-only | 0 | 0.01 | false |

[Sealed declarations/results](enterprise-data-ai-20261226/retail-campaign-experiment-metrics/summary.json)

### Daily capability radar (verified vs unverified)

Freshsemanticlifecycle/December 23metricgrain, Snowflakeconcepts/approx/CleanRoomsverified; December 11technicalrolloutnotexperimentation. [E1–E8] No December 26/27launch/causalbenchmark.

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

> For retailgrowth/Data+AI/experimentation/governance. Public/synthetic, noactualmarketing/statisticalcertification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
