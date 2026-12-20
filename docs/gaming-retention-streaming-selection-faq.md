# 游戏留存与实时归因选型 FAQ：先固定 cohort 与迟到事件政策，再选择 Kappa、Lambda 和五平台

> [English](gaming-retention-streaming-selection-faq.en.md) · [H5](enterprise-data-ai-20261220/gaming-retention-streaming/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261220/gaming-retention-streaming/cards.zh-CN.html)
> 合成游戏运营架构与预算教学案例；未测真实玩家留存、因果增益或云平台流处理延迟。 Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric RTI**：需要快速建立事件运营看板、现有 Microsoft BI 团队时入围 Eventstream/Eventhouse；正式留存口径由金层规则控制，不以“实时”名字自动获得完整数据。[G1]
- **Databricks Lakeflow**：已有 Spark/Delta 工程与历史回填、特征构建时入围；watermark、源重复与维表变更的影响需明确，streaming table 不会自动重算历史。[G2][G3]
- **AWS Flink / 自管流处理**：复杂有状态事件关联、重放与多 sink 时入围；托管运行时不免除事件时间、checkpoint/snapshot 和 sink 幂等责任。[G7][G8][G9]
- **Snowflake / BigQuery**：数据已驻留且业务可接受其时效/支持边界时优先比较。Dynamic Tables target lag 最低 60 秒且非保证；BigQuery stateful continuous 与 stream-to-table joins 为 Preview。[G4][G5][G6]
- **Kappa vs Lambda**：单一流规则 + 可重放历史优先 Kappa；需要独立权威历史重算时可用 Lambda，但两路必须共享指标定义与对账。不要为了实时图表把未成熟 cohort 计为流失。

## 🎯 客户与架构师 Q&A

### Q1: 运营真正需要的是实时留存还是实时异常？

实时异常用于发现登录失败、支付漏斗突变或渠道事件缺失；D1/D7 留存需要等 cohort 的观察窗口成熟。把未满观察期的新玩家计为未留存，会误判渠道质量。区分 provisional 运营指标与 finalized 留存，并显示业务时区、截止水位和排除规则。

### Q2: 怎么定义能跨平台复现的 cohort？

明确新用户识别、首次有效事件、游戏/地区/渠道、自然日还是滚动 24 小时、去重 ID、机器人/内部流量排除与同意用途。指标版本与 watermark 共同进入结果；迟到事件能否修订已发布 cohort、多久之后冻结，由业务负责人决定，不由 stream engine 默认参数决定。

### Q3: Kappa 与 Lambda 的真正取舍是什么？

Kappa 用一条规则处理实时与历史重放，减少重复实现，但必须保留足够事件历史并管理 replay 对在线服务的影响。Lambda 分别处理快路和权威批量重算，适合复杂历史修订，但两套规则易漂移。任何路线都需要银层事件去重、金层 cohort 一致性与重算版本，不把架构名称当准确性承诺。

### Q4: watermark 调小为什么可能损害归因？

更小延迟阈值更早输出，但更多迟到事件可能被丢弃；更长等待增加状态/资源和出数延迟。流引擎 exactly-once processing 不会自动消除 SDK/消息总线重复事件。用 event_id 和业务定义的去重范围，记录超窗口事件与补算计划。[G3][G9]

### Q5: 渠道维表变更会自动修正历史归因吗？

不应假定。Databricks streaming table 的 stream-static joins 不会因维表更新自动重算；BigQuery stream-to-table 用处理时的维表快照，未来事件在刷新后使用新值，但旧结果不自动修订。若要按“发生时渠道属性”归因，应使用时间有效维度或权威历史重算。[G2][G6]

### Q6: Snowflake / BigQuery 能替代所有毫秒流计算吗？

不能按产品名推断。Dynamic Tables target lag 是尽力达到的新鲜度目标，不是周期，也非固定 SLA，最小值 60 秒。BigQuery stateful/stream-to-table 为 Preview，SNAPSHOT max_staleness 至少五分钟且维表刷新可能暂缓事件。若客户严格要求更短闭环，需匹配实际执行路径做 PoC，而非虚构性能排名。[G4][G5][G6]

### Q7: 为什么实时归因不证明因果提升？

“某渠道带来回流”是归因规则下的描述；因果结论需要合法且合适的实验/准实验设计。改变触达或奖励政策是业务操作，还需同意、预算和人审。数据看板不自动批准推送，不把短期转化/留存波动包装为必然收入增益。

### Q8: 生产如何控制回填与多 sink？

保留事件版本、源位置、dedup key、维表版本、cohort 修订历史。分离 replay 计算池，校验在线/离线聚合，验证 checkpoint/snapshot 恢复后外部 sink 的重复副作用。源事件删除、用户撤权/退出用途应按策略传播到派生数据与输出。[G7][G8]

## 🧭 架构、决策树与时序

SDK 事件进入可重放铜层，银层按事件时间和业务键处理，金层区分暂定/成熟 cohort；控制平面负责同意、指标版本与回填隔离。

```mermaid
flowchart TD
 A[游戏留存与事件归因] --> B{一套规则可处理历史重放?}
 B -->|是且历史保留足够| K[Kappa 单路径 + 隔离 replay]
 B -->|需独立权威重算| L[Lambda 快路/批路 + 指标对账]
 K --> P{数据平台与团队?}
 L --> P
 P -->|Microsoft BI| F[Fabric Eventstream/Eventhouse]
 P -->|Spark/Delta| D[Lakeflow streaming]
 P -->|复杂 state/多 sink| W[AWS Flink / 自管]
 P -->|既有 Snowflake/BigQuery| S[验证 target lag / Preview 边界]
 A --> M[先定义成熟 cohort 与迟到事件政策]
```

```mermaid
flowchart LR
 E[SDK 事件 同意/事件 ID] --> B[铜层 log/archive]
 B --> S[银层 event-time dedup/window]
 S --> R[实时 provisional 指标]
 B --> H[历史重放/权威重算]
 H --> G[Finalized cohort 金层]
 R --> C[运营看板 水位]
 G --> C
 P[指标版本 同意 维表有效时间] --> S
 P --> H
 C --> A[人工实验/触达审批]
 X[隔离 replay 配额 与对账] --> H
```

```mermaid
sequenceDiagram
 participant E as 游戏事件
 participant S as 流处理
 participant G as Cohort 金层
 participant B as 运营看板
 E->>S: event_id event_time 业务维度
 S->>S: 去重 窗口 迟到/维表检查
 S-->>G: 暂定聚合 + watermark
 G-->>B: Provisional 指标
 E->>S: 迟到事件/历史 replay
 S-->>G: 按修订政策补算
 G-->>B: 成熟/修订结果 + 指标版本
 Note over G,B: 观察窗口未结束不判流失；不从描述性归因推出因果
```

![游戏运营：事件快路与权威 cohort 重算的边界](enterprise-data-ai-20261220/gaming-retention-streaming/architecture.zh-CN.svg)

**未成熟 cohort 不计作流失；归因不是因果，运营看板不授权触达或奖励。**

## 📊 平台与架构选型矩阵

| 平台/架构 | 适配路径与团队 | 时效/正确性验收 | 开发运维成本 | TCO 与迁移 |
| --- | --- | --- | --- | --- |
| Fabric [G1] | Eventstream -> Eventhouse -> 金层/BI | 事件去重、成熟 cohort、水位；无本研究延迟测量 | 低代码接入/看板；指标与回填仍需维护 | 容量/存储/查询/回填分池；不把开放数据当语义可迁 |
| Databricks [G2][G3] | Lakeflow streaming/Delta -> Gold | Watermark 源重复 历史逻辑/维表不自动重算 | Spark/Delta 工程复用；state/replay 管理 | 持续运行与批量重算分别核价；版本一致性重要 |
| Snowflake [G4] | SQL + Dynamic Tables -> cohort | 最低 target lag 60s，best-effort；非刷新周期 | 托管刷新；真实 lag 与失败监测 | Warehouse 刷新/存储/查询；非毫秒引擎同等比较 |
| BigQuery [G5][G6] | Continuous SQL + 历史重算 | Stateful/stream-to-table Preview；snapshot 非事件时历史 | 托管 SQL；reservation/snapshot/state 管理 | Continuous slots 与维表 scans、replay；预览单列 |
| AWS / 自管 [G7][G8][G9] | Kinesis/MSK -> Flink -> serving/gold | Event time、checkpoint/snapshot、sink 幂等 | 更灵活有状态逻辑；应用与 connector on-call | 持续 runtime、日志、sink、支持、人员；非开源即免费 |

按同一事件/指标/迟到政策比较；不同维表时间语义不能用相同查询延迟掩盖。数据完整性与业务窗口成熟度优先于图表刷新速度。

## 🧪 业务规模、TCO 拐点与七卡报告

合成事件处理路径 A/B：volume 为百万有效事件/月。数字不是云计费 meter 或报价；另计 replay、状态/保留、维表 scans、sink、人员与合规成本。

`A = 900 + volume × 12; B = 2700 + volume × 4`

| 百万有效事件/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 1,500 | 2,900 |
| 225 | 3,600 | 3,600 |
| 900 | 11,700 | 6,300 |

假设路径成本交点: **225** million events/month. 只表示两条预算线相等；延迟、迟到丢弃与指标一致性必须独立测量，不能从成本推断。

PoC 目标（非测量）：重复、乱序、迟到、bot/内部流量、维表变更、未成熟 cohort、回填与故障恢复；按实际持续/峰值事件量测 P95 freshness、迟到排除、sink 去重和全链路成本。


## 🛠️ 售前与生产落地 Checklist

- [ ] 定义 cohort、新用户、自然日/滚动窗口、时区与排除政策
- [ ] Provisional 与 finalized 指标/分母明确区分
- [ ] 事件 ID、迟到窗口与超窗口补算政策被批准
- [ ] 历史维表时间语义与渠道变更不自动回写假设明确
- [ ] 版本化快路/批路或单规则 replay 并对账
- [ ] 隔离 replay 资源，验证 checkpoint/snapshot 与 sink 副作用
- [ ] 同意/删除/撤权传播覆盖派生数据、缓存与输出
- [ ] 归因不写成因果收益，触达与奖励走业务审核

### 每日能力突破雷达（已核验与未核验分开）

近期有效突破：BigQuery 12-09 stream-to-table joins 与多 TUMBLE UNION ALL 为 Preview；新功能有 processing-time snapshot 和五分钟 max_staleness 下限，不自动改写历史。[G6][G10] Databricks 12-15 水位页明确源重复须额外去重；Snowflake 明确 target lag 与刷新间隔不同；AWS enhanced snapshots 有 runtime/mode 前提。[G3][G4][G8] Fabric RTI 用于运营链路，未核验 12-20/21 当日新发布，不编造热度或性能榜。[G1]

### Sources / 来源

- **[G1] [Fabric Real-Time Intelligence](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/overview)** — Eventstream ingestion/transforms, Eventhouse analytics, OneLake availability and Activator; no reproduced event-to-dashboard SLA.; accessed 2026-12-21.
- **[G2] [Databricks streaming tables](https://docs.databricks.com/aws/en/ldp/concepts/streaming-tables)** — Streaming/incremental tables; append versus AUTO CDC; prior rows and stream-static joins do not automatically recompute when logic/dimensions change.; accessed 2026-12-21.
- **[G3] [Databricks watermarks and deduplication](https://docs.databricks.com/aws/en/ldp/stateful-processing)** — Updated 2026-12-15; bounded state and late-event tradeoff; processing guarantees do not automatically deduplicate source events.; accessed 2026-12-21.
- **[G4] [Snowflake dynamic table target lag](https://docs.snowflake.com/en/user-guide/dynamic-tables/target-lag)** — Target staleness, not refresh interval or guarantee; minimum target lag 60 seconds; DOWNSTREAM without consumers has no automatic schedule.; accessed 2026-12-21.
- **[G5] [BigQuery continuous queries](https://docs.cloud.google.com/bigquery/docs/continuous-queries-introduction)** — Continuous SQL/output; stateful operations Preview; authorization and supported input/output paths require validation.; accessed 2026-12-21.
- **[G6] [BigQuery stream-to-table joins](https://docs.cloud.google.com/bigquery/docs/continuous-query-stream-to-table-joins)** — Preview; processing-time snapshot, minimum max_staleness five minutes; dimension updates affect future events, not old matches.; accessed 2026-12-21.
- **[G7] [AWS Managed Service for Apache Flink](https://docs.aws.amazon.com/managed-flink/latest/java/how-it-works.html)** — Managed runtime with application-defined sources/operators/sinks, scaling and monitoring; not elimination of streaming application maintenance.; accessed 2026-12-21.
- **[G8] [AWS Flink fault tolerance](https://docs.aws.amazon.com/managed-flink/latest/java/how-fault.html)** — Checkpoints and snapshots differ; enhanced snapshots require supported runtime/mode; output-sink effects still need end-to-end verification.; accessed 2026-12-21.
- **[G9] [Apache Flink event time](https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/time/)** — Event/processing time, watermarks, out-of-order and late events; processing time is not deterministic cohort attribution.; accessed 2026-12-21.
- **[G10] [BigQuery release notes](https://docs.cloud.google.com/bigquery/docs/release-notes)** — Dated 2026-12-09 stream-to-table joins and multiple TUMBLE UNION ALL Preview; this is a recent capability, not a December 20/21 release.; accessed 2026-12-21.

> 仅用于游戏/SaaS 运营数据架构；真实留存、因果、合规与云性能尚待项目验证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
