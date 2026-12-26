# 游戏留存实时分析 FAQ：Lambda 与 Kappa 都要区分 provisional 看板和 finalized 口径

> [English](gaming-lambda-kappa-analytics-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/gaming-lambda-kappa-analytics/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/gaming-lambda-kappa-analytics/cards.zh-CN.html)
> 游戏/SaaS 行为运营分析与合成支持预算；无真实玩家/设备数据、流任务/模型/营销动作或云性能实测，不认证留存提升/因果归因。 Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先固定玩家/时间/留存口径**：anonymous→account、跨设备、event/arrival time、业务日、版本、迟到/更正与cohort成熟不同；实时数不自动是final。
- **选 Lambda 的分界**：需要独立批量校正/审计且可承担双路径口径与运维；不是把batch/stream结果直接相加。
- **选 Kappa 的分界**：获准事件保留/重放与单一逻辑足以重建，sink/更正/状态/成本/恢复已验；不是“只有stream就不需要history”。
- **五平台的capture、process与query不是同一语义**：Eventstreams/Eventhouse、Lakeflow、Snowpipe/Streams、Dataflow、ManagedFlink分别验。[A1–A9]
- **Exactly-once不保证业务完整/只执行一次外部动作**：watermark/late/duplicates、日志/ack/checkpoint、finalcohort与营销approval分开；未跑PoC不填P95或ROI。

## 🎯 客户与架构师 Q&A

### Q1: 玩家留存/实时归因看板，第一轮业务澄清问什么？

定义player/entity、匿名登录/账号合并/跨设备、同事件ID、eventtime与到达时间、客户批准业务日/时区、cohort进入/留存观察窗口、迟到/修正/删除、版本与源完整性。实时面板明确provisional，已成熟/受审gold结果才finalized；缺数据不默认0，不把行为归因当实验因果/营销效果。Copper留获准原events与sourceposition，silver做可信identity、幂等/质量，gold固定cohort/指标/权限。推荐/广告/奖励/付费动作另有业务authority，不能直接由streamcount触发。

### Q2: Lambda与Kappa怎样用商业边界选，而不是架构口号？

Lambda保独立batch与speed路径：适合需要批量最终校正/历史审计，同时保实时provisional且团队能管两套计算/服务合同的场景。共用metric定义/版本、明确final替换/合并规则，避免doublecount和两个DAU口径。Kappa用可重放events和单一处理逻辑重算历史：需保留足够获准sourcehistory、可控replay/sink幂等、迟到/更正/删除、state/代码升级和影子结果验收，重放不会重复发奖励/营销。既不能把nativepipeline名称自动归为Kappa，也不能说Lambda必须跨云复制；选择取决于final需求、事件可恢复性、团队与全价。

### Q3: Fabric与Lakeflow怎样映射这两类业务流程？

Eventstreams当前EventHubs/Kafka/AMQP入口、connectors/SQLoperator/DeltaFlowPreview与各destinations有不同合同，不能把管理服务说成所有source/sink端到端一次。[A1] Eventhouse适合时序/半结构化events，OneLakeavailability+schemasync才有对应SQLendpoint；cold/resume/planner、query/ingest与共享scope分别核，不照搬vendor“alwaysactive”成业务100%SLA。[A2] Lakeflowstreamingtables依appendonlysource，MV反映currentstate，AUTOCDC/flows/triggeredcontinuous/sinks与质量策略各异；变更型数据不直接用append当全source。[A3] 这些可搭batch+stream或replay设计，但cohort/authority/retention由业务定义，不由产品green替代。

### Q4: Watermark和exactly-once为什么不能认证留存完整或奖励只发一次？

Databrickswatermark基于观测eventtime与late阈值，Append/Update/Complete、streamjoin及multi-inputmin/max策略不同；max可丢慢源，source duplicates还需显式幂等/去重，阈值外记录不保证处理。[A4] Dataflowexactly-once保证pipeline内committedresults，不保证所有晚到记录完整，也不保证每个transform/externalservice只调用一次；logs不是commitproof，sink条件单独核。[A7] 因此“已checkpoint/有日志”不等源完整、finalcohort或rewardauthority。明确latepolicy、provisional/final、更正账本、sourcecoverage/保留和幂等副作用，未授权不实际发动作。

### Q5: Snowflake与AWS的ACK、offset、checkpoint/snapshot有何差别？

SnowpipeElastic ACK是durablybufferedappend，queryvisibility在后，unordered/atleastonce；Named以offset提供perchannel顺序/一次，不等所有channels或业务sideeffect一次，fileSnowpipe是另一入口。[A5] SnowflakeStream只存offset/minimalchanges，SELECT不advance，committedDML才消费，schema/historyretention有界；不是Kafka全事件log。[A6] ManagedFlinkcheckpoint用于运行恢复，application/enhancedsnapshot与updates/scaling条件不同。[A8] Enhanced1.20+、独立资源/同accountregion、mode非自动、retention/keys/systempermissions/force-stop要核；snapshot不是可重放rawhistory或跨regionRPO。[A9] 这些原生边界均不能证明业务final/completeness/营销一次。

### Q6: PoC/TCO怎样把实时性能、final质量和业务动作分开？

获准events集核身份/cohort/day边界、源重复/乱序/晚到/更正/删除、retention/replay、batch-final与stream-provisional、sink/sideeffects、watermark/output、多源停顿、schema/代码/状态升级、ACK/commit/queryvisibility、失败logs/coverage、恢复/权限与user可见指标。Capture/process/queryP50/P95/P99、final正确率/完整、留存lift/因果、业务authority独立；本研究未跑任何stream/model。合成A11000+30N/B27500+8N在N750百万事件支持单元各33500，非native费率/吞吐/收益。全价包括bus/loghistory、capture/process/state/query/BI/AI、人力、replay/双跑/审计与恢复。

## 🧭 架构、决策树与时序

获准gameevents→trustedidentity/bronze→streamprovisional+batchfinal或replay单逻辑→goldcohort→currentrightsBI/Agent；capture/process/query/final/业务authority独立。

```mermaid
flowchart TD
 A[Gamecohortanalytics] --> B[Identity/day/late/final合同]
 B --> F{需独立batchfinal校正?}
 F -->|是| L[Lambda/sharedmetric/双路径]
 F -->|否| R{Retainedreplay可重建?}
 R -->|是| K[Kappa/单逻辑/幂等sink]
 R -->|否| H[先补history/合同HOLD]
 L --> P[Provisional/final/late/coverage]
 K --> P
 P --> V{恢复/权限/quality/时效已验?}
 V -->|否| H
 V -->|是| Q[BI/Agent;业务authority独立]
```

```mermaid
flowchart LR
 E[Approvedgameevents] --> B[Bronze/retainedhistory]
 B --> S[Streamingprovisional]
 B --> F[Batchfinalorreplay]
 I[Trustedidentity/day/metricversions] -.-> S
 I -.-> F
 S --> G[Reviewedgoldcohorts]
 F --> G
 P[Currentroles/late/coverage] -.-> G
 G --> Q[BI/Agentanalytics]
 Q --> N[Noreward/marketingactions]
```

```mermaid
sequenceDiagram
 participant E as Events
 participant S as Stream
 participant F as Finalprocess
 participant U as User
 E->>S: Approvedevents/positions
 S-->>U: Provisional/windowstatus
 E->>F: Retainedhistory/corrections
 F-->>U: Finalcohort/version/HOLD
 Note over E,U: ACK/commit/complete/authority differ
```

![游戏分析：实时provisional与finalcohort分开](enterprise-data-ai-20261226/gaming-lambda-kappa-analytics/architecture.zh-CN.svg)

**Rawhistory/replay、capture/ACK、process/commit、queryvisible、cohortfinal、currentrights与reward/marketingauthority不同。**

## 📊 平台与架构选型矩阵

| 平台路径 | 处理合同 | 时效 | 运维/恢复 | PoC门禁 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [A1][A2] | Eventstreams/KQL/lake | Ingest/query/final待测 | Planner/OneLake/schema | Source/sink/cohort/rights | CU/bus/lake/BI |
| Databricks [A3][A4] | Append/MV/AUTOCDC | Watermark/output待测 | State/flow/replay/UC | Late/duplicates/final | Compute/bus/state/BI |
| Snowflake [A5][A6] | Elastic/Named/Stream | ACK/query/final不同 | Offset/history/schema | Keys/channel/coverage | Ingest/query/store/BI |
| Google [A7] | InternalEOS/sink条件 | Late/commit/final不同 | Source/sink/replay | Sideeffect/completeness | Process/bus/lake/BQ |
| AWS [A8][A9] | Flink/config/snapshots | Checkpoint/final待测 | Mode/keys/region/state | Recovery/retention/sink | KPU/bus/lake/query |

不是同EOS/latency/留存效果榜。Lambda/Kappa是业务处理与重建选择，不是五厂商产品标签。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月：N百万事件支持单元；A11000+30N/B27500+8N，750时各33500。非nativeprice/吞吐/lift。

`A = 11000 + volume × 30; B = 27500 + volume × 8`

| 百万事件支持单元N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 14,000 | 28,300 |
| 750 | 33,500 | 33,500 |
| 1,500 | 56,000 | 39,500 |

合成gamepipeline支持交点: **750** million event-support units. 750不证明EOS、cohort质量、native吞吐/收益或价格。

未跑events/native流/SQL/models/恢复；cohort/完整/权限/时效/region/报价与动作审批待PoC。


## 🛠️ 售前与生产落地 Checklist

- [ ] Playeridentity/cohort/day/purpose
- [ ] Event/arrival/late/correction版本
- [ ] Bronzehistory/retention/replay
- [ ] Lambda双口径或Kappa重建合同
- [ ] Provisional/final与更正
- [ ] Source重复/sink幂等/无副作用
- [ ] Watermark/outputs/multi-input
- [ ] ACK/commit/query/日志区分
- [ ] State/snapshot/keys/恢复负测
- [ ] 全价/权限/无marketingauthority

### 每日能力突破雷达（已核验与未核验分开）

FreshFabric12月24 Eventstreams入口与Preview、DBX12月23flows/watermarks、SnowpipeElastic/Named和AWSenhancedsnapshot合同。[A1–A9] GoogleDataflowfullpage已核，不把log/EOS当complete；未声称当天launch/性能bench。

### Sources / 来源

- **[A1] [Fabric Eventstreams](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/overview)** — FreshDecember24managed/EventHubs-Kafka-AMQP/connectors/SQLoperator/DeltaFlowPreview/notalldestinationsGA/CU;notendtoendgameSLA.; accessed 2026-12-27.
- **[A2] [Fabric Eventhouse](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/eventhouse)** — FreshKQL/timeevents/OneLake+schemasyncSQLendpoint/capacityplanner/schedules/sharing scopes;vendoralwaysactiveclaimsnotmeasuredSLA.; accessed 2026-12-27.
- **[A3] [Lakeflow pipeline concepts](https://docs.databricks.com/aws/en/ldp/concepts)** — FreshDecember23flows/appendonlystreamingtables/materializedcurrentstate/AUTOCDC/triggeredcontinuous/quality/sinks;notgenericallsourceexactonce.; accessed 2026-12-27.
- **[A4] [Databricks watermarks](https://docs.databricks.com/aws/en/structured-streaming/watermarks)** — FreshDecember23lateness/state/outputmodes/multipleminvmax/streamduplicatesseparate;thresholdnotcomplete/actualclockSLA.; accessed 2026-12-27.
- **[A5] [Snowpipe Streaming](https://docs.snowflake.com/en/user-guide/snowpipe-streaming/data-load-snowpipe-streaming-overview)** — FreshElasticdurablebufferack/atleastonceunorderedvsNamedorderedperchanneloffsets/ingest-queryvisibility/PIPE/row vsfile;vendorperformance notreproduced.; accessed 2026-12-27.
- **[A6] [Snowflake Streams](https://docs.snowflake.com/en/user-guide/streams-intro)** — Freshminimalchanges/offset/history/current schema/SELECTnotadvance/committedDMLadvance;notKafkafulleventlog/infinitehistory.; accessed 2026-12-27.
- **[A7] [Dataflow exactly-once](https://docs.cloud.google.com/dataflow/docs/concepts/exactly-once)** — Freshfullpageinternalcommittedresults/streamdefaultvsatleastoption/latecompletenessnotguaranteed/external sideeffectsink/logsnotcommitproof;noengineinternalsreproduced.; accessed 2026-12-27.
- **[A8] [Managed Flink fault tolerance](https://docs.aws.amazon.com/managed-flink/latest/java/how-fault.html)** — Freshcheckpointvsapplication/enhanced snapshot/config/restore/updates/service-scaling semantics;notbusinesscoverage orportableRPO.; accessed 2026-12-27.
- **[A9] [Managed Flink enhanced snapshots](https://docs.aws.amazon.com/managed-flink/latest/java/snapshots-how-it-works.html)** — Fresh1.20+/standaloneARN/notautomaticmode/sameaccountregion/retention/keys/force-stop/systemsnapshotpermissions;noteventlog/crossregionbackup.; accessed 2026-12-27.

> Game/SaaS运营、DataStream/BI/AI/identity共同评审；公开合同/合成预算，无玩家数据或奖励营销动作。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
