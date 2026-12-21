# 企业财务日报编排选型 FAQ：Retry、Repair与Backfill不是同一操作，调度成功也不保证业务只执行一次

> [English](finance-reporting-workflow-retry-contracts-selection-faq.en.md) · [H5](enterprise-data-ai-20261221/finance-reporting-workflow-retry-contracts/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261221/finance-reporting-workflow-retry-contracts/cards.zh-CN.html)
> 合成财务报表编排与预算；未创建调度器/workflow、启动或repair云job、修改任务图、过账或发送报表。 Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric**：已有Data Factory/BI团队可用pipeline依赖与activity重试，conditional retries仍Preview且不是所有活动/错误字段通用；重试前等待也影响业务deadline。[W1]
- **Databricks**：多task工程可用Lakeflow Jobs repair恢复部分任务，但采用当前settings/参数、需保留run/repair身份，不能把自动重跑当业务幂等。[W2]
- **Snowflake**：当前Task Graph object支持staged edits/committed graph版本，不必沿用所有变更都先停图的旧做法；图COMMIT不等于开始schedule或财务结果已批准。[W3]
- **GCP / AWS**：Workflows的poll/操作超时与retry政策，Step Functions的Standard/SyncExpress/AsyncExpress语义分别评审；native工作流保证不泛化成外部API/新execution只产生一次业务结果。[W4][W5][W6]
- **共同门禁**：按company/period/source snapshot/code/parameters/version定义run合同，分清读任务、可幂等写、外部副作用和有权批准；保留uncertain、终态与真实回执，不用“全部重跑”掩盖部分已成功。

## 🎯 客户与架构师 Q&A

### Q1: 财务日报为什么不该只有一串定时SQL？

跨ERP来源到达、质量控制、计算、证据冻结、业务批准与报表交付有不同责任。先固定company/period/as-of/source水位和release ID，再建立真实依赖，读写与发布分开。一个task绿色或模型建议不代表财务数据齐全/审批完成；本场景不修改总账，也不实际发送日报。

### Q2: Retry、repair与backfill怎么用业务语言区分？

Retry重试同一次操作的暂时失败；repair重跑某run中选定任务/依赖；backfill重算指定历史期间。它们应分别绑定原业务scope、源snapshot、代码/参数和输出版本。若重跑用latest源/新参数，必须声明新的restatement/release而非伪装原结果；已完成的外部交付/过账不能因分析重算而再触发。

### Q3: Fabric increasing delay和conditional retry能防重复吗？

退避主要降低上游瞬时故障负荷，不证明副作用安全。启用重试但不设条件时可在所有失败上retry，鉴权/规则错误不一定会自己恢复；conditional retry当前Preview且仅支持部分活动/错误字段。文档说明先等retry interval再评估条件，因此即使最终不retry也可能消耗deadline。需要绝对业务截止、状态查询和幂等输出，而非只调次数。[W1]

### Q4: Databricks repair是否保证用原代码从失败位置续跑？

不是。已终态任务可repair，即使同run其他任务还在运行；目标task仍running时必须先结束或确认取消完成。Repair按当前job/task设置和覆盖参数从task开头重跑，task图形状要保持与原run一致。它不自动使append/API幂等，部分输出可能已写入；保存repair ID、代码/源/参数manifest与控制数，不能把当前配置重跑当原snapshot复现。[W2]

### Q5: Snowflake Task Graph的atomic deployment指什么？

新graph object把graph-wide参数集中，修改先staged，COMMIT后新run使用新committed definition，运行中的run沿原committed version。COMMIT本身不start schedule，RESUME与SUSPEND管理后续调度。它原子发布的是任务定义，不把多个SQL/外部系统/报表发送变成同一业务事务；展示SHOW当前staged状态也不能冒充已部署定义。[W3]

### Q6: GCP/AWS的native execution保证应该怎样正确引用？

GCP connector按HTTP方法使用不同retry政策，LRO poll失败重试不同于重启远端job，operation与单请求timeout也不同；service account权限仍需配置。AWSStandard exactly-once以没有显式Retry等文档scope为前提，AsyncExpress是at-least-once，SyncExpress是at-most-once且durable history/integration能力不同。新execution、手工backfill、外部timeout与重发仍须业务身份/账本对账，不笼统承诺财务只处理一次。[W4][W5][W6]

### Q7: 怎样评估平台与完整TCO？

同来源数量、task/dependency、长等待/人工批准、历史重算、并发与绝对deadline，测partial output、lost receipt、cancel/poll、source/code版本切换和失败隔离。费用含orchestrator步骤/轮询/执行、下游compute、状态与证据保留、人工review。合成A共享数据pipeline与B独立跨ERP协调在300千次编排检查/月相交，不是生产SLA或最便宜云。

## 🧭 架构、决策树与时序

跨ERP来源与数据计算由版本化run合同编排，readiness与owner批准控制发布；retry/repair/backfill和外部副作用通过独立业务状态与回执协调。

```mermaid
flowchart TD
 A[跨ERP财务日报] --> B[输入/代码/参数/run身份/截止合同]
 B --> C{既有编排团队?}
 C -->|Fabric| F[Pipeline活动/conditional retry Preview]
 C -->|Databricks| D[Lakeflow多task repair/当前配置]
 C -->|Snowflake| S[Task Graph staged/committed definition]
 C -->|GCP| G[Workflows retry/LRO/SA]
 C -->|AWS| W[Standard vs Sync-AsyncExpress]
 F --> V[Partial/unknown/版本/副作用/批准验收]
 D --> V
 S --> V
 G --> V
 W --> V
 V --> H[可审计发布 不声称业务自动exactly-once]
```

```mermaid
flowchart LR
 E[ERP sources/control totals] --> M[Run manifest/period/snapshot/code]
 M --> O[Orchestrator dependencies]
 O --> R[Read/transform tasks]
 R --> W[Idempotent scoped outputs]
 W --> G[Readiness/owner approval]
 G --> P[Independent publish/delivery step]
 P --> L[Business receipt/uncertain ledger]
 F[Retry/repair/backfill policy] --> O
 F --> L
 A[Audit/cancel/terminal status/deadline] --> O
 A --> G
```

```mermaid
sequenceDiagram
 participant M as Run contract
 participant O as Orchestrator
 participant T as Task
 participant R as Readiness
 participant P as Publish
 M->>O: Scope/snapshot/code/params/deadline
 O->>T: Versioned task attempt
 T-->>O: Terminal/partial/unknown plus output IDs
 O->>O: Classify retry versus repair/backfill
 O-->>R: Complete controls/versioned outputs
 R->>P: Authorized release only
 P-->>R: Actual receipt or explicit uncertainty
 Note over O,P: Definition commit/retry isn't financial approval
```

![财务日报：run版本、依赖、重试与批准发布分离](enterprise-data-ai-20261221/finance-reporting-workflow-retry-contracts/architecture.zh-CN.svg)

**任务定义commit、调度重试和业务结果批准是不同状态；未知外部结果不能用新run全量重跑当作已恢复。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用客户 | Retry/版本边界 | 工程运维责任 | TCO/验收 |
| --- | --- | --- | --- | --- |
| Fabric [W1] | Data Factory/BI团队 | 条件retry Preview；等待先于条件 | 活动/错误分类/截止/业务输出幂等 | Pipeline/下游compute/等待/review |
| Databricks [W2] | 多task湖仓工程 | Repair从task开头/当前settings | Run-repair IDs/源代码参数/partial控制 | Jobs/cluster/重算/证据 |
| Snowflake [W3] | 仓内SQL任务链 | Graph staged/COMMIT非data事务/开始schedule | 定义版本/overlap/外部副作用/批准 | Warehouse/serverless/task/保留 |
| GCP [W4][W5] | Cloud Workflows/API团队 | Method retry/LRO poll/timeout不同 | SA/operation IDs/终态/副作用状态 | 步骤/轮询/下游jobs/状态 |
| AWS [W6] | Serverless工作流团队 | Standard/Sync-AsyncExpress保证范围不同 | Type/history/callback/run身份/重复处理 | State transitions或执行资源/下游 |

以相同业务依赖和恢复合同选型，不把一个引擎的execution标签推广到新execution、外部系统或财务最终性。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A共享data pipeline与B独立跨ERP编排协调，volume为千次workflow task/恢复检查/月，同等待、重算、批准与保留范围；非服务价或实测SLA。

`A = 1800 + volume × 16; B = 5400 + volume × 4`

| 千次编排检查/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 2,600 | 5,600 |
| 300 | 6,600 | 6,600 |
| 1,200 | 21,000 | 10,200 |

合成编排路径交点: **300** thousand workflow checks/month. 含orchestration/轮询/下游compute/状态/review，不证明业务只执行一次或自动恢复成功。

PoC目标非真实运行：任务部分写、终态/取消、lost receipt、源/代码/参数切换、并行修复、长等待deadline、重算与发布副作用隔离。


## 🛠️ 售前与生产落地 Checklist

- [ ] Run合同固定company/period/snapshot/code/params
- [ ] 区分read/幂等write/外部副作用与批准
- [ ] Retry/repair/backfill各自输出版本与身份明确
- [ ] 鉴权/数据错误不盲退避重试，遵守绝对截止
- [ ] 查询operation终态与partial/unknown后再决定重发
- [ ] Repair采用当前配置时不伪称原版本复现
- [ ] 任务定义COMMIT/RESUME与业务发布分别审批
- [ ] 发布/交付保留真实回执与uncertain，不由重算自动重发

### 每日能力突破雷达（已核验与未核验分开）

当班核验近期能力：12-10 Lakeflow repair文档支持同run其他task仍运行时修复已终态task，并明确重跑当前settings/非自动幂等；Snowflake当前有first-class Task Graph staged/COMMIT，不能沿用所有改动先suspend的旧概括；Fabricconditional retries仍Preview。不声称本日launch或真实月结运行。[W1][W2][W3]

### Sources / 来源

- **[W1] [Fabric activity retries](https://learn.microsoft.com/en-us/fabric/data-factory/activity-retries)** — Most activities support retries/backoff; conditional retry Preview, selected activity/error fields. Wait occurs before condition evaluation.; accessed 2026-12-22.
- **[W2] [Lakeflow Jobs repairs](https://docs.databricks.com/aws/en/jobs/repair-job-failures)** — Dec10: repair terminal tasks while other tasks run, current settings/parameters, original graph shape, repair IDs. Tasks aren't automatically idempotent.; accessed 2026-12-22.
- **[W3] [Snowflake task graph object](https://docs.snowflake.com/en/user-guide/task-graph-object)** — First-class graph settings/staged edits/committed versions; COMMIT doesn't start scheduling, SUSPEND stops new scheduling. Definition atomicity isn't external business transaction atomicity.; accessed 2026-12-22.
- **[W4] [Google Workflows retry steps](https://docs.cloud.google.com/workflows/docs/reference/syntax/retrying)** — Idempotent/non-idempotent policies differ; policy selection doesn't manufacture an external operation's business idempotency.; accessed 2026-12-22.
- **[W5] [Google Workflows connectors](https://docs.cloud.google.com/workflows/docs/connectors)** — Service-account permissions, method-based retries and LRO polling/operation timeouts differ; polling attempts are billable steps.; accessed 2026-12-22.
- **[W6] [AWS Step Functions workflow types](https://docs.aws.amazon.com/step-functions/latest/dg/choosing-workflow-type.html)** — Standard exactly-once except configuredRetry; asynchronousExpress at-least-once, synchronousExpress at-most-once. Types/duration/integration/history/billing differ.; accessed 2026-12-22.

> 企业财务报表编排设计；预算/流程合成，没有新建调度器、云workflow、run/repair、总账过账或通知发送。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
