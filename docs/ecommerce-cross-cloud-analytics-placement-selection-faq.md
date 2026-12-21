# 电商跨云经营分析选型 FAQ：就地查询、区域Gold副本与聚合交换，按真实数据路径而非zero-copy标签选

> [English](ecommerce-cross-cloud-analytics-placement-selection-faq.en.md) · [H5](enterprise-data-ai-20261221/ecommerce-cross-cloud-analytics-placement/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261221/ecommerce-cross-cloud-analytics-placement/cards.zh-CN.html)
> 合成Azure/AWS/GCP销售与渠道对账场景、传输量和预算；无跨云query、文件复制、bucket/catalog/connection创建或客户数据访问。 Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **低频探索/受限原文**：先评审获准的就地或federated读取、source-side过滤/聚合，只带必要结果；“不预建全量副本”不等于每次query没有网络、远端compute或临时结果。
- **稳定重复经营看板**：若同scope数据反复跨云读取且允许获准副本，可比较区域Gold/聚合交换；同时承担增量/删除/重述、水位、target权限与保留成本，不默认copy永远更便宜。
- **Fabric / Databricks**：OneLake shortcut指针、实际file/cache与identity模式不同；Databricks query federation在remote和本地执行、按source支持pushdown，且federated query不支持常规result/disk cache。[E1][E2]
- **Snowflake / BigQuery**：Iceberg storage/catalog/IAM选择不是通用remoteSQL保证；Omni原地分析、跨云join、transfer与materialized replica也不是同种data movement/fee。[E3][E4][E5][E6]
- **AWS**：Athena federation要看具体connector/engine；当前部分新Glue-catalog connectors无customer Lambda，其他/custom仍有，不能沿用“全部需要Lambda”或“全部无Lambda”。[E7]
- **共同门禁**：画明compute、source、result/cache/spill/replica落点与有效身份；区分扫描、逻辑结果、wire传输与native billable bytes，再结合频率、freshness与治理做TCO。

## 🎯 客户与架构师 Q&A

### Q1: 跨云电商财务分析的业务问题如何定义？

例如将AWS订单/退款、Azure ERP收入与GCP渠道费用按company/期间/币种/订单粒度对齐，解释经营差异。先固定获准字段、join与控制数、as-of水位及谁能看明细/汇总，再决定把compute靠近source还是维护区域Gold。不把跨云来源可连通当跨法域/用途授权，不把数据产品分享当财务过账。

### Q2: 就地查询为什么仍可能带来复制、网络与源负载？

Connector可能在source执行过滤再返回subset，也可能读取文件到consumer执行，后续还会有cache、临时结果或持久report。跨source join的下推覆盖依source/query而定，不保证整条join都在远端。只看表总大小或最后返回20行都不足以估算真实transfer/source扫描/CPU；需要计划与真实meter证据。本轮不会执行或观测客户query。

### Q3: Fabric与Databricks该怎样解释这些边界？

OneLake shortcut是独立pointer，Files不是自动SQL table discovery，Tables还有格式/metadata条件；支持的外部cache会在workspace存文件，identity/connection与DirectLake/T-SQL模式需按实际路径验证，不能笼统说所有source end-user权限透传。Databricks database federation通过JDBC在两端执行，pushdown按source查；federated query不支持常规result/disk cache，多个warehouse也不能假设共用一个连接级总throttle，需保护生产source。[E1][E2]

### Q4: Snowflake与BigQuery是否都是同一种zero-copy？

不是。Snowflake本轮比Iceberg file/catalog路径：可用Snowflake storage或适用的external volume/某些catalog-vended credentials，cloud IAM、文件位置、read/write维护和费用各不同，不等于任意外部OLTP SQL联邦。Omni则可在AWS/Azure数据region运行分析，但query结果、跨云join/transfer、materialized replicas有不同落点/费用与支持约束；不能把原地analytics的费用说明套到跨云落表或所有join。[E3][E4][E5][E6]

### Q5: Athena数据源选择为何还要关心connector family？

Current Glue Data Catalog与Athena-specific/custom connector路径能力不同。部分2026-04-21后新建受支持connector不需要customer Lambda，其他路径仍有Lambda/相关资源；Lake Formation、passthrough、write与source支持也不同。按实际connector/engine确认predicate pushdown、有效source身份、output/临时数据、network与费用，不拿“federated”一个词就排运维或数据副本成本。[E7]

### Q6: 假设的传输量和成本怎样算，怎样避免单位误读？

封存例子明确同一假设wire口径：200次query各返回10GiB，累计2000GiB；区域副本首月initial1000GiB+每日20GiB×30天=1600GiB。另假设同价0.1USD/GiB而非云报价，A基础2000/月+每query compute0.8及transfer1，B基础5000+首月transfer160且每query0.2；故A=2000+1.8N、B=5160+0.2N，在1975次相交、各5555USD。200次时虽copy传输更少，总预算仍更高。真实scan/逻辑/wire/压缩/billableGB/TB不能强行等同，价格未知不能当0。

### Q7: 怎么选择区域Gold、aggregate exchange或继续就地？

低频/强过滤/不允许持久copy先评审source-side聚合；高频相同join与可接受freshness可评区域Gold，但计initial/增量、schema/删除/重述、storage/cache、权限/retention、运维与回滚，第二月预算也不同。PoC固定业务/权限/水位/query cohort，在两端记录实际source开销、transfer、consumer compute与结果控制数；不以合成1975交点或zero-copy口号证明五平台任何一家最低TCO。

## 🧭 架构、决策树与时序

业务授权先于数据位置；对就地query、regional materialization与aggregate exchange分别画compute、transfer、cache/result与治理合同，不将pointer当完整data plane。

```mermaid
flowchart TD
 A[跨云经营对账] --> B[授权字段/业务粒度/水位]
 B --> C{是否允许持久regional copy?}
 C -->|否/低频强过滤| F[获准就地/远端聚合]
 C -->|可允许/高频重复join| G[区域Gold或聚合产品]
 F --> P[验证source/query pushdown与真实transfer]
 G --> I[Initial+增量+删除/重述/target权限]
 P --> V[同结果/水位/权限/native meter]
 I --> V
 V --> R[Compute+API+transfer+storage+ops]
 R --> O[Owner批准路径与报价]
```

```mermaid
flowchart LR
 W[AWS orders/refunds] --> P[Approved remote filters/aggregates]
 Z[Azure ERP] --> P
 C[GCP channels] --> P
 P --> F[In-place federated query path]
 P --> G[Approved regional Gold/aggregate copy]
 F --> R[Consumer join/answer]
 G --> R
 F --> T[Actual source/transfer/compute evidence]
 G --> T
 R --> O[Scoped as-of financial controls]
 K[Cache/temp/result/replica locations] --> T
 I[Effective identity/purpose/region/retention] --> F
 I --> G
 T --> B[Scoped prices/full-cost review]
```

```mermaid
sequenceDiagram
 participant O as Business owner
 participant S as Sources
 participant Q as Consumer query
 participant G as Regional Gold
 participant F as FinOps
 O->>Q: Approved fields/rights/semantics/watermarks
 Q->>S: Supported source-side filtering
 S-->>Q: Authorized subset/result
 O->>G: Separately approve materialization if allowed
 S-->>G: Scoped initial/incremental data
 Q-->>F: Source/transfer/consumer meters
 G-->>F: Copy/refresh/storage/operation meters
 Note over S,F: Logical bytes, wire bytes and billable units differ
```

![跨云电商：compute、传输、区域Gold与结果落点](enterprise-data-ai-20261221/ecommerce-cross-cloud-analytics-placement/architecture.zh-CN.svg)

**Zero-copy不证明零数据移动、零费用、零cache/临时结果或全权限透传；扫描bytes、wire bytes与账单分母不同。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用客户 | Data movement边界 | 工程/治理责任 | TCO/待验项 |
| --- | --- | --- | --- | --- |
| Fabric [E1] | OneLake跨云数据 | Pointer/file/cache/Table-discovery不同 | Source connections/identity/format/水位 | 外部reads/cache/compute/源出口 |
| Databricks [E2] | Foreign DB探索/迁移 | JDBC两端执行；pushdown/source-specific | 生产源负载/连接并发/metadata/结果 | 远端与本地compute/transfer/ops |
| Snowflake [E3][E4] | Iceberg file/catalog分析 | Storage/外部principal/catalog路径不同 | 位置/权限/read-write归属/维护/保护 | Storage API/compute/维护/传输 |
| BigQuery [E5][E6] | Omni多云分析 | 原地analytics≠join/transfer/replica | Region/project/edition/source/result权限 | Source slots/transfer/target/物化 |
| AWS Athena [E7] | 多源lakehouse分析 | Connector family/engine/managed-vsLambda不同 | Pushdown/源身份/network/临时output | Query/source/connector/transfer/storage |

比较具体路径与同业务合同，不把外部文件读取、remote SQL、cross-cloud transfer与regional复制当同一能力。

## 🧪 业务规模、TCO 拐点与七卡报告

合成首月预算：transfer同价假设0.1USD/GiB，A基础2000+0.8/query+10GiB/query，B基础5000+initial1000GiB+20GiB/day×30与0.2/query，得到A单位1.8、B固定5160。Native费率/计量单位未报价，不能据此向客户计费。

`A = 2000 + volume × 1.8; B = 5160 + volume × 0.2`

| 次同scope分析/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 200 | 2,360 | 5,200 |
| 1,975 | 5,555 | 5,555 |
| 10,000 | 20,000 | 7,160 |

合成首月位置预算交点: **1,975** matched cross-cloud queries/month. 1975次来自已声明首月负载/rate假设；第二月、压缩、native费率、query/pushdown或freshness不同都需重算。

同业务query、有效身份、水位与输出，核验source plan/负载、真实wire与billable units、cache/replica落点、schema/删除传播、控制数和native invoice。


## 🛠️ 售前与生产落地 Checklist

- [ ] 先确认跨cloud/region/用途和copy许可
- [ ] 画明source/compute/cache/temp/result/replica位置
- [ ] 按source/query验证pushdown，不只看返回行数
- [ ] Cloud connection权限与最终用户scope分别核验
- [ ] Initial/增量/删除/重述与target水位一起设计
- [ ] Scan/logical/wire/压缩/billable单位不可混用
- [ ] 未知真实rate保留待quote，合成费率不当报价
- [ ] 同cohort测两端开销与完整费用再做生产选型

### 每日能力突破雷达（已核验与未核验分开）

当前原文核验：Databricks federated queries不支持常规result/disk cache；Athena部分新Glue-catalog connectors自04-21后可无customer Lambda，并非所有connector通用；OneLake shortcut支持多类外部cache但会形成workspace副本；Omni原地query与transfer/replica分开收费/治理。不冒称今日launch或实测网络优势。[E1][E2][E5][E6][E7]

### Sources / 来源

- **[E1] [OneLake shortcuts and caching](https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcuts)** — Pointers versus data reads/cache, Tables versus Files, source connection/effective identity and deletion semantics; supported external cache paths create workspace copies.; accessed 2026-12-22.
- **[E2] [Databricks query federation](https://learn.microsoft.com/en-us/azure/databricks/query-federation/database-federation)** — JDBC remote+local execution and per-source pushdown; query cache unsupported for federated queries, no cross-warehouse per-connection throttle. Distinguish database federation from catalog paths.; accessed 2026-12-22.
- **[E3] [Snowflake external-volume access](https://docs.snowflake.com/en/user-guide/tables-iceberg-managing-external-volumes)** — Cloud IAM principal/location and read/write ownership differ; specific catalog-vended-credential paths also exist, so external-volume requirements aren't universal.; accessed 2026-12-22.
- **[E4] [Snowflake Iceberg storage choices](https://docs.snowflake.com/en/user-guide/tables-iceberg-storage)** — Snowflake-provided versus customer storage have different API/maintenance/recovery responsibilities and costs; native storage isn't absent.; accessed 2026-12-22.
- **[E5] [BigQuery Omni architecture and operation families](https://docs.cloud.google.com/bigquery/docs/omni-introduction)** — Remote data-plane processing versus cross-cloud joins/transfers/replicas; results/control-plane placement, regions, editions and pricing differ by path.; accessed 2026-12-22.
- **[E6] [BigQuery Omni loads/filter transfers](https://docs.cloud.google.com/bigquery/docs/load-data-using-cross-cloud-transfer)** — Filtering before transfer, transferred-byte and compute fees, destination/region/project limits; not all operations have identical incremental/caching behavior.; accessed 2026-12-22.
- **[E7] [Athena federated connector families](https://docs.aws.amazon.com/athena/latest/ug/federated-queries.html)** — Current docs: certain new Glue-catalog connectors from Apr21,2026 don't use customer Lambda, while other/custom connector types still do. Source-dependent pushdown/permissions and engine scope need verification.; accessed 2026-12-22.

> 企业电商跨云位置与成本架构；GiB、频率和0.1rate均合成同口径假设，真实native meters/quotes未知。无跨云访问、复制、凭据/连接或配置变更。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
