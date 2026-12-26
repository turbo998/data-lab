# 零售实时推荐 Feature Store 选型 FAQ：离线时点特征与线上最新特征不是同一查询

> [English](retail-online-feature-store-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/retail-online-feature-store/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/retail-online-feature-store/cards.zh-CN.html)
> 零售推荐候选的 Data+ML 参考架构与合成支持预算；没有真实会员画像、模型训练/推理、转化提升或云 Feature Store 实测，不授权营销、价格或下单动作。 Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **离线先解决“当时能知道什么”**：训练标签时点、特征事件/可用时间、版本、迟到和NULL不同；不要用今天的latest回填历史标签。
- **线上先解决“现在能取到什么”**：按entity key取latest、publish/materialize时效、缺值/过期/错误与caller当前权限，不把数仓聚合直接当所有请求的低延迟底座。[A1–A11]
- **Fabric+Azure ML 与 Databricks 是不同组合**：gold/特征规范/ADLS-Redis/Spark，与UC/Lakebase/CDF/loggedmodel/lookup各自核。[A1–A5]
- **Snowflake、Google、AWS 仍需区分online/offline合同**：Postgres服务与refresh/sync、BQmetadata/FeatureView、latestonline/appendonlyoffline/TTL不同。[A6–A11]
- **特征值不是推荐正确或商品可售保证**：模型版本/训练数据/实际评测与当前库存/价格/consent由业务闭环分别验；预算、vendor typical latency不是本研究benchmark。

## 🎯 客户与架构师 Q&A

### Q1: 全渠道会员推荐，为什么不是“湖仓里查一个用户画像就行”？

先区分训练/批量评估和online候选排序。铜层留获准交易/浏览事件，银层统一entity/时间/状态与质量，gold固定特征定义/窗口/版本；离线生成标签当时可见的特征，线上按key读已发布最新特征并调用受审模型。事件发生时间、数据到达/可用时间、materialization、online更新和请求耗时不同。身份/consent、商品当前价格/库存/活动、模型质量另验；未知feature不能默认0，也不能让候选排序替代下单/营销authority。未需要每请求特征读取的客户，先用batch或普通gold查询，不先买在线服务。

### Q2: PIT、历史快照、latest和exact timestamp lookup有哪些误读？

PIT按标签时点匹配此前可用特征，避免未来数据进入训练；仍要明确定义迟到/更正和available-time cutoffs，不能仅保一个event timestamp就认证完整历史。DatabricksTIMESERIES与timestamp_lookup key是ASOF合同，不等DeltaTimeTravel；缺匹配/NULL不跳回更早非NULL。[A4] Online有timeseriesdesignation通常只发布entity最新值，无designation的历史STRINGkey是exact-match，不是任意as-of/range在线查询。[A3][A4] SnowflakeASOF、GoogleBQhistory、AWSofflinehistory也需同样标签/版本/时点定义，不把“支持history”说成训练集必然正确。[A6][A8][A9]

### Q3: Fabric+Azure ML 与 Databricks 的 online/offline链路怎样选？

Fabric提供受审gold，AzureML managedFS另管理immutablefeatureset/spec/RBAC/Spark/materialization/ADLS与Redis，不是Fabric自带通用onlineFS。[A1] Materialization按interval的Complete/Incomplete/Pending/None和source_delay看窗口，2000interval边界、runtime、禁用后已materialized不可用/重新开启要重做、onlinebootstrap依赖offlineComplete，不能只看一个greenjob。[A2] DatabricksUC特征/keys/CDF/publish与LakebaseAutoscaling、Runtime/SDK/CMK条件、HA/replicas各核；关HA可断serving。[A3] Automaticlookup依loggedmodel与readcredentials，APIfeatureoverride也需可信caller/allowlist；不因自动lookup就说输入可信/模型正确。[A5] Existing平台/技能优先，但lake、online和模型服务成本/身份是独立层。

### Q4: Snowflake 的 native online Feature Store 与旧 hybrid/batch 怎样区分？

FeatureStore是受管或externalviews及source/ASOF/模型lineage，onlineGA采用Postgres服务。[A6] batchoffline refresh_freq与offline→online target_lag独立，stream/request计算是另一合同，不把target当端到端SLA。[A7] online可用cloud/region依Postgres：当前AWS/Azure、不支持GCP/China/Gov；producer/consumer accountroles、token/keypair/network/SDK与RUNNING/table-ready都核。服务创建开始持续计费，XS非生产HA；resize/HA/autoscale/冷启动/working set/峰值和backfill竞争要测。文档typicalP50与roughQPS不是我们benchmark或P99保证；旧hybrid/batch路径不等所有stream/REST能力。

### Q5: Google 与 AWS 的同步、latest和TTL有哪些边界？

Google当前官方索引页标题是AgentPlatform FeatureStore，BQtables/views是offline，metadata关联onlineFeatureView并定期refresh；无独立offline复制不等online零复制或每次请求实时执行BQ。[A8] fullpageTLS未取，不从旧Vertex路径/新名称推断API退役、所有在线模式/embedding/region都可用。AWSfeaturegroup可online/offline/both：online只保latest，offlineS3/Athena是appendonlyhistory；eventtime、schema、throughput和权限按入口核。[A9][A10] TTL是eventtime+duration、未填null、recordoverride、group默认不回改旧records；背景删除可几天，offline保删除记录，不是当前过期拒绝/隐私全删SLA。[A11] 应用自己核age/consent/currentauthority，不能依TTL自动全部闭环。

### Q6: PoC/TCO怎样把feature retrieval、模型效果和业务动作分开？

同获准问题/featurecases核entity/keys、标签/事件/可用时间、NULL/缺值/迟到/更正/回填、feature/model版本、offline/online一致性、publish/freshness/sourcecoverage、身份/consent、SDK/region/network、HA/restart/resize、working set/峰值和backgroundjobs。FeaturelookupP50/P95/P99、onlinefreshness、模型质量/转化lift/因果、业务qualification是不同指标；本研究都未实测。合成A6200+50N/B23200+16N在N500百万读取支持单元各31200，非nativeprice/QPS/lift。全价包括gold/materialize、onlinebaseline+scale/replicas、modelserving/日志/审计/网络/迁移，保留源业务权威。

## 🧭 架构、决策树与时序

获准零售facts→goldfeatureversions→offlinePIT/onlinepublishedlatest→受审模型候选→currentcatalog/consent/业务权威；两种读取与质量/动作独立。

```mermaid
flowchart TD
 A[零售推荐feature需求] --> B{每请求需keylookup?}
 B -->|否| O[Batch/gold/PIT]
 B -->|是| N[Onlinefeatures/serving]
 O --> T[Entity/label/time/version合同]
 N --> T
 T --> P[Materialize/publish/NULL/age/rights]
 P --> V{Feature/模型/业务PoC分别通过?}
 V -->|否| H[HOLD;不猜0]
 V -->|是| R[候选/当前catalogconsent]
 R --> S[业务authority独立]
```

```mermaid
flowchart LR
 E[Approvedevents] --> G[Gold/features]
 G --> O[OfflinePIT/labels]
 G --> N[Publishedonlinefeatures]
 O --> M[Versionedmodel/evaluation]
 N --> Q[Featurelookup/model]
 M --> Q
 I[Currentidentity/consent] -.-> Q
 Q --> C[Candidateproducts]
 A[Currentcatalog/stock/price] --> C
 C --> R[Reviewedbusinessauthority]
```

```mermaid
sequenceDiagram
 participant U as User
 participant R as Recommender
 participant F as Features
 participant C as Catalog
 U->>R: Approvedrequest/identity
 R->>F: Entitykeys/version/currentlookup
 F-->>R: Features/age/NULL/error
 R->>C: Currenteligibility/price/stock
 C-->>R: Allowedcandidates/HOLD
 R-->>U: Reviewedrecommendations
 Note over U,C: PITtraining/quality/authorityseparate
```

![零售推荐：offline PIT 与 online latest 分开](enterprise-data-ai-20261226/retail-online-feature-store/architecture.zh-CN.svg)

**OfflinePIT、online latest/exactlookup、featurefreshness、modelquality、currentstock/consent和业务authority不同。**

## 📊 平台与架构选型矩阵

| 组合 | Offline | Online | 合同/运维 | PoC门禁 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric/AzureML [A1][A2] | Spec/PIT/ADLS | Redis/materialize | Intervals/source_delay/RBAC | 窗口/versions/region | CU/Spark/store/model |
| Databricks [A3–A5] | UC/PIT/labels | Lakebase/latest/exact | CDF/loggedmodel/HA | Keys/NULL/override/roles | Lakebase/compute/model |
| Snowflake [A6][A7] | ASOF/views | Postgres/latest/stream | RefreshvsSync/cloud/roles | Working set/HA/P99 | Baseline/scale/model |
| Google [A8] | BQhistory | FeatureViewrefresh | Metadata/API/mode待核 | 当前source/region/roles | BQ/store/model |
| AWS [A9–A11] | AppendonlyS3/Athena | Latest/TTL | Eventtime/throughput/IAM | History/expiry/age | Store/compute/model |

不是同QPS/latency/lift榜；Fabric为组合，onlinePIT/历史exact/ASOF与source时点/权限分别验。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月：N百万读取支持单元；A6200+50N/B23200+16N，500时各31200。非nativeprice/QPS/效果。

`A = 6200 + volume × 50; B = 23200 + volume × 16`

| 百万读取支持单元N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 11,200 | 24,800 |
| 500 | 31,200 | 31,200 |
| 1,000 | 56,200 | 39,200 |

合成在线特征支持交点: **500** million retrieval-support units. 500不是store吞吐、模型lift、ROI或真实price。

未跑featureSQL/online/model/客户数据；PIT/lookup/freshness/NULL/权限/region/HA/P95/model/lift待PoC。


## 🛠️ 售前与生产落地 Checklist

- [ ] Retailpurpose/consent/sourceowner
- [ ] Entitykeys/label/event/availabletime
- [ ] Feature/model/definitionversions
- [ ] PIT/ASOF/latest/exact不混
- [ ] NULL/late/correction/coverage
- [ ] Materialize/publish/age/expiry
- [ ] Trustedcaller/override/roles
- [ ] HA/restart/resize/working set
- [ ] Feature/model/lift分别测
- [ ] Catalogauthority/全价双跑

### 每日能力突破雷达（已核验与未核验分开）

FreshAzure12月11interval/materialization、Databricks12月23Lakebase/timekeys、SnowflakeonlinePostgres/cloud/费用；Googleindexedcurrentheading，不推断API退役。[A1–A11] 不是当天launch/模型或云性能bench。

### Sources / 来源

- **[A1] [Azure ML managed feature store](https://learn.microsoft.com/en-us/azure/machine-learning/concept-what-is-managed-feature-store?view=azureml-api-2)** — FreshOctober19versionedimmutablefeature sets/specs/RBAC/Spark/offlineADLSonlineRedis/PIT/backfill;Fabricgold+AzureMLcompositionnotnativeFabriconlineFS.; accessed 2026-12-27.
- **[A2] [Azure feature materialization](https://learn.microsoft.com/en-us/azure/machine-learning/feature-set-materialization-concepts?view=azureml-api-2)** — FreshDecember11intervalstatuses/2000intervals/Spark3.4+/disable resetsdata/re-enable rematerialize/offlineCompletebootstrap/source delay;jobgreennotwholewindowcomplete.; accessed 2026-12-27.
- **[A3] [Databricks online feature stores](https://docs.databricks.com/aws/en/machine-learning/feature-store/online-feature-store)** — FreshDecember23LakebaseAutoscaling/Runtime16.4ML/serverless/SDK/capacityCMKconditional/HAchanges/online latest vsSTRINGexacthistory/CDFpublish;notallCUs/regionssame.; accessed 2026-12-27.
- **[A4] [Databricks PIT joins](https://docs.databricks.com/aws/en/machine-learning/feature-store/time-series)** — FreshDecember23TIMESERIESkeys/labeltimestamp/ASOF/notDeltaTimeTravel/noNULLskip/exactmatch vsPIT/APIrequirements;notallonlinequeriesASOF.; accessed 2026-12-27.
- **[A5] [Databricks automatic lookup](https://docs.databricks.com/aws/en/machine-learning/feature-store/automatic-feature-lookup)** — FreshDecember23loggedmodelmetadata/types/online-storecredentials/APIpayloadoverrides/inferencelogs;notautomaticcorrectness orclienttrust.; accessed 2026-12-27.
- **[A6] [Snowflake Feature Store](https://docs.snowflake.com/en/developer-guide/snowflake-ml/feature-store/overview)** — Freshmanaged/externalfeatureviews/ASOF/MLlineage/nativeonlineGAPostgres;vendorlatencytypicalnotreproduced.; accessed 2026-12-27.
- **[A7] [Snowflake online serving](https://docs.snowflake.com/en/developer-guide/snowflake-ml/feature-store/online-feature-store)** — FreshPostgres/latest/batch-stream-realtime/refreshfreq vs targetlag/APIroles/PAT-keypair/continuousbilling/AWSAzure-notGCPChinaGov/XSnonHA/resize/autoscalebounds;noP50bench run.; accessed 2026-12-27.
- **[A8] [Google current Feature Store overview](https://docs.cloud.google.com/gemini-enterprise-agent-platform/machine-learning/featurestore/latest/overview)** — OfficialindexedEnglishcurrentheadingAgentPlatform/BQoffline/metadata/onlineFeatureViewrefresh/latest;oldVertexpathnotfullretrieved/newbodyTLSfailed,noAPIretirementorSLAinferred.; accessed 2026-12-27.
- **[A9] [SageMaker Feature Store](https://docs.aws.amazon.com/sagemaker/latest/dg/feature-store.html)** — Freshlatestonline/appendonlyoffline/S3/Athena/featuregroup/eventtime/streambatch/metadataPIIrestrictions;notallfeatureslatestrepresenttraininghistory.; accessed 2026-12-27.
- **[A10] [SageMaker storage configurations](https://docs.aws.amazon.com/sagemaker/latest/dg/feature-store-storage-configurations.html)** — Freshonline/offline/both/throughput/tableformatchoices;notoneuniversalquery/latencyprice.; accessed 2026-12-27.
- **[A11] [Feature Store TTL](https://docs.aws.amazon.com/sagemaker/latest/dg/feature-store-time-to-live.html)** — FreshEventTime+TTL/nulldefault/recordoverride/newrecordsfromgrouppolicy/backgrounddays/deleteofflinehistory/onlineonly;notimmediatedeletionorprivacyerasure.; accessed 2026-12-27.

> 零售Data/ML/推荐/平台/identity团队；公开合同/合成预算，无真实画像/训练/预测/营销动作。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
