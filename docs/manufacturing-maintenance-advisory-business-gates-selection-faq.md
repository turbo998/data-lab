# 制造业维护分析选型 FAQ：发现异常，为什么不等于预测故障，更不能自动批准维修工单？

> [English](manufacturing-maintenance-advisory-business-gates-selection-faq.en.md) · [H5](enterprise-data-ai-20261222/manufacturing-maintenance-advisory-business-gates/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261222/manufacturing-maintenance-advisory-business-gates/cards.zh-CN.html)
> 制造运营数据与维护建议业务架构；只做公开资料/合成预算，不接设备、不下发控制、不提供检修操作、不改安全告警、不建真实工单或模型。 Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **异常、故障预测、工单批准、设备操作分开**：模型偏离基线只是待核线索，不是故障概率、根因结论、维修授权或安全控制。
- **先选A合格原生/规则提示加业务复核**：只需异常筛查、标签不足或团队小；选B经验证定制模型**：有可信故障真值/完整观察窗口且能维护训练/部署。若必须预测故障，未达标的异常路线不能按低价入选。
- **现行生命周期优先于旧教程**：Fabric Anomaly Detector item已不能新建，2027-01-01之后停止事件；Eventhouse数据与独立KQL函数不是一并退役。[P1][P2]
- **AWS不是继续新建Lookout for Equipment**：官方公告的停止支持日已过；SiteWise已有原生多变量异常路径，SageMaker是另一类定制推理组件，不可把旧产品迁移等同业务模型已验证。[P7–P9]
- **Data quality anomaly不等于设备异常**：Databricks表commit freshness/completeness不证明event-time新鲜或资产正常；源质量闸门和业务模型要分开。[P3][P4]
- **闭环先落业务证据，不直连设备动作**：数据/模型版本→候选建议→有权限owner复核→获准业务流程→结果/标签回流，全程与既有安全系统和正式操作规程保持边界。

## 🎯 客户与架构师 Q&A

### Q1: 看到异常分数，为什么不能说设备即将故障？

异常检测回答当前观测是否偏离训练/历史预期；故障预测还须定义故障事件、预测提前量、可用特征、观察窗和真值。KQL返回flag/score/baseline，Snowflake检测超出预测区间的点，BigQuery anomaly_probability描述模型偏离，不天然是未来故障概率。[P2][P5][P6] 工况改变、停产日程、采集延迟或缺失都可能改变观测分布。此处只讨论维护建议和经营分析，不根据分数推导具体设备操作、替代原有安全告警或提供检修步骤。

### Q2: 选择原生异常服务还是自建模型，先问什么？

先问业务只要可解释的候选筛查，还是必须经过验证的故障预测/提前量。标签不足时可先用合格原生/规则异常与领域owner复核，积累有证据的业务结果；不能把未发生或还没观察完整的窗口直接标成正常。定制模型要确保预测时特征确实已知，别把后续维修结论或关闭工单信息泄漏到输入。按资产族/时间拆分验证，并审阅误报负担、漏报风险与业务适用范围。没有这些证据，换成更大模型或实时endpoint也不自动升级为预测性维护。

### Q3: Fabric旧文章仍有Create按钮，为何当前方案不能照抄？

本轮直接阅读的页首明确：2026-12-01起不能新建Anomaly Detector items；2027-01-01之后异常事件停止，随后项目删除，监控的Eventhouse数据不受影响。[P1] 因而不能把下方遗留创建教程当新方案可用性。独立KQL series_decompose_anomalies仍有Fabric适用文档，可作为另行验证的分析路径，不继承已退役item的托管监控/事件/动作合同。[P2] 另选合格当前组件时，重新核查询/调度、权限、结果持久化、运维与业务复核；不把整个Eventhouse或所有异常分析写成退役。

### Q4: Databricks的anomaly detection绿灯，能证明传感数据和设备都正常吗？

不能。当前Data Quality Monitoring anomaly detection主要检查表commit freshness与写入行量completeness，不是设备故障模型；该页还明确当前版本不支持event-time freshness，percent-null/slicing有各自Beta范围。[P3] 表刚更新也可能装入迟到旧事件，整体行量正常也可能漏一个关键资产。维护输入要按asset、event/arrival time、缺失/重复、工况与适用范围设独立质量闸门。Model Serving可部署经训练模型，但托管REST endpoint不证明标签正确、模型有效或整条工单链路达到SLO。[P4]

### Q5: Snowflake、BigQuery和AWS有哪些不能混成一项的能力？

Snowflake SQL异常模型是独立schema对象，训练后不可原地更新，也无该class实例复制/原生版本管理；训练/输入/发布指针与恢复证据要显式设计。[P5] BigQuery ML函数的异常概率/区间不等于维修成功率；本轮官方索引已核，但全文/当前区域配额未能直取，不宣称云可用性已验。[P6] AWS官方过渡公告说明Lookout for Equipment已到2026-10-07停止支持节点，不能新方案照用；SiteWise原生多变量异常已有GA公告，SageMaker Batch Transform/其他inference则是不同的定制部署选择。[P7–P9] 均须重验资产/地域/支持/数据与运营合同，不拿旧厂商例子当客户性能。

### Q6: 怎样接工单系统，才算业务闭环而不是危险的自动化捷径？

输出带asset ID、数据窗口/质量、模型/规则版本、适用范围与证据引用的候选建议。由有权限的业务owner在独立系统复核并批准合格工单/排程，后续处理遵循已有正式流程；模型、Data Agent和报表不获取设备控制权限，也不改变现有安全保护。建议接收、人工处置、获准工单状态与最终结果分阶段留证，重复候选按业务键/版本管理，失效或缺失数据显式待审。结果与标签回流要保留观察成熟度/来源，不把关闭工单直接当故障已证实。本文没有执行任何工单写入或物理动作。

### Q7: TCO与PoC该如何防止漂亮曲线掩盖能力缺口？

N同合同监测单元/月；合成A原生/规则提示加复核=1500+12N，B定制模型建议加复核=7500+4N，在750单元相交，不是设备采样率、服务报价、故障减少率或必然规模阈值。仅在两条路线都满足同一建议质量/数据新鲜/复核/SLO时可比较；若必须预测故障而A只会异常检测，先判不合格，不用低成本替代目标。计采集/查询、特征/训练/推理、数据质量、标签复核、生命周期迁移、结果持久化、值班与业务队列。获准离线PoC先验标签泄漏、缺失/迟到、工况变化、资产族外泛化与误报工作量；没有实测不填precision/recall、提前量、停机收益或P95。

## 🧭 架构、决策树与时序

只读资产运营数据经质量与可用时点闸门，进入现行合格异常/模型分析；候选建议带版本/证据进入独立业务owner复核，获准业务结果与成熟标签回流，不连接设备控制或替代安全系统。

```mermaid
flowchart TD
 A[制造运营维护建议] --> B[定义异常筛查或故障预测业务合同]
 B --> C[核资产范围/数据时点/质量/现行服务支持]
 C --> D{数据与所需标签/观察窗口合格?}
 D -->|否| E[显式待审/先补数据证据]
 D -->|是| F{合格原生/规则提示满足目标?}
 F -->|是| G[原生/规则分析加业务复核]
 F -->|否且有验证条件| H[定制训练/部署并独立验证]
 G --> I[版本化候选与证据]
 H --> I
 I --> J[有权限owner复核获准业务流程]
 J --> K[结果/标签与观察成熟度回流]
 K --> L[监测适用性变化与重新验收]
 Note[不接设备控制或替代安全保护] -.-> J
```

```mermaid
flowchart LR
 S[Approved asset operations records] --> Q[Quality event/arrival time and scope gate]
 Q --> H[Governed history and as-known features]
 H --> M[Currently supported qualified analytics/model]
 M --> A[Versioned advisory and evidence]
 A --> R[Independent authorized business review]
 R --> W[Approved business workflow under existing procedures]
 W --> O[Observed outcomes and mature labels]
 O --> H
 L[Lifecycle ownership model and policy revisions] --> M
 L --> R
 B[No device control or safety-system replacement] -.-> W
```

```mermaid
sequenceDiagram
 participant D as Data owner
 participant M as Advisory analytics
 participant O as Business owner
 participant W as Approved workflow
 D->>M: Qualified as-known records and versions
 M->>M: Check scope quality and current model applicability
 M-->>O: Candidate advisory and evidence, not action authority
 O->>O: Review under existing approved procedures
 O->>W: Only authorized qualified business intent
 W-->>O: Observed workflow outcome or explicit unresolved state
 O-->>D: Outcome provenance and mature label review
 Note over D,W: No device commands, maintenance procedures or real work orders executed
```

![维护分析闭环：数据到经复核的业务建议](enterprise-data-ai-20261222/manufacturing-maintenance-advisory-business-gates/architecture.zh-CN.svg)

**异常分数不是故障概率；托管推理不是业务验证；建议不是工单/设备操作批准；既有安全系统与正式操作流程不由本架构取代。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用画像 | 现行分析组件 | 不可省的边界 | TCO/PoC重点 |
| --- | --- | --- | --- | --- |
| Fabric [P1][P2] | Eventhouse数据与合格KQL/其他分析 | 独立KQL函数另行验证；不新建退役item | 数据未退役不等于旧托管事件合同仍可新用 | 调度/结果/质量/支持迁移/权限/业务复核 |
| Databricks [P3][P4] | 治理湖仓特征与定制模型团队 | DQ质量闸门与MLflow/Serving分工 | commit freshness不是event-time或资产健康 | 标签/特征时点/推理/漂移/运维/复核 |
| Snowflake [P5] | SQL时序异常与仓内数据团队 | ML异常class加独立业务闭环 | 不可原地更新/原生版本或复制；不等于故障概率 | 训练/版本指针/恢复/仓成本与业务适用性 |
| BigQuery [P6] | SQL时序异常与GCP分析 | ML.DETECT_ANOMALIES等合格路径 | 异常概率不是故障预测；区域/配额未在云上验 | SQL/训练/数据质量/模型与业务复核 |
| AWS [P7–P9] | SiteWise资产数据或定制模型团队 | 合格SiteWise原生异常或SageMaker推理 | Lookout旧产品已过停止支持日；两类替代须重验 | 资产/频率/模型/结果/支持范围与业务队列 |

按可交付的建议业务合同比较，不把异常类型、托管模型、工单执行与设备安全当同一能力。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月；N同合同监测单元，固定数据/建议质量、复核、保护与SLO。A原生/规则提示，B定制模型建议；两者均含复核，先满足目标再比较，不是厂商费率。

`A = 1500 + volume × 12; B = 7500 + volume × 4`

| 同合同监测单元/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 2,700 | 7,900 |
| 750 | 10,500 | 10,500 |
| 3,000 | 37,500 | 19,500 |

合成维护建议实施预算交点: **750** matched-scope monitored units/month. 750单元仅为预算交点；不代表设备故障率、预测能力、采样频率或停机收益。

未接设备/传感数据、训练模型、部署endpoint、开启监控通知、写工单或发控制；无precision/recall、故障提前量、停机收益、物理安全认证或云延迟实测。GCP限官方索引证据。


## 🛠️ 售前与生产落地 Checklist

- [ ] 区分异常筛查、故障预测、工单批准和设备操作
- [ ] 核现行服务/组件生命周期而非只看旧教程
- [ ] asset范围、event/arrival time与质量可验证
- [ ] 标签真值/观察成熟度/可用时点无未来泄漏
- [ ] 模型/规则版本、输入/发布与恢复证据明确
- [ ] 误报工作量、漏报风险与适用性由owner验收
- [ ] 业务复核和已有正式流程独立于Agent/模型
- [ ] 不接设备控制、不替代安全系统或提供检修步骤

### 每日能力突破雷达（已核验与未核验分开）

当前Fabric页首新增/现行退役门禁与下方旧创建教程冲突时，应以页首为准：12月1日起不能新建item，1月1日之后停事件，Eventhouse数据不受影响。[P1] AWS官方过渡文已明确Lookout停止支持及SiteWise原生异常替代，不能复用旧产品名选型。[P7][P8] Databricks当前DQ anomaly不支持event freshness，不把表绿灯当资产事件新鲜。[P3]

### Sources / 来源

- **[P1] [Fabric Real-Time Intelligence Anomaly Detector retirement notice](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/anomaly-detection)** — The top retirement notice overrides old creation instructions below it: no new Anomaly Detector items on/after December 1, 2026; events stop after January 1, 2027, followed by item deletion. Monitored Eventhouse data is not affected. This is not a retirement of all Fabric/KQL analytics.; accessed 2026-12-23.
- **[P2] [KQL series_decompose_anomalies in Fabric](https://learn.microsoft.com/en-us/kusto/query/series-decompose-anomalies-function?view=microsoft-fabric)** — A separate supported KQL function returns anomaly flags, scores and baseline for numerical series. Its score is not a calibrated probability of asset failure or business action authorization. No queries were run.; accessed 2026-12-23.
- **[P3] [Databricks data quality anomaly detection](https://docs.databricks.com/aws/en/data-governance/unity-catalog/data-quality-monitoring/anomaly-detection)** — Current table monitoring checks commit freshness and completeness, not equipment failures. Event-time freshness is not supported in the current version; percent-null and slicing capabilities have Beta scope. Table health is not proof every sensor event is timely.; accessed 2026-12-23.
- **[P4] [Databricks Model Serving](https://docs.databricks.com/aws/en/machine-learning/model-serving/)** — Hosts customer models packaged with MLflow as REST endpoints, with serving/feature/monitoring options. Hosting availability does not validate maintenance labels, domain performance or end-to-end business SLOs.; accessed 2026-12-23.
- **[P5] [Snowflake ML anomaly detection](https://docs.snowflake.com/en/user-guide/ml-functions/anomaly-detection)** — Time-series outlier detection with timestamp/target and optional exogenous/label data. Trained model objects are immutable, without native model versioning or instance replication; new training and explicit deployment/recovery evidence are needed. No vendor example timing was adopted as measurement.; accessed 2026-12-23.
- **[P6] [BigQuery ML.DETECT_ANOMALIES](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/bigqueryml-syntax-detect-anomalies)** — Official indexed documentation describes ARIMA_PLUS time-series anomaly_probability, bounds and is_anomaly. Those describe deviations from the model, not an equipment-failure forecast. Direct retrieval failed; current region/launch-stage/quotas were not verified and no model was invoked.; accessed 2026-12-23.
- **[P7] [AWS Lookout for Equipment transition notice](https://aws.amazon.com/blogs/machine-learning/preserve-access-and-explore-alternatives-for-amazon-lookout-for-equipment/)** — Official post updated October 2025 states new-customer access ended October 7, 2025 and service discontinuation October 7, 2026. Recommends considering SiteWise native anomaly detection or qualified partners. Current old product URL redirects and English guide is 404; not a new-deployment candidate.; accessed 2026-12-23.
- **[P8] [AWS IoT SiteWise native anomaly detection](https://aws.amazon.com/blogs/industries/simplifying-industrial-equipment-monitoring-with-native-anomaly-detection-in-aws-iot-sitewise/)** — Official July 2025 GA announcement describes managed multivariate anomaly training/inference, optional labels, configurable monitoring and result/API/dashboard integration. It is not evidence of this customer's failure prediction, achieved downtime reduction or approved work orders; current regional/contract requirements still need validation.; accessed 2026-12-23.
- **[P9] [SageMaker AI inference options](https://docs.aws.amazon.com/sagemaker/latest/dg/model-deploy-feature-matrix.html)** — Batch transform is an offline inference option; real-time, asynchronous and serverless have different support matrices. Do not infer universal networking/monitoring/scale behavior or new-customer availability of every add-on from the base inference table. No endpoints were created.; accessed 2026-12-23.

> 制造运营维护建议/数据架构，不含物理操作、设备控制、故障预测实测、工单执行或模型benchmark。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
