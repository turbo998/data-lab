# 制造交付OTIF选型 FAQ：准时率、足量率和订单级OTIF不能混为一个指标

> [English](manufacturing-delivery-otif-selection-faq.en.md) · [H5](enterprise-data-ai-20261225/manufacturing-delivery-otif/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261225/manufacturing-delivery-otif/cards.zh-CN.html)
> 制造交付Data+AI参考与合成已归一化订单声明；不验证真实运单/数量/日历/取消规则，不测云吞吐或授权供应商处罚。 Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先固定订单/行/运输单粒度、请求/承诺日期与足量规则**：订单OTIF要求同一订单同时满足timing/fullness，准时或足量比例不能单独替代。[E1]
- **同一合成5订单，准时4/5=80%、足量4/5=80%、OTIF3/5=60%**：未知flags、空/未成熟/不完整cohort保持HOLD，不删未知订单缩小分母。
- **运营实时与闭期考核采用不同发布合同**：铜层到达时间/事件时间，银层订单/分批/数量/更正，金层固定due-period cohort与版本；AI解释不改罚款或订单。
- **流处理、targetlag与窗口不是完整性证明**：Databricks历史query/维表更新不自动重算，Snowflaketargetlag非刷新间隔且refreshboundary破协调，watermark仍可能有late事件。[E3–E8]
- **先选可维护架构，再补全链路报价与PoC**：日/班次考核可以batchsnapshot，实时看板需要额外流/修正/权限/retention；不以产品延迟标签认证OTIF或供应商责任。

## 🎯 客户与架构师 Q&A

### Q1: 业务说准时率80%，为什么OTIF还只有60%？

OTIF必须看同一业务单位是否同时准时与足量，不能直接用准时率、足量率或二者相乘。[E1] 合成5订单中3个两项皆真、1个准时但少量、1个足量但晚到，所以on-time4/5、in-full4/5、OTIF3/5。这里是已归一化的订单级flags，不验证真实运单/数量/日历。先确定order/line/shipment粒度、requested/promised日期、拆单/替代品/取消和shortship规则，不能将通用标签视为客户唯一合同。

### Q2: 空订单、未知足量或还没到考核截止时能否补0或直接去掉？

不能把未知行去掉后缩小分母，也不能把empty/immature/incomplete标为0%或100%绩效。合成模型以declaredcohort为输入，任何unknownflag或source不完整都HOLD，原输入订单数单独显示但正式分母/rate为null。已经成熟完整且全部失败的cohort可以是已知0，这不同于无数据。生产需保留due-period cohort、数量/运单聚合、排除规则、source截至和修正版本；本文只验证归一化flags。

### Q3: 供应链实时看板与月度供应商考核，应该全用Kappa吗？

不必。日/班次或闭期考核可以使用获准批量snapshot及版本化重算，简化运维并固定历史分母。运营看板用stream显示当前交付/异常，明确as-of、late/replay与provisional状态；闭期gold另有成熟/完整性合同。铜层保留原事件/到达时间，银层做订单/分批/数量/更正，金层冻结period与指标版本。Lambda多路径要控制重复定义；Kappa回放要有足够retention/状态/修正策略，不把一个watermark当所有carrier已到。

### Q4: Fabric和Databricks什么地方会把“快”误当“正确”？

FabricEventstreams当前支持Kafka/事件源、transforms与Eventhouse/Lakehouse/Activator，SchemaSets与Schema-aware/DeltaFlow/Notebook的阶段不同，nativeflow不自动理解orderOTIF合同。[E2] Databricksstreamingtable处理过的row不会因query变化自动重算；stream-staticjoin不随维表变化重算，append与AUTOCDC也不同。[E3] 承诺日期/供应商维度或规则改动后，旧订单可能仍按旧版本计算，需明确回放/更正或支持重算的materializedview。没有实际云延迟/OTIF正确性验证，更不让报警直接处罚供应商。

### Q5: Snowflake、BigQuery/Dataflow和AWS/Flink怎么处理时间与完整性？

Snowflaketargetlag是best-effort staleness而非固定refresh周期；DOWNSTREAM无consumer不自动refresh。单coordinatedpipeline refresh有PIT，adhoc/latestquery与refreshboundary不等同，失败保旧版本可能更stale。[E4][E5] Dataflow官方搜索与Flinkprimary文档明确watermark/source/allowedlate处理，late事件可能越过window；eventtime、processingtime、ingestiontime不同。[E6–E8] 不假定Flinkstable2.4就是AWSruntime，不把这些语义当所有源完整、业务时区准确或退货/取消闭期已定。

### Q6: PoC/TCO与Data Agent评审要证明哪些业务事实？

核同一order的jointpredicate、partial/late、重复与分批、未知数量/日期、空/未成熟cohort、source迟到、维表/规则修改、window回放与period更正；核当前tenant/供应商readscope和Agent引用的version/as-of。模型或SQL解释不授权处罚、索赔或订单修改。成本含capture/retention、流状态/重算、batchgold、查询/BI/AI、network、事件对账与审计/支持；A/B200feeds仅合成维护预算。业务绩效与云P95都需真实获准PoC，不能用5个合成flags当客户验证。

## 🧭 架构、决策树与时序

订单/交付/数量与承诺日期事件进入铜银金，运营流与闭期cohort分工。明确jointpredicate、maturity/completeness及更正，BI/Agent只读解释当前获准版本，处罚/索赔独立。

```mermaid
flowchart TD
 A[制造交付与供应商绩效] --> B[冻结grain dueperiod timing/full规则]
 B --> C{日/班次闭期考核够用?}
 C -->|是| S[Versionedbatchsnapshot/gold]
 C -->|否| R[Operationalstream/provisional看板]
 R --> L[Late/replay/维表更正与retention]
 S --> J[订单级jointpredicate和完整cohort]
 L --> J
 J --> M{成熟/完整且flags已知?}
 M -->|否| H[HOLD;不缩分母不补0]
 M -->|是| G[发布获准OTIF/分项/版本/asof]
 G --> Q[只读BI/Agent解释]
 Q --> X[处罚/索赔独立人审]
```

```mermaid
flowchart LR
 S[Authorizedorders/deliveries/quantities] --> C[Copperevent andarrivaltime]
 C --> N[Silverorder grain/fullness/timing/corrections]
 N --> R[Operationalprovisionalstream]
 N --> G[Maturedue-periodgoldjointOTIF]
 R --> V[Explicitasof/coverage]
 G --> V
 V --> B[Current-authorizedBI/Agent]
 P[Calendar exclusions sourcecompleteness versions] -.-> N
 P -.-> G
 B --> H[Separatereviewedpenalties/claims]
```

```mermaid
sequenceDiagram
 participant S as Order/carriersource
 participant C as Silvernormalizer
 participant G as Goldmetricservice
 participant A as BI/Agentreader
 participant R as Businessreviewer
 S->>C: Authorizedorder/delivery/quantity evidence
 C-->>G: Normalizedflags/cohort/completeness
 G-->>A: JointOTIF/version/asof orHOLD
 S->>C: Late/corrected evidence
 C-->>G: Reviewedcorrection version
 A->>R: Separatecontractualreview request
 Note over S,R: On-time rates/window completion are not full OTIF or penalty authority
```

![制造交付：事件/订单→joint OTIF→版本与解释](enterprise-data-ai-20261225/manufacturing-delivery-otif/architecture.zh-CN.svg)

**订单/行/运单grain、请求/承诺/到达日期、数量/取消、cohort成熟与source完整性分别定义；计算不授权处罚。**

## 📊 平台与架构选型矩阵

| 平台路径 | 客户/模式 | 时间/重算 | 业务/身份边界 | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [E2] | Eventstream+Lakehouse/BI；运营/批混合 | Eventschemas/Preview分开；完整性另建 | Currentread；jointorder/gold/asof | CDC/late/数量/cohort/版本 | CU/retention/gold/query/BI/AI |
| Databricks [E3] | Streamingtables/MV；UC团队 | Oldrows/维表不自动重算；CDC不同 | Rule/source版本与currentUC | Query/维表改动/回放/成熟 | Pipeline/state/recompute/query/治理 |
| Snowflake [E4][E5] | Pipe/dynamic/gold；SQL团队 | Targetlag非interval；PIT仅协调refresh | 边界/adhoc与currentroles | Stale/failure/boundary/规则版本 | Ingest/refresh/storage/query/治理 |
| Google [E6] | Dataflow/BigQuery；stream/batch | Sourcewatermark/latepolicy；完整待核 | Order/cohort与sourcepolicy另核 | Eventvsarrival/window/更正 | Processing/state/query/storage/运维 |
| AWS [E7][E8] | Flink+Lakehouse/BI；stream团队 | Event/processing/ingestiontime；runtime核 | Order/cohort/currentIAM另核 | Late/state/回放/完整性 | Streaming/state/lake/query/运维 |

不是五平台实际OTIF或云性能榜。源streaming快不保证joint指标定义/成熟/完整性，SQL聚合也不自动证明业务权。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：N交付datafeeds；batch/自管规则支持A=5200+90N，整合stream+gold支持B=17200+30N。只是假设维护，不是cloudprice/供应商绩效。

`A = 5200 + volume × 90; B = 17200 + volume × 30`

| 交付datafeeds N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 40 | 8,800 | 18,400 |
| 200 | 23,200 | 23,200 |
| 400 | 41,200 | 29,200 |

合成维护交点: **200** delivery data feeds. 200仅维护算术；不是OTIF、latepolicy或P95生产阈值。

只验证syntheticnormalizedflags；没有carrier/数量/时区/排除规则、source完整性、云P95或供应商责任验证。


## 🛠️ 售前与生产落地 Checklist

- [ ] Order/line/shipmentgrain与dueperiod固定
- [ ] Requested/promised/actualdates与时区明确
- [ ] Fullqty/分批/替代/取消合同冻结
- [ ] JointOTIF与onTime/inFull分项区分
- [ ] 空/未知/未成熟/不完整HOLD
- [ ] Late/replay/retention与source截至记录
- [ ] Query/维表/规则改变的重算/更正路径
- [ ] Batchclosedgold与streamprovisional区分
- [ ] Currenttenant/供应商read及Agent引用验收
- [ ] 处罚/索赔批准独立并补齐全链路报价

### Synthetic normalized OTIF / 合成归一化订单OTIF

仅输入已归一化的订单级flags/cohort声明；不验证真实数量/时间/排除规则。未知不丢行缩分母，业务处罚/写回永不授权。

| Declared case | State | Denominator | On-time fraction | OTIF fraction |
| --- | --- | --- | --- | --- |
| Five normalized complete orders:80% on-time,60%OTIF | illustrative | 5 | 0.8 | 0.6 |
| Unknown fullness must not drop an order | hold | unknown | unknown | unknown |
| Empty declared cohort:HOLD | hold | unknown | unknown | unknown |
| Unmatured cohort:HOLD | hold | unknown | unknown | unknown |
| Incomplete source:HOLD | hold | unknown | unknown | unknown |

[Sealed input/results](enterprise-data-ai-20261225/manufacturing-delivery-otif/summary.json)

### 每日能力突破雷达（已核验与未核验分开）

本班Fabric12月24文档区分SchemaSetsGA与Schema-aware/DeltaFlow/NotebookPreview；不是12月25launch。[E2] Databricks12月23说明oldrows/staticjoins更新不重算；Snowflake当前targetlag与pipeline边界合同已核。[E3–E5] 没有本研究云性能或客户OTIF突破。

### Sources / 来源

- **[E1] [SAP order-level OTIF method](https://community.sap.com/t5/enterprise-resource-planning-blog-posts-by-sap/get-more-insights-into-delivery-performance-upload-the-on-time-in-full/ba-p/13351459)** — Historical2018SAP-authored method verified through official search:allorderitems requestedquantity/date,partial orlate fails orderOTIF;on-time/full rates separate. Direct403;published numerical example not used or treated as a current product benchmark.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[E2] [Fabric Eventstreams overview](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/overview)** — Fetched,currentDecember24:managedEventHubs/Kafka sources/transforms/destinations;SchemaSetsGA versusSchema-aware/DeltaFlow/Notebook Preview. Stream delivery/processing doesn't prove complete business orders.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[E3] [Databricks streaming tables](https://docs.databricks.com/aws/en/ldp/concepts/streaming-tables)** — Fetched,updatedDecember23:singlepipeline/multipleflows,processedrows not automatically rerun after logic changes,stream-staticjoins don't recompute dimensionupdates;AUTOCDC versusappend-only differs.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[E4] [Snowflake target lag](https://docs.snowflake.com/en/user-guide/dynamic-tables/target-lag)** — Fetched:best-effortstaleness target,notrefresh interval;DOWNSTREAM withoutconsumers doesn't refresh,minimum60seconds;actuallag canexceedtarget.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[E5] [Snowflake pipeline consistency](https://docs.snowflake.com/en/user-guide/dynamic-tables/data-consistency)** — Fetched:snapshotisolation within coordinatedrefresh;adhoc/latestreads andrefreshboundaries differ;failedrefresh keeps previousversion/staleness,notcomplete business source proof.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[E6] [Google Dataflow streaming pipelines](https://docs.cloud.google.com/dataflow/docs/concepts/streaming-pipelines)** — Current official search verified:windows/watermarks/triggers,source-determinedwatermark andlate data allowed withBeam. DirectGoogleretrieval unavailable;fullruntimepolicy/performance nottested.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[E7] [AWS Flink event time](https://docs.aws.amazon.com/managed-flink/latest/java/how-time.html)** — Fetched:processing,event,ingestion time differ;linksruntime-specificFlinkwatermarks. No specificruntime/APIcode ormanagedlatency guarantees assumed.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[E8] [Apache Flink timely processing](https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/time/)** — Fetched primaryconcepts:late events can violatewatermark declaration;boundedwaiting/windowresults notuniversalcompletearrival. StableURLcurrentlyrelease2.4;notassumedAWSsupportedruntime.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> 面向制造供应链、业务指标、Data/AI、SRE与供应商管理负责人；公开参考/合成数据，不授权处罚、索赔或业务写回。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
