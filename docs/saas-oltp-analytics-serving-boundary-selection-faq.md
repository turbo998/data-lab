# SaaS订单处理与运营看板选型 FAQ：平台有OLTP不代表分析副本能处理订单，零ETL也不是零延迟

> [English](saas-oltp-analytics-serving-boundary-selection-faq.en.md) · [H5](enterprise-data-ai-20261221/saas-oltp-analytics-serving-boundary/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261221/saas-oltp-analytics-serving-boundary/cards.zh-CN.html)
> 合成订单与看板架构/预算；无数据库部署、真实订单、事务负载、复制/联邦查询或云端性能测试。 Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric**：SQL database本身支持OLTP，OneLake与SQL analytics endpoint是自动复制的分析路径；写订单回原事务端，不能把只读分析endpoint当同一事务连接。[O1][O2]
- **Databricks**：Lakebase是managed Postgres，不应再把整个平台概括成只有OLAP。UC→Postgres synced table与Postgres→Delta CDF方向/成熟度不同，原生业务表与分析服务表各有owner。[O3]
- **Snowflake**：Hybrid tables支持事务与约束，不等于standard tables全部语义；session一致性、跨数据库事务范围与Streams/replication等限制要单独评审。[O5]
- **GCP**：AlloyDB与BigQuery可做两个方向的联邦查询，但执行引擎、service account、数据类型和计费仍有边界；一个SQL join不是跨引擎原子写事务。[O6][O7]
- **AWS**：Aurora承担事务、Redshift zero-ETL承接分析副本；目标只读、lag/resync与源停止影响必须暴露给看板，不以zero-ETL承诺业务零延迟。[O8][O9]

## 🎯 客户与架构师 Q&A

### Q1: 客户为什么不能让一个问数endpoint包办下单与看板？

下单要求有权写入、约束、原子事务、并发冲突处理和提交回执；运营看板通常扫描历史/汇总并可接受明示的新鲜度窗口。AI问数是另一个只读/受控查询入口。先把command、read-your-write确认、analytical read和AI解释分流，再讨论是否同workspace/同vendor。平台统一不意味着connection、权限、事务或计费都相同。

### Q2: Fabric SQL database与Warehouse/SQL analytics endpoint怎么辨别？

这里的SQL database是事务引擎，数据自动复制到OneLake Delta供分析；SQL endpoint读的是该副本，文档明确read-only，而源数据库本身用.mdf。原业务提交成功不代表副本瞬间可见，serverless源暂停还会暂停未完成mirroring。Dashboard附source watermark，提交后的订单确认走事务路径；不要把复制说成完全没有第二份数据。[O1][O2]

### Q3: Databricks Lakebase不是也把湖仓表变成事务表吗？

要区分方向与owner。Lakebase原生Postgres表可承担事务应用；synced tables把Unity Catalog数据同步到Postgres服务读取，反向CDF则把Postgres变化写入Delta且当前Public Preview。它们不是自动双向同一事务。应用命令应修改权威业务表，分析发布/服务副本维护另一合同；临时修改目标副本不应替代批准的源修正。[O3]

### Q4: Snowflake Hybrid是否完全代替现有Postgres？

不能仅凭hybrid名词判断。它支持PK/UNIQUE/FK/CHECK等约束与业务事务，但与standard table的约束执行和功能不同；hybrid事务引用的hybrid表需在同一database，默认session-based一致性与READ_LATEST_WRITES选项要按业务选择。Streams、replication、Fail-safe等不支持；迁移需验types、indexes、schema、备份恢复与权限，不能搬用standard table的DR假设。[O5]

### Q5: AlloyDB/BigQuery双向联邦为什么还要访问合同？

AlloyDB→BigQuery用bigquery_fdw，BigQuery执行推下去的查询并回传结果；BigQuery→AlloyDB用EXTERNAL_QUERY，是相反方向。FDW远端权限按cluster service account，不自动逐个检查登录数据库用户的BigQuery IAM。列/行scope、推送过滤、collation/decimal映射、返回规模和billing project都要明确；SQL能join不代表源身份或跨引擎事务被统一。[O6][O7]

### Q6: Aurora zero-ETL能否让Redshift成为当前订单状态的权威？

不能。Redshift集成目标只读，源数据as-is复制，Gold变换另做；源engine/region/key/type/state等限制仍在。源停止时尾部事务可能等恢复才复制，DDL可能触发resync，global failover还可能要重建集成。某些S3 Tables目标是Preview，不能把它的可用性/变更行为借给Redshift。展示lag/状态，修改和最终订单验证仍走Aurora。[O8][O9]

### Q7: TCO与生产PoC要测什么？

同业务读写/分析比例、峰值并发、结果规模、RPO/RTO目标和权限，测事务冲突/回滚、提交后读取、冷启动、lag/resync、权限与query成本，不拿厂商示例OPS当自己实测。合成A共享集成路径与B独立分层协调在300百万业务检查/月相交。另有近期Lakebase Insights inference归属变更：不能以Genie budget blocking当Lakebase总费用硬闸。[O4]

## 🧭 架构、决策树与时序

Order API提交到权威事务引擎并直接确认；异步复制/联邦/服务发布进入分析Gold，运营看板与AI只读查询附新鲜度和权限合同。

```mermaid
flowchart TD
 A[SaaS订单与运营看板] --> B[命令/提交确认/分析/AI读分流]
 B --> C{既有事务与数据平台?}
 C -->|Fabric| F[SQL database OLTP +OneLake分析副本]
 C -->|Databricks| D[Lakebase Postgres +方向明确的sync/CDF]
 C -->|Snowflake| S[Hybrid事务/standard分析 功能另验]
 C -->|GCP| G[AlloyDB/BigQuery联邦方向与SA]
 C -->|AWS| W[Aurora +Redshift只读副本]
 F --> V[事务/新鲜度/权限/恢复/成本验收]
 D --> V
 S --> V
 G --> V
 W --> V
 V --> H[按业务合同发布 不宣称云时延赢家]
```

```mermaid
flowchart LR
 U[SaaS UI/tenant] --> A[Authorized order API]
 A --> T[Authoritative OLTP transaction]
 T --> R[Commit receipt/current read]
 R --> U
 T --> P[Replication/CDC/read federation]
 P --> S[Silver/Gold analytics]
 S --> B[Operations BI]
 S --> Q[Read-only Data Agent]
 L[Freshness/source rights/failover/cost scopes] --> P
 L --> B
 L --> Q
 Q --> H[Business explanation not order authority]
```

```mermaid
sequenceDiagram
 participant U as App
 participant T as OLTP
 participant P as Replication
 participant G as Gold
 participant Q as BI/AI
 U->>T: Authorized command/revision
 T->>T: Validate constraints/current state/commit
 T-->>U: Actual commit receipt/current read
 T-->>P: Committed changes
 P-->>G: Watermark/version/lag or explicit resync
 Q->>G: Authorized analytical query
 G-->>Q: Results plus freshness
 Note over T,Q: Replica visibility is not the commit receipt
```

![SaaS订单：OLTP命令、分析副本与AI读路径分离](enterprise-data-ai-20261221/saas-oltp-analytics-serving-boundary/architecture.zh-CN.svg)

**同vendor、SQL join或zero-ETL不等于一个原子事务；订单确认和最终状态验证必须回到权威业务路径。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用客户 | 事务/分析边界 | 工程运维责任 | TCO/验收 |
| --- | --- | --- | --- | --- |
| Fabric [O1][O2] | SQL/BI集成团队 | SQL database写；endpoint读OneLake副本 | 权限/暂停/lag/事务和BI分流 | OLTP/capacity/replica/query/recovery |
| Databricks [O3][O4] | Postgres+湖仓工程 | Native事务/synced/CDF方向与Preview分开 | Owner/连接/服务发布/预算归属 | Postgres/sync/SQL/Insights/运营 |
| Snowflake [O5] | 仓内事务应用评估 | Hybrid约束/一致性/事务范围与标准表不同 | 功能迁移/索引/备份DR/权限 | Warehouse/hybrid storage/操作治理 |
| GCP [O6][O7] | AlloyDB/BigQuery既有团队 | 双向联邦非共享事务/身份 | SA scope/类型/推送/结果量/账单 | AlloyDB+BigQuery/API/网络 |
| AWS [O8][O9] | Aurora/Redshift团队 | 目标只读/lag/resync/源engine限制 | Key/state/故障切换/Gold隔离 | Aurora/replication/Redshift/恢复 |

不是比谁只有OLTP或只有OLAP，而是同业务合同下选原生事务、复制、联邦与服务发布的组合。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A集成共享路径与B独立事务/分析协调；volume为百万业务检查/月，读写/分析比例、数据规模/权限/恢复目标固定，非厂商价目。

`A = 3500 + volume × 40; B = 9500 + volume × 20`

| 百万业务检查/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 20 | 4,300 | 9,900 |
| 300 | 15,500 | 15,500 |
| 800 | 35,500 | 25,500 |

合成serving路径交点: **300** million business checks/month. 含事务/复制或联邦/Gold/BI/恢复运营；不代表真实TPS、零延迟或最优数据库。

PoC目标非云实测：原子提交/冲突/回滚、read-your-write、cold resume、lag/resync、跨身份/数据类型、失败恢复、成本完整范围。


## 🛠️ 售前与生产落地 Checklist

- [ ] 按command/提交确认/分析/AI读拆连接与权限
- [ ] 明确每份数据owner与sync方向/版本
- [ ] 最终业务状态读权威事务路径
- [ ] 副本附watermark/lag/resync，不承诺瞬时一致
- [ ] 联邦SA/源权限/数据类型与collation单独核验
- [ ] Hybrid/standard/Preview路径恢复合同不混用
- [ ] 冷启动/连接池/事务冲突与query资源隔离
- [ ] 统计OLTP/analytics/Insights完整费用与预算边界

### 每日能力突破雷达（已核验与未核验分开）

当班核验近期变化：Lakebase12-17把Insights inference归属从Genie移至Lakebase，Genie budget block不再约束它；其Postgres→Delta CDF仍Public Preview。Fabric自动mirror是SQL源到Delta复制；Snowflake当前Hybrid是事务路径但不支持Streams/replication等。未把历史搜索摘要或vendor OPS当自测。[O2][O3][O4][O5]

### Sources / 来源

- **[O1] [SQL database in Fabric](https://learn.microsoft.com/en-us/fabric/database/sql/overview)** — Transactional SQL Database Engine and separate SQL analytics endpoint; operational writes and OneLake analytical replicas are distinct.; accessed 2026-12-22.
- **[O2] [Fabric SQL automatic mirroring](https://learn.microsoft.com/en-us/fabric/database/sql/mirroring-overview)** — SQL .mdf versus OneLake Delta copies, auto mirroring; SQL endpoint read-only. Source pause also pauses pending mirroring.; accessed 2026-12-22.
- **[O3] [Lakebase Postgres](https://learn.microsoft.com/en-us/azure/databricks/oltp/projects/)** — Managed Postgres for transactional apps, UC→Postgres synced tables versus Postgres→Delta CDF Public Preview.; accessed 2026-12-22.
- **[O4] [Lakebase release notes](https://learn.microsoft.com/en-us/azure/databricks/release-notes/lakebase/)** — Dec17 Insights inference attribution changes to Lakebase; Genie budgets/block actions no longer stop that inference. Component lifecycle/region gates remain separate.; accessed 2026-12-22.
- **[O5] [Snowflake hybrid table limits](https://docs.snowflake.com/en/user-guide/tables-hybrid-limitations)** — Enforced constraints/session consistency; hybrid transactions within one database. Different capabilities from standard tables; Streams/replication/Fail-safe unsupported.; accessed 2026-12-22.
- **[O6] [AlloyDB to BigQuery lakehouse federation](https://docs.cloud.google.com/alloydb/docs/access-real-time-data-overview)** — bigquery_fdw pushdown/results over service-account access, not automatic per-database-user BigQuery IAM. Types/collation/response limits and BigQuery billing apply.; accessed 2026-12-22.
- **[O7] [BigQuery to AlloyDB federation](https://docs.cloud.google.com/bigquery/docs/alloydb-federated-queries)** — EXTERNAL_QUERY queries AlloyDB from BigQuery; opposite direction to AlloyDB→BigQuery FDW, not one shared cross-engine write transaction.; accessed 2026-12-22.
- **[O8] [Redshift zero-ETL considerations](https://docs.aws.amazon.com/redshift/latest/mgmt/zero-etl.reqs-lims.html)** — Replicated target database read-only, PK/state/type/collation rules; source-as-is replication not arbitrary transform or operational writeback.; accessed 2026-12-22.
- **[O9] [Aurora zero-ETL limitations](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/zero-etl.reqs-lims.html)** — Same-region/engine requirements; stopped source may retain last unreplicated transactions, DDL resync/failover behavior differs by target. S3 Tables path Preview distinct from Redshift.; accessed 2026-12-22.

> 企业SaaS订单/看板架构，全部预算/流程合成，没有实际数据库、租户、订单或负载，也未核定服务SLA/区域配置。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
