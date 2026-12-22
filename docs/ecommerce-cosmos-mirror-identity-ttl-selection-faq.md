# 电商订单湖仓选型 FAQ：Cosmos DB 的同名 id、TTL 和镜像，为什么不能按关系表直觉处理？

> [English](ecommerce-cosmos-mirror-identity-ttl-selection-faq.en.md) · [H5](enterprise-data-ai-20261222/ecommerce-cosmos-mirror-identity-ttl/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261222/ecommerce-cosmos-mirror-identity-ttl/cards.zh-CN.html)
> 合成订单与摄取预算；不访问真实数据库、轮换密钥、启用备份/镜像、降低保护或执行删除。 Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先保完整身份**：Cosmos item由partition key与id共同识别。两个分区同名order-one可以是两笔合法订单，自建Silver只按id去重会丢数据。[P1]
- **选A：需要当前经营视图、来源适配**，评估Fabric原生Mirror；需要历史时另设获准归档。选B：复杂变换/重放与多目标，评估明确mode/checkpoint的feed工程管线。
- **当前状态不是完整历史**：LatestVersion可能只见最近更新且不记删除；AllVersionsAndDeletes另有连续备份、保留与起点条件。不能把Mirror或任一change feed笼统叫完整审计日志。[P2][P3]
- **TTL要分组件验**：完整变更模式可捕获TTL清除事件，当前Mirror限制页却明确TTL soft-delete不支持；支持不能跨组件传递。[P2][P3]
- **当前原文优先于旧摘要**：12月21日Mirror原文列出Fabric Workspace identity与Entra RBAC支持，不能沿用旧“MI均不支持”的结论；也不能推广为任意managed identity均可用。[P2]
- **五平台别混来源族**：Cosmos NoSQL、MongoDB-compatible Azure DocumentDB、DynamoDB不是同一来源。目标能写JSON或有zero-ETL，不证明能直接捕获当前源。[P5–P8]

## 🎯 客户与架构师 Q&A

### Q1: 为什么同样的order id不一定是重复订单？

源容器里item ID在逻辑分区内唯一，完整身份包含partition key；跨账户/容器还要保留来源与generation。[P1] 合成分区A/order-one为100 USD，分区B/order-one为200，正确总体300；自建Silver只按id去重会保留一笔，不能再叫重复清理。这个反例针对下游建模，不是声称Fabric原生镜像会覆盖源item。tenant是否等于partition key也须由实际合同决定。

### Q2: Mirror、LatestVersion、AllVersionsAndDeletes分别保留什么？

当前镜像服务经营状态，不应代替完整业务变更史。LatestVersion可以省去中间更新且不捕获删除；AllVersionsAndDeletes记录不同变更类型和中间状态，但只能在continuous-backup保留窗口内读取，起点/checkpoint约束不同。[P3] 订单Created→Paid→Cancelled若只读当前状态，不能据此复原支付/退款流水；财务业务分录仍以权威系统为准。按获准目的维护历史与保留期，不擅自永久留存或把源TTL当全副本处置证明。

### Q3: 为什么feed说能抓TTL，Mirror文档却说不支持？

这是两个不同组件/路径的合同。当前AllVersionsAndDeletes文档说TTL删除在实际purge后进入feed，不保证恰好到期立刻出现；Mirror当前限制页则写TTL soft-delete不支持。[P2][P3] 普通delete、业务deleted标记、TTL到期、feed purge事件和OneLake/下游副本删除分别测试。业务状态归档、隐私处置和分析保留有各自owner，不以一个“删除已发生”状态替代全部证据。

### Q4: Fabric连接权限与保护约束有哪些售前门禁？

当前12月21日原文支持Cosmos read-write keys、Entra ID和Fabric Workspace identity；RBAC列readMetadata/readAnalytics，read-only key不支持。旧摘要称managed identity不支持已不能直接沿用，但Workspace identity支持也不等于任意MI可直接接入。该来源还要求支持的连续备份配置，并有多写区域、保护/网络、viewer与failover等限制。[P2] 如组织要求与该路径保护能力不匹配，应停止此路径或选合规替代，不降低CMK/网络/原件保护来迁就镜像；不在本轮更改任何账户。

### Q5: JSON schema会自动补好分析口径吗？

不会。Mirror会发现新增属性，缺失/删除属性可变NULL；不兼容类型变化也可能导致NULL，不能把它补成金额0。嵌套JSON在SQL端可能是字符串，需要按批准schema选择性展开，避免数组展开重复订单金额。[P2] 保留source key、schema revision、字段存在/类型与业务未知状态，Silver做有类型的金额/币种/订单行；recreate container和stop/start re-seed要有generation与对账，不把新容器当旧历史连续。

### Q6: 五平台怎么选，才不强凑同名连接器？

既有Cosmos NoSQL与Fabric可先核原生Mirror适配；需要复杂变换/重放的Spark团队可评估Cosmos Spark feed connector，明确mode/SDK与checkpoint；已有bookmark会覆盖startFrom，不能改参数就声称从头重放。[P4] Snowflake文件摄取、BigQuery目标Write API是落地能力，不是源capture；Datastream支持Azure DocumentDB的MongoDB-compatible源，不代表NoSQL API。DynamoDB到Redshift zero-ETL则是另一源引擎。未核实某平台直连支持时保留“待核验”，不要因搜索未命中宣布不存在，也不要以换源数据库掩盖迁移成本。[P5–P8]

### Q7: 怎样公平算TCO和验收？

若需求含当前视图及获准变更归档，A预算假设原生Mirror加独立归档，B为统一feed工程管线同时维护两者；不要漏掉A历史路径后比较。N百万变更/月，合成A=2000+100N、B=8000+40N在100百万/月相交。它不是厂商报价。真实计连续备份、源读取/吞吐、checkpoint、归档/当前视图、计算、网络、权限/保护、对账和运维。PoC覆盖同id跨分区、快速多次更新、delete/TTL、类型漂移、重建容器、过期checkpoint、failover、授权/保护与真实业务水位。

## 🧭 架构、决策树与时序

完整源身份与schema/删除合同进入Bronze；当前订单状态与获准变更归档分离，Silver验证类型/金额/未知与generation，再发布Gold问数。

```mermaid
flowchart TD
 A[电商Cosmos订单分析] --> B[核实来源API/身份/保护/备份]
 B --> C{只需当前视图且Mirror匹配?}
 C -->|是| D[原生Mirror; 验类型/TTL/授权水位]
 C -->|需历史/复杂变换| E[明确mode/checkpoint的feed与获准归档]
 D --> F[需要历史则另配归档; 不作默认保证]
 E --> G[Silver当前与历史分别对账]
 F --> G
 G --> H{源/目标/保护与业务合同均验?}
 H -->|否| I[显式差异/不发布]
 H -->|是| J[Owner审查Gold与查询受众]
```

```mermaid
flowchart LR
 O[Cosmos NoSQL orders] --> M[Source-qualified Mirror current view]
 O --> F[Explicit change-feed mode/checkpoint]
 F --> B[Approved Bronze change archive]
 M --> S[Silver current order product]
 B --> S
 K[Source/container generation/partition/id contract] --> S
 T[Schema/delete/TTL/retention/access controls] --> S
 S --> G[Gold current metrics and scoped history]
 G --> A[Authorized BI/Data Agent]
 P[OLTP order/payment services] --> W[Separate business authority]
```

```mermaid
sequenceDiagram
 participant O as Source order
 participant C as Capture path
 participant S as Silver verifier
 participant G as Gold consumer
 O->>C: Item changes under full source identity
 C-->>S: Current state and/or mode-qualified change evidence
 S->>S: Check types/generation/delete/TTL/continuity
 S-->>G: Scoped metrics/history with watermark and unknowns
 Note over O,G: Feed support does not automatically transfer to Mirror or target APIs
```

![Cosmos订单：完整身份、当前视图与变更证据](enterprise-data-ai-20261222/ecommerce-cosmos-mirror-identity-ttl/architecture.zh-CN.svg)

**id相同不等于同一源item；目标可读JSON不证明源capture；Mirror、feed模式、TTL与历史/处置合同不能混称。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用画像 | 来源/历史边界 | 工程与治理 | 性能/TCO待验 |
| --- | --- | --- | --- | --- |
| Fabric Mirror [P2] | 既有Cosmos NoSQL与Fabric经营分析 | NoSQL API/备份/identity/TTL/schema特定限制 | 当前状态、独立历史、目标权限/保护和generation | 源/备份/归档/容量与对账；不报原生时延 |
| Databricks/Spark [P3][P4] | 已有Spark/复杂变换/重放团队 | Cosmos mode/SDK/checkpoint，不是仅Delta CDF | 完整源键、删除、bookmarks、历史与当前状态 | 源读取/compute/状态/历史/值班；同scope测 |
| Snowflake landing [P5] | 已有warehouse与获准源交付管线 | Snowpipe文件落地不负责Cosmos capture | 源bridge、文件/事件schema、delete/当前视图 | capture+transport+load+warehouse+保留；直连待核 |
| GCP landing [P6][P7] | BigQuery目标与获准源bridge | Mongo-compatible Azure DocumentDB非Cosmos NoSQL | capture/source SDK与target stream/offset分别验 | 源/网络/写入/SQL/history/治理；无虚构直连 |
| AWS/Redshift [P8] | AWS消费层或独立源迁移项目 | DynamoDB zero-ETL不是Cosmos NoSQL同源产品 | 现源bridge或完整应用迁移、删除与历史合同 | 源读取/交付/目标/迁移与运维；不按品牌假设等价 |

先核source API与目标摄取职责，再做平台选择；未核验直连不当“不存在”，换源引擎也不等于只换一个connector。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：A原生当前视图+独立获准变更归档，B统一feed管线维护相同范围；N百万变更/月。A的历史成本已假设纳入，不能拿不含历史的Mirror与含历史管线直接比较。

`A = 2000 + volume × 100; B = 8000 + volume × 40`

| 百万同scope变更/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 3,000 | 8,400 |
| 100 | 12,000 | 12,000 |
| 500 | 52,000 | 28,000 |

合成稳态预算交点: **100** million matched changes/month. 100百万/月只对应预算线；实际backup/历史窗口、类型、删除、保护与源API会改变TCO，不是原生吞吐限制。

跨分区100+200=300是合成下游键反例，不是Fabric缺陷复现。未运行Mirror/feed、TTL、权限、密钥操作或五云摄取；无实测完整率/时延/节省。


## 🛠️ 售前与生产落地 Checklist

- [ ] 确认NoSQL/Mongo-compatible等完整来源族
- [ ] 保留account/container/generation/partition/id身份
- [ ] 当前状态、业务分录与变更历史分别定义
- [ ] mode/backup/保留/起点/checkpoint逐项核
- [ ] 普通delete/soft flag/TTL purge/各副本分别验
- [ ] 缺属性/类型漂移NULL不当0
- [ ] 按当前原文核identity/权限，保护不匹配就停止
- [ ] 重建/failover/reseed后对账并明确业务水位

### 每日能力突破雷达（已核验与未核验分开）

当前12月21日Mirror原文已列Fabric Workspace identity支持和readMetadata/readAnalytics权限，旧12月9日摘要仍可能不同；本轮以当前原文为准，不推广为任意MI支持。AllVersionsAndDeletes对TTL的能力也不能自动套到Mirror限制。GCP文档明确Azure DocumentDB(vCore Mongo-compatible)来源名，需与Cosmos NoSQL分开。[P2][P3][P6]

### Sources / 来源

- **[P1] [Cosmos DB item identity and partitioning](https://learn.microsoft.com/en-us/azure/cosmos-db/partitioning)** — Partition key plus item ID identifies an item; ID alone is not globally unique across partitions. This is a downstream business-key requirement, not evidence of a mirroring defect.; accessed 2026-12-23.
- **[P2] [Fabric Cosmos Mirroring current limitations](https://learn.microsoft.com/en-us/fabric/mirroring/azure-cosmos-db-limitations)** — Current December21 text covers NoSQL-only source family, continuous backup, Workspace identity/Entra/read-write key authentication, TTL/schema/reseed and source-specific protection constraints. Older cached summaries differ.; accessed 2026-12-23.
- **[P3] [Cosmos change-feed modes](https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-modes)** — LatestVersion omits deletes/intermediate states; AllVersionsAndDeletes includes TTL purge changes within continuous-backup retention and has different starting/checkpoint semantics.; accessed 2026-12-23.
- **[P4] [Cosmos change feed with Spark](https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-spark)** — Spark connector pull/checkpoint responsibilities and explicit modes. Existing checkpoint bookmarks override startFrom; validate actual connector/SDK compatibility.; accessed 2026-12-23.
- **[P5] [Snowpipe file-ingestion scope](https://docs.snowflake.com/en/user-guide/data-load-snowpipe-intro)** — File-stage ingestion is not Cosmos NoSQL change capture. Source bridge, JSON/Parquet contracts, deletes and current-state transformations remain separate.; accessed 2026-12-23.
- **[P6] [Datastream MongoDB-compatible source families](https://docs.cloud.google.com/datastream/docs/configure-mongodb)** — Azure DocumentDB/vCore MongoDB-compatible support is not Cosmos NoSQL API support. Do not treat similarly named sources as interchangeable.; accessed 2026-12-23.
- **[P7] [BigQuery Storage Write API](https://docs.cloud.google.com/bigquery/docs/write-api-grpc)** — Target ingestion differs from source capture; default stream is at-least-once, application-created offset streams have separate guarantees.; accessed 2026-12-23.
- **[P8] [DynamoDB zero-ETL to Redshift](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/RedshiftforDynamoDB-zero-etl.md)** — The source is DynamoDB, with initial/incremental exports and prerequisites—not an equivalent Cosmos NoSQL connector. A source-engine migration changes the application contract.; accessed 2026-12-23.

> 电商NoSQL到湖仓的来源合同与假设预算；无数据库访问、保护降级、真实TTL处置、模型benchmark或跨云互通认证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
