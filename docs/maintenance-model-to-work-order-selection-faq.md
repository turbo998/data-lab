# 设备预测性维保选型 FAQ：异常分数不是故障原因，模型评分与工单审批分开闭环

> [English](maintenance-model-to-work-order-selection-faq.en.md) · [H5](enterprise-data-ai-20261220/maintenance-model-to-work-order/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261220/maintenance-model-to-work-order/cards.zh-CN.html)
> 合成制造维保架构与资产预算；未训练设备故障模型或测量停机收益，不控制设备。 Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric**：Eventhouse/金层分析 + 可版本化 MLflow 批量评分 + 受控工单流程入围。不要新建 Fabric Anomaly Detector：12-01 起不可创建，2027-01-01 后事件停止。[M1][M2][M3]
- **Databricks**：已有特征工程与 ML 团队时入围；point-in-time training、MLflow 与 Model Serving 可串接，但模型质量/部署/实际 latency 独立验收。[M4][M5]
- **Snowflake / BigQuery**：数据已驻留、先做资产趋势/异常分析时入围；异常函数不是剩余寿命预测或根因保证，技术最小数据量不等于业务样本充足。[M6][M7]
- **AWS**：SiteWise 做资产/遥测上下文、SageMaker 做自有模型评分可入围；Lookout for Equipment 已于 2026-10-07 停止支持，旧概览中的引用不是当前可用性依据。[M8][M9][M10]
- **共同边界**：模型给出风险证据，维修计划由工单负责人确认；备件、停机窗口和现场安全流程不由 LLM 自行修改。

## 🎯 客户与架构师 Q&A

### Q1: 客户要的是异常检测，还是业务上可执行的维保？

异常检测指出信号偏离，维保需要设备资产身份、已知故障模式、维修记录、备件、班次和停机窗口。先建立“发现 -> 复核 -> 工单 -> 执行记录 -> 反馈标签”的业务闭环。模型输出不是故障原因或必须立刻停机的指令。

### Q2: Fabric 现在还能新建原生 Anomaly Detector 吗？

当前专门文档明确不可：2026-12-01 起不允许新建；2027-01-01 后事件停止，Eventhouse 数据不受影响。不要沿用旧总览/峰会宣传里的创建流程。可评估独立规则、MLflow 版本化模型与文档支持的 batch Spark scoring；这不是声称有相同原生实时 serving SLA。[M1][M2][M3]

### Q3: 为什么训练数据要按 point-in-time 构建？

如果用维修之后才生成的指标预测维修之前的故障，离线模型会看起来很准但生产无效。把 feature availability time、遥测时间、维修标签时间和资产键对齐，只使用当时已知特征。Databricks 的 point-in-time feature joins 不等于 Delta 文件历史 time travel。[M4]

### Q4: 没有足够故障标签，怎么启动 PoC？

先从资产健康趋势、经工程师确认的异常和工单优先级辅助开始，不假装预测具体故障时间。把缺失遥测、设备离线、维修后的正常重置与真实故障分开。用独立时间段与资产组评估误报、漏报、提前量和可操作性；不把技术最低行数当样本量论证。[M6][M7]

### Q5: 异常分数能作为自动停机条件吗？

不能直接。该研究仅设计分析与工单辅助，不改变现有设备安全控制。工单先绑定设备/来源时间/模型版本/证据，再由授权人员结合现场流程确认；业务系统执行并保留结果。高模型分数不能代替现场安全规则、操作资格或审批。

### Q6: 如何避免同一异常生成很多重复工单？

设计 asset + fault type + observation window 的业务幂等键、已有工单检查、状态机和人工撤销路径。模型重跑或消息重试不重复收费/重复创建工单。工单变更要在原 CMMS 服务验证有效状态和权限，不由分析表直接写入执行系统。

### Q7: 五平台怎么比较效果而不是功能清单？

用同设备/时间切分/标签、同特征可得时间、同告警预算和工单政策。比较误报/漏报、工程师接受率、有效提前量、feature freshness、评分端到端 P95 与总运维成本。维护结果由人记录后再进入评估，不能把告警条数当节省的停机小时。

### Q8: 成本拐点要包括哪些项？

资产数只是教学分母。真实成本取决于遥测频率、保留/重放、训练/重训、在线或批量评分、索引、网络、人工复核、误报工单和支持。SageMaker/Databricks endpoints、Fabric batch 和仓内 SQL functions 是不同部署模式，不用未经匹配的延迟/价格直接排名。[M2][M5][M6][M7][M9]

## 🧭 架构、决策树与时序

遥测与 CMMS 标签进入分析金层；特征按可得时间构建，模型版本化评分；输出只形成带证据的工单建议，执行回到原业务与现场控制流程。

```mermaid
flowchart TD
 A[维保业务闭环] --> B{已有数据/模型团队?}
 B -->|Microsoft 分析| F[Eventhouse + 版本化 batch 模型]
 B -->|Feature/ML 工程| D[Databricks PIT + Model Serving]
 B -->|仓内趋势分析| S[Snowflake / BigQuery anomaly functions]
 B -->|AWS 工业采集| W[SiteWise + 自有 SageMaker 模型]
 F --> X[排除退役 Anomaly Detector]
 W --> Y[排除已停止支持 Lookout]
 A --> P[统一误报 漏报 提前量 工单评估]
 P --> H[人审与原 CMMS 状态/权限控制]
```

```mermaid
flowchart LR
 T[设备遥测] --> B[铜银层 资产/时间/质量]
 C[CMMS 维修记录] --> B
 B --> F[Point-in-time 特征]
 F --> M[模型版本 训练/评分]
 M --> E[风险 + 证据 + 来源水位]
 E --> H[工单负责人复核]
 H --> W[原 CMMS 幂等与权限]
 W --> R[执行结果 标签反馈]
 R --> F
 P[资产范围 身份 模型审批 预算] --> M
 P --> H
 S[现场安全控制 独立于分析] -.不由模型更改.-> W
```

```mermaid
sequenceDiagram
 participant T as 资产遥测
 participant M as 版本化评分
 participant H as 工单审核员
 participant C as CMMS 业务服务
 T->>M: 资产 特征可得时间 来源水位
 M-->>H: 风险证据 模型版本 观察窗口
 H->>C: 已批准工单请求与幂等键
 C->>C: 权限 状态 现有工单检查
 C-->>H: 工单结果/拒绝原因
 C-->>M: 维修结果用于后续评估
 Note over H,C: 设备执行沿用现场安全流程；模型不直接下发指令
```

![维保闭环：资产数据、模型证据与工单业务控制分离](enterprise-data-ai-20261220/maintenance-model-to-work-order/architecture.zh-CN.svg)

**异常或预测不直接控制设备；维修、停机与备件操作必须经过原业务和现场安全流程。**

## 📊 平台与架构选型矩阵

| 平台/架构 | 适配路径 | 模型/业务/性能验收 | 开发运维成本 | TCO 与生命周期 |
| --- | --- | --- | --- | --- |
| Fabric [M1][M2][M3] | Eventhouse/Gold + MLflow batch + 受控工单 | 模型/feature freshness/工单人审；无本研究 cloud measurement | 规则与批评分明确；不是新建退役 detector | 训练/批任务/容量/审核；必须移除退役功能依赖 |
| Databricks [M4][M5] | PIT features + MLflow + Model Serving | 时间/资产独立验证、endpoint P95、误报与工单接受 | ML 工程复用；endpoint/特征/漂移 on-call | Training/serving/online features/网络/人工完整核价 |
| Snowflake [M6] | 仓内 anomaly function + CMMS 应用 | 模型技术限制不证明故障预测；业务标签单独测 | SQL 运维较少；重训与不可变模型 lifecycle | Warehouse training/scoring + 业务应用/支持 |
| GCP [M7] | BigQuery ML anomaly/supervised model + 工作流 | Anomaly 不等于 RUL/根因；同特征/标签验收 | SQL ML 与 workflow；model/API 前提不同 | Scans/slots/model/workflow/人工；无价格/速度排名 |
| AWS [M8][M9][M10] | SiteWise + 自有 SageMaker 模型 + 工单 | 采集/特征/endpoint/业务结果分别验收 | 边缘/云资产管理与模型运行 | Edge/storage/endpoint/支持；Lookout 已退役不入围 |

基础异常检测、监督故障预测和自动业务执行不是同一件事；统一数据与有效标签后再谈精度、提前量和成本。

## 🧪 业务规模、TCO 拐点与七卡报告

合成每月监测资产预算 A/B；资产数量不是任何平台的完整计费单位。遥测量、训练/重训、在线/batch、误报工单、网络和人审成本未纳入线性例子。

`A = 1000 + volume × 5; B = 4000 + volume × 2`

| 监测资产/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 200 | 2,000 | 4,400 |
| 1,000 | 6,000 | 6,000 |
| 5,000 | 26,000 | 14,000 |

假设路径成本交点: **1,000** assets/month. 只用于两条预算路径；不证明模型准确性、提前量或停机节省，批量与在线路径必须先匹配业务要求。

PoC 目标（非测量）：资产/时间独立切分、未来特征泄漏、维修状态、遥测缺失、重复工单、模型回滚；测误报/漏报/有效提前量、工单接受率与完整评分 P95，不宣称真实停机收益。


## 🛠️ 售前与生产落地 Checklist

- [ ] 明确资产/故障模式/维修标签与数据可得时间
- [ ] 排除 Fabric Anomaly Detector 与 AWS Lookout 等退役依赖
- [ ] PIT features 与独立资产/时间评估避免未来泄漏
- [ ] 缺遥测/离线/维修重置有独立处理，不当成正常低风险
- [ ] 模型版本、审批、回滚与漂移监测可审计
- [ ] 工单幂等、权限、状态与人审由原 CMMS 执行
- [ ] 现场设备安全控制与分析模型保持独立
- [ ] 成本包括遥测、训练、评分、误报、人审与支持

### 每日能力突破雷达（已核验与未核验分开）

本轮最重要的是生命周期校正而非宣传性新功能：Fabric detector 不可新建且将停事件；AWS Lookout 已在 10-07 停止支持，旧 SiteWise 概览仍有引用，不作为当前可用性凭据。[M1][M8][M10] Fabric 11-30 模型页支持 MLflow 版本管理，Databricks 12-14 Serving 页明确 custom-model endpoints；Snowflake/GCP anomaly functions 是当前可核验替代方向，但不是同质量/同 SLA 的无缝替换。[M2][M5][M6][M7]

### Sources / 来源

- **[M1] [Fabric Anomaly Detector retirement notice](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/anomaly-detection)** — Official notice: no new items from 2026-12-01; events stop after 2027-01-01; monitored Eventhouse data unaffected. Do not recommend new detector items.; accessed 2026-12-21.
- **[M2] [Fabric machine learning models](https://learn.microsoft.com/en-us/fabric/data-science/machine-learning-model)** — MLflow model versions, signatures, metrics and downstream batch Spark inference; registration is not a production-serving SLA.; accessed 2026-12-21.
- **[M3] [Fabric Activator](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/data-activator/activator-introduction)** — Event/condition rules, supported downstream workflows and rule testing; application approval and actuator safety remain separate.; accessed 2026-12-21.
- **[M4] [Databricks point-in-time features](https://docs.databricks.com/aws/en/machine-learning/feature-store/time-series)** — Feature values as of label time prevent future leakage; not equivalent to Delta time travel.; accessed 2026-12-21.
- **[M5] [Databricks Model Serving](https://docs.databricks.com/aws/en/machine-learning/model-serving/)** — Updated 2026-12-14; custom MLflow models, REST endpoints, scaling and monitoring; actual endpoint load tests required.; accessed 2026-12-21.
- **[M6] [Snowflake anomaly detection](https://docs.snowflake.com/en/user-guide/ml-functions/anomaly-detection)** — Time-series model function; technical minimum observations do not prove predictive maintenance quality; models immutable, new training needed.; accessed 2026-12-21.
- **[M7] [BigQuery anomaly detection](https://docs.cloud.google.com/bigquery/docs/anomaly-detection-overview)** — TimesFM/ARIMA and other anomaly functions; an outlier detector is not a failure-time or causal diagnosis model.; accessed 2026-12-21.
- **[M8] [AWS IoT SiteWise](https://docs.aws.amazon.com/iot-sitewise/latest/userguide/what-is-sitewise.html)** — Industrial asset/metric collection and edge/cloud data paths; overview's Lookout references require lifecycle rechecking.; accessed 2026-12-21.
- **[M9] [SageMaker real-time inference](https://docs.aws.amazon.com/sagemaker/latest/dg/realtime-endpoints.html)** — Managed model endpoints with autoscaling and monitoring; no reproduced model latency or quality.; accessed 2026-12-21.
- **[M10] [AWS services in full shutdown](https://docs.aws.amazon.com/general/latest/gr/full_shutdown_services.md)** — Live official list confirms Amazon Lookout for Equipment support ended 2026-10-07. Former product page redirects to AWS homepage; not an available new-solution recommendation.; accessed 2026-12-21.

> 制造与汽车业务维保架构研究；未控制设备、训练故障模型或认证现场安全/生产效果。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
