# 制造库存 CDC 选型 FAQ：加一列为何要重灌，复制绿灯为何不等于库存可用？

> [English](manufacturing-cdc-schema-reseed-selection-faq.en.md) · [H5](enterprise-data-ai-20261222/manufacturing-cdc-schema-reseed/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261222/manufacturing-cdc-schema-reseed/cards.zh-CN.html)
> 合成制造库存变更与恒定速率预算；不修改数据库、复制槽、生产表或真实权限，不测云端恢复时间。 Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先选变更合同，而不是先选CDC品牌**：库存数量、单位、批次、仓库键与删除规则变更都可能改变业务含义；字段复制成功不证明历史回填、权限或库存完整。
- **Fabric按来源分别看**：Azure SQL与Azure PostgreSQL Mirroring的DDL行为不同；PostgreSQL现有表DDL需停启，而启动会重灌全部表。源端权限不自动传到OneLake。[P1][P2]
- **托管连接器也有恢复责任**：Lakeflow PostgreSQL仍Public Preview；Openflow的rename是保留旧列再加新列，不能当原地无损改名。[P3][P4]
- **自管Kafka不是通用DDL保险**：Debezium PostgreSQL不发DDL事件；schema、sink映射、键变化、重放和WAL监控仍需团队维护。[P7]
- **Reset的含义不通用**：Copy job Reset不删目标，append可能重复；Fivetran此处表改名re-sync会truncate目标，必须分别审批。[P8][P9]
- **300秒只是合成规划**：120万行按1万行/秒扫描需120秒，期间每秒500条积压6万；每秒应用1500条，净追平能力1000，追平60秒，再验120秒，共300秒。

## 🎯 客户与架构师 Q&A

### Q1: ERP给库存表加一个字段，为何方案评审要重新开门禁？

先区分技术schema与业务语义：新增nullable备注，与把库存单位从件改成箱、改仓库主键或合并批次，不是同等级变更。给每张表记录字段类型、精度、键、删除/截断、历史回填、版本生效和下游使用方；库存承诺仍由OLTP事务服务裁决，分析副本只能提供有水位的经营视图。

### Q2: Fabric Mirroring不是零ETL，为什么还会重灌？

零ETL不等于零数据传输、零恢复成本或同步事务。Azure SQL文档说DDL会让受影响表重新快照，停启Mirroring会重灌全部表；现有CDC等功能还有互斥条件，不能在生产上直接关闭来迁就方案。[P1] Azure PostgreSQL现有表的加/删列和改类型不支持在线DDL处理，需停启，启动同样重灌全部表；TRUNCATE不支持。两种来源的权限都不自动透传，必须重新设计目标访问策略。[P2]

### Q3: 同样是PostgreSQL，Lakeflow与Openflow差在哪？

Lakeflow PostgreSQL为Public Preview；inline DDL开启后可处理新列/停用删除列，改名、类型和主键变化需full refresh；只新选某列也不自动回填历史，槽替换或故障转移可能无错误漏变更。[P3] 当前Openflow原文支持在仍有有效replication key时修改主键，不能沿用旧说法“一切改主键都不支持”；rename按旧列软删除+新列处理，新列历史行不回填，TRUNCATE被忽略。不兼容类型、numeric精度/scale变化会停表，恢复要走明确流程。[P4]

### Q4: GCP/AWS托管CDC能否保证所有DDL自动同步？

不能用总览的supported字样替代精确来源/目标合同。Datastream列出删列、中间插列、改类型/顺序、drop/recreate等可能造成下游损坏或失败；高变更表共享一个slot可造成队头阻塞。[P5] DMS通用列表包含多种DDL，但明确取决于source、target及task settings；快速DDL-DML-DDL与穿过DDL的自定义CDC起点有风险。不要把一个引擎的支持表推广到所有AWS湖仓目标。[P6]

### Q5: Debezium、Fivetran和Copy job分别适合什么团队？

需要多消费方、可控保留与重放，且能承担Kafka/连接器/sink/值班的团队可评估Debezium；PostgreSQL逻辑解码本身不发DDL，增量snapshot期间不支持schema变化，改键有旧键delete/tombstone和新键create语义，消费者必须正确处理。[P7] Fivetran可减少连接器运维，但此处表改名被当新表，full re-sync会清目标，另需保护与对账。[P9] 批量更新且容许周期延迟可评估Copy job，但水位模式不抓删除；Reset清状态不清目标，append重读会重复。CDC模式还要确认具体connector支持，不能把三种restart/reset等同。[P8]

### Q6: 追平时间为何不能用积压量除以目标每秒处理量？

追平期间源库仍持续写入，必须减去到达率。合成假设snapshot期间不应用CDC，120秒×500=60000条积压；净能力1500-500=1000条/秒，故60秒，不是40秒；再加120秒验证，总300秒。若应用率等于或低于500且已有积压，就没有有限追平时间，结果保持null。假设没有网络抖动、键倾斜、重试、源负载下降和额外重灌；不是WAL安全预算或厂商RTO。

### Q7: 变更结束，什么证据才允许下游切换？

记录旧/新schema、snapshot generation、来源可比的checkpoint、水位、行数/关键汇总、删除/改键/空值、精度和权限负向样例。快照未完不要把空表当零库存；保留旧发布版并显示过期，不把部分新旧代混读。按来源runbook由owner批准重灌、回退和发布。不同来源的LSN/offset不能直接数值比较；同一slot名称也不证明连续性。

### Q8: 如何把恢复成本放进五平台TCO？

A为较低固定成本的专用托管摄取预算，B为较高固定成本的可重放CDC服务预算，二者不是厂商标签。N百万变更/月；A=4000+80N，B=12000+40N，200百万/月交点。需另查来源读负载、网关/slot、快照读取、历史重灌、目标计算、网络、值班和演练；不同平台按量单位不能当同等吞吐。预算工作台不证明哪条原生路径更便宜。

## 🧭 架构、决策树与时序

业务变更合同与复制控制面独立；原始快照/CDC进入Bronze，按generation与checkpoint验证后发布Silver/Gold，下游问数只读批准版本。

```mermaid
flowchart TD
 A[库存来源schema变更] --> B{精确connector支持在线处理?}
 B -->|未知或否| C[批准维护/重灌/旧版保留]
 B -->|是| D[核查历史回填/列停用/键与类型]
 C --> E[验证新generation和checkpoint连续性]
 D --> E
 E --> F{有积压且应用率不大于到达率?}
 F -->|是| G[无有限追平; 调整窗口或资源]
 F -->|否| H[对账/权限/删除与业务水位验收]
 H --> I[Owner决定发布与回退]
```

```mermaid
flowchart LR
 P[ERP/WMS OLTP] --> S[Snapshot and CDC Bronze]
 C[Approved schema/runbook control plane] --> P
 C --> S
 S --> V[Silver generation/key/delete/type checks]
 O[Offsets plus source/schema identity] --> V
 V --> G[Versioned Gold inventory]
 I[Destination access policies] --> G
 G --> A[BI or Data Agent]
 A --> R[Insight plus watermark]
 T[OLTP reservation service] --> B[Approved business action]
 R --> B
```

```mermaid
sequenceDiagram
 participant O as Change owner
 participant C as Connector
 participant V as Silver verifier
 participant G as Published Gold
 O->>C: Approved DDL and source-specific recovery plan
 C->>V: Snapshot generation and continuous changes
 V-->>O: Backfill/deletes/keys/types/rights differences
 Note over C,V: Slot name or running status is not continuity evidence
 O->>V: Resolve gaps and approve matched cutoff
 V->>G: Promote reconciled version
 G-->>O: Version and watermark; rollback retained
```

![制造库存schema变更、重灌与发布边界](enterprise-data-ai-20261222/manufacturing-cdc-schema-reseed/architecture.zh-CN.svg)

**CDC在跑、DDL能识别或快照结束，都不证明目标历史值完整、源权限继承或库存承诺可执行。**

## 📊 平台与架构选型矩阵

| 平台/路径 | 适用团队 | DDL/恢复边界 | 运维与治理 | 延迟并发/TCO待验 |
| --- | --- | --- | --- | --- |
| Fabric Mirroring [P1][P2] | Fabric消费、支持的Azure来源 | SQL与PG不同；PG停启全量重灌 | 来源兼容/负载、目标权限、generation对账 | 重灌与业务新鲜度实测；不是源事务SLA |
| Databricks Lakeflow [P3] | UC/Delta摄取、接受Public Preview | inline DDL有条件；改名/类型/键需refresh | 经典gateway连续运行、slots/failover与历史回填 | gateway+pipeline+refresh+值班；同源负载测 |
| Snowflake Openflow [P4] | Snowflake数据消费与连接器运维 | rename软删+加；valid key变更有条件支持 | 运行时/warehouse、journal、NULL与TRUNCATE验收 | runtime/warehouse/保留与恢复；P95待测 |
| GCP Datastream [P5] | BigQuery等目标、托管源复制 | 多种PG schema变更可能失败/损坏 | slot/WAL、热表隔离、源/目标合同 | CDC/backfill+目标计算+网络；吞吐待测 |
| AWS DMS [P6] | AWS原生迁移与持续同步 | 按source/target/settings确认DDL | 顺序变更、目标准备、checkpoint与回退 | replication+目标+日志/演练；无等价算力假设 |
| 跨平台CDC [P7][P8][P9] | Kafka工程团队或托管/批量摄取 | Debezium、Fivetran re-sync、Copy Reset各异 | 重放/sink/去重/删除与被清目标保护 | 保留+运维+重灌+重复处理；不得漏算 |

先比较同一来源与目标合同，再比较平台。生产数据保护和owner批准优先，不为了试验自动停用CDC、删除slot或清空表。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月，N百万变更/月。A较低固定费的专用托管路径，B较高固定费的可重放CDC服务；预算假设含计划内运维/计算，不能按品牌自动赋值。恢复事件、跨云网络和人工演练须按真实需求另行quote。

`A = 4000 + volume × 80; B = 12000 + volume × 40`

| 百万变更/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 8,000 | 14,000 |
| 200 | 20,000 | 20,000 |
| 500 | 44,000 | 32,000 |

合成稳态预算交点: **200** million changes/month. 200百万/月只对应预算线。单次重灌、长事务、日志保留或多消费方会改变总成本；不表示原生吞吐拐点。

本地reseed-budget.cjs验证恒定速率下120秒快照+60秒净追平+120秒验证=300秒。未测试云端复制、DDL、WAL、授权或故障转移；原生latency保持null。


## 🛠️ 售前与生产落地 Checklist

- [ ] 逐来源记录DDL/类型/键/版本支持表
- [ ] 确认新增列历史值、rename/soft-delete与TRUNCATE
- [ ] 批准停启影响范围和来源读负载
- [ ] 记录snapshot generation与source/slot/checkpoint身份
- [ ] 监控WAL与积压，净处理率必须有余量
- [ ] 区分Reset清状态与re-sync清目标
- [ ] 重新验证目标权限和删除/精度/空值
- [ ] 保留旧Gold、明确过期、对账后再发布

### 每日能力突破雷达（已核验与未核验分开）

2026-12-22核验的当前能力：Lakeflow PG页面12月3日仍标Public Preview且inline DDL有条件；Openflow当前原文支持保留有效replication key时的主键变更，与较旧搜索摘要不同，应以当前原文为准。Fabric Copy job文档明确Reset不清目标。这是本轮官方能力与边界追踪，不声称今天发布。[P3][P4][P8]

### Sources / 来源

- **[P1] [Fabric Azure SQL Mirroring limitations](https://learn.microsoft.com/en-us/fabric/mirroring/azure-sql-database-limitations)** — DDL can restart a changed table snapshot; stop/start reseeds all tables. Existing source CDC conflicts with this source path. RLS/object permissions/masking are not propagated.; accessed 2026-12-22.
- **[P2] [Fabric Azure PostgreSQL Mirroring limitations](https://learn.microsoft.com/en-us/fabric/mirroring/azure-database-postgresql-limitations)** — Existing-table DDL and TRUNCATE unsupported; DDL requires stop/restart. Starting reseeds all tables. PostgreSQL source permissions are not propagated.; accessed 2026-12-22.
- **[P3] [Databricks PostgreSQL ingestion limitations](https://docs.databricks.com/aws/en/ingestion/lakeflow-connect/postgresql-limits)** — Public Preview. Inline DDL handles new/inactive deleted columns; rename/type/key changes require full refresh. Failover/slot replacement can miss changes without an error.; accessed 2026-12-22.
- **[P4] [Snowflake Openflow PostgreSQL connector](https://docs.snowflake.com/en/user-guide/data-integration/openflow/connectors/postgres/about)** — Current page supports key changes if a valid replication key remains; rename is soft-delete+add, existing rows not backfilled for new columns, TRUNCATE ignored. Incompatible type/precision changes stop a table.; accessed 2026-12-22.
- **[P5] [Google Datastream PostgreSQL source](https://docs.cloud.google.com/datastream/docs/sources-postgresql)** — Source schema changes can corrupt/fail downstream processing; slots retain WAL and high-churn tables can block a shared stream. Source/destination-specific setup required.; accessed 2026-12-22.
- **[P6] [AWS DMS supported DDL](https://docs.aws.amazon.com/dms/latest/userguide/CHAP_Introduction.SupportedDDL.html)** — Generic operation list is qualified by exact source/target support and task settings. Rapid DDL/DML/DDL and historical CDC starts with intervening DDL can behave unpredictably.; accessed 2026-12-22.
- **[P7] [Debezium PostgreSQL connector](https://debezium.io/documentation/reference/stable/connectors/postgresql.html)** — Logical decoding does not emit DDL events. Incremental snapshots do not support concurrent schema changes; key updates emit old-key delete/tombstone and new-key create.; accessed 2026-12-22.
- **[P8] [Fabric Copy job incremental modes and Reset](https://learn.microsoft.com/en-us/fabric/data-factory/incremental-copy-job)** — Watermark mode cannot detect source deletes. Reset clears incremental state, not destination rows; append can duplicate reloads. Connector-qualified CDC is separate.; accessed 2026-12-22.
- **[P9] [Fivetran PostgreSQL table rename with WAL](https://fivetran.com/docs/connectors/databases/postgresql/troubleshooting/table-rename-wal-resync)** — Renamed schema-qualified table is treated as new and requires full re-sync; this re-sync truncates destination. Not the same behavior as Copy job Reset.; accessed 2026-12-22.

> 公开来源摄取架构比较与本地合成恢复算术；非云基准、库存承诺、WAL容量保证或生产变更批准。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
