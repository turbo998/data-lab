# 电商模型输入选型 FAQ：离线Point-in-Time、线上Latest与Exact-Time查询不是同一种特征可用性

> [English](retail-feature-availability-online-offline-selection-faq.en.md) · [H5](enterprise-data-ai-20261221/retail-feature-availability-online-offline/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261221/retail-feature-availability-online-offline/cards.zh-CN.html)
> 合成模型输入/Feature Store架构与离线时间合同演示；无真实会员/交易、模型训练/评分、cloud lookup、store/endpoint创建或特征发布。 Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先定时间与版本**：业务event time、实际prediction路径available time、offline可query时间和online publish水位不同。历史训练不能倒灌迟到修订，也不能用今天online latest还原昨天请求。
- **Fabric组合**：OneLake可做受治理offline特征/训练工作流；若组合独立Azure ML feature retrieval/online服务，要单独设计identity、spec/model版本与materialization，不把它当Fabric原生一键能力或否认其他新路径。[F1][F2]
- **Databricks**：classic timeseries/PIT与当前Lakebase online publication分开。Online有latest快照与特殊exact-time历史键路径，后者不是通用as-of/time-range lookup；publish mode和实际水位仍需验。[F3][F4]
- **Snowflake**：当前Postgres online service与hybrid-table路径不同，offline refresh、online sync、stream/request计算及服务运行费分开；不能拿旧Hybrid教程或vendor p50当新场景已测承诺。[F5]
- **GCP / AWS**：Vertex latest/null策略与source/serving配置相关，Optimized serving已公告sunset；SageMaker online latest-event与offline history不同，write_time又不保证已可query。[F6][F7][F8][F9]
- **共同门禁**：固定entity/tenant、feature-view与model版本、字段语义、缺失/imputation、权限、服务水位和实际lookup证据；低读取延迟不等于特征新鲜或模型更准。

## 🎯 客户与架构师 Q&A

### Q1: 电商推荐或异常订单人工复核需要什么模型输入合同？

先定义获准的用户/会话/商品实体键、用途、观测时间、窗口与特征版本，再区分历史行为特征、当前请求context和未来已知日历等类型。不能把退款/结算等后来才知道的结果塞进原请求输入。缺失、明确零值、未知与过期要有版本化策略，训练与serving使用同一含义；实际业务动作和模型效果仍要独立批准，本轮不做个人风险判断。

### Q2: Point-in-Time为何不只是event_at<=prediction_at？

如果旧事件在prediction后才被处理/修订，只按event time仍可能把当时没看到的信息带入训练。Available time应指该prediction路径当时真正可用，而非随意拿source commit或文件write时间代替；offline/online各有水位。历史重建还需版本、键与实际serving policy，最好保留获准的真实lookup回执。我们的双时间参考只检查输入metadata，不证明source真实、transform未看future label或online确实serve了该值。

### Q3: Fabric与Azure ML组合要在哪些边界做额外工程？

Fabric提供OneLake数据准备、notebook训练/MLflow与scoring等工作流，不代表本轮组合中的独立online feature service已自动建好。Azure ML retrieval spec描述注册feature sets/版本并随model artifact打包，training/PIT与online lookup各有执行和权限要求。Entity/tenant映射、物化/同步、region、online身份、缺失策略与成本都需单独验证，不用offline Gold表存在推断online endpoint已就绪。[F1][F2]

### Q4: Databricks不是说online只能latest吗？

当前guide更细：带timeseries designation的离线表通常publish每entity最新值；另一个不按timeseries处理、以字符串时间等作为普通key的路径可保留历史用于exact-match。这不是自动ASOF或时间范围查询。Training PIT需要正确timeseries/timestamp lookup，不等于Delta table time travel；Lakebase publish的TRIGGERED/CONTINUOUS/SNAPSHOT与实际sync状态也不能混用，不以snapshot old latest冒充历史请求输入。[F3][F4]

### Q5: Snowflake与GCP哪些旧教程容易误导新选型？

Snowflake当前Postgres online服务支持的stream/real-time/REST等不等于hybrid-table路径，store type/region/权限和持续运行billing需明确；offline refresh与online target lag是两个过程。GCP Optimized serving已deprecated并计划2027-02-17sunset，新方案核对Bigtable/Vector Search的适用分工。Google latest-null政策只有指定dense+Bigtable+scheduled sync配置才包括最新null，其他配置可能取最近非null历史值；这与本地严格unknown策略不同，必须绑定training/serving同一policy。[F5][F6][F7]

### Q6: SageMaker有offline history，是否就能直接还原任意历史请求？

Online保留latest event-time record而offline保留历史，EventTime仍是客户提供字段。Offline api_invocation_time、S3 write_time与最终queryable时间不同，Iceberg还涉及异步commit且不保证按write_time可见。要区分到达/处理/服务可用、删除与版本，并按支持的snapshot/查询合同取证；有历史不等于知道当次model真正取了什么，更不证明feature本身正确。[F8][F9]

### Q7: 本地演示怎样帮助排除几类常见误读？

[封存输入与结果](enterprise-data-ai-20261221/retail-feature-availability-online-offline/feature-evidence.json)的同tenant/entity/v1预测只选当时event/available均合格的purchases值3，排除晚到修订9、future事件和其他tenant/version；refunds零值、pending未知与unobserved缺失分开。它采用单feature-view版本、UTC秒精度与严格unknown不回退规则；不模拟各云默认行为、不做认证/TTL/完整泄漏审计，也不训练模型。Tenant键匹配不是生产身份鉴权。

### Q8: 什么规模才值得独立online store，如何算完整TCO？

低频batch/经营报表可先评offline材料与批量scoring；在线请求才需同entity/feature/model/policy与freshness合同下测试lookup、source→serve延迟、cold/warm、缺失/过期、同步失败与恢复。合成A仓内输入协调与B专用online治理在500千次检查/月相交仅为预算假设，native online compute/同步/存储/查询、featuregroup/endpoint与运维另需quote；不以该交点或厂商latency推断模型收益。

## 🧭 架构、决策树与时序

训练as-of重建与线上feature lookup共享版本/语义但不是同一种时间查询；source、feature计算、可用/发布与prediction各有证据水位。

```mermaid
flowchart TD
 A[电商模型输入合同] --> B[Entity/tenant/version/event/available/policy]
 B --> C{消费类型?}
 C -->|历史training/batch| H[可审计PIT/labels窗口]
 C -->|在线prediction| O[Online lookup/publish/实际回执]
 H --> V[同特征含义/权限/缺失与版本]
 O --> V
 V --> F[Fabric+独立服务组合]
 V --> D[DB PIT与Lakebase publish模式]
 V --> S[Snowflake Postgres/Hybrid路径]
 V --> G[Vertex source/Bigtable/null policy]
 V --> W[SageMaker event/history/visibility]
 F --> R[Owner批准PoC与完整TCO]
 D --> R
 S --> R
 G --> R
 W --> R
```

```mermaid
flowchart LR
 E[Approved OLTP/events] --> T[Typed entity/tenant/time contracts]
 T --> F[Versioned feature computation]
 F --> H[Offline historical features]
 H --> J[As-of training dataset]
 L[Labels with separate availability] --> J
 H --> P[Online publish/materialization]
 C[Approved request context] --> O[Online lookup]
 P --> O
 O --> M[Model input/actual values receipt]
 V[Feature/model/null-policy versions] --> J
 V --> M
 W[Event/available/queryable/publish watermarks] --> J
 W --> M
 M --> R[Independent prediction/business review]
```

```mermaid
sequenceDiagram
 participant E as Source events
 participant F as Features
 participant H as Historical lookup
 participant O as Online store
 participant M as Model request
 E->>F: Event time plus actual availability
 F->>H: Versioned historical observations
 H->>H: Apply declared prediction cutoff/policy
 F->>O: Approved publish with actual sync evidence
 M->>O: Entity/version/request context
 O-->>M: Actual feature values/policy/watermark
 Note over H,M: Rebuilt as-of data isn't proof of actual served values
```

![电商模型输入：event、available、offline与online水位](enterprise-data-ai-20261221/retail-feature-availability-online-offline/architecture.zh-CN.svg)

**Historical PIT、online latest、exact-time key与actual served features不同；低fetch latency不能证明新鲜度、当时可用或模型准确率。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用客户 | 时间/在线边界 | 工程运维责任 | TCO/待验项 |
| --- | --- | --- | --- | --- |
| Fabric组合 [F1][F2] | OneLake/独立ML服务 | Offline工作流与独立online服务不同 | Retrieval spec/model版本/身份/物化 | Compute/query/online/sync/治理 |
| Databricks [F3][F4] | UC/Lakebase/模型服务 | PIT/latest/exact key/publish modes不同 | Timeseries/schema/CDF/sync/lookup回执 | Lakebase/serving/刷新/storage |
| Snowflake [F5] | 仓内feature pipelines | Postgres服务与Hybrid、offline/online不同 | Store type/region/role/groups/null策略 | 持续运行/同步/stream/query/ops |
| GCP [F6][F7] | BQ/Vertex特征数据 | Registered history/direct latest/null policy不同 | Bigtable/退役路径/source/region/sync | Online资源/BigQuery/同步/迁移 |
| AWS [F8][F9] | SageMaker feature groups | Latest EventTime/history/write/queryable不同 | Keys/时钟/删除/可见snapshot/实际lookup | Online读写/offline/S3/query/治理 |

不将任意vendor的PIT、online或低latency标签当同一种查询/可用性/缺失政策；明确组件组合而非无根据宣称能力缺席。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A仓内feature输入协调与B专用online治理，volume千次同feature/entity/version检查/月，同权限/freshness/null与审查合同。实际服务费率/性能未测，不是模型训练或预测收益预算。

`A = 5000 + volume × 33; B = 19000 + volume × 5`

| 千次模型输入检查/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 8,300 | 19,500 |
| 500 | 21,500 | 21,500 |
| 2,000 | 71,000 | 29,000 |

合成特征协调交点: **500** thousand matched feature checks/month. 500千次仅治理预算交点；需要实际lookup/sync/retention/compute与支持性证据，不承诺模型质量。

同feature definition、entity/tenant、model/version/policy、prediction与可用时钟，核验PIT/online actual值、null/stale/missing、late correction、同步失败与恢复；本轮仅离线metadata一致性。


## 🛠️ 售前与生产落地 Checklist

- [ ] 区分event/available/queryable/publish/prediction时间
- [ ] 特征/实体/tenant/model与null policy版本绑定
- [ ] Training/labels窗口不使用后知信息
- [ ] Latest、exact-time与ASOF lookup明确分开
- [ ] Unknown/missing/zero/stale不静默互换或回退
- [ ] 核验实际store type/region/role/生命周期
- [ ] 保留model实际输入和lookup回执，而非只重建表
- [ ] Native latency/feature正确性/模型效果分别验收

### 每日能力突破雷达（已核验与未核验分开）

当前能力核验：DB online guide明确historical exact-key不等ASOF；Snowflake已有Postgres online服务而非仅Hybrid；Google Optimized serving将于2027-02-17sunset，且null policy取决具体配置；SageMaker write_time不保证queryable顺序。不是本日launch或云模型benchmark。[F4][F5][F7][F9]

### Sources / 来源

- **[F1] [Fabric Data Science workflows](https://learn.microsoft.com/en-us/fabric/data-science/data-science-overview)** — Governed OneLake preparation/training/scoring workflows; this study's separate online lookup/feature-store composition isn't asserted as a native Fabric feature-store product.; accessed 2026-12-22.
- **[F2] [Azure ML feature retrieval specification](https://learn.microsoft.com/en-us/azure/machine-learning/feature-retrieval-concepts?view=azureml-api-2)** — Separate service with versioned feature dependencies, point-in-time retrieval and model-artifact packaging; not interchangeable with Fabric Lakehouse tables.; accessed 2026-12-22.
- **[F3] [Databricks point-in-time joins](https://learn.microsoft.com/en-us/azure/databricks/machine-learning/feature-store/time-series)** — Timeseries designation and timestamp lookup differ from plain exact keys and Delta time travel. Interpret alongside current online-store guide.; accessed 2026-12-22.
- **[F4] [Current Databricks online stores](https://learn.microsoft.com/en-us/azure/databricks/machine-learning/feature-store/online-feature-store)** — Lakebase Autoscaling, publish modes/keys/CDF; latest publication versus historical exact-string-key lookup isn't general online as-of querying.; accessed 2026-12-22.
- **[F5] [Snowflake online feature serving](https://docs.snowflake.com/en/developer-guide/snowflake-ml/feature-store/online-feature-store)** — Current Postgres online service versus hybrid-table path; offline refresh and online sync differ, continuous billing and regional scope matter. Vendor latency claims not reproduced.; accessed 2026-12-22.
- **[F6] [Vertex Feature Store BigQuery source preparation](https://docs.cloud.google.com/gemini-enterprise-agent-platform/machine-learning/featurestore/latest/prepare-data-source)** — Registered time-series versus direct latest-only inputs, region/schema/sync requirements; no extra offline import doesn't mean no online materialization.; accessed 2026-12-22.
- **[F7] [Feature Store serving types and null policy](https://docs.cloud.google.com/gemini-enterprise-agent-platform/machine-learning/featurestore/latest/online-serving-types)** — Bigtable versus deprecated Optimized serving; sunsetFeb17,2027. Latest-null versus latest-nonnull behavior depends on explicit source/serving/sync configuration.; accessed 2026-12-22.
- **[F8] [SageMaker Feature Store concepts](https://docs.aws.amazon.com/sagemaker/latest/dg/feature-store-concepts.html)** — Online latest event-time record versus offline historical records; event time is caller-supplied.; accessed 2026-12-22.
- **[F9] [SageMaker offline visibility and timestamps](https://docs.aws.amazon.com/sagemaker/latest/dg/feature-store-offline.html)** — api_invocation_time/write_time/queryability differ; Iceberg asynchronous commit and snapshot progress shouldn't be collapsed to write-time order.; accessed 2026-12-22.

> 企业特征数据架构与本地合成时间合同；不采集个人/交易、不训练或评分模型、不部署store/endpoint。本地测试只记录代码一致性，不是模型性能或云互通认证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
