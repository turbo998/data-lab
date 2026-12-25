# 制造库存协同 CDC 选型 FAQ：镜像更新不是可承诺库存，先核源类型、权限和双水位

> [English](manufacturing-inventory-cdc-medallion-selection-faq.en.md) · [H5](enterprise-data-ai-20261225/manufacturing-inventory-cdc-medallion/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261225/manufacturing-inventory-cdc-medallion/cards.zh-CN.html)
> 制造/供应链企业参考架构；公开连接器合同、合成库存声明和工程预算，非实时库存SLA、完整ATP或业务预留批准。 Verified: 2026-12-25. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **少量受支持业务库→Fabric分析，优先评估原生Mirroring**：但数据库镜像真的复制数据；只有metadata mirroring/shortcut路径是引用原位数据。不能把三种路径都叫零拷贝。[M1]
- **需要长期事件重放、多消费者或已有Kafka团队，评估Debezium+Kafka**：代价是源日志、快照/offset、topic、消费者、目标幂等和运维责任都要有人接；不是自动比托管便宜。[M6]
- **异构源较多且团队不想管CDC基础设施，评估Fivetran；已有批集成资产则评估ADF**：明确logical replication、Query-Based、native CDC与watermark方法，不用“增量”一词隐藏删除/DDL差异。[M7][M8]
- **库存分析先做铜银金，再核库存与预留两类数据水位**：同一报表刷新成功不能证明ERP与WMS同时到齐；日计划可批处理，分钟级异常看板才考虑流路径。
- **订单承诺/预留仍在权威OLTP应用**：分析副本只提供库存协同与风险解释，不能因为复制快或Delta有ACID就获得预留命令权。

## 🎯 客户与架构师 Q&A

### Q1: 工厂库存看板与销售可承诺库存，为什么不是同一个SLA？

库存看板可以解释“某库某SKU在一个已知版本下有多少库存与预留”；订单承诺要保证当前事务、并发预留、在途/质量/安全库存和规则版本。分析副本与WMS/ERP的权威命令入口分开。先约定需要日计划、分钟级风险提示还是实时订单操作，不把所有需求都压到CDC延迟一个数上。

### Q2: Fabric Mirroring对四类源有什么必须先问的限制？

Azure SQL若已启用CDC，当前文档不允许再用Mirroring；源RLS、列权限和masking不自动传播到OneLake。[M2] PostgreSQL要核版本、非Burstable层、可写primary与HA规则；DDL/TRUNCATE和重启reseeding有明确限制，权限同样不自动传播。[M3] Cosmos DB API/backup前提要核，TTL软删除不能当显式delete同等处理。[M4] Snowflake managed tables复制数据、Iceberg路径同步metadata并依赖storage connection；views当前为12小时同步，源warehouse/cloud-services仍收费。[M5] 这些都是具体源合同，不是“支持这个数据库”就全部支持。

### Q3: Debezium、Fivetran和ADF什么时候更合适，删除和DDL怎么办？

Debezium PostgreSQL从一致快照接WAL位置再流到表topic；逻辑解码不提供DDL事件，源日志保留、schema变更与消费者重放另管。[M6] Fivetran提供logical replication与Query-Based；后者删除捕获可选，类型转换/不支持列会影响结果，必须看实际源和目标映射。[M7] ADF factory CDC资源可连续运行，普通pipeline是批；native mapping CDC、自动增量列与自管watermark不同，重命名pipeline/activity可重置checkpoint。[M8] 因此“每日updated_at增量”不能直接宣称捕获删除，任务重跑也不保证业务唯一。

### Q4: Medallion怎么搭，Lambda和Kappa如何取舍？

铜层保留原始快照/变更证据，银层统一SKU/仓/单位、排序去重、删除与更正，金层按库存业务合同输出可解释协同指标。[M9] 日计划可批，重放同一不可变流并复用一套转换逻辑时考虑Kappa；确需低延迟风险路径和独立批量权威核对时考虑Lambda，但必须对齐指标、版本和纠错流程。Lakeflow AUTO CDC的keys/sequencing与snapshot/feed统一模式有明确条件；不能外推为任意源全局事务。[M10] Snowflake Streams是事务offset，不是事件档案；dynamic-table target lag是尽力新鲜度目标，不是周期或保证。[M11][M12]

### Q5: 看板显示库存120、预留35、待出10、安全库存15，可以承诺60吗？

合成单快照算术可用指示量=120−35−10−15=60；这不是完整ATP。若预留来源45秒旧而教学政策要求30秒，就应HOLD，即使库存只有20秒旧；预留未知保持null，不补0。库存50、预留45、待出10、安全库存15时保留−20，不把缺口截成0。离线函数只核声明数量/年龄/完整性，不能证明真实源到齐、获得预留权或执行WMS命令。

### Q6: 五平台、业务规模和TCO如何比较？

Fabric重整合，Databricks重现有工程/流处理资产，Snowflake重已入仓的指标和增量转换，Google Datastream接BigQuery/对象存储，AWS DMS接本云分析组合；都要核连接器源和有效权限。[M1][M10–M14] AWS DMS文档明确没有CDC时延SLA，不能画伪造低延迟排名。[M14] 预算必须含initial load/reseed、源计算和日志保留、网络、目标存储、转换、查询、BI、支持与双跑。A=2400+45N与B=8700+15N仅模拟托管方案/自管事件方案的维护成本，N=源表数，210是合成算术交点，不是源表阈值或厂商TCO结论。

## 🧭 架构、决策树与时序

ERP/WMS源表经快照+CDC进入铜层，银层处理业务键、排序、删除和单位，金层结合库存/预留双水位发布分析版本；权威OLTP应用独立处理订单承诺和预留。

```mermaid
flowchart TD
 A[制造库存协同需求] --> B{是实时订单预留?}
 B -->|是| O[权威OLTP与事务服务; 分析另路]
 B -->|否| C{支持源且主要消费在Fabric?}
 C -->|是| F[先核Mirroring源限制与目标权限]
 C -->|否| D{需要事件重放/多消费者且有Kafka团队?}
 D -->|是| K[Debezium+Kafka; 明确运维责任]
 D -->|否| M[Fivetran或本云CDC/ADF批集成]
 F --> L[铜银金与删除/更正合同]
 K --> L
 M --> L
 L --> V{库存与预留双水位/完整性获准?}
 V -->|未知或过旧| H[HOLD; 显示缺失与版本]
 V -->|是| P[仅发布分析; 不授权预留]
```

```mermaid
flowchart LR
 E[ERP inventory] --> C[Snapshot and CDC]
 W[WMS reservations] --> C
 C --> B[Bronze source evidence]
 B --> S[Silver keys ordering units deletes]
 S --> G[Gold inventory contract]
 G --> V[Dual-watermark publication review]
 V --> A[Dashboard and read-only questions]
 O[Authoritative OLTP service] --> R[Order promise and reservation]
 I[Source/target identity and native policies] -.-> C
 I -.-> A
 P[Versions budget monitoring and recovery] -.-> V
```

```mermaid
sequenceDiagram
 participant E as ERP/WMS
 participant C as CDC and lakehouse
 participant V as Publication reviewer
 participant U as Planner
 participant O as Authoritative business service
 E->>C: Snapshot and ordered source changes
 C->>C: Apply keys units deletes and corrections
 C->>V: Inventory/reservation versions and watermarks
 V->>V: Review both sources and declared completeness
 V-->>U: Analytical version or HOLD with missing evidence
 U->>O: Separate authorized reservation request
 Note over C,O: Analytics never substitutes for an OLTP reservation transaction
```

![制造库存：五平台 CDC 到协同看板](enterprise-data-ai-20261225/manufacturing-inventory-cdc-medallion/architecture.zh-CN.svg)

**复制新鲜度、来源完整性、跨表一致版本、目标权限与业务命令权是五个独立门禁；分析副本不是权威库存事务。**

## 📊 平台与架构选型矩阵

| 平台 | 业务/团队画像 | 源与转换路径 | 权限与源合同 | 延迟/恢复验收 | TCO与迁移 |
| --- | --- | --- | --- | --- | --- |
| Microsoft Fabric [M1–M5][M9] | Fabric/Power BI主栈；支持源库存分析 | Mirroring/ADF→OneLake铜银金 | 源政策不自动传播；逐类型/DDL/删除preflight | 测源/目标/双水位；演练reseeding和暂停 | 源成本+查询/存储/BI/支持；不是全免费 |
| Databricks [M10][M15] | 已有流处理和Unity Catalog团队 | Lakeflow或CDC feed→AUTO CDC | keys/sequencing/edition及模式约束独立核 | 测backfill+乱序/删除/恢复完整路径 | 采集/流计算/SQL/AI/运维；不推断Kafka省钱 |
| Snowflake [M11][M12] | 数据已入Snowflake；指标增量转换 | 伙伴采集→Streams/Tasks或DT | stream是offset；协调snapshot有pipeline边界 | target lag尽力而为；测源到答案及staleness | 采集+warehouse+refresh+BI/支持 |
| Google BigQuery [M13] | Google主栈的CDC分析 | Datastream→BigQuery/对象存储 | 核源支持、backfill、私网和目标政策 | 测source→gold→BI；无本轮SLA成绩 | CDC/目标/转换/查询/BI/网络/支持 |
| AWS Lakehouse [M14] | AWS主栈；DMS和数据平台团队 | DMS→S3/Redshift等分析组合 | full-load+CDC/start position/源日志另核 | DMS不提供CDC时延SLA；演练恢复 | DMS+源/目标+网络+转换/BI/支持 |

五平台分析路径不是同一CDC产品。业务版本和双水位由端到端设计负责；不能以一个connector吞吐、配置target lag或查询成功当完整业务SLA。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：N源表数；A托管原生路径维护=2400+45N，B自管事件路径维护=8700+15N。假设仅为工程教学，不是云价、完整TCO、事件吞吐或团队产能实测。

`A = 2400 + volume × 45; B = 8700 + volume × 15`

| 源表数N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 20 | 3,300 | 9,000 |
| 210 | 11,850 | 11,850 |
| 600 | 29,400 | 17,700 |

合成维护预算交点: **210** source tables. 210仅对应教学线性预算；不意味着210张表应换Kafka，也不替代源支持/恢复与真实报价。

未运行Mirroring、Kafka、Fivetran、ADF、DMS或云查询；本地声明函数只演示库存/预留双水位、unknown和有符号数量，不实现CDC、源完整性验证或完整ATP。


## 🛠️ 售前与生产落地 Checklist

- [ ] 确认看板/计划与权威订单承诺的边界
- [ ] 逐源核版本、层级、类型、PK和DDL限制
- [ ] 明确数据库复制、metadata shortcut与open mirroring
- [ ] 写出初始快照/变更顺序/删除/更正/重放合同
- [ ] 测试TTL、TRUNCATE、schema变更和reseeding
- [ ] 目标RLS/列权限与源权限分别验
- [ ] 库存与预留水位/业务版本分别显示
- [ ] 缺数据HOLD，不补零；负可用量不截断
- [ ] 演练源日志保留、断线、HA与批量补数
- [ ] 补齐源/目标/查询/网络/运维和迁移双跑报价

### 每日能力突破雷达（已核验与未核验分开）

未核到12月25日新发布。最近已核：Databricks Oracle integrated CDC于12月22日GA，Zerobus persistent streams于12月23日Beta，且分阶段推出。[M15] Fivetran当前文档提醒PostgreSQL provider-specific创建API service ID将在2027年2月1日停止接受，不是今天新发布。[M7] Cosmos限制页12月21日更新要复核TTL/删除和权限，不能把更新时间当新能力GA。[M4]

### Sources / 来源

- **[M1] [Fabric Mirroring overview](https://learn.microsoft.com/en-us/fabric/mirroring/overview)** — Official page fetched: database replication, metadata shortcuts and open mirroring are distinct; freshness depends on source/region/change/network factors. Provisioned-capacity mirroring benefits do not make querying, storage and all source costs free.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M2] [Azure SQL mirroring limitations](https://learn.microsoft.com/en-us/fabric/mirroring/azure-sql-database-limitations)** — Official page fetched: existing source CDC prevents mirroring; source RLS/object permissions/masking are not propagated; DDL can reseed; source feature/type restrictions need preflight.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M3] [PostgreSQL mirroring limitations](https://learn.microsoft.com/en-us/fabric/mirroring/azure-database-postgresql-limitations)** — Official page fetched: writable primary, version/tier/HA constraints, no source permission propagation; existing-table DDL and TRUNCATE restrictions; stop/start reseeds.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M4] [Cosmos DB mirroring limitations](https://learn.microsoft.com/en-us/fabric/mirroring/azure-cosmos-db-limitations)** — Official page fetched: API for NoSQL/account backup prerequisites; explicit delete and TTL soft-delete are different; stop/start reseeds. Current page updated December 21, not a verified December 25 release.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M5] [Snowflake mirroring](https://learn.microsoft.com/en-us/fabric/mirroring/snowflake)** — Official page fetched: managed-table replication versus Iceberg metadata/storage connection; views sync every 12 hours; source granular security reconfigured; source warehouse/cloud-services costs remain.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M6] [Debezium PostgreSQL connector](https://debezium.io/documentation/reference/stable/connectors/postgresql.html)** — Official connector page fetched: initial consistent snapshot and WAL-position continuation, table topics, inserts/updates/deletes; PostgreSQL logical decoding does not emit DDL events. Snapshot/offset/retention/consumer behavior are separate contracts.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M7] [Fivetran PostgreSQL connector](https://fivetran.com/docs/connectors/databases/postgresql)** — Official page fetched: logical replication versus Query-Based incremental sync, optional delete capture for Query-Based, type transformations and re-sync. Provider-specific create-connection service IDs are deprecated until February 1, 2027.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M8] [Change data capture in Azure Data Factory](https://learn.microsoft.com/en-us/azure/data-factory/concepts-change-data-capture)** — Official page fetched: factory CDC resource, native mapping data-flow CDC, auto incremental and customer-managed watermark paths differ; pipeline/activity name changes can reset checkpoints.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M9] [Fabric medallion lakehouse architecture](https://learn.microsoft.com/en-us/fabric/onelake/onelake-medallion-lakehouse-architecture)** — Official page fetched: bronze raw, silver enrichment and gold curated data; layer-specific lakehouses/warehouse options and materialized lake-view orchestration. Layer names are not a source-completeness certificate.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M10] [Lakeflow AUTO CDC APIs](https://docs.databricks.com/aws/en/ldp/cdc)** — Official page fetched: keys/sequencing, CDC feed versus snapshots, SCD choices and edition requirements. The documented unified snapshot/feed pattern has explicit ordering and mode constraints; not a generic cross-system transaction.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M11] [Snowflake streams](https://docs.snowflake.com/en/user-guide/streams-intro)** — Official page fetched: transactional change offsets and consumption; a stream is an offset, not a Kafka-style event archive; plain SELECT does not advance it.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M12] [Snowflake dynamic-table target lag](https://docs.snowflake.com/en/user-guide/dynamic-tables-target-lag)** — Official page fetched: staleness target, not refresh interval or guarantee; coordinated pipeline snapshot consistency does not certify external source arrival.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M13] [Google Datastream overview](https://cloud.google.com/datastream/docs/overview)** — Official page fetched: CDC/backfill, BigQuery or Cloud Storage targets and private connectivity; no end-to-end inventory SLA measured here.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M14] [AWS DMS ongoing replication](https://docs.aws.amazon.com/dms/latest/userguide/CHAP_Task.CDC.html)** — Official page fetched: full-load+CDC versus CDC-only; native start positions; explicitly no CDC latency SLA and not real-time replication.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M15] [December 2026 Azure Databricks releases](https://learn.microsoft.com/en-us/azure/databricks/release-notes/product/2026/december)** — Official dated page fetched: Oracle integrated CDC GA December 22 and Zerobus persistent streams Beta December 23; staged rollout. These do not make all connectors or downstream publication exactly-once.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> 面向制造/供应链数据、应用和身份负责人；分析协同与业务库存命令分离，公开合同与合成预算分开。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
