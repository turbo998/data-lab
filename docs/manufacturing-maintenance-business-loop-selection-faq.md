# 制造预测性维护选型 FAQ：先闭合工单证据，不把异常分数当故障概率或设备控制

> [English](manufacturing-maintenance-business-loop-selection-faq.en.md) · [H5](enterprise-data-ai-20261225/manufacturing-maintenance-business-loop/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261225/manufacturing-maintenance-business-loop/cards.zh-CN.html)
> 制造维护业务参考设计与合成运维预算；不读取真实设备、不训练故障模型、不下发控制命令，不声称停机减少或模型准确率。 Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **业务闭环从资产/工单/维修结果开始，不从一条异常曲线开始**：固定设备与维护模式、事件时间、工单状态、确认结果和模型/规则版本；缺标签时先做可解释运营规则与数据质量。
- **新Fabric方案不要创建正在退役的Anomaly Detector item**：官方12月1日起禁新建、1月1日后停止事件/删除items；Eventhouse数据不受影响。KQL函数是另一条路径，不能混称同一产品。[P1][P2]
- **Databricks评估PIT训练与独立在线特征/模型服务**：label-time as-of、防未来信息泄漏、online latest/historical lookup分别核；Delta Time Travel不替代这些合同。[P4][P5]
- **Snowflake/BigQuery异常检测适合分析候选，不是故障剩余寿命**：训练/目标范围、模型版本、status/null和业务标签另验。异常分数/概率不能直接当故障概率。[P6][P7]
- **AWS保留SiteWise/本云数据路径，但排除退役/新客受限组件**：Lookout for Equipment已结束支持，Model Monitor新客户不开放；旧概览中的集成链接不能当当前可用性。[P8–P10]

## 🎯 客户与架构师 Q&A

### Q1: 制造客户要预测性维护，售前先明确哪一个业务结果？

先确定是维修工单优先级、提前检查建议、备件计划，还是现有控制系统的安全处置。本文只研究数据到维护建议/工单审核，不替代安全系统或自动操控设备。把asset_id、运行工况类别、工单发起/完成、确认故障/未故障、检查结果、时间和版本列为业务事实；评估可解释规则是否已满足，而不是先承诺RUL或停机收益。

### Q2: 端到端Data+AI怎么闭环，不只做一个异常看板？

OT/业务采集进入原始事件与维护工单档案；银层统一资产/时间/状态与数据质量，金层产出维护指标与标签。规则/模型候选关联工单、文档证据和数据/模型版本，由维护负责人审核。CMMS/EAM在已有授权下记录工单/计划和实际结果，再反馈标签。控制命令仍属于权威现场控制和批准流程，分析/Agent不持有设备控制权。

### Q3: Fabric的退休通知会如何改变新方案和客户演示？

Anomaly Detector item当前已不能新建，官方说明1月1日后事件停止并删除items，Eventhouse表数据不因此删除。[P1] 因此新架构可评估Eventhouse/KQL规则或单独验证的模型路径，但不能把退役item继续写为生产候选。series_decompose_anomalies是KQL函数，返回flag/score/baseline，不等同item生命周期或故障概率。[P2] Operations Agent建议/动作仍按creator委托身份与具体业务审核；不能当现场安全控制。[P3]

### Q4: 训练与在线服务的时间版本，为什么不能只写“支持Time Travel”？

训练时只使用label时间之前可用的特征，避免未来维修结果或晚到信息泄漏进训练。[P4] DatabricksPIT feature join不是Delta Time Travel，online publication/latest值和exact historical lookup又不同。[P4][P5] 必须记录feature event/effective与recorded时间、lookup方法、截止、缺失、online freshness和模型版本；不要从训练as-of支持推定online store能做任意历史范围查询。Snowflake模型不可原地更新，BigQueryhistory/target分割与status/null也须按原生合同处理。[P6][P7]

### Q5: 怎样验证模型或异常候选有业务价值，而非用分数自动派工？

用时间切分、设备/工况分组和获准标签评估误报、漏报、提前量、负担与覆盖；标签延迟和缺失必须显示，不能把未确认故障当负样本。检查数据漂移、feature/模型版本、重复通知、工单已关闭/重新打开和计划更改。没有模型实验则保持准确率/提前量/收益未知；异常不证明故障、自动评分不授予工单或物理操作批准。

### Q6: 五平台怎么选，TCO何时值得引入完整ML平台？

已有Fabric/BI客户先评估可解释规则与Eventhouse；有工程/ML资产客户评估Databricks特征/模型；Snowflake/BigQuery客户先做已入仓运营分析，需在线低延迟再单独设计服务；AWS客户复用SiteWise与当前可用ML服务，但不要部署Lookout或假设Model Monitor对新客开放。[P1–P10] 成本含采集/存储/状态、标签/工单、feature/model、推理/监控、BI/审计/支持和恢复。A=3500+240N/B=13100+80N仅合成规则原生维护/共享ML支持预算，N站点，60是算术交点，不是故障模型或规模门槛。

## 🧭 架构、决策树与时序

设备/业务事件与维护工单共同进入规范资产和时间层；候选规则/模型记录feature与模型版本，维护负责人审核，权威CMMS/EAM执行获准工单并返回结果。现场设备控制不在分析路径。

```mermaid
flowchart TD
 A[制造维护业务需求] --> B[限定工单/计划建议; 不接设备控制]
 B --> C{获准故障/维修标签足够?}
 C -->|否| R[可解释规则+质量+工单证据]
 C -->|是| M[时间切分PIT训练与模型评估]
 R --> P{主要平台/已有资产?}
 M --> P
 P -->|Fabric| F[Eventhouse/KQL; 排除退役Detector]
 P -->|Databricks| D[PIT/online/模型版本分开]
 P -->|Snowflake/BigQuery| S[原生分析模型; 在线服务另核]
 P -->|AWS| W[SiteWise与当前可用ML; 排除旧服务]
 F --> V[候选/数据/模型/身份与重复工单审核]
 D --> V
 S --> V
 W --> V
 V --> H[维护负责人批准; CMMS/EAM反馈]
```

```mermaid
flowchart LR
 E[Equipment/business events] --> B[Bronze evidence]
 W[Work orders and observed outcomes] --> B
 B --> S[Silver assets time status quality]
 S --> L[Approved labels and PIT training]
 S --> F[Versioned online features]
 L --> M[Reviewed model version]
 F --> C[Candidate maintenance evidence]
 M --> C
 C --> H[Qualified maintenance review]
 H --> O[Authorized CMMS/EAM work order]
 O --> R[Observed outcome feedback]
 R --> L
 P[Identity versions model/rule audit] -.-> C
 X[Authoritative field controls] -.-> O
```

```mermaid
sequenceDiagram
 participant D as Data platform
 participant M as Rule/model service
 participant H as Maintenance reviewer
 participant W as CMMS/EAM
 D->>M: Versioned qualified features/asset scope
 M-->>D: Candidate with model/rule and evidence
 D->>H: Reviewable recommendation and uncertainty
 H->>W: Separately authorized work-order decision
 W-->>D: Actual status and confirmed outcome
 D->>D: Update qualified labels without future leakage
 Note over M,W: No direct equipment control; anomalies are not failure facts
```

![制造维护：数据到工单证据的五平台路径](enterprise-data-ai-20261225/manufacturing-maintenance-business-loop/architecture.zh-CN.svg)

**故障事实/标签、异常候选、维护工单与物理控制分别有权威；数据/模型时间版本和产品生命周期必须按具体路径核。**

## 📊 平台与架构选型矩阵

| 平台 | 适合客户/团队 | 数据+模型路径 | 时间/生命周期边界 | 业务验收 | TCO责任 |
| --- | --- | --- | --- | --- | --- |
| Fabric [P1–P3] | 已有Eventhouse/Power BI运营 | KQL规则或独立模型+工单证据 | Detector item退役；函数与Agent不同 | 标签/候选/重复工单/creator权/时效 | 事件/query/model/BI/CMMS/支持 |
| Databricks [P4][P5] | 工程/ML/UC团队 | PIT训练+online features+serving | 训练as-of/DeltaTT/latest/historical不同 | time split/feature freshness/模型版本/工单 | 工程/特征/模型/endpoint/标签/运维 |
| Snowflake [P6] | 已入仓运营与SQL团队 | ML anomaly+业务工单应用 | 模型不可原地更新；分析非在线控制 | 训练目标分割/labels/版本/时效 | warehouse/model/storage/BI/CMMS/支持 |
| BigQuery [P7] | Google运营分析团队 | AI anomaly+明确history/target | TimesFM版本/preview/status/null另核 | 历史分割/缺失/候选适用/人审 | query或slots/model/BI/工单支持 |
| AWS [P8–P10] | SiteWise/AWS数据应用 | 事件/资产湖仓+当前可用ML | Lookout已退役；Monitor新客受限 | 服务资格/feature/候选/恢复/工单 | 采集/storage/ML/监控/CMMS/运维 |

这不是故障预测准确率榜；原生分析算法、online features、工单业务和现场控制不是可互换能力。先核生命周期，后核PoC/TCO。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：N站点；规则原生维护A=3500+240N，共享ML支持B=13100+80N。只示意工程支持，不含全部平台/标签/推理账单，也不证明ML自动降低停机。

`A = 3500 + volume × 240; B = 13100 + volume × 80`

| 维护站点N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 5 | 4,700 | 13,500 |
| 60 | 17,900 | 17,900 |
| 200 | 51,500 | 29,100 |

合成维护预算交点: **60** maintenance sites. 60仅教学算术；不是预测模型规模/可靠性、工单或安全阈值。

未读取设备/工单数据、训练模型或执行云/现场控制。没有故障准确率、提前量、停机收益或真实P95，所有模型/业务效果保持未知。


## 🛠️ 售前与生产落地 Checklist

- [ ] 限定主流维护工单/计划业务，不接设备控制
- [ ] 固定asset/事件/工单键与时间/状态版本
- [ ] 确认故障/维修标签和缺失/延迟资格
- [ ] 时间切分与PIT训练防未来信息泄漏
- [ ] online latest/historical与训练as-of分别核
- [ ] 核产品retirement/new-customer/preview资格
- [ ] 候选分数不当故障概率或RUL
- [ ] 人审核工单与权威CMMS/EAM回执
- [ ] 记录重复/关闭/重开和结果反馈
- [ ] 补齐标签/特征/模型/监控/工单/恢复报价

### 每日能力突破雷达（已核验与未核验分开）

本次未核到12月25/26日新发布。今日复核到重要生命周期门禁：Fabric Detector12月1日起禁止新建、1月1日后事件停止；Lookout for Equipment10月7日已结束支持；Model Monitor新客户不开放。[P1][P9][P10] 这些是当前风险/迁移事项，不包装成今日能力提升；旧概览的集成描述不能覆盖明确生命周期通知。

### Sources / 来源

- **[P1] [Fabric anomaly detection lifecycle](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/anomaly-detection)** — Official page fetched: Anomaly Detector items cannot be created on/afterDecember1,2026; events stop afterJanuary1,2027 and items are then removed. Existing Eventhouse data is unaffected. Do not recommend new detector items.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P2] [KQL series_decompose_anomalies](https://learn.microsoft.com/en-us/kusto/query/series-decompose-anomalies-function)** — Official function page fetched: returns anomaly flags/scores/baselines. This KQL function is separate from retiring Fabric Anomaly Detector items, and scores are not equipment-failure probabilities.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P3] [Fabric operations agent actions](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/operations-agent-actions)** — Official page fetched this shift: configured recommendations/actions, creator-delegated identity and Investigator insights preview; not autonomous physical equipment control.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P4] [Databricks point-in-time feature joins](https://docs.databricks.com/aws/en/machine-learning/feature-store/time-series)** — Official page fetched: label-time feature joins/lookup windows, nulls and time-series keys; training PIT is distinct from Delta time travel and online-store lookup behavior.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P5] [Databricks Online Feature Stores](https://docs.databricks.com/aws/en/machine-learning/feature-store/online-feature-store)** — Official page fetched this shift: Lakebase-backed stores and feature publication; time-series-designated offline rows publish latest entity values. Exact historical lookup and training as-of are distinct.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P6] [Snowflake ML anomaly detection](https://docs.snowflake.com/en/user-guide/ml-functions/anomaly-detection)** — Official page fetched: timestamp/target data, training/inference split, immutable models and lifecycle limitations. Vendor examples are not measured maintenance outcomes here.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P7] [BigQuery AI.DETECT_ANOMALIES](https://cloud.google.com/bigquery/docs/reference/standard-sql/bigqueryml-syntax-ai-detect-anomalies)** — Official page fetched: historical/target split, TimesFM variants and status/null outputs; TimesFM3.0 preview is distinct. Anomaly probability is not an equipment failure-risk forecast.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P8] [AWS IoT SiteWise](https://docs.aws.amazon.com/iot-sitewise/latest/userguide/what-is-sitewise.html)** — Official page fetched: industrial data/asset/metric/monitoring infrastructure. Its older Lookout integration references require separate current lifecycle checks.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P9] [Amazon Lookout for Equipment lifecycle](https://aws.amazon.com/lookout-for-equipment/)** — Official search excerpt verified: support discontinuedOctober7,2026, console/resources no longer accessible after that date. Not a new deployment candidate.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P10] [SageMaker Model Monitor availability](https://docs.aws.amazon.com/sagemaker/latest/dg/model-monitor.html)** — Official page fetched: no longer open to new customers; existing use continues. Do not build a new architecture assuming new-customer availability.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> 制造维护业务参考，供运营/数据/ML/应用/身份负责人审核；保留现场权威控制与人的工单决定，不作设备操作或模型收益承诺。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
