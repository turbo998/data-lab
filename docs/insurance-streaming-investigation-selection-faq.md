# 保险理赔流式调查选型 FAQ：异常提示、调查证据和赔付决定必须分开

> [English](insurance-streaming-investigation-selection-faq.en.md) · [H5](enterprise-data-ai-20261225/insurance-streaming-investigation/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261225/insurance-streaming-investigation/cards.zh-CN.html)
> 保险业务参考架构与合成运维预算；不使用真实客户数据、不训练欺诈模型、不评定个人风险或自动拒赔，不声称检测准确率。 Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先交付可复核的调查线索，不自动拒赔**：流式异常、数据质量错误、业务违规和欺诈事实不同；案件证据、人工复核与权威赔付流程分别保存。
- **Fabric主栈用Eventstreams/Eventhouse做调查数据面**：Activator用于明确事件/规则通知；Operations Agent用于周期性监控与解释，文档规则查询为每5分钟，不能当支付同步决策；新方案不创建退役Anomaly Detector item。[I1–I4][I13]
- **已有Databricks工程/ML资产，用Lakeflow+独立特征/模型服务**：expectation的warn/drop/fail是数据质量处置，不是理赔欺诈标签；被drop的坏记录需保留可追踪隔离证据。[I5][I6]
- **Snowflake/Google/AWS按业务时效选择增量或流路径**：Streams/DT适合入仓调查；Dataflow/Flink适合事件状态处理，但watermark、checkpoint和exactly-once均不能替代案件完整或外部命令幂等。[I7–I12]
- **P95分层测，TCO含持续运行与调查人力**：事件到线索、线索到审阅、审阅到批准赔付是三个指标；不把某组件低延迟宣称总流程同样快。

## 🎯 客户与架构师 Q&A

### Q1: 保险客户说“实时反欺诈”，先问哪三个业务问题？

先确定是赔付前的同步风险规则、赔付后的异常调查，还是受监管的人工案件审核。再问可接受的事件到线索时效、缺数据/模型不可用时的业务策略，以及谁具有拒赔/付款权。本文仅设计调查协同，保留人类和权威业务流程的最终决定，不以相似关系或异常分数指控个人欺诈。

### Q2: 端到端架构怎样既能追踪事件又不污染赔付流程？

理赔/付款/服务事件进入保留原始证据的铜层或事件档案，银层统一claim_id、event_id、事件时间、金额/币种和更正；调查特征与金层指标保存版本。事件规则/模型候选输出线索，调查应用关联案件与文档证据并交人工复核。批准后由权威理赔系统独立执行受控命令，记录批准版本、幂等键和业务回执。不要将分析表更新直接当付款。

### Q3: Fabric Activator与Operations Agent哪个负责实时动作？

Activator处理指定对象上的事件条件并异步触发动作，不等待动作完成；stateless、聚合窗口与迟到容忍各有延迟。[I2] Operations Agent文档说每5分钟运行规则查询，并区分state持续满足与transition首次变化；Agent ID独立，但实际读取/动作使用creator委托权。[I3] Teams收件人批准不切换为收件人的数据权限，动作仍代表creator执行；Investigator insights是preview。[I4] 因此先用它们发调查线索/建议，而非推断平台原生支持毫秒级赔付批准。

### Q4: Databricks、Snowflake和Google/AWS各自的“可靠”承诺是什么？

Lakeflow expectation可保留、删除或阻断不合格数据；warn默认仍写入，触发型一条flow失败不阻断所有并行flow，不能把pipeline状态当全局质量门禁。[I5] Online Feature Store负责服务特征，不等同offline表已完整同步或模型准确。[I6] Snowflake Streams是offset，dynamic target lag尽力实现新鲜度，不是全体事件档案或SLA。[I7][I8] Dataflow exactly-once不保证无限迟到完整，也不自动覆盖外部调用；Flink checkpoint/snapshot保护状态，外部通知和赔付仍需独立幂等/业务批准。[I9–I12]

### Q5: PoC用什么样的案件集，如何避免只展示正确样例？

用合成的正常重复投递、合法金额更正、迟到材料、数据源中断、已结案再次通知、字段缺失、规则升级与模型不可用情形。检查event与claim去重、版本、迟到/更正路径、隔离记录、通知抑制和批准后的业务回执。若后续做模型评测，必须另建有授权标注的密封样本、明确误报/漏报分母；本轮没有模型结果，不填检测率、召回率或节省金额。

### Q6: 业务时效与TCO怎样比较，什么时候应选批而不是流？

日/小时级人工调查若满足业务时效可先选批量/增量，避免为“实时”全天运行复杂状态服务。需分钟级事件线索和已有事件团队时再验证流路径。比较峰值事件量、规则/窗口状态、source/sink、模型/特征、查询/BI、持续计算、告警审计、案件人力和恢复。A=4800+900N/B=12000+300N仅合成托管集成/自建流式适配维护预算，N为每月百万事件，12只是算术交点，不是反欺诈性能或规模阈值。

## 🧭 架构、决策树与时序

业务事件经原始档案/规范化后形成版本化调查线索；调查应用关联材料并交人工复核，最终理赔命令在权威系统执行。数据质量、异常提示、案件证据与金融决定分层。

```mermaid
flowchart TD
 A[保险异常业务需求] --> B{是赔付同步授权?}
 B -->|是| O[权威业务规则/审批服务; 不用调查Agent替代]
 B -->|否| C{日/小时调查足够?}
 C -->|是| D[批量/增量证据与人工案件]
 C -->|否| E[事件档案+流式规范化]
 E --> F{主要平台与团队?}
 F -->|Fabric| G[Eventhouse+明确Activator通知]
 F -->|Databricks| H[Lakeflow+独立特征/模型]
 F -->|Snowflake| S[入仓增量/目标lag评审]
 F -->|Google/AWS| K[Dataflow/Flink状态+分析证据]
 D --> V[去重/迟到/更正/权限/证据审核]
 G --> V
 H --> V
 S --> V
 K --> V
 V --> R[人工复核; 赔付仍在权威系统]
```

```mermaid
flowchart LR
 E[Claims payment and service events] --> B[Bronze event evidence]
 B --> S[Silver IDs time currency corrections]
 S --> F[Versioned features and rules]
 F --> L[Investigation leads not fraud verdicts]
 D[Authorized case documents] --> C[Case evidence application]
 L --> C
 C --> H[Qualified human review]
 H --> O[Separate authorized claims commands]
 P[Identity purpose policy model/rule versions audit] -.-> F
 P -.-> C
 I[Business idempotency and command receipts] -.-> O
```

```mermaid
sequenceDiagram
 participant E as Business events
 participant S as Stream/analytics path
 participant C as Investigation application
 participant H as Qualified reviewer
 participant O as Claims system
 E->>S: Identified event/correction with business time
 S->>S: Normalize and retain evidence/version
 S-->>C: Lead with rule/model and source scope
 C->>H: Case evidence and uncertainty
 H-->>C: Independent reviewed decision
 C->>O: Separately authorized idempotent business command
 O-->>C: Authoritative business receipt
 Note over S,O: Trigger/processing success is not a fraud finding or payment approval
```

![保险：事件线索到人工调查的五平台路径](enterprise-data-ai-20261225/insurance-streaming-investigation/architecture.zh-CN.svg)

**事件到线索、线索到审阅、批准到业务回执是不同SLA；exactly-once、checkpoint、Agent ID与人的批准不自动完成端到端授权和幂等。**

## 📊 平台与架构选型矩阵

| 平台 | 适用时效/团队 | 数据/线索路径 | 重要合同边界 | 性能与质量验收 | 成本责任 |
| --- | --- | --- | --- | --- | --- |
| Microsoft Fabric [I1–I4] | Fabric/BI主栈调查协同 | Eventstreams/Eventhouse+通知/Agent建议 | Agent周期查询/creator委托；trigger不等于完成 | 事件→线索→人审分别测；状态/转变测试 | 容量/事件/查询/AI/审计/案件人力 |
| Databricks [I5][I6] | 工程/ML资产与特征团队 | Lakeflow质量+特征/模型独立服务 | warn/drop/fail≠欺诈；并行flow门禁分开 | backfill/特征更新/模型/线索完整P95 | 流计算/feature/model/SQL/运维 |
| Snowflake [I7][I8] | 数据已入仓的批/增量调查 | Streams/DT+指标/案件应用 | offset非事件档案；lag非保证 | 源完整/实际lag/更正与案件延迟 | 采集/warehouse/refresh/AI/案件支持 |
| Google [I9][I10] | 已有Pub/Sub/Beam团队 | Dataflow窗口+BigQuery证据 | exactly-once不保证迟到完整/外部调用 | watermark/late/correction/sink/lineage | 持续worker/shuffle/query/model/支持 |
| AWS [I11][I12] | 已有事件/Flink团队 | Managed Flink+本云分析/案件 | checkpoint/snapshot与外部命令独立 | 状态恢复/版本/通知幂等/全链时效 | 流服务/state/storage/model/审计/支持 |

这是调查协同架构，不是五平台欺诈检测性能榜或自动拒赔方案。不同状态、存储、推理与业务批准边界必须单独验收。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：N每月百万事件；托管原生集成维护A=4800+900N，自建流式适配维护B=12000+300N。只示意工程支持，非全部云账单、模型成本或人力收益。

`A = 4800 + volume × 900; B = 12000 + volume × 300`

| 月度事件量（百万）N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 2 | 6,600 | 12,600 |
| 12 | 15,600 | 15,600 |
| 40 | 40,800 | 24,000 |

合成维护预算交点: **12** million monthly events. 12只是教学算术；不是流处理上限、模型检测效率、反欺诈收益或迁移建议。

未运行真实理赔事件、流服务、Agent或欺诈模型；本轮无准确率、误报/漏报分母、真实P95或财务收益，不得补零或编造。


## 🛠️ 售前与生产落地 Checklist

- [ ] 明确同步赔付与调查协同边界
- [ ] 固定event/claim键、时间、币种与更正版本
- [ ] 保留原始证据和被隔离的坏记录
- [ ] 定义迟到/重放/通知幂等与状态转变
- [ ] 区分质量规则、异常线索与欺诈事实
- [ ] 按各Agent/tool核creator/caller/业务权限
- [ ] 人工案件复核与权威赔付命令分离
- [ ] 记录批准版本和真实业务回执
- [ ] 分别测事件/线索/审阅/批准时效
- [ ] 补齐持续计算、模型/特征、审计和案件支持报价

### 每日能力突破雷达（已核验与未核验分开）

未核到12月25/26日新发布。现行Operations Agent合同明确每5分钟规则查询、creator委托执行与独立Agent ID；Investigator insights仍preview。[I3][I4] 现行Dataflow文档明确external side effects不自动exactly-once。[I10] 这些直接影响调查架构，不包装成今日检测性能突破。

### Sources / 来源

- **[I1] [Fabric Real-Time Intelligence](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/overview)** — Official page fetched: Eventstreams/Eventhouse/Real-Time Dashboards/Activator components and streaming business use cases. No measured claims-fraud detection or payment SLA inferred.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I2] [Fabric Activator](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/data-activator/activator-introduction)** — Official page fetched: event/object rule evaluation and asynchronous action triggers; streaming stateless versus aggregated/late-event paths differ. Trigger does not await action completion.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I3] [Fabric operations agents](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/operations-agent)** — Official page fetched: rule query every5minutes, state versus transition conditions, dedicated Agent ID but creator-delegated permissions. This is not a synchronous payment authorization path.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I4] [Operations agent actions](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/operations-agent-actions)** — Official page fetched: configured Teams/Fabric/Power Automate actions and Investigator insights preview; recipient approval executes with creator's delegated rights.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I5] [Lakeflow data-quality expectations](https://docs.databricks.com/aws/en/ldp/expectations)** — Official page fetched: warn retains invalid rows, drop removes rows, fail stops the update; one triggered flow failure does not stop all parallel flows. Quality constraints are not fraud truth.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I6] [Databricks Online Feature Stores](https://docs.databricks.com/aws/en/machine-learning/feature-store/online-feature-store)** — Official page fetched: online feature serving distinct from offline feature tables, publication/version/HA constraints and lookup semantics. No serving latency measured here.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I7] [Snowflake streams](https://docs.snowflake.com/en/user-guide/streams-intro)** — Official page fetched this shift: stream offsets and transactional consumption differ from an external event archive.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I8] [Snowflake dynamic table target lag](https://docs.snowflake.com/en/user-guide/dynamic-tables-target-lag)** — Official page fetched: best-effort staleness target, not refresh interval or payment authorization guarantee.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I9] [Google Dataflow streaming pipelines](https://cloud.google.com/dataflow/docs/concepts/streaming-pipelines)** — Official page fetched: event windows/watermarks/triggers and late arrivals; technical watermark does not prove all insurance sources arrived.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I10] [Dataflow exactly-once processing](https://cloud.google.com/dataflow/docs/concepts/exactly-once)** — Official page fetched: processing commitments, late-data completeness limits and external side effects not automatically exactly-once.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I11] [AWS Managed Service for Apache Flink](https://docs.aws.amazon.com/managed-flink/latest/java/what-is.html)** — Official page fetched: managed streaming application infrastructure and supported APIs. Application/source/sink semantics and business authority remain separate.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I12] [Managed Flink fault tolerance](https://docs.aws.amazon.com/managed-flink/latest/java/how-fault.html)** — Official page fetched: checkpoints, enhanced/legacy snapshots and restore requirements. Checkpoint success does not guarantee a single external investigation/notification/payment.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I13] [Fabric Anomaly Detector retirement](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/anomaly-detection)** — Official page fetched later this shift: new Anomaly Detector items blockedDecember1,2026; events stop afterJanuary1,2027. Eventhouse data/KQL functions are separate; no new retiring item recommended.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> 保险调查应用架构参考；须由业务/数据/模型风险/身份负责人审核，保留人的最终决定，不作自动拒赔或付款。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
