# 零售分钟促销看板选型 FAQ：Watermark过了窗口，为什么仍不能宣称所有门店数据已齐？

> [English](retail-stream-window-finality-selection-faq.en.md) · [H5](enterprise-data-ai-20261223/retail-stream-window-finality/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261223/retail-stream-window-finality/cards.zh-CN.html)
> 流式运营架构与合成预算；无门店订单、原生stream/SQL、促销发放、关账、云延迟或完整性测试。 Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先分三只钟**：业务event time决定分钟归属，processing/ingestion time说明系统处理进度，watermark是所选引擎的事件时间/状态策略；不自动证明所有门店已报完。
- **选A可更正运营看板**：优先低等待、明确provisional与revision，迟到数据经受控路径更正。**选B需业务终版的发布集**：先核来源范围/对账与批准，再冻结；watermark不能代替业务收口。
- **相同“10分钟”并非相同合同**：Databricks迟到阈值、Snowflake TARGET_LAG和看板刷新周期分别控制状态、目标新鲜度与消费展示，不能互相代换。[L3][L4]
- **无新事件不一定会自动关闭最后窗口**：AWS文档明确idleness不生成全源静默时的新watermark；不能拿墙钟等待当原生状态已推进。[L6]
- **事件聚合更新不是新的业务事实**：同一窗口的后续总量需要键/版本与sink语义；不要把每次更新重复相加或直接触发重复优惠、采购等行动。

## 🎯 客户与架构师 Q&A

### Q1: 客户要每分钟看促销订单，能否同时要求立即且永远不再变化？

先由业务选运营预览与最终发布的职责。即时看板可以显示已处理范围、事件窗口、来源/更新时间、provisional状态和后续更正；需用于结算/发放的终版应有来源清单、对账、截止与批准。低等待与容忍迟到有实际取舍，不能一句“实时”覆盖。事件在10:00发生但10:07才到达，可属10:00窗口的更正，而不是自动计入10:07销售。本文没有实际订单或发放动作。

### Q2: 为什么watermark不是所有门店到齐的证明？

它按数据源/引擎的时间戳和进度假设控制状态/输出，并不独立核门店名单、离线上传、丢单或上游未产生的记录。一个错误的未来event timestamp还可能影响进度判断。业务完整性需要明确来源范围、健康/积压、对账和获准截止政策；watermark是其中一份技术证据，不是完整清单本身。不要把“引擎不再维护该状态”改写成“以后不可能再有合法更正”。

### Q3: Fabric Eventhouse按bin(time,1m)汇总，与流式窗口关闭有什么区别？

KQL bin把指定字段归入桶，查询当前已入表事件得到当时可见结果；它本身不宣布业务窗口收口。[L2] ingestion_time是近似服务时钟，某些policy条件下可为空，且不能用来排序并发ingestion操作；不能直接代替POS业务时间或证明全部门店已到。[L1] 选好event-time字段、单位/时区/窗口边界，并单独保留ingestion/processing与来源水位。若设计增量物化/下游操作，还需核具体产品支持的更正/更新合同，不把普通查询能力推广成通用stream保证。

### Q4: Databricks的阈值与append/update/complete应怎样解释给客户？

当前官方说明阈值内到达的记录会处理，阈值外仍可能处理但不保证，不能简化为“超过阈值一律丢”。[L3] 在该页windowed aggregation合同下，Append等到阈值后输出，Update会随新数据写更新，Complete则不按同样方式丢聚合state且每次重写结果。具体算子/输出模式支持另核。多输入默认min watermark保护较慢流但可延迟输出；改max可能丢慢流数据，不能当无损提速开关。要验checkpoint/恢复、迟到修正和sink能否幂等更新，而非只测一批按序样本。

### Q5: Snowflake target lag为什么不能当allowed lateness或关窗时间？

TARGET_LAG是相对pipeline根源的目标新鲜度，不是固定refresh interval，而且best-effort，实际lag可超目标。[L4] Dynamic table在一次协调refresh中可有snapshot一致性，但这不证明根源门店数据完整，也不等同event-time窗口终版。DOWNSTREAM是依下游消费者调度的参数，不是保证“下游每分钟自动刷新”；没有符合条件的消费者时可能不自动refresh。应监控actual lag和refresh状态，并按业务需要另管发布版本，不能用目标值代替观测/批准。

### Q6: Dataflow与AWS Flink的迟到/空闲来源要核什么？

Dataflow官方索引明确watermark由source决定，trigger决定何时发聚合结果，迟到还需Beam配置；完整connector/allowed lateness/accumulation细节本轮未全页核，不给统一默认承诺。[L5] AWS官方说明Kinesis默认event timestamp可取approximate arrival，不自动就是业务发生时间；空闲shard可拖住min watermark。withIdleness将空闲输入排除，但当全源没事件时不会生成新的watermark，最后open window可能仍不关闭。[L6] Flink1.20引用是明确标旧版本的上游说明，不证明客户托管runtime都支持同一API。[L7]

### Q7: 更新输出到BI、数据库和Agent时，如何避免把一次窗口重复当多次销售？

定义稳定业务窗口键、指标/定义版本、结果revision、source范围与provisional/final状态，明确sink接受upsert、retract或append修订中的哪一种。Update输出的累计总量不能被无条件再SUM一次。恢复、重放、迟到更正和缓存失效要用同一合同对账；旧网页/Agent会话可能仍引用旧revision，答案应注明水位/版本。任何优惠发放、采购或结算走独立权威业务命令，不因窗口数字更新自动重复执行；本轮不实现发放或流处理状态机。

### Q8: 怎样选架构并估TCO，而不是只比较最小延迟？

需要运营趋势可选明确可更正的低等待路径；需要财务/商业终版则补合格对账/发布，复用现有平台，别用更短watermark冒充更强完整性。合成预算A=3200+500N、B=10400+200N，N百万相同scope事件/月，在24百万相交，只是工程预算。纳入state/checkpoint、长迟到保留、backfill/重算、sink更新、原始归档、对账/审核、网络/源日志与on-call；不含厂商报价或云P95。实际PoC至少有门店断连、全源静默、未来时间戳、迟到、更正和恢复，不靠一个顺序流演示验收。

## 🧭 架构、决策树与时序

铜层保留业务时间与来源/摄取进度，银层在实际原生状态合同下输出可版本化窗口；运营预览允许修订，业务终版需要来源对账与批准，最终行动不由watermark直接触发。

```mermaid
flowchart TD
 A[零售分钟促销分析] --> B{运营预览还是业务终版?}
 B -->|可更正预览| C[明确provisional/水位/revision与延迟目标]
 B -->|结算/发布终版| D[获准来源清单 对账 截止与审批]
 C --> E[核event-time/原生迟到/输出模式]
 D --> E
 E --> F[核空闲/断连/更正/checkpoint与sink]
 F --> G[版本化窗口结果]
 G --> H{来源或迟到证据不足?}
 H -->|是| I[显式缺口/更正; 不称完整终版]
 H -->|否| J[按获准范围发布; 业务行动另批]
```

```mermaid
flowchart LR
 P[Approved POS/store events] --> B[Bronze event/source/ingestion times]
 B --> S[Native window and late-data processing]
 S --> R[Versioned provisional results]
 L[Late or corrected events] --> S
 H[Source inventory health backlog reconciliation] --> F[Business finality review]
 R --> F
 R --> O[Operational dashboard with revision/watermark]
 F --> G[Approved release or explicit HOLD]
 G --> A[Authorized BI and Data Agent]
 C[Actual engine/output/sink/checkpoint contract] --> S
 X[Independent business command gate] -.-> A
```

```mermaid
sequenceDiagram
 participant S as Store source
 participant P as Stream/analytics path
 participant O as Operations dashboard
 participant R as Business reviewer
 S->>P: Event time plus source progress
 P-->>O: Provisional window with revision and watermark
 S->>P: Late or corrected event
 P-->>O: Qualified update/retraction or explicit gap
 R->>P: Verify source scope reconciliation and cutoff
 P-->>R: Technical progress plus business evidence
 R-->>O: Approved release or HOLD
 Note over S,O: No native stream, real order or automatic promotion executed
```

![促销分钟窗口：技术进度、可更正结果与业务收口分层](enterprise-data-ai-20261223/retail-stream-window-finality/architecture.zh-CN.svg)

**bin、ingestion clock、watermark、target lag、refresh成功与业务final是不同证据；技术关窗不证明全源到齐或允许重复行动。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用画像 | 技术时间合同 | 输出/终版责任 | TCO/PoC重点 |
| --- | --- | --- | --- | --- |
| Fabric Eventhouse/KQL [L1][L2] | 入表事件的实时运营问数 | bin是分组；ingestion_time是近似服务时钟 | 当前查询结果非自动业务final；增量另核 | 摄取/保留/物化/迟到更正与源对账 |
| Databricks Streaming [L3] | Delta流批与有状态聚合 | 阈值/算子/output mode与多输入policy | Append/Update/Complete不同；sink修订另验 | state/checkpoint/恢复/迟到/慢流 |
| Snowflake Dynamic Tables [L4] | 仓内依赖图与持续刷新 | best-effort target lag非window lateness | snapshot一致性非根源业务完整 | actual lag/refresh/warehouse/终版发布 |
| GCP Dataflow + BigQuery [L5] | 原生Beam流处理与分析sink | source watermark、trigger与迟到配置分开 | 配置/输出与sink合同需完整PoC；本轮索引证据 | workers/state/sink/重算/源保留 |
| AWS Managed Flink [L6][L7] | Kinesis/Kafka与流式运营 | 实际event timestamp、idle/min策略与runtime | 全源静默不必推进最后window | state/snapshot/connector/空闲/恢复与修订 |

矩阵比较可实现业务目标的具体路径，不声称这些产品共享同一个watermark API。下游一致性与根源完整性分别验，实际配置优先于品牌名或默认值。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月；N百万同scope事件。A可更正运营编排3200+500N，B合格发布编排10400+200N。两者都须满足用户实际用途，不能用不合格预览替代需批准终版。

`A = 3200 + volume × 500; B = 10400 + volume × 200`

| 百万合格事件/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 1 | 3,700 | 10,600 |
| 24 | 15,200 | 15,200 |
| 60 | 33,200 | 22,400 |

合成窗口编排预算交点: **24** million matched eligible events/month. 24百万只是两条预算线相交，不是迟到分位数、watermark、云延迟或容量门槛。

未运行stream、SQL、checkpoint、watermark推进、sink更新或云/模型请求。H5只给明确架构指导和预算；真实迟到、修订、权限、完整性与业务批准另验。


## 🛠️ 售前与生产落地 Checklist

- [ ] 区分event/ingestion/processing时间及时间戳可信来源
- [ ] 明确窗口键/边界/单位、来源名单和可更正用途
- [ ] 按实际引擎核阈值、output mode、trigger与多输入策略
- [ ] 空闲/断连/全源静默不能悄悄当全源完成
- [ ] 结果带revision、provisional/final和实际水位
- [ ] sink/caches/Agent引用按更新/撤回合同保持一致
- [ ] state清理、checkpoint恢复和晚到补算路径明确
- [ ] actual lag与target lag分开监控
- [ ] 业务终版另有来源对账、截止与批准
- [ ] 优惠/采购/结算不直接由窗口更新自动重复执行

### 每日能力突破雷达（已核验与未核验分开）

当班现行复核：Databricks12-15文档明确阈值外不保证处理与输出模式区别；Snowflake当前说明target lag是best-effort且DOWNSTREAM无消费者可能不refresh；AWS说明withIdleness不制造全源静默时的watermark。[L3][L4][L6] 不将这些旧有/现行合同包装成今天新发或云测试突破。

### Sources / 来源

- **[L1] [Fabric KQL ingestion_time](https://learn.microsoft.com/en-us/kusto/query/ingestion-time-function?view=microsoft-fabric)** — Full official page read. Approximate service-clock ingestion time, nullable if policy unavailable; concurrent operations cannot be ordered by it. It is not authoritative business event time or completeness evidence.; accessed 2026-12-24.
- **[L2] [Fabric KQL bin](https://learn.microsoft.com/en-us/kusto/query/bin-function?view=microsoft-fabric)** — Full official page read. Rounds values into buckets; grouping by event-time bins does not itself close a streaming window, prove source arrival or approve a business result.; accessed 2026-12-24.
- **[L3] [Databricks watermark thresholds](https://docs.databricks.com/aws/en/structured-streaming/watermarks)** — Current December15 official state/output/global-watermark sections read. Within-threshold records are processed; outside-threshold processing is not guaranteed rather than uniformly forbidden. Append/update/complete differ; default multiple-input minimum and optional maximum have distinct slow-stream consequences.; accessed 2026-12-24.
- **[L4] [Snowflake dynamic-table target lag](https://docs.snowflake.com/en/user-guide/dynamic-tables/target-lag)** — Full current redirected official page read. Target lag is best-effort staleness relative to pipeline roots, not a refresh interval or event-time lateness policy. DOWNSTREAM without qualifying consumers does not independently refresh; coordinated snapshot consistency does not prove upstream business completeness.; accessed 2026-12-24.
- **[L5] [Google Dataflow streaming pipelines](https://docs.cloud.google.com/dataflow/docs/concepts/streaming-pipelines)** — Official indexed core watermark/window/trigger excerpt independently verified. Source determines watermark; late data can be handled through the Beam contract. Full-page HTTPS attempts failed, so detailed accumulation/connector/version configurations remain unverified. No native pipeline.; accessed 2026-12-24.
- **[L6] [AWS Managed Flink watermark and idle-shard best practices](https://docs.aws.amazon.com/managed-flink/latest/java/best-practices.html#notebook-watermarking)** — Official exact watermark/idleness section read. Built-in idleness excludes idle subtasks from minimum computation; it does not create watermarks if all sources stop. Kinesis source timestamps can be approximate arrival, not a retailer's business event field. Runtime/connector scope requires actual qualification.; accessed 2026-12-24.
- **[L7] [Apache Flink1.20 watermark strategies](https://nightlies.apache.org/flink/flink-docs-release-1.20/docs/dev/datastream/event-time/generating_watermarks/)** — Version-pinned official upstream timestamp/idleness/alignment sections read; page explicitly labels1.20 an older version. Used only for scoped conceptual context, not a latest-managed-runtime support claim. No custom strategy/algorithm implemented.; accessed 2026-12-24.

> 零售流式运营和发布架构参考，合成预算；不是订单/结算认证、SLA或原生性能报告。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
