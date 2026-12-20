# 银行支付反欺诈选型 FAQ：在线风险服务与分析问数分离，超时和缺特征不能默认为安全

> [English](payment-fraud-online-decision-selection-faq.en.md) · [H5](enterprise-data-ai-20261220/payment-fraud-online-decision/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261220/payment-fraud-online-decision/cards.zh-CN.html)
> 合成银行风险架构与预算；未使用真实交易、训练反欺诈模型或执行支付/拦截。 Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Microsoft 路径**：Azure ML 在线模型与受控特征服务承担同步风险评分；Fabric/Eventhouse/Data Agent 负责异步分析与调查问数。不要让通用问数 agent 进入每笔支付的授权关键路径。[F1][F2][F3]
- **Databricks 路径**：现有 UC/ML 团队可用 Online Feature Store + Model/Feature Serving；区分 automatic lookup、外部 feature endpoint 与 direct Lakebase，不混称相同能力/价格。[F4][F5][F6]
- **Snowflake 路径**：评估 Postgres-backed online features 与自有模型/业务政策服务；不能只拿 warehouse refresh 当全部实时能力，也不能忽略 AWS/Azure/GCP/主权区域支持差异。[F7]
- **GCP / AWS 路径**：BigQuery/离线特征与独立 online serving，或 SageMaker online/offline stores + endpoint。在线“最新”不等于训练的 point-in-time 正确，更不等于当前交易上下文。[F8][F9][F10]
- **共同门禁**：最终支付操作由已批准、可审计的业务政策和交易系统控制；超时、缺特征、版本不符与证据冲突要走明确 fallback，不用生成式模型置信度自动批准。

## 🎯 客户与架构师 Q&A

### Q1: 反欺诈为何需要两条路径？

同步路径在交易期限内读取已批准特征、评分、应用业务政策并返回明确状态；异步路径汇聚历史、标签与调查证据。后者可用湖仓 BI/问数，但不能代替同步 SLA 或支付事务。队列写入成功也不表示风险已被处理，银行业务政策须由责任人批准。

### Q2: 超时或特征缺失可以按低风险通过吗？

不应默认。定义超时、未知、过期与版本不符的独立状态，按银行已批准政策进行复核、备用规则或其他业务处理；本研究不替客户生成放行/拒付政策。保存 fallback 原因和来源水位，不能返回成功形状的零风险或静默旧分数。

### Q3: 线上最新特征与训练特征是一回事吗？

在线 store 常服务每实体最新值；训练要使用标签时点已知且当时可得的特征。迟到事件、回填与维表修订可能让离线更“新”但产生泄漏。特征定义、事件时间、availability time、模型签名和版本必须对应，缺历史值保持未知，不用未来值填充。[F6][F8][F9]

### Q4: Databricks 三种 serving 路径怎么选？

模型在 Databricks Serving 时可用已记录的自动 feature lookup；模型或规则在平台外可用 Feature Serving endpoint；direct Lakebase 可服务低延迟数据库读，但有不支持的 feature 类型/名字与同步要求。不是三个路径可以互换。Lakebase CU 与 Fabric CU 不是同一成本/算力单位。[F4][F5]

### Q5: Snowflake 能做在线特征还是只能周期刷新？

当前官方提供 Postgres-backed Online Feature Store，与 warehouse query 路径不同。Offline refresh_freq 和 online target_lag 独立，批特征的有效延迟受两者影响；stream/real-time views 是其他模式。区域当前支持 AWS/Azure，GCP、部分主权/中国区域不支持。厂商典型 P50 不能当客户支付 P95/SLA。[F7]

### Q6: 交易事件如何进入分析而不重复副作用？

事件携带业务 transaction key、源位置与模型/政策版本；Cosmos change feed 的顺序按 partition key 保证，processor 为 at-least-once，不能假定全局顺序或自动幂等。Latest-version 模式不记录全部中间版本/删除。调查与标签管道需显式去重/重放契约，支付系统的幂等另行实现。[F2]

### Q7: 怎么比较质量而非每秒请求宣传？

用时间与实体独立的合法标签数据，比较误报、漏报、复核工作量、有效业务损失和校准；再测端到端 feature freshness、评分 P95/P99 与超时 fallback。不能把AUC/准确率、embedding 相似度或 agent 自述置信度当支付批准依据。不要输出或公开真实客户交易。

### Q8: 上线需要哪些审计与回滚证据？

每个结果保留特征/模型/政策版本、允许用途、来源水位、期限与 fallback 原因。用 shadow/canary 对照已批准基线，变更与回滚不擅自改业务政策。高影响决策、争议与复核由授权人员负责；个人数据与自动决策要经过隐私/合规评审。

### Q9: 成本分母应该是什么？

按同一合格评分请求、特征更新量、峰值、可用性、网络与复核政策，计算完整成本。下方千次风险评分/月只是合成预算；feature store、模型、同步、调查湖仓、业务服务与人工都需计入，不把低 endpoint 单价当总 TCO。

## 🧭 架构、决策树与时序

支付 OLTP 的同步风险服务独立于湖仓；异步事件更新历史/特征与调查数据。控制平面负责特征/模型/政策版本、用途、身份与明确降级。

```mermaid
flowchart TD
 A[银行反欺诈] --> B{是同步授权还是分析调查?}
 B -->|分析/调查| L[Fabric/Genie/Cortex/BigQuery/湖仓 BI]
 B -->|同步风险评分| P{已有 ML/特征平台?}
 P -->|Microsoft| M[Azure ML + 受控在线特征]
 P -->|Databricks| D[Online FS + Model/Feature Serving]
 P -->|Snowflake| S[Postgres-backed FS + 业务模型]
 P -->|GCP / AWS| G[Online FS + endpoint]
 M --> T[期限 freshness 版本 fallback验收]
 D --> T
 S --> T
 G --> T
 T --> H[已批准政策与原支付事务]
```

```mermaid
flowchart LR
 P[支付 OLTP 请求] --> F[在线特征]
 F --> M[模型评分]
 M --> R[已批准政策/fallback]
 R --> T[原支付事务 幂等]
 T --> E[异步交易事件]
 E --> H[湖仓历史/合法标签]
 H --> X[PIT 特征与模型训练]
 X --> F
 H --> A[调查 BI/Data Agent]
 C[身份 用途 模型/特征/政策版本] --> F
 C --> M
 C --> R
```

```mermaid
sequenceDiagram
 participant P as 支付业务服务
 participant F as 在线特征
 participant M as 版本化模型
 participant R as 已批准政策服务
 participant A as 异步调查
 P->>F: 请求上下文 版本 期限
 F-->>P: 特征 水位 或明确未知
 P->>M: 合法特征与模型签名
 M-->>R: 分数/未知/超时 + 证据
 R-->>P: 已批准政策结果或 fallback
 P-->>A: 幂等事件与决策版本
 Note over P,R: 生成式问数不执行支付；缺失/超时不能默认为低风险
```

![支付风险：同步决策与异步调查/学习双路径](enterprise-data-ai-20261220/payment-fraud-online-decision/architecture.zh-CN.svg)

**模型评分不是支付授权；超时/未知不填零风险，真实支付操作由已批准业务政策控制。**

## 📊 平台与架构选型矩阵

| 平台/架构 | 同步与分析职责 | 质量/时效/授权验收 | 开发运维成本 | TCO 与迁移 |
| --- | --- | --- | --- | --- |
| Microsoft [F1][F2][F3] | Azure ML/特征同步；Fabric调查分析 | Feature/version/deadline/fallback；Data Agent 不当授权endpoint | 在线服务 + 湖仓 两种运维 | Model compute/network/features/分析/复核；无本研究性能实测 |
| Databricks [F4][F5][F6] | Online FS + automatic/外部 feature/direct Lakebase | 每种路径支持/同步/PIT/模型签名分别验收 | ML复用；HA/replica/feature/deployment on-call | Lakebase CU、serving与pipeline；CU不能和Fabric互换 |
| Snowflake [F7] | Online Postgres-backed features + 模型/业务政策 | AWS/Azure区域；offline/online/stream时间语义不同 | 仓内训练+独立online layer；生命周期维护 | Store/sync/model/warehouse/网络/人审完整核价 |
| GCP [F8] | BigQuery离线 + Agent Platform online feature serving | 最新值与历史/PIT分开；deadline和身份验收 | BQ/online资源与模型/业务服务 | Queries/online nodes/models/network/review；不以BQ查询费代替 |
| AWS [F9][F10] | SageMaker online/offline features + endpoint | Latest/historical语义、更新水位、endpoint fallback | Managed features/model；业务政策自己维护 | Store写读/storage/endpoint/分析/人工与支持 |

比较的是同一个业务评分契约，不是把湖仓问数、仓内刷新和在线特征服务当同一延迟层。厂商典型延迟不作为独立实测。

## 🧪 业务规模、TCO 拐点与七卡报告

合成 A/B 风险实施路径，volume 为千次合法评分/月。不是平台报价；特征更新/同步、峰值、模型、调查存储、网络、可用性与人工复核未全部纳入。

`A = 1200 + volume × 4; B = 3600 + volume × 1`

| 千次合法评分/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 200 | 2,000 | 3,800 |
| 800 | 4,400 | 4,400 |
| 3,200 | 14,000 | 6,800 |

合成路径成本交点: **800** thousand scoring requests/month. 只反映预算；校准、期限、fallback与监管要求是独立门禁，不因低预算自动放行。

PoC 目标（非测量）：同合法样本/时间切分/feature availability，测试缺失、过期、超时、重复事件、版本不匹配与回滚；测端到端 P95/P99、复核负担及完整业务请求成本。


## 🛠️ 售前与生产落地 Checklist

- [ ] 分开同步风险与分析问数，不让生成式agent授权支付
- [ ] 定义未知/过期/超时/版本错误与已批准fallback
- [ ] PIT训练与在线特征定义/签名/水位对齐
- [ ] 核验各online-store路径、区域与HA支持
- [ ] 事件顺序/重放/去重与支付幂等分别设计
- [ ] 合法标签、用途与高影响决策由隐私/业务责任人审核
- [ ] Shadow/canary/回滚保留模型与政策审计版本
- [ ] TCO包含online features、模型、同步、调查、网络与复核

### 每日能力突破雷达（已核验与未核验分开）

本轮关注可落地在线层：Databricks 12-08 Online FS 文档说明 Lakebase Autoscaling、HA/CMK条件与多 serving 路径；Snowflake 当前 Postgres-backed online features 有 AWS/Azure 与 GCP/主权区域边界；GCP以BigQuery作为离线源、AWS将online latest与offline history分开。[F4][F5][F7][F8][F9] 这些是核验过的当前能力，不宣称本日发布、可比 P95 或模型效果。

### Sources / 来源

- **[F1] [Azure ML managed online endpoints](https://learn.microsoft.com/en-us/azure/machine-learning/concept-endpoints-online?view=azureml-api-2)** — Synchronous inference, authentication, deployments/rollouts, monitoring and compute/network cost; no measured payment SLA.; accessed 2026-12-21.
- **[F2] [Cosmos DB change feed](https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed)** — Asynchronous incremental consumers; ordering per partition key, not global; latest-version versus all-versions/deletes modes; processor at-least-once.; accessed 2026-12-21.
- **[F3] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Governed read-only conversational analytics, not a deterministic online payment authorization service.; accessed 2026-12-21.
- **[F4] [Databricks Online Feature Stores](https://docs.databricks.com/aws/en/machine-learning/feature-store/online-feature-store)** — Dec 8 docs; Lakebase Autoscaling-backed online feature serving; requirements, CMK/replica/HA conditions; Lakebase CU is not Fabric CU.; accessed 2026-12-21.
- **[F5] [Databricks online feature workflows](https://docs.databricks.com/aws/en/machine-learning/feature-store/online-workflows)** — Model automatic lookup, external Feature Serving and direct Lakebase access are distinct paths; synchronization and runtime support differ.; accessed 2026-12-21.
- **[F6] [Databricks point-in-time joins](https://docs.databricks.com/aws/en/machine-learning/feature-store/time-series)** — Training uses then-known feature values; missing historical values stay null, not future-filled.; accessed 2026-12-21.
- **[F7] [Snowflake online feature serving](https://docs.snowflake.com/en/developer-guide/snowflake-ml/feature-store/online-feature-store)** — Postgres-backed online features; offline refresh and online target lag separate; AWS/Azure available, GCP/public-sector/China restrictions; vendor latency claims not reproduced.; accessed 2026-12-21.
- **[F8] [BigQuery-backed Google Feature Store](https://docs.cloud.google.com/gemini-enterprise-agent-platform/machine-learning/featurestore/latest/overview)** — BigQuery offline data with separate online-serving resources/feature views; latest features do not by themselves prove temporal correctness or full latency.; accessed 2026-12-21.
- **[F9] [SageMaker Feature Store](https://docs.aws.amazon.com/sagemaker/latest/dg/feature-store.html)** — Online latest records, offline historical records, streaming/batch ingestion; names/metadata must exclude PII; not identical temporal behavior.; accessed 2026-12-21.
- **[F10] [SageMaker real-time inference](https://docs.aws.amazon.com/sagemaker/latest/dg/realtime-endpoints.html)** — Managed model endpoints with monitoring/autoscaling; no measured business-quality or payment deadline guarantee.; accessed 2026-12-21.

> 银行风险技术架构学习；无真实交易/模型测试/支付执行，不替客户制定风险政策或法律结论。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
