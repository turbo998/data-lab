# 支付反欺诈架构选型 FAQ：流处理 exactly-once，为什么仍不能保证只发出一次业务动作？

> [English](payments-fraud-stream-replay-decisions-selection-faq.en.md) · [H5](enterprise-data-ai-20261222/payments-fraud-stream-replay-decisions/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261222/payments-fraud-stream-replay-decisions/cards.zh-CN.html)
> 合成支付风控架构与预算；不评分真实个人、不调用支付系统、不发送告警、不测模型或云端时延。 Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先拆3种保证**：流内部状态恢复、结果送达下游、外部业务副作用分别验收；checkpoint成功不代表冻结、通知或复核工单只执行一次。
- **在线交易与分析回放分离**：支付授权走有明确超时/降级/审计的业务服务；湖仓支撑信号、回放、效果分析与复核，不把问数Agent放入最终授权路径。
- **Fabric事件按具体类别看**：Business/Fabric/Azure events至少一次且无序，source+id用于去重；Azure Stream Analytics是另一服务，其sink保证也不能推广到任意HTTP动作。[P1][P2]
- **Databricks/AWS要核对sink**：foreachBatch至少一次，Flink checkpoint保障状态恢复；外部动作是否幂等、事务性和可对账仍归业务端。[P3][P7][P8]
- **Snowflake/GCP不能沿用旧简化**：Dynamic Tables目标lag不是保证；BigQuery已有continuous SQL/多种导出，但身份、权限与目标约束必须单独设计。[P4–P6]
- **合成预算交点10亿事件/月**：A=2000+12N、B=10000+4N，N百万事件/月。比较的是分离/共享服务预算假设，不是厂商吞吐。

## 🎯 客户与架构师 Q&A

### Q1: 客户问“实时反欺诈”，方案第一张图应该画什么？

先画支付请求到授权响应的同步路径，标出总时限、特征可用时间、规则/模型版本、失联/超时降级、复核入口与最终记账系统；再画异步交易事件、信号更新、湖仓回放和分析。风险信号不是记账指令，分析汇总不是当时已知事实。LLM可以帮助已授权复核人员解释证据，但不应仅凭自然语言输出决定扣款、冻结或绕过业务批准。

### Q2: 为什么有exactly-once还会重复通知或重复工单？

内部状态更新可恢复，不代表HTTP服务、邮件或另一个数据库与checkpoint共同提交。典型故障是外部动作成功但回执丢失，消费者重试时又执行。应由业务动作服务以稳定业务请求键、唯一约束/原子状态变更、结果查询与对账处理重试；消息source/id与业务payment/decision/action键是不同粒度。不要把先检查再执行再记录的概念伪代码当并发下的原子事务。

### Q3: Fabric与Azure实时组件的保证怎样正确表述？

当前Fabric文档只对Business events、Fabric events、Azure events说明至少一次、无序和source+id去重；不能外推为每个Eventstream连接器的统一合同。文档示例的有限去重保留期也不覆盖任意多年历史回放。[P1] Azure Stream Analytics另有处理/投递区分及特定Cosmos/SQL输出条件，但这不是Fabric Eventstream功能，也不是外部支付动作天然exactly-once。[P2] 每条source-transform-sink和业务执行路径分别验收。

### Q4: Databricks micro-batch去重能代替业务请求账本吗？

不能。foreachBatch提供at-least-once写保证，可用batchId按相应sink语义去重，但团队仍需端到端推理；新checkpoint、业务重算、跨stream与多个sink的粒度不同。仅用batchId不表示来自不同批次的同一业务动作也被去重。当前文档还说明Runtime18.2+ standard-mode的Python foreachBatch隔离会影响启动与driver资源；需要在选定运行时测冷启动，不能把micro-batch当continuous processing。[P3]

### Q5: Snowflake与BigQuery适合放在哪条路径？

Snowflake Dynamic Tables可用于受治理分析/特征数据准备，但target lag是best-effort陈旧度目标，最低60秒，不能当支付授权时限；DOWNSTREAM没有有效消费者时不会自动刷新。[P4] BigQuery continuous queries已经支持实时SQL与多种目标，不能再说只能批处理；但此处continuous路径不支持来源RLS/CLS，导出Pub/Sub需service account，目标region等限制另验。[P5][P6] 在合适合同下用于事件处理/异步信号，与权威支付动作账本分开。

### Q6: AWS托管Flink能否把所有外部动作包进checkpoint？

托管服务用checkpoint/snapshot恢复状态，并在配置要求下支持维护/伸缩期间exactly-once processing；增强snapshot还有独立版本/模式要求。[P7] 端到端投递取决于source/sink是否参与恢复、事务或幂等写，必须按实际connector版本核验。[P8] 普通外部HTTP调用不能仅因位于Flink operator里就成为分布式事务。保留业务账本、显式失败与补偿/对账流程，不以更大checkpoint间隔解决业务重复。

### Q7: 事件乱序和迟到，是否应重跑历史支付决定？

先分开事件发生、当时系统可用、规则生效与最终动作时间。迟到事件可修正分析窗口和事后评估，但不能悄悄把历史决定改成仿佛当时已知；更不能在历史回放时重新发出冻结/通知。定义live/replay模式、独立权限与隔离目标、decision revision、幂等动作键和人工复核规则。账本应保留原决定及后续更正关系，不把分析重算当业务授权。

### Q8: 怎样公平比较延迟与TCO？

固定源事件、峰值/分区倾斜、迟到策略、状态大小、sink、权限、规则版本和业务动作合同。测输入可用到信号可用、队列/处理/投递和最终业务响应，故障时检查重试、重复、丢失与恢复；平均micro-batch耗时不是支付P99。预算A低固定/高变动，B独立实时服务高固定/低变动；N百万事件/月。另计状态、日志保留、在线存储、冷备、审计和值班。本轮不测云端或模型，也不给反欺诈效果或自动批准阈值。

## 🧭 架构、决策树与时序

同步支付授权与异步事件分析两条数据面分离；风险信号进入受审决策服务，动作账本维护幂等与结果，回放只有隔离的分析/验证目标。

```mermaid
flowchart TD
 A[反欺诈业务需求] --> B{是否在同步支付时限内裁决?}
 B -->|是| C[独立在线决策/超时降级/动作账本]
 B -->|否| D[流信号/异步复核/分析回放]
 C --> E[异步发布带版本业务事件]
 E --> D
 D --> F{live还是replay?}
 F -->|replay| G[隔离目标; 不执行业务动作]
 F -->|live| H[受审信号进入业务服务]
 H --> I[按业务键幂等与结果对账]
 G --> J[效果/数据/恢复评审]
```

```mermaid
flowchart LR
 P[Payment request] --> O[Online decision service]
 F[Approved online features/rules] --> O
 O --> L[Atomic business action ledger]
 L --> T[Authoritative payment service]
 T --> B[Bronze business events]
 B --> S[Streaming signals]
 B --> R[Isolated replay]
 S --> G[Gold evidence and reconciliation]
 R --> G
 S --> F
 G --> A[Authorized analyst/Data Agent]
 C[Policy/version/replay control plane] --> O
 C --> R
```

```mermaid
sequenceDiagram
 participant P as Payment client
 participant D as Decision service
 participant L as Action ledger
 participant T as Payment system
 participant A as Async analytics
 P->>D: Stable business request and deadline
 D->>L: Record/reuse reviewed action intent atomically
 L->>T: Authorized idempotent business request
 T-->>L: Persisted result or unknown receipt
 L-->>P: Result or explicit pending/review
 T->>A: Versioned business event
 Note over L,A: Replays and duplicate deliveries do not authorize a new action
```

![支付授权、流信号、回放与业务动作账本](enterprise-data-ai-20261222/payments-fraud-stream-replay-decisions/architecture.zh-CN.svg)

**Exactly-once状态、投递去重、分析lag和业务副作用是不同合同；历史回放不拥有再次执行支付/冻结/通知的权限。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用画像 | 流/恢复保证边界 | 工程与治理 | 延迟并发/TCO待验 |
| --- | --- | --- | --- | --- |
| Fabric/Microsoft [P1][P2] | Fabric经营分析与Azure实时生态 | 事件类别至少一次；ASA独立且sink有条件 | source/id、业务键、乱序/回放和动作权限 | 信号/最终响应分测；实时组件+湖仓+账本成本 |
| Databricks [P3] | Delta流/特征与工程团队 | foreachBatch至少一次，非continuous模式 | checkpoint/batch/sink与规则版本；外部动作账本 | 启动/driver/状态/SQL/在线存储与故障测试 |
| Snowflake [P4] | 已有warehouse的受治理分析 | DT target lag非保证/非刷新间隔 | 实际lag监控、消费者依赖与在线服务分离 | 刷新/warehouse/在线服务；不声称授权SLA |
| GCP BigQuery [P5][P6] | continuous SQL与异步事件处理 | 来源RLS/CLS不支持；目标/身份各有限制 | 服务账号/目标边界、隔离数据产品、业务动作合同 | slot/导出/serving/审计；匹配源与sink实测 |
| AWS Managed Flink [P7][P8] | 有状态流与AWS服务生态 | checkpoint状态与端到端sink不同 | connector版本、快照恢复、幂等动作与回放隔离 | 应用/状态/消息/在线库/冷备/值班；P99待测 |

分析湖仓、事件处理与在线授权不是同一产品层。比较同一source-state-sink和业务合同，不用一个exactly-once标签或平均流时延判断交易能力。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：A较低固定成本的共享信号架构，B较高固定成本的独立实时服务；N百万事件/月，假设计划内计算/运维已计入。真实在线账本、状态、保留、跨云、许可、AI与审计需另按scope quote。

`A = 2000 + volume × 12; B = 10000 + volume × 4`

| 百万事件/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 3,200 | 10,400 |
| 1,000 | 14,000 | 14,000 |
| 5,000 | 62,000 | 30,000 |

合成稳态预算交点: **1,000** million matched events/month. 1000百万事件/月只是预算线相交，不能换算为原生EPS吞吐、支付时限或自动决策阈值。

本轮没有运行流引擎、支付、模型或真实授权；仅验证公开架构材料、预算算术、封存和页面。P95/P99、重复与恢复观测均未测。


## 🛠️ 售前与生产落地 Checklist

- [ ] 同步授权与异步分析分别画边界和SLO
- [ ] 区分事件id、批次id与业务动作键
- [ ] 用原子账本/唯一性/结果查询处理业务重试
- [ ] 按实际source/sink/版本确认恢复保证
- [ ] 记录event/known/decision/action四类时间
- [ ] 回放隔离目标与权限，禁止重发业务动作
- [ ] 同scope故障/乱序/迟到/超时/未知回执测试
- [ ] 合成成本不冒充反欺诈效果或交易时延

### 每日能力突破雷达（已核验与未核验分开）

当前官方原文核验：Databricks12月18日foreachBatch文档补充Runtime18.2+ standard-mode Python隔离与启动/driver影响；GCP continuous SQL有多目标但仍有RLS/CLS与身份限制；AWS增强snapshot具有独立模式/版本条件。追踪实际架构影响，不声称今天全部新发布或已跑跨云对测。[P3][P5][P6][P7]

### Sources / 来源

- **[P1] [Fabric business/Fabric/Azure event delivery](https://learn.microsoft.com/en-us/fabric/real-time-hub/fabric-event-delivery-guarantees)** — The named event classes are at-least-once and unordered; CloudEvents source+id identifies duplicates. Scope is not every Eventstream source/sink or an external business transaction.; accessed 2026-12-23.
- **[P2] [Azure Stream Analytics delivery guarantees](https://learn.microsoft.com/en-us/stream-analytics-query/event-delivery-guarantees-azure-stream-analytics)** — Exactly-once processing differs from sink delivery. Specific Cosmos/SQL output conditions do not imply exactly-once calls to payment or notification services. Azure Stream Analytics is not Fabric Eventstream.; accessed 2026-12-23.
- **[P3] [Databricks foreachBatch](https://docs.databricks.com/aws/en/structured-streaming/foreach)** — At-least-once writes, batchId deduplication and end-to-end reasoning. Current Runtime18.2+ standard-mode Python isolation changes startup/resources; not continuous processing mode.; accessed 2026-12-23.
- **[P4] [Snowflake dynamic-table target lag](https://docs.snowflake.com/en/user-guide/dynamic-tables/target-lag)** — Target staleness is best-effort, not a refresh interval or guaranteed latency bound; minimum60s. DOWNSTREAM without consumers does not auto-refresh.; accessed 2026-12-23.
- **[P5] [BigQuery continuous-query introduction](https://docs.cloud.google.com/bigquery/docs/continuous-queries-introduction)** — Continuous SQL supports multiple sources/destinations and event-driven processing, not a universal payment transaction guarantee.; accessed 2026-12-23.
- **[P6] [Create BigQuery continuous queries](https://docs.cloud.google.com/bigquery/docs/continuous-queries)** — Source path does not support row/column-level security; Pub/Sub exports require service accounts. Specific source/destination regions and lifetimes apply.; accessed 2026-12-23.
- **[P7] [Managed Flink fault tolerance](https://docs.aws.amazon.com/managed-flink/latest/java/how-fault.html)** — Checkpoints/snapshots restore application state; configured snapshots support exactly-once processing during service updates/scaling. Enhanced snapshots have separate runtime/mode requirements.; accessed 2026-12-23.
- **[P8] [Flink1.20 source/sink fault guarantees](https://nightlies.apache.org/flink/flink-docs-release-1.20/docs/connectors/datastream/guarantees/)** — Version-pinned connector reference: end-to-end delivery needs participating sinks; transactional/idempotent sink requirements differ. Not a claim that1.20 is the latest release.; accessed 2026-12-23.

> 企业支付反欺诈信号/复核架构与假设预算；无个人风险评分、支付写入、模型benchmark或生产批准。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
