# 零售实时推荐选型 FAQ：特征读取很快，为什么仍可能用到过期或当时未知的数据？

> [English](retail-recommendation-feature-time-serving-selection-faq.en.md) · [H5](enterprise-data-ai-20261222/retail-recommendation-feature-time-serving/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261222/retail-recommendation-feature-time-serving/cards.zh-CN.html)
> 推荐特征架构与合成预算；不采集用户行为、不训练/调用模型、不部署在线服务，也不报告CTR、转化率或P95。 Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先拆三件事**：读取延迟、特征新鲜度、训练时点正确性。API快不证明数据新，offline历史表也不自动证明当时可知。[P4–P10]
- **选A：已有成熟流/KV/MLOps团队且控制需求明确**，评估自建受治理在线特征层；选B：希望统一注册、血缘、训练/服务接口，评估原生Feature Store。两者均需同样的业务与恢复合同。
- **训练不偷看未来**：按实体与明确时间键做point-in-time匹配；晚到/回填还需知道特征何时实际可供决策，不把存储time travel当完整替代。[P4][P5][P10]
- **在线不盲信latest**：event time、计算完成、online publish与decision time分别记录；缺失、过期、未知年龄必须有获准行为。
- **当前五平台能力别用旧印象**：Azure ML文档已列Redis在线物化，Databricks有Lakebase在线store，Snowflake有Postgres在线服务，GCP不同serving分支生命周期与NULL规则不同。[P2][P3][P6][P8]
- **推荐不是承诺库存或价格**：授权/同意范围、商品可售、价格与库存由获准业务服务校验，不能靠一个旧特征完成交易批准。

## 🎯 客户与架构师 Q&A

### Q1: 特征API延迟与新鲜度有什么区别？

读取延迟是请求到返回；新鲜度是相关业务事件经过采集、计算、同步后何时真正可读。毫秒级读取也可能读到昨天的值。Snowflake当前文档把offline refresh_freq与online target_lag分开，二者独立影响batch特征路径；target_lag不是所有链路的实时SLA。[P6] 端到端推荐还包括模型、资格筛选、商品/价格服务与网络。分别测量端到端和阶段耗时/数据年龄，不能拿厂商P50、刷新参数或阶段P95简单相加冒充实际店面P95。

### Q2: 训练时按事件时间ASOF，为什么还要可用时间证据？

Point-in-time训练要求每个label使用对应历史可用特征。Databricks需要显式timeseries/timestamp_lookup_key，Snowflake使用spine_timestamp_col，SageMaker有对应dataset构建选项。[P4][P5][P10] 但要先弄清原生时间列代表事件、计算还是发布时间。晚到事件被事后回填到更早event time，并不证明旧决策当时能读取。若目标是重现真实在线可知状态，另保留first available/online published与revision证据，并按批准合同匹配；这不是声称任一原生服务都有缺陷。Delta/BigQuery存储time travel只回答某版本存储状态，不自动等于实体特征的时点业务语义。

### Q3: 训练有lookback或TTL，在线就自动不会读旧特征吗？

不能跨接口推断。Databricks该时间序列页明确lookback_window用于training/batch，online最新值读取不因此自动执行同一窗口；native Online Store、legacy第三方publish路径与特征类型需逐一核。[P4] SageMaker online保留latest、offline保存历史，两者职责不同。[P9] 应定义max feature age、缺失/陈旧/未知年龄的行为、版本兼容与事件/发布水位。TTL是存储保留/淘汰合同，不自动等于业务新鲜度、隐私处置或所有训练副本删除证明。

### Q4: NULL能当作清空、撤回或零偏好吗？

不能默认。GCP当前文档规定要返回最新值包括NULL，需要dense=true、Bigtable serving与scheduled sync的指定组合；其他配置可能返回最近非NULL历史值。[P8] 因而偏好字段NULL、未知、业务清空标记与删除/撤回是不同合同。个性化资格/授权由独立获准服务判断，不把可能被历史值回填的普通特征当撤回开关。缺失或过期时，只能走预先批准的非个性化/受限路径并记录原因，不静默补0、越权找别的数据或伪称推荐已验证。

### Q5: 五个平台该怎样选，不把所有仓都当在线KV？

Fabric RTI处理事件与实时分析，Azure ML managed feature store提供特征版本/时点检索与当前列明的offline ADLS/online Redis物化；需设计并验证店面API集成，不能把BI/Data Agent接口直接等同线上特征服务。[P1][P2] Databricks当前推荐Feature Views用于新项目，feature tables则由团队维护流水线，在线store由Lakebase支撑。[P3] Snowflake当前Postgres online service与hybrid-table路径不同，支持云/地域与常驻计费要核；不再沿用“只有warehouse批推理”的旧判断。[P6] GCP BigQuery离线来源与Bigtable serving/sync分工明确；AWS online/offline和SDK构建数据集分工明确。[P7–P10] 不核实就不宣称原生能力等价。

### Q6: 同一套feature definition，为什么上线仍需验收？

统一定义/血缘可减少训练与服务偏差，但输入事件、窗口边界、类别/缺失编码、回填、版本、请求上下文与实际在线发布仍须核。Snowflake feature group可统一线上与训练列，训练表的普通物化与不可变Dataset又不同。[P5][P6] 保存model/feature/schema revision、实体键、数据水位与决策证据；测试晚到、乱序、重复、NULL、陈旧、冷启动、版本切换与在线故障。个性化推荐还要尊重获准用途/受众，展示价格与预留库存交给业务权威服务。

### Q7: TCO与PoC怎样比较才公平？

固定实体/特征数量、历史保留、发布新鲜度、同一lookup/模型/资格范围及恢复合同，N百万合格feature lookup/月；合成A自建=1500+15N，B原生托管=7500+3N，在500相交。它不是厂商价格。自建成本含开发/值班/双写对账，托管含常驻online compute、物化/刷新、存储、调用、网络与治理；Snowflake当前online service创建即持续计费，闲置不等于免费。[P6] PoC分别测source-to-publish、在线读与完整推荐P95/并发/故障；还要测业务效果，不能靠离线回放或厂商延迟承诺CTR增长。本轮没有执行任何这些测量。

## 🧭 架构、决策树与时序

统一特征定义连接离线历史与在线发布，但训练时点、发布水位、在线年龄与业务资格分别验证；推荐读取与交易批准分开。

```mermaid
flowchart TD
 A[零售实时推荐] --> B[定义用途/实体/年龄/时点/版本/恢复]
 B --> C{成熟流/KV/MLOps团队且需自控?}
 C -->|是| D[自建受治理特征在线层]
 C -->|希望原生生命周期| E[匹配云与地域的Feature Store]
 D --> F[离线PIT与在线发布证据共同验]
 E --> F
 F --> G{缺失/陈旧/未知/资格不符?}
 G -->|是| H[显式原因与预批准受限路径]
 G -->|否| I[模型与商品资格校验]
 I --> J[业务服务确认价格/库存/交易权限]
```

```mermaid
flowchart LR
 E[Purpose-scoped retail events] --> C[Versioned feature computation]
 C --> H[Offline history and availability evidence]
 C --> O[Online publish revision and watermark]
 H --> T[Point-in-time training dataset]
 T --> M[Versioned model]
 O --> A[Feature lookup and freshness checks]
 M --> R[Recommendation application]
 A --> R
 P[Purpose consent and audience authority] --> R
 R --> B[Price inventory and order authority]
 A --> F[Explicit missing/stale/unknown fallback]
 F --> R
 R --> L[Decision and feature revision evidence]
```

```mermaid
sequenceDiagram
 participant E as Retail event
 participant F as Feature pipeline
 participant O as Online store
 participant A as Recommendation app
 participant B as Business authority
 E->>F: Approved event with event/arrival metadata
 F->>F: Apply versioned window and encoding
 F->>O: Publish feature revision and watermark
 A->>O: Scoped entity lookup
 O-->>A: Values plus age/revision evidence
 A->>A: Check missing/stale/unknown and approved fallback
 A->>B: Validate purpose/product/price/stock authority
 B-->>A: Current qualified business response
 Note over E,A: Training reconstruction also checks historically available evidence, not just latest values
```

![零售推荐：特征历史、在线发布与资格服务](enterprise-data-ai-20261222/retail-recommendation-feature-time-serving/architecture.zh-CN.svg)

**快速读取不是新鲜数据；事件时间不是可用时间；历史存储不是完整PIT语义；推荐分数不是交易/授权批准。**

## 📊 平台与架构选型矩阵

| 平台组合 | 适用画像 | 训练与在线边界 | 工程与治理 | 新鲜度/TCO待验 |
| --- | --- | --- | --- | --- |
| Fabric+Azure ML [P1][P2] | Azure事件分析与获准特征生命周期 | RTI分析；AML ADLS离线/Redis在线物化分别核 | 实体/窗口/版本/时点；店面API与资格另集成 | Spark/online存储/发布/网络/值班；无读取SLO推断 |
| Databricks [P3][P4] | 已有UC/Lakehouse与ML团队 | Feature Views与table自管流水线；Lakebase在线 | time-series指定/lookup；lookback不自动跨在线接口 | 物化/online compute/调用/历史；新鲜度与延迟分测 |
| Snowflake [P5][P6] | 仓内特征与原生Postgres在线层 | 训练spine/PIT与batch/stream/request views分开 | feature group/revision、cloud/region、权限/保护 | 常驻服务含闲置、刷新/同步/存储；厂商P50非本测 |
| GCP [P7][P8] | BigQuery历史来源与匹配serving路径 | Bigtable scheduled/continuous与Optimized生命周期不同 | registry/ID、NULL/non-NULL行为、在线与历史语义 | BQ/serving/sync/网络/迁移；不推广分支退役到全产品 |
| AWS [P9][P10] | SageMaker与S3/流处理团队 | online latest与offline history；PIT dataset显式构建 | entity/event/write语义、duplicates/deletes与SDK | ingestion/read/storage/history/endpoint/ops；端到端待测 |

同一业务/治理/恢复合同下比较特征生命周期，不把分析查询接口、存储time travel、在线lookup和模型服务混成一个产品。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月；N百万同scope lookup，实体/特征数、历史、发布新鲜度、模型与资格范围固定。A自建受治理在线层，B匹配原生Feature Store；均含工程和值班假设，实际需报价。

`A = 1500 + volume × 15; B = 7500 + volume × 3`

| 百万合格特征lookup/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 2,250 | 7,650 |
| 500 | 9,000 | 9,000 |
| 2,500 | 39,000 | 15,000 |

合成自建/托管预算交点: **500** million matched feature lookups/month. 500百万lookup/月只对应预算线；不是平台吞吐/新鲜度、模型效果或真实成本临界点。

未采集真实行为、训练模型、部署Feature Store或测量新鲜度/P95/CTR。当前能力与生命周期来自官方原文；预算仅合成。


## 🛠️ 售前与生产落地 Checklist

- [ ] 获准用途/受众与entity scope清晰
- [ ] 锁定feature/model/schema/window/encoding版本
- [ ] 区分event/available/published/decision时间
- [ ] PIT测试晚到回填且不偷看未来
- [ ] 在线年龄、缺失/陈旧/未知行为明确
- [ ] 核NULL/latest-non-null与TTL/删除合同
- [ ] 地域/网络/加密/权限不匹配就停止路径
- [ ] 源到发布、读取与全链路P95/恢复和业务效果分别测

### 每日能力突破雷达（已核验与未核验分开）

当前Snowflake文档描述Postgres Online Feature Store与stream/request-time views，不能再仅按warehouse批推理比较；Azure ML当前概览列Redis在线物化。GCP当前路径已重定向Gemini Enterprise Agent Platform命名，Optimized online serving于2026-05-17进入仅关键补丁、2027-02-17停用；这是该serving分支，不是Bigtable或整个Feature Store退役。[P2][P6][P8] 本轮未把厂商P50或新鲜度描述当实测。

### Sources / 来源

- **[P1] [Fabric Real-Time Intelligence](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/overview)** — Event ingestion, transformations, Eventhouse analytics, dashboards and actions support event-driven solutions; this overview does not establish a storefront feature-lookup API or its business SLO.; accessed 2026-12-23.
- **[P2] [Azure ML managed feature store](https://learn.microsoft.com/en-us/azure/machine-learning/concept-what-is-managed-feature-store?view=azureml-api-2)** — Versioned feature sets, temporal retrieval and managed materialization. Current text explicitly supports ADLS offline and Redis online materialization; older offline-only descriptions are incomplete.; accessed 2026-12-23.
- **[P3] [Databricks Feature Store current authoring and serving](https://docs.databricks.com/aws/en/machine-learning/feature-store/)** — Feature Views and feature tables have different pipeline ownership; native online stores are powered by Lakebase. Vendor freshness/latency descriptions are not measured here.; accessed 2026-12-23.
- **[P4] [Databricks time-series feature joins](https://docs.databricks.com/aws/en/machine-learning/feature-store/time-series)** — Time-series designation and lookup timestamps are explicit. lookback_window applies training/batch but is not automatically enforced online; native versus legacy third-party publishing paths must be qualified. This is not Delta storage time travel.; accessed 2026-12-23.
- **[P5] [Snowflake feature training and datasets](https://docs.snowflake.com/en/developer-guide/snowflake-ml/feature-store/modeling)** — Spine timestamps drive point-in-time joins; feature groups can align training and online columns. Ordinary materialized training tables are not immutable by guarantee; Snowflake Datasets are distinct snapshots.; accessed 2026-12-23.
- **[P6] [Snowflake online feature serving](https://docs.snowflake.com/en/developer-guide/snowflake-ml/feature-store/online-feature-store)** — Current Postgres-backed online service has batch/stream/request-time views, feature groups and separate refresh/sync settings. Continuous billing and cloud/region support apply. Vendor P50 figures are not our tests.; accessed 2026-12-23.
- **[P7] [Google feature-store architecture](https://docs.cloud.google.com/gemini-enterprise-agent-platform/machine-learning/featurestore/latest/overview)** — Current docs redirect from Vertex AI to Gemini Enterprise Agent Platform naming. BigQuery is offline source; online resources/synchronization remain separate from storage time travel.; accessed 2026-12-23.
- **[P8] [Google feature online serving types and lifecycle](https://docs.cloud.google.com/gemini-enterprise-agent-platform/machine-learning/featurestore/latest/online-serving-types)** — Bigtable scheduled/continuous sync differs from deprecated Optimized serving. Optimized sunset is February17,2027, not retirement of all Feature Store. Latest-null versus latest-non-null behavior depends on an explicit configuration.; accessed 2026-12-23.
- **[P9] [SageMaker Feature Store online/offline](https://docs.aws.amazon.com/sagemaker/latest/dg/feature-store.html)** — Online retains latest records; offline stores historical records in S3. Ingestion, feature groups, access and feature processing remain explicit responsibilities.; accessed 2026-12-23.
- **[P10] [SageMaker training dataset construction](https://docs.aws.amazon.com/sagemaker/latest/dg/feature-store-create-a-dataset.html)** — SDK/Athena dataset construction includes explicit point-in-time, event-time, duplicates and deletion options. Check actual SDK comparator behavior rather than inferring every historical query is a point-in-time join.; accessed 2026-12-23.

> 零售推荐特征时点/发布/在线读取选型研究；无模型benchmark、个人数据、用户画像推断或交易执行。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
