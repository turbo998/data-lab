# 制造库存同步选型 FAQ：镜像、Kafka CDC 与托管接入先验删除/变更契约，再谈实时

> [English](inventory-cdc-contracts-selection-faq.en.md) · [H5](enterprise-data-ai-20261220/inventory-cdc-contracts/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261220/inventory-cdc-contracts/cards.zh-CN.html)
> 合成库存架构与预算教学案例；未运行云端 CDC 性能或正确性实验，不是厂商报价。 Verified: 2026-12-20. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric Mirroring 入围**：现有支持的交易库、分析主要落 Fabric、希望少管理接入组件。数据库镜像是复制，元数据镜像才通过 shortcut 引用；不要都叫零拷贝。[C1]
- **Debezium + Kafka 入围**：事件需要多消费者、可重放与独立流处理，且团队能管理连接器、WAL 保留、积压和权限；不因开源就认定 TCO 最低。[C3]
- **Fivetran / ADF 入围**：多源整合或已有企业接入体系，业务容忍明确的刷新窗口；CDC、增量查询和定时 Copy 是不同契约。[C4][C5]
- **原生驻留平台优先比较**：Databricks Lakeflow、Snowflake Openflow、GCP Datastream、AWS zero-ETL，按实际源版本、网络、DDL 和删除需求验收。[C6][C7][C8][C9]
- **业务边界**：分析库存支持协同，不替代 OLTP 的可用量预留与防超卖事务；任何延迟、水位缺失或复制缺口都要明确显示。

## 🎯 客户与架构师 Q&A

### Q1: 库存协同最容易踩什么坑？

采购、仓储与渠道看同一商品却使用不同库存口径。先定义 on-hand、预留、在途、损耗、单位换算和截止时点；Silver 层对齐键与单位，Gold 层提供带水位的库存视图。分析可建议补货，但下单时必须在交易系统重新核验并原子预留。

### Q2: Mirroring 到底是复制还是零拷贝？

Fabric 数据库镜像把行/表变更复制为 OneLake Delta；元数据镜像只同步目录并通过 shortcuts 访问原位数据。二者的存储、网络与权限评审不同。镜像接入的免费项不等于 Fabric 容量、查询、超额存储或源库成本免费。[C1]

### Q3: PostgreSQL + Fabric 能直接复制生产所有表吗？

不能。官方列表要求 writable primary、受支持版本/规格，Burstable 不支持；源权限不传播到 OneLake。DDL、TRUNCATE、分区表和列类型的限制必须逐表检查，重启可能重新播种全部表。将库存敏感成本列排除或在目标重新配置授权，不能假定镜像继承源 RLS。[C2]

### Q4: 什么时候值得维护 Debezium + Kafka？

当同一变更要供应分析、搜索和事件服务，需要消费者独立重放、明确保留和定制变换时。Debezium 先快照再读 WAL；复制槽积压可增加源 WAL 磁盘压力。为业务键、事件标识、来源位置与幂等消费设计契约，验证更新/删除重放，不把 Kafka 接收成功当全链路 exactly-once。[C3]

### Q5: 为什么托管连接器也要测删除和 DDL？

Openflow PostgreSQL 的更新/删除要求可用 identity key；TRUNCATE 被忽略，列重命名按删除加新增处理。添加列不自动回填旧行。其他连接器必须按各自支持矩阵评审。出现不支持操作时停用下游库存承诺、隔离数据并对账，不能悄悄返回旧库存。[C7]

### Q6: Fivetran 与 ADF 如何取舍？

Fivetran 提供初始同步与增量批处理、多种私网连接；按源/目标与实际 plan 查刷新和收费。ADF Copy/变换适合已有管道、编排与私网运行时，但按更新时间查询可能漏物理删除。没有 tombstone/CDC 或全量对账，就不能声称目标与源库存一致。[C4][C5]

### Q7: 如何证明数据足够新？

同时记录源业务事件时间、源提交位置、接入/合并时间、金层发布时间与报表水位。检查时钟偏差、静默源与心跳；低队列延迟不代表源数据完整。每次来源故障/恢复、DDL、主键变化和历史回填后按业务键对账。

### Q8: 五平台的成本比较用哪个分母？

用同一份日变更量、快照规模、保留期、重放次数、消费路径和目标新鲜度。TCO 加上容量/查询、connector/runtime、源日志、网络、人员和故障恢复；下面的“百万变更/月”仅为合成模型分母，不是某厂商计费单位。

## 🧭 架构、决策树与时序

库存链路以源事务提交为起点，以经对账的金层水位为终点；控制平面负责连接身份、目标权限、数据契约与异常隔离。

```mermaid
flowchart TD
 A[库存同步] --> B{源/类型/DDL 满足原生镜像?}
 B -->|是且主要落 Fabric| F[Fabric Mirroring]
 B -->|否或需多消费者重放| K{有 Kafka 运维能力?}
 K -->|是| D[Debezium + Kafka]
 K -->|否| M[托管接入与明确刷新 SLA]
 M --> L[Lakeflow / Openflow / Datastream / AWS zero-ETL]
 A --> P{只需批量且已有管道?}
 P -->|是| E[ADF / Fivetran + 删除契约]
 F --> T[逐表测试快照 更新 删除 DDL 水位]
 D --> T
 L --> T
 E --> T
```

```mermaid
flowchart LR
 O[ERP/WMS OLTP] --> M[数据库镜像 托管复制]
 O --> C[Debezium CDC]
 C --> K[Kafka 保留/重放]
 M --> B[铜层]
 K --> B
 B --> S[银层 键/单位/删除对账]
 S --> G[金层库存 水位]
 G --> A[问数与协同看板]
 A --> H[人工审核/业务服务]
 H -.原子预留事务.-> O
 P[连接身份 目标行列权限 数据契约] --> M
 P --> C
 P --> G
```

```mermaid
sequenceDiagram
 participant O as WMS OLTP
 participant C as Mirror/CDC
 participant S as Silver 对账
 participant G as Gold 看板
 participant T as 交易预留服务
 O->>C: 已提交库存更新 + 来源位置
 C->>S: 快照/更新/删除记录
 S->>S: 去重 对账 契约检查
 S-->>G: 已验证库存 + 水位
 G->>T: 建议预留（非授权）
 T->>O: 重读并原子预留
 O-->>T: 成功或库存不足
 Note over C,G: DDL/删除未满足时隔离下游，不返回成功形状旧结果
```

![库存 CDC：复制与事件总线两条路径，交易预留留在源库](enterprise-data-ai-20261220/inventory-cdc-contracts/architecture.zh-CN.svg)

**复制成功不是库存承诺；缺删除、缺水位或未对账时暂停下游自动补货。**

## 📊 平台与架构选型矩阵

| 平台/组件 | 接入与客户边界 | 新鲜度/正确性验收 | 开发运维成本 | TCO 与迁移 |
| --- | --- | --- | --- | --- |
| Fabric [C1][C2] | 支持源数据库 Mirroring -> OneLake | 逐表核验删除/DDL/类型/目标权限；无本研究延迟实测 | 托管接入；目标治理与重播仍需运维 | 复制优惠仅部分项；查询/容量/超额存储与源成本分开 |
| Databricks [C6] | Lakeflow Connect -> UC streaming tables | 按具体 connector 发布状态、gateway 和快照验收 | 托管 gateway/staging；源网络与授权仍需配置 | 计入 serverless、gateway、存储；保留数据契约供迁移 |
| Snowflake [C7] | Openflow PostgreSQL -> 当前态 + journal | identity key；TRUNCATE 忽略；rename/backfill 需处理 | 管理 runtime 与表失败恢复 | runtime + warehouse + journal 存储；不承诺源权限继承 |
| GCP / AWS [C8][C9] | Datastream -> BigQuery；RDS zero-ETL -> 支持目标 | 实际源版本/区域/网络/回填与复制完整性 | 托管 CDC；多服务与目标权限分别评审 | 源库 日志 存储 网络和查询不因 zero-ETL 名称免费 |
| 跨平台 [C3][C4][C5] | Debezium/Kafka 或 Fivetran/ADF | 重放幂等 删除覆盖 DDL 失败降级 | Kafka on-call 较多；托管连接器收费与计划需核价 | 比较同保留与重播；批 Copy 不能默认为 CDC 替代 |

所谓 near-real-time 不是固定业务 SLA。不同源的支持与故障恢复差异，比营销上的“零 ETL”更影响库存正确性。

## 🧪 业务规模、TCO 拐点与七卡报告

合成两路径预算：A 低固定费/较高变动费，B 高固定费/低变动费；volume 是百万变更/月。不是平台报价或厂商计费单位；需再加入源 WAL、快照重播、查询、网络和维护成本。

`A = 500 + volume × 15; B = 2500 + volume × 5`

| 百万变更/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 1,250 | 2,750 |
| 200 | 3,500 | 3,500 |
| 800 | 12,500 | 6,500 |

假设路径成本交点: **200** million changes/month. 交点仅比较假设路径 A/B；是否满足删除契约与目标水位是前置条件，不能用低预算绕过。

PoC 目标（非测量）：在相同源库重放初始快照、更新、物理删除、重复投递、DDL、停机恢复；用逐键对账与来源水位验收，并测峰值/持续负载的新鲜度 P95 与源 WAL 占用。


## 🛠️ 售前与生产落地 Checklist

- [ ] 定义库存口径、主键、单位、来源位置与目标水位
- [ ] 逐表核验源版本/类型/分区/主键/DDL/删除支持
- [ ] 源连接使用最小权限；目标行列权限独立验收
- [ ] 验证初始快照、重播、幂等、迟到更新与删除
- [ ] 验证 source HA/PITR、gateway 断网和 WAL 保留告警
- [ ] 不支持 TRUNCATE/rename 时有隔离与对账恢复流程
- [ ] 记录完整月度成本，不把接入优惠当全链路免费
- [ ] 分析建议不直接预留库存；最终执行原 OLTP 原子事务

### 每日能力突破雷达（已核验与未核验分开）

本轮关注“原生托管接入是否降低运维，但仍保持契约可见”。Fabric 12-02 官方总览明确区分数据库/元数据/open mirroring；Lakeflow 12-15 概念页明确 CDC gateway 与 query-based 组件不同；Openflow 文档明确 key/TRUNCATE/rename 边界。[C1][C6][C7] 这些是核验过的近期文档/能力，不是 12-20 当日发布或热度排行。AWS/GCP 以当前支持源/区域矩阵为下一步验收，不编造新增能力。[C8][C9][C10]

### Sources / 来源

- **[C1] [Fabric Mirroring overview](https://learn.microsoft.com/en-us/fabric/mirroring/overview)** — Updated 2026-12-02; database mirroring replicates data, metadata mirroring uses shortcuts; near-real-time is workload-dependent; query compute remains charged.; accessed 2026-12-20.
- **[C2] [Fabric PostgreSQL mirroring limitations](https://learn.microsoft.com/en-us/fabric/mirroring/azure-database-postgresql-limitations)** — Official source: primary only, Burstable unsupported, source permissions not propagated, DDL/reseed and unsupported types must be checked.; accessed 2026-12-20.
- **[C3] [Debezium PostgreSQL connector](https://debezium.io/documentation/reference/stable/connectors/postgresql.html)** — Snapshot then committed change events to Kafka; WAL positions, slots, privileges and connector-specific schema/type behavior.; accessed 2026-12-20.
- **[C4] [Fivetran database connectors](https://fivetran.com/docs/connectors/databases)** — Initial sync and incremental batches; supported-source/network and schema handling are connector-specific; no quoted pricing.; accessed 2026-12-20.
- **[C5] [Azure Data Factory Azure SQL connector](https://learn.microsoft.com/en-us/azure/data-factory/connector-azure-sql-database)** — Copy/transformation and managed/private integration runtimes; scheduled copying is not automatically CDC correctness.; accessed 2026-12-20.
- **[C6] [Lakeflow Connect connector concepts](https://docs.databricks.com/aws/en/ingestion/lakeflow-connect/)** — Updated 2026-12-15; managed CDC includes gateway and staging storage; query-based and streaming connectors differ; release states vary.; accessed 2026-12-20.
- **[C7] [Snowflake Openflow PostgreSQL connector](https://docs.snowflake.com/en/user-guide/data-integration/openflow/connectors/postgres/about)** — Replication key required for updates/deletes; TRUNCATE ignored; column rename is drop plus add; journal and current-state tables.; accessed 2026-12-20.
- **[C8] [Google Datastream overview](https://docs.cloud.google.com/datastream/docs/overview)** — Serverless CDC/backfill into BigQuery or change-event streams into Cloud Storage; source and private-network prerequisites.; accessed 2026-12-20.
- **[C9] [Amazon RDS zero-ETL](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/zero-etl.html)** — Fully managed replication to supported Redshift/SageMaker lakehouse targets; region/engine matrix must be verified.; accessed 2026-12-20.
- **[C10] [Databricks December 2026 release notes](https://docs.databricks.com/aws/en/release-notes/product/2026/december)** — Verified recent managed-connector additions and staged releases; not proof of December 20 availability or source compatibility.; accessed 2026-12-20.

> 仅用于数据架构评审与 PoC；复制正确性、业务 SLA、厂商收费需在实际环境验收。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
