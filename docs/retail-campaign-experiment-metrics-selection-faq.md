# 零售营销实验选型 FAQ：5%对6%是描述差异，不自动证明增量或授权触达

> [English](retail-campaign-experiment-metrics-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/retail-campaign-experiment-metrics/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/retail-campaign-experiment-metrics/cards.zh-CN.html)
> 营销实验Data+AI参考，含封存合成双臂counts与支持预算；不使用真实用户/广告数据，不运行随机实验、统计检验、模型benchmark或营销触达。 Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先固定实验单位、分组与conversion合同**：会员/设备/visit/订单不同，assignment、exposure、点击、转换与退货/净收入需独立grain。
- **观测差异与因果效果分开**：合成control50/1000=5%，treatment60/1000=6%，绝对+1个百分点、相对+20%；未验证随机化/统计/完整性，不选赢家。
- **Fabric/UC/Snowflake语义层统一指标，不建立实验设计**：Sourcejoins/arrayflatten、分母、currentrights与metric版本须核。[E1][E3–E5]
- **Approx distinct与partner suppressed结果不能假装精确零**：BigQuery估计与CleanRooms query/output控制独立，群组阈值不认证匿名化。[E6–E8]
- **Endpoint灰度不等稳定会员实验**：技术routing/mirror与业务assignment分开；DataAgent只读解释，不自动推广、触达或改变预算。[E2][E9]

## 🎯 客户与架构师 Q&A

### Q1: 零售客户希望证明推荐/导购改善转换，数据架构先冻结什么？

先定义实验unit（会员/设备/店/visit）、assignment时间/版本、eligibility、曝光条件、conversion事件/窗口、排除与迟到、退货/净收入和当前purpose。一个会员多次曝光不能重复进入分母；订单行或点击join会放大行数，需要先按unit汇总再接gold。保留rawassignment/exposure/transaction，银层检查ID/版本/污染/unknown，金层固定arms与截止。随机化、A/A、样本比例、干预污染、反复查看与统计方案由合格实验负责人审；Data平台不会因建立表就证明因果。

### Q2: 为什么5%对6%不能直接说“营销带来20%增长”？

本篇只给合成counts：control50/1000=5%，treatment60/1000=6%，差1个百分点、相对control20%。这是descriptive-only，未验证真实identity、稳定randomassignment、exposure完整性、maturity或统计显著性，不给p值/CI/power、赢家或增量营收。Baseline0时相对比例未知，空arm/缺count/不完整/未成熟HOLD，不把unknown补0。真实净收入和费用还要反映退款/优惠/税/有效期，不能从conversion差估算客户收益或自动推广。

### Q3: Fabric、Databricks和Snowflake语义层如何防止分母漂移？

Fabricsemanticmodel是独立逻辑指标/事实维度对象，defaultmodel生命周期已改变，不应依赖创建warehouse自动有默认model；DirectLake/Import/DirectQuery刷新/消费各核。[E1] UCmetricviews把measure与dimension分开，sourcejoins、arrayexplode会改变grain，需正确model和canonicalquery，不把分组后的rates做简单平均。[E3][E4] SnowflakeSemanticViews的facts/metrics/dimensions和Cortex生成physicalSQL各有合同。[E5] 统一goldassignment/eligibleunit与conversion、计数/比例版本和currentRLS；语义模型并不代随机化或为所有生成SQL担保。

### Q4: Azure ML traffic/mirror或流式实时看板可否当A/B随机分组？

Onlineendpointblue-green、mirror和trafficrouting是技术上线验证，围绕request/deployment，不自动稳定到一个业务会员unit，也不证明正确exposure/outcome采集。[E2] 客户实验要明确重复请求同arm、跨设备/门店、未曝光/不适用、fallback与modelversion，Mirror评估响应与实际用户看到的处理不同。实时看板可用于运营/质量监控，但未成熟窗口与重复peek不能直接判赢家；上线/rollback授权、会员用途和触达独立，本研究不部署endpoint或变动traffic。

### Q5: BigQuery Approx与AWS伙伴clean-room如何影响报告？

APPROX_COUNT_DISTINCT是统计估计不一定actualcount，resource收益与误差要按query/数据/用途PoC，不能直接塞精确实验分母；本轮fullpage失败只用officialsearch。[E6] AWSaggregation/list/custom规则限制query、template、输出和所有owner的更严控制；suppressedrows不会作为被删结果提示，缺输出不是0。[E7][E8] Partner分析需获准scope/template/output、currentaudience与结果retention，不把minimumgroup/hashedID当匿名化，也不为拿完整分母放宽规则。不能从可执行incrementalitytemplate推随机化/因果已证。

### Q6: 五平台PoC/TCO怎样覆盖真实业务而不只比扫描快？

用获准synthetic/脱敏案例核重复unit/event、cross-arm、缺exposure、迟到、refund、changedmetric、zero/empty/unknown、SQLfanout、approx与suppression、currentrole/cache/export与purpose；固定canonicalSQL/窗口再测pipelinefreshness/全链P95。实验统计/causal/真实ROI由独立方案与label/outcome证据验证，AI只读解释允许counts。[E9] 真实价含采集/history/state、query/storage/BI/AI、实验平台/归因、partner分析/retention、人工/审计/迁移双跑。合成支持A5000+50N/B15000+25N，在N400千实验维护单位各25000，不是广告费、token价或性能阈值。

## 🧭 架构、决策树与时序

获准assignment/exposure/交易原事件→silverunit/keys/version→goldarms/转换/净收入/截止→semantic与只读AI；统计方案/上线/触达authority独立。

```mermaid
flowchart TD
 A[营销效果问题] --> U[冻结unit/arm/eligibility/window]
 U --> S[Sourceassignment/exposure/交易scope]
 S --> C{完整成熟且count已知?}
 C -->|否| H[HOLD;不补零]
 C -->|是| D[Gold描述转换/净收入]
 D --> R{随机化/统计方案独立验证?}
 R -->|否| N[Descriptiveonly;无赢家]
 R -->|是| E[独立获准实验review]
 N --> Q[Currentrights只读解释]
 E --> Q
 Q --> P[触达/上线/预算另批准]
```

```mermaid
flowchart LR
 A[Approvedassignment] --> R[Rawunits/events]
 E[Exposure/conversion] --> R
 O[Orders/refunds] --> R
 R --> S[SilverID/version/dedupe]
 S --> G[Goldarms/counts/windows]
 G --> M[Semanticmetriccontract]
 M --> I[CurrentrightsBI/Agent]
 T[Randomization/statisticalplan] --> P[Independentreview]
 G --> P
 I --> N[Noautomaticwinner/activation]
```

```mermaid
sequenceDiagram
 participant A as Assignmentowner
 participant D as Datapipeline
 participant M as Metrics
 participant R as Experimentreviewer
 A-->>D: Approvedunit/arm/version
 D-->>M: Completecounts/cutoff orHOLD
 M-->>R: Descriptiverates/sourceevidence
 R->>R: Independentrandomization/statisticalreview
 Note over A,R: Descriptiveuplift isnotverifiedcausalwinner
```

![营销实验：分组、观测指标与因果批准分层](enterprise-data-ai-20261226/retail-campaign-experiment-metrics/architecture.zh-CN.svg)

**Assignment/exposure、转换counts、描述比例、统计因果、currentpurpose和触达批准分别验收；不从一个percent推赢家。**

## 📊 平台与架构选型矩阵

| 路径 | 指标/语义 | 数据合同 | 权限/边界 | PoC门禁 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [E1][E2][E9] | Semantic/BI/Agent | Unit/arms/gold independent | Routing≠assignment/readonly | 窗口/refresh/roles | CU/BI/AI/history/实验 |
| Databricks [E3][E4] | Metricviews/Genie | Joins/arraygrain/units | UC/currentidentity | Fanout/counts/version | DBU/state/query/实验 |
| Snowflake [E5] | Semantic/Cortex | Facts/metrics/arms | Roles/physicalSQL | Canonical/window/rights | Credits/storage/AI/实验 |
| Google [E6] | Gold/Agent/BI | Exact vsapprox counts | Estimate notdenominator truth | Fullnative/error/units | Query/storage/AI/实验 |
| AWS [E7][E8] | Gold/cleanroomtemplates | Partnerquery/outputscope | Suppression/currentowner | Allowedtemplate/denominator | Scan/partners/AI/实验 |

不是五平台营销uplift或因果能力榜；语义/计数/partner控制、实验随机化与业务触达不同。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月：N千实验维护单位；A5000+50N/B15000+25N，400时各25000。不是广告费、客户收益、模型价或throughput。

`A = 5000 + volume × 50; B = 15000 + volume × 25`

| 千实验维护单位N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 10,000 | 17,500 |
| 400 | 25,000 | 25,000 |
| 800 | 45,000 | 35,000 |

合成实验维护交点: **400** thousand experiment-maintenance units. 400是支持预算，不是statisticalsample、causal资格或nativeprice。

未跑真实randomizedexperiment、customeridentity、统计检验/causal、cloud/Agent或触达；无p值/CI/ROI/P95，全部待获准客户方案验证。


## 🛠️ 售前与生产落地 Checklist

- [ ] 冻结unit/arm/eligibility/exposure合同
- [ ] Conversion/净收入/退款/window明确
- [ ] Rawassignment/versions/late记录
- [ ] Silverdup/cross-arm/fanout核
- [ ] Gold分母/empty/zero/unknownHOLD
- [ ] 语义metric/refresh/currentroles负测
- [ ] Approx与suppression不能补精确零
- [ ] 随机化/统计review与描述分开
- [ ] 触达/上线/预算authority独立
- [ ] 补history/query/实验partner/人工/双跑全价

### Synthetic conversion arms / 合成双臂转换

输入只有两arm的eligible/converted counts与complete/mature声明。5%/6%、+1pp/+20%仅descriptive，causal=false、winner=null、marketingaction=false；unknown/empty/未成熟/不完整HOLD，zero baseline相对差未知。

| Case | State | Control fraction | Treatment fraction | Causal effect verified |
| --- | --- | --- | --- | --- |
| Declared control50/1000 and treatment60/1000 | descriptive-only | 0.05 | 0.06 | false |
| Unknown treatment conversions HOLD | hold | unknown | unknown | false |
| Incomplete cohort HOLDs | hold | unknown | unknown | false |
| Zero control baseline has no relative uplift | descriptive-only | 0 | 0.01 | false |

[Sealed declarations/results](enterprise-data-ai-20261226/retail-campaign-experiment-metrics/summary.json)

### 每日能力突破雷达（已核验与未核验分开）

FreshFabric独立semanticitems、UC12月23metricviewgrain、Snowflakefacts/metrics、BigQueryapprox与CleanRooms输出规则已核。[E1–E8] AzureML12月11technicalrollout不代业务experiment；无12月26/27launch或causalbench。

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

> 面向零售增长/电商、DataAI、实验/治理团队；公开合同/合成counts，不作真实营销或统计/模型认证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
