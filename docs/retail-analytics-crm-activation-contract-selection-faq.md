# 零售 CRM 激活选型 FAQ：湖仓里算出客群，为什么不能直接把问数答案写回业务系统？

> [English](retail-analytics-crm-activation-contract-selection-faq.en.md) · [H5](enterprise-data-ai-20261222/retail-analytics-crm-activation-contract/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261222/retail-analytics-crm-activation-contract/cards.zh-CN.html)
> 零售数据到CRM的受控激活架构与合成预算；无客户数据、受众生成、CRM写入、flow/连接授权、邮件/Teams或营销发送。 Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **分析结果不是执行授权**：Gold客群/服务标签只是候选，写回前还需用途、最新资格/同意范围、目标对象/字段、身份、变更版本与批准。
- **选A合格低代码outbound workflow**：目标操作/身份/回执与保护能满足；选B受控API写入网关**：需要更细的并发/幂等/审阅/对账，团队能承担完整运维。两者都不允许LLM直连管理员写权限。
- **连接器要看方向与动作**：Lakeflow、Openflow此处的Salesforce connector用于入湖；Fabric Copy与AppFlow有明确destination能力，不能从“连得上Salesforce”推导都可写。[P2–P6]
- **Upsert不是完整业务幂等**：External ID匹配之外，还要处理重复输入、旧revision、部分失败、并发与回读；清空字段、移出客群与删除记录更不是同一个动作。
- **触发与成功分阶段**：Activator规则满足、writer接收、逐记录应用、业务处理和回读对账分别留证，不把一条flow成功当全部目标状态已正确。
- **五平台能力分工明确**：分析/共享/入湖、触发与目标写入是不同组件；跨组件不能自动继承权限、用途批准或无环双向同步。

## 🎯 客户与架构师 Q&A

### Q1: 为什么分析师能看客群，却不一定能写CRM？

读取经营指标与更改CRM有不同权限和业务责任。候选标签必须有批准用途/受众/地域、目标字段owner和最新资格/同意证据；排队后资格变化也须按合同重新核，不只用昨天的Gold快照。Fabric Data Agent本身是只读分析组件，接上writer不使答案自动成为执行授权。[P7] 研究只讨论受控业务服务/标签同步，不执行客户营销、联系人修改或任何消息发送，也不推断个人敏感属性。

### Q2: “支持Salesforce connector”为什么不说明能反向同步？

每个connector有source/destination与操作范围。Lakeflow此页是Salesforce→Databricks入湖；Openflow Bulk API也是Salesforce→Snowflake复制；Datastream此页定义Salesforce source，并非目标写入。[P3–P5] Fabric Copy明确支持Salesforce Insert/Upsert，AppFlow明确支持source和destination，但还须符合目标对象/API/认证/网络与组织批准。[P2][P6] 不由单一ingestion页宣称整个平台没有任何writeback，也不把Snowflake Data Cloud双向zero-copy集成混成任意CRM对象双写。

### Q3: External ID upsert可以防止所有重复、旧任务与反馈环吗？

不能仅凭一个选项保证业务级幂等。Fabric该destination要求配置Salesforce External ID field，输入不能为NULL；还需验证真实键匹配、输入去重、目标范围、旧revision不能覆盖新状态、并发和重试。[P2] 为每次获准变更关联candidate/policy/intent版本与逐记录结果，回读对账后才声明该范围已完成。目标更改再被入湖时，按字段权威/变更来源与版本处理，避免把自己的写入再次当新业务指令循环同步。不把双向连接等同自动无环合并。

### Q4: NULL、退出客群、撤回资格和delete应该怎么映射？

它们需要不同的批准操作，不能默认都删除CRM联系人。Fabric Ignore null values选中时update/upsert保留目标值，未选中时可把目标写NULL；插入又有对应默认/NULL行为。[P2] 因而空值不天然等于清空，Gold里没出现也不自动证明记录应删。由业务/隐私owner定义失效、字段撤回、资格撤回、记录处置与未知状态；目标不支持所需动作时停止/补合格路径，不静默保留旧资格或扩大权限。这里不提供绕过同意或保护的做法。

### Q5: Activator或flow显示成功，为什么还要回读？

规则触发只证明检测与启动了配置的动作，不证明CRM接受全部记录、业务校验完成或最新状态一致。[P1] 接收、逐记录成功/失败、异步业务处理、回读与对账分阶段保存；按目标原生API处理部分失败和限额，在批准预算内重试，不无界重放或把失败当成功空值。候选/规则发布要先dry-run、影响范围审阅和明确停止条件。没有source-to-destination测量时，不能拿厂商检测延迟当全链路激活SLA。

### Q6: 五个平台该怎样组成闭环，而不是把Agent升级为万能写入者？

Fabric可由Gold/获准触发→独立Copy/Power Automate或API writer；Databricks由UC/Gold候选→另选获准outbound组件；Snowflake区分Openflow入湖、Data Cloud共享集成与目标业务API；GCP由BigQuery产品与source同步之外再设计批准的outbound；AWS AppFlow按明确destination操作整合，仍保留业务gate。[P1–P7] 作者、运行身份、目标连接和最终受众独立审批。托管reverse-ETL候选也须核官方方向、动作、删除/NULL/回执/保护与许可；本轮某候选文档要求登录，未核细节，不借搜索或接口绕过访问要求。

### Q7: TCO与PoC怎样比较才公平？

N百万同scope获准目标变更/月，固定对象/字段、资格检查、部分失败/回读、保护/地域和恢复SLO；合成A合格低代码=1200+9000N、B受控API网关=4200+3000N，在0.5百万变更/月相交。它不是厂商行量/API报价。若Insert/Upsert路径不满足必需删除/撤回合同，先补齐合格能力并重算，不能拿缺功能的便宜路线入选。计源查询/候选、触发/连接、目标API额度、队列/重试、写入/回读、审阅/日志、恢复与值班。PoC只在获准合成/沙箱覆盖资格变化、重复键/NULL、旧任务、部分失败、反馈环与停止/回滚；本轮均未执行，不给成功率或业务提升。

## 🧭 架构、决策树与时序

获准Gold候选经用途/资格与变更计划审批，由独立最小权限writer执行；逐记录回执与目标回读形成闭环，不让分析或触发状态直接批准业务副作用。

```mermaid
flowchart TD
 A[零售分析到CRM服务标签] --> B[批准用途/对象/字段/资格/地域与身份]
 B --> C[生成版本化候选diff与影响范围]
 C --> D{低代码destination支持全部必需动作?}
 D -->|是| E[获准workflow加独立业务gate]
 D -->|需细控制/另选能力| F[受控API writer或合格替代]
 E --> G[审阅变更并限定队列/重试预算]
 F --> G
 G --> H{当前资格/版本/目标范围仍合格?}
 H -->|否| I[显式停止/受限; 不扩大权限]
 H -->|是| J[执行获准操作并收逐记录结果]
 J --> K[目标回读/对账/反馈环控制]
 K --> L[Owner验收范围内完成或显式失败]
```

```mermaid
flowchart LR
 G[Approved Gold candidate revision] --> P[Purpose eligibility and field-ownership gate]
 P --> D[Versioned change plan and dry run]
 D --> A[Authorized review and bounded queue]
 A --> W[Least-privilege destination writer]
 W --> C[Qualified CRM object/field operation]
 C --> R[Per-record status and readback]
 R --> V[Reconciliation and explicit partial/failure state]
 V --> L[Approved operational evidence]
 C --> I[Independent governed ingestion back to analytics]
 I --> G
 F[Field authority revision and loop prevention] --> I
```

```mermaid
sequenceDiagram
 participant O as Business owner
 participant G as Activation gate
 participant W as Qualified writer
 participant C as CRM destination
 O->>G: Approved purpose fields scope and candidate revision
 G->>G: Validate current eligibility keys version impact
 G->>W: Authorized bounded intent
 W->>C: Supported operation under least privilege
 C-->>W: Record-level outcomes or explicit errors
 W->>C: Authorized readback/reconciliation
 C-->>G: Observed target state and unresolved records
 G-->>O: Qualified completed scope or explicit partial/failure
 Note over O,C: No customer data, profiles, CRM calls, credentials or messages used
```

![零售CRM闭环：候选到获准目标状态](enterprise-data-ai-20261222/retail-analytics-crm-activation-contract/architecture.zh-CN.svg)

**客群结果不是执行授权；ingestion不等于writeback；upsert不等于完整幂等；规则触发不等于目标业务完成。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用画像 | 方向/操作合同 | 业务/权限边界 | TCO/PoC重点 |
| --- | --- | --- | --- | --- |
| Fabric [P1][P2][P7] | Gold/Activator与合格destination workflow | 触发、只读Agent与Salesforce Copy Insert/Upsert不同 | External ID/NULL、候选/运行身份/用途与目标gate | 查询/触发/API/回读/审阅/失败恢复；不发送消息 |
| Databricks [P3] | UC/Gold产品加获准outbound集成 | 所述Lakeflow connector是入湖，不证明writeback | 独立目标API/字段权威/资格与回执合同 | pipeline/候选/连接/网关/审阅/ops；专用outbound细核 |
| Snowflake [P4] | 仓内产品与匹配Salesforce集成 | Bulk API connector入湖；Data Cloud双向共享是另一路 | 对象/字段/动作与范围不能从zero-copy名称推导 | warehouse/同步/共享或API/回读/治理；无普遍双写承诺 |
| GCP [P5] | BigQuery产品加批准的目标写入路径 | Datastream Salesforce是source/API摄取，不是反向动作证明 | 官方索引核对，目标API/身份/资格/回执另验 | 查询/编排/目标调用/失败与ops；不假设原生互换 |
| AWS AppFlow [P6] | 匹配Salesforce source/destination与AWS流程 | 两方向明确支持，具体操作/对象/API与网络需核 | 双向不等于字段权威、无环、资格或幂等自动完成 | flow/API/队列/回读/许可/监控/恢复与值班 |

比较可交付的受控激活链路，不把入湖、数据共享、触发、目标写操作与业务同意当同一权限。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月；N百万同scope获准目标变更，固定全部必需动作、资格/回读/保护/恢复。A低代码workflow，B受控API网关；能力缺口必须补齐后重算，不指品牌费率。

`A = 1200 + volume × 9000; B = 4200 + volume × 3000`

| 百万合格目标变更/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 0.1 | 2,100 | 4,500 |
| 1 | 10,200 | 7,200 |
| 5 | 46,200 | 19,200 |

合成激活实施预算交点: **0.5** million matched approved target changes/month. 0.5百万/月只对应预算线；不是目标API配额、写入吞吐或营销效果拐点。

未使用客户资料、创建目标连接/授权、执行upsert/delete/flow、发送邮件/Teams或跑营销；无实测写入/资格/回读成功率、时延或业务提升。GCP为官方检索内容核对。


## 🛠️ 售前与生产落地 Checklist

- [ ] 批准用途/受众/对象/字段/地域与运行身份
- [ ] 区分ingestion、sharing、trigger和destination操作
- [ ] 当前资格在执行前按合同核，不只看旧候选
- [ ] External ID/重复/NULL/旧revision与并发有明确行为
- [ ] 移出客群/撤回/清空/delete分别审批映射
- [ ] 接收/逐记录/业务处理/回读与部分失败分开
- [ ] 字段权威与反馈环、重试预算/停止/恢复经过PoC
- [ ] TCO含目标额度、回读/审阅、日志、失败与值班

### 每日能力突破雷达（已核验与未核验分开）

当前Fabric Salesforce Copy文档明确Insert/Upsert及Ignore null values语义，不能把复制成功当所有撤回/删除能力。[P2] Snowflake Openflow页同时区分Bulk API入湖与Data Cloud双向zero-copy集成；AWS AppFlow页明确source和destination均支持Salesforce。[P4][P6] Activator部分business-event动作仍有Preview范围。[P1] 本轮无激活或通知执行。

### Sources / 来源

- **[P1] [Fabric Activator detection and actions](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/data-activator/activator-introduction)** — Rules can trigger qualified workflows/actions; a detection trigger is not itself proof of CRM destination authorization, per-record success or marketing permission. No rules/notifications were activated.; accessed 2026-12-23.
- **[P2] [Fabric Salesforce copy source and destination](https://learn.microsoft.com/en-us/fabric/data-factory/connector-salesforce-copy-activity)** — This specific connector supports destination Insert/Upsert, with non-null configured External ID and explicit ignore-null behavior. This is separate from mirroring/ingestion-only connectors and from generic delete/segment-removal semantics.; accessed 2026-12-23.
- **[P3] [Lakeflow Salesforce ingestion](https://docs.databricks.com/aws/en/ingestion/lakeflow-connect/salesforce-concepts)** — The described connector ingests Salesforce into Databricks. It does not by itself establish reverse-ETL writeback, nor prove that the entire platform lacks other approved outbound options.; accessed 2026-12-23.
- **[P4] [Openflow Salesforce Bulk API direction](https://docs.snowflake.com/en/user-guide/data-integration/openflow/connectors/salesforce-bulk-api/about)** — This connector replicates Salesforce to Snowflake. The page separately describes Salesforce Data Cloud zero-copy bidirectional integration; do not conflate that distinct data-sharing contract with arbitrary Sales Cloud object mutations.; accessed 2026-12-23.
- **[P5] [Datastream Salesforce source](https://docs.cloud.google.com/datastream/docs/sources-salesforce)** — Official indexed excerpts describe Salesforce as a source with REST/Bulk APIs and configured polling. Direct retrieval failed; this evidence does not establish an outbound CRM write interface or its current project limits.; accessed 2026-12-23.
- **[P6] [Amazon AppFlow Salesforce source and destination](https://docs.aws.amazon.com/appflow/latest/userguide/salesforce.html)** — Source and destination are both documented, with account/API/authentication/network/operation requirements. Bidirectionality is connector-specific, not automatic field ownership or loop-safe two-way synchronization.; accessed 2026-12-23.
- **[P7] [Fabric Data Agent read-only scope](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Analytical Data Agent connections are read-only. Composing its outputs with a writer requires a separate authorized workflow and business gate, not permission inherited from a natural-language answer.; accessed 2026-12-23.

> 企业零售受控CRM激活架构；无客户画像推断、营销发送、目标写入、隐私/法律批准或模型benchmark。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
