# 零售实时推荐选型 FAQ：离线特征、在线lookup与交易资格是三个独立合同

> [English](retail-recommendation-online-features-selection-faq.en.md) · [H5](enterprise-data-ai-20261225/retail-recommendation-online-features/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261225/retail-recommendation-online-features/cards.zh-CN.html)
> 零售推荐Data+AI参考与合成运维/lookup预算；不使用真实会员、训练模型、测转化率或下单。产品公开能力不等于我们的延迟/新鲜度实测。 Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **每日/每小时推荐够用时，先用金层批量候选与受控缓存**：别为“实时”标签先买online store；先定义用户体验、更新时效、缺失回退、库存/用途边界。
- **实时路线拆成offline/PIT→online lookup→模型→资格核对**：排序分数不证明SKU有货、可售、地域/用途获准，也不授权下单或广告触达。
- **Databricks可用Lakebase-backed原生Online Feature Store，但历史lookup不是as-of**：time-series designation决定latest发布；non-designated historical exact-string key不等于PIT range。HA/CMK/endpoint部署合同另核。[F3]
- **Snowflake当前GA Postgres online与hybrid-table默认不同**：AWS/Azure地域资格、producer/consumer roles、offline refresh和online sync分开；服务创建即持续计费。[F4][F5]
- **Azure迁移、GCP新名称、AWS TTL和Feast版本资格各自验收**：不能把Redis替代、feature-service对象或TTL后台删除当即刻、安全、免费可部署。[F2][F6][F8][F9]

## 🎯 客户与架构师 Q&A

### Q1: 零售导购要个性化，是否必须从第一天就上实时Feature Store？

先确定业务是否需要每次请求反映刚发生的点击/交易。若日/小时级更新够用，金层离线候选、简单业务排序与缓存可以先做，仍要核当前商品可售/库存和用途。缺历史的新用户可以使用获准的热门/上下文回退，不能把未知特征补零冒充完整画像。需要实时features时才评估在线lookup、模型endpoint、同步和运维；featurestore不是推荐模型，也不是转化率保证。

### Q2: 如何把湖仓训练与在线推荐连起来，又不拿排名分数代替库存资格？

训练数据用当时可见的特征与固定版本，避免把预测后生成的值带入训练；在线请求使用正确entity/key、特征/模型版本与时效声明。[F1][F3][F7][F9] 候选检索、特征lookup、排序、当前SKU/价格/库存/用途核对和返回分别有合同。商品文档RAG可以解释获准事实，不验证库存或用户触达权。新鲜度与missing/error回退显式，业务命令另路且需授权；不让模型或Data Agent直接创建订单。

### Q3: Databricks原生Online Feature Store有什么容易误读的边界？

当前用Lakebase Autoscaling，要求DBR16.4 LTS ML+或serverless。[F3] time-series指定表发布每entity最新值；未指定时可发布历史行并按exact string key查，不是as-of/PIT范围查询。训练PIT与线上latest/historicalexact查询要分别验收。CMK需要workspacekey、合适backend与地域创建时点，旧project不能仅因后期开key就宣称已CMK。关HA会破坏关联endpoint连接，推荐blue/green另建/publish/endpoint验证，不能把HA切换当无风险配置。

### Q4: Snowflake不跑warehouse查询就能读features，是否服务零闲时费或region通用？

当前GA online使用managedPostgres；仅AWS/Azure且需Postgres可用region，不支持GCP、公有部门或中国region。[F4][F5] 明确POSTGRES配置，默认HYBRID_TABLE不是同一路；offline refresh_freq与online target_lag独立，stream/request features又有不同语义。producer/consumer用accountroles，DBroles不支持；服务创建即计费，default S，运行中即使无流量也有compute。公开P50不是推荐端到端P95，也不是本篇实测。

### Q5: Azure、GCP、AWS与Feast适合什么团队，哪些旧教程不能照抄？

Fabric金层+AzureML可以复用特征管理/PIT，但online store/endpoint是额外架构；官方AzureML教程仍用AzureCacheforRedis且带退役迁移提示，不能由此证明AzureManagedRedis可drop-in，需实际SDK/identity/network/target兼容验收。[F1][F2] GCP当前官方名称是GeminiEnterpriseAgentPlatform FeatureStore，BigQuery数据源/online featureviews已由搜索核，本班完整文档访问失败，不推定全部API/region/Legacy兼容。[F6] AWSonline latest和S3offlinehistory不同。[F7] Feast适合能承担registry、offline/online、sync、endpoint与治理的团队；FeatureService对象不部署服务，当前@versiononline支持SQLite/config限定，不能宣称全backend版本回放。[F9]

### Q6: TTL、缓存与TCO怎样避免损害业务和隐私边界？

AWS TTL基于EventTime+duration且后台通常数日才删除，更新group默认不追溯旧records；online删除还在offline留删除记录，不等于全历史立即清除。[F8] 返回前按明确expiry、当前用途/受众和资格检查，不能仅等TTL清理；未知同意/库存/特征状态不能隐式放行。TCO含offline transform/materialize、online持续compute/replicas/sync、model推理、检索、network、监控/版本/迁移与回退。A/B150百万月请求交点只是合成维护/lookup预算；不能当真实成本、转化或SLA边界。

## 🧭 架构、决策树与时序

交易/点击进入受治理的离线金层及流features；训练PIT与线上latest lookup分工。模型排序后由应用核当前商品/库存/用途，返回建议与独立授权订单命令不同。

```mermaid
flowchart TD
 A[零售个性化推荐] --> B[冻结时效 entity 资格与用途]
 B --> C{批量候选够用?}
 C -->|是| O[Gold批量/规则/受控缓存]
 C -->|否| F[核offline PIT与online store发布]
 F --> V[Feature/model/key版本 同步与HA/CMK]
 O --> R[候选排序]
 V --> R
 R --> E{当前SKU/库存/用途获准且已知?}
 E -->|否| H[受控回退或HOLD;不下单]
 E -->|是| S[返回建议与获准解释]
 S --> X[订单/触达为独立授权服务]
 X --> P[全链路freshness/SLA/TCO PoC]
```

```mermaid
flowchart LR
 O[OLTP/clickstream authorized sources] --> G[Medallion/offline feature versions]
 G --> T[Point-in-time training data/model]
 G --> N[Online publication/sync]
 N --> L[Entity feature lookup]
 Q[Request context/caller] --> L
 T --> M[Versioned model endpoint]
 L --> M
 M --> E[Current SKU stock purpose eligibility]
 D[Approved product RAG] --> E
 E --> R[Read-only recommendations/explanations]
 R --> X[Separate authorized order/activation service]
 C[Keys expiry tenant HA CMK drift] -.-> N
 C -.-> E
```

```mermaid
sequenceDiagram
 participant U as Shopper app
 participant L as Online feature service
 participant M as Model endpoint
 participant E as Eligibility service
 participant O as Order service
 U->>L: Authorized entity/context/version request
 L-->>M: Fresh known features or explicit missing/error
 M-->>E: Ranked candidates;not stock/purpose proof
 E-->>U: Approved available suggestions or bounded fallback
 U->>O: Separately authorized order command
 Note over U,O: Features/ranking/TTL do not authorize purchase or marketing
```

![零售推荐：训练PIT、在线lookup、资格核对](enterprise-data-ai-20261225/retail-recommendation-online-features/architecture.zh-CN.svg)

**训练PIT、online latest/historicalexact、模型版本、SKU/库存/用途与订单授权独立；保留当前tenant/read范围。**

## 📊 平台与架构选型矩阵

| 平台路径 | 客户/数据模式 | online合同 | 身份/版本 | 生产验收 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric+AzureML [F1][F2] | M365/gold复用；batch/PIT+额外serving | ADLS/Redismaterialize；迁移target待验 | Feature/endpoint identity与tenant另核 | Redis退役/兼容、model/PIT、missing | Spark/online cache/model/network/运维 |
| Databricks [F3] | UC数据/ML团队；native lookup | LakebaseAutoscale；latest vs exacthistory | DBR/keys/CDF/publish；CMK条件 | HA bluegreen、sync、PIT与lookup差异 | Online CU/replicas/publish/model/治理 |
| Snowflake [F4][F5] | 原生feature/ModelRegistry | Postgres显式；refresh/sync不同 | Accountroles非DBroles；region资格 | GCP/Gov/China不适用；持续服务费 | Offline+online持续compute/model/网络 |
| BigQuery+GCP [F6] | BigQuery离线与onlineviews | 当前AgentPlatform名称；完整待核 | Entity/timestamp/metadata；API资格待核 | Legacy/region/sync完整PoC待核 | BQ/online/inference/network/运维 |
| AWS [F7][F8] | S3offlinehistory+online latest | Put/Get/TTL与历史不同 | Entity/EventTime/metadata无PII | TTL延迟、group非追溯、当前资格 | Online/offline/processing/model/network |

Feast自建见FAQ；不将native、Redis、Postgres、onlineviews或SDK当相同PIT/权限/服务SLA。单个lookup低延迟不保证端到端推荐。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：N百万lookup/推荐请求；自管同步支持A=4200+120N，整合在线支持B=16200+40N。是给定工程/lookup假设，非厂商价/实测推理成本。

`A = 4200 + volume × 120; B = 16200 + volume × 40`

| 百万月度请求N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 5,400 | 16,600 |
| 150 | 22,200 | 22,200 |
| 500 | 64,200 | 36,200 |

合成维护/lookup交点: **150** million monthly requests. 150只是合成假设交点，不是转化率、freshness、P95或真实SKU阈值。

未训练/部署模型、运行online stores/真实推荐或客户实验；无lookup/P95、转化、库存、同意或region资格验证。


## 🛠️ 售前与生产落地 Checklist

- [ ] 先确认batch/实时业务需求与可接受回退
- [ ] PIT训练与online latest/historicalexact分开
- [ ] 固定entity/key/feature/model/schema版本
- [ ] 验收missing/stale/error不补零
- [ ] 当前SKU/价格/库存/用途独立核
- [ ] TTL/expiry/撤权与offline保留区别明确
- [ ] HA/CMK/region/runtime资格检查
- [ ] Redis迁移与GCP/Feast兼容另验
- [ ] 推荐/RAG与订单/广告授权分离
- [ ] 补offline/online/replicas/sync/model/治理报价

### 每日能力突破雷达（已核验与未核验分开）

本班核到DatabricksOnlineFS页面12月23更新的LakebaseAutoscaling/历史lookup与HA/CMK合同；Snowflake当前GA Postgresonline及AWS/Azureregion边界已核。[F3–F5] AzureML12月11教程含Redis退役提醒；GCP当前官网新名称仅搜索证据。[F2][F6] 无12月25/26新发布或本研究性能突破声明。

### Sources / 来源

- **[F1] [Azure ML managed feature store](https://learn.microsoft.com/en-us/azure/machine-learning/concept-what-is-managed-feature-store?view=azureml-api-2)** — Fetched:versioned feature sets,point-in-time offline retrieval,ADLS/Redis materialization and managed Spark;online serving is not a Fabric Data Agent feature.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F2] [Azure ML online materialization tutorial](https://learn.microsoft.com/en-us/azure/machine-learning/tutorial-online-materialization-inference?view=azureml-api-2)** — Fetched current December11 page:uses Azure Cache for Redis and has retirement/migration warning;attached store/materialization identity/endpoint permissions separate. Tutorial is not proof of drop-in Azure Managed Redis compatibility.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F3] [Databricks Online Feature Stores](https://docs.databricks.com/aws/en/machine-learning/feature-store/online-feature-store)** — Fetched,updatedDecember23:Lakebase Autoscaling,DBR16.4 LTS ML+/serverless;time-series designation latest publishing versus non-designated exact historical lookup,not as-of range. CMK prerequisites/region creation timing and HA/blue-green endpoint changes differ.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F4] [Snowflake Feature Store](https://docs.snowflake.com/en/developer-guide/snowflake-ml/feature-store/overview)** — Fetched:GA Postgres-backed online store,batch/stream/real-time feature views and Model Registry integration;reported latency is not our measurement.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F5] [Snowflake online feature serving](https://docs.snowflake.com/en/developer-guide/snowflake-ml/feature-store/online-feature-store)** — Fetched:AWS/Azure Postgres regions,notGCP/publicsector/China;refresh_freq versus online target_lag separate,POSTGRES must be explicit versus HYBRID_TABLE default. Producer/consumer account roles,not DBroles;continuous billing starts at creation,default S.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F6] [Google Feature Store current overview](https://docs.cloud.google.com/gemini-enterprise-agent-platform/machine-learning/featurestore/latest/overview)** — Official search verified current Gemini Enterprise Agent Platform name,BigQuery offline tables/views and online feature views/materialization. Direct old/new Google URL fetches failed;full API/region/Legacy compatibility unverified.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F7] [SageMaker Feature Store](https://docs.aws.amazon.com/sagemaker/latest/dg/feature-store.html)** — Fetched:online latest records versus offline append-only S3 history,feature groups/entities/eventtime,stream/batch ingestion;metadata/tags must exclude PII/confidential information.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F8] [SageMaker Feature Store TTL](https://docs.aws.amazon.com/sagemaker/latest/dg/feature-store-time-to-live.html)** — Fetched:expiration=EventTime+TTL,background deletion typically within days;new group default not retroactive;online hard delete adds offline deletion record. TTL is not instant consent revocation or all-history erasure.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F9] [Feast feature retrieval](https://docs.feast.dev/getting-started/concepts/feature-retrieval)** — Fetched:historical/online retrieval,model-version feature services do not deploy services;precompute opt-in with visible missing/stale errors;version-qualified online reads currently SQLite-only/config-qualified.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> 面向零售商品/会员、Data/ML、应用、隐私与SRE负责人；公开参考与合成预算，不给出个体触达、下单或SLA批准。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
