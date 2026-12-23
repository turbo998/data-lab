# 企业Data+AI业务写回选型 FAQ：湖仓SQL有ACID，为什么仍不能把分析副本当业务命令入口？

> [English](enterprise-transactional-writeback-authority-selection-faq.en.md) · [H5](enterprise-data-ai-20261223/enterprise-transactional-writeback-authority/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261223/enterprise-transactional-writeback-authority/cards.zh-CN.html)
> 订单修改/工单状态等参考架构与合成预算；无真实订单、付款、库存预留、SQL写入、身份修改或云性能实验。 Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先选唯一业务写入权威**：分析问数给建议，受控业务命令服务核当前身份、对象版本、业务规则与结果；不能因为能SELECT/UPDATE就绕过订单或工单工作流。
- **选A保留既有业务系统**：已稳定运行的OLTP/业务API仍管权威状态，湖仓/Agent读经治理副本；通常先复用，不为一个AI入口立即迁库。
- **选B合格原生operational store**：Fabric SQL database、Lakebase应用自有Postgres表、Snowflake hybrid、AlloyDB primary或Aurora可按实际范围入围；需独立验事务、连接、身份、容量、灾备和业务迁移。[W1–W10]
- **不能把“有ACID”和“适合业务写回”画等号**：Fabric Warehouse也有多表事务，SQL analytics endpoint却是复制数据的只读入口；Lakebase synced表又有不同数据所有者。[W1][W3][W5]
- **读新鲜度仍是独立门禁**：Snowflake hybrid默认session一致性与READ_LATEST_WRITES需核；BigQuery CDC runtime merge不必然返回截至此刻的全部变化，更不授权业务命令。[W7][W9]

## 🎯 客户与架构师 Q&A

### Q1: 客户问“Agent既然能查订单，能否顺便改一下地址或工单状态”，架构先改哪里？

先区分获准分析与业务命令。分析支路提供可解释建议/对象引用；命令支路使用当前授权和权威系统的状态版本、业务校验与审批，记录明确操作ID和结果。超时可能是结果未知，不要自动当失败再发一次；先经原业务合同查询/对账。命令成功也不说明分析副本已追平。本文没有执行任何更改，也不生成可运行的订单、支付或库存操作代码。

### Q2: 既然Warehouse也能事务，为什么还要OLTP选型？

ACID描述受支持事务的性质，不承诺所有查询形态、并发、锁、连接、响应目标、业务完整性或API治理。Fabric官方把SQL database用于operational OLTP，把Warehouse用于SQL BI/OLAP且支持多表事务；不能说“Warehouse完全不能写”，也不能据此把其DML直接当零售主交易入口。[W1] 先列具体点查/小写/热点并发、约束、失败恢复、客户端和SLO，再做合格PoC。源模型的数据质量、唯一业务writer和命令幂等不由产品标签自动补齐。

### Q3: Fabric同一个数据库为何会有两个看起来相似的SQL入口？

SQL database本体使用SQL Database Engine承接交易，自动将支持数据复制到OneLake；SQL analytics endpoint对复制的Delta数据提供只读查询，是另一连接上下文。[W2–W4] 它的view/function或SQL security不代表能改源业务表，也不自动等同源角色。自动/near-real-time不是跨系统同事务确认；SQL database暂停时待处理镜像也可能暂停。连接串、服务身份、当前权限、日志/备份、容量和镜像监控分别核；不要将写文件/改副本当源业务回写方案。

### Q4: Lakebase里面的synced表既然是Postgres表，应用为何不能和自己的状态混着改？

Lakebase可承接应用自己的operational tables；synced表则是Unity Catalog到Postgres的托管副本，pipeline拥有其rows和同步columns。[W5] 当前文档说明直接改行会偏离源，直到源key再次变化或full load替换；额外列也可能在full load丢失。它并非绝对没有任何管理员应急写能力，但这种例外不构成受支持的双向业务所有权。应用状态放自有权威表，通过受审键关联同步画像/特征，不让下一次sync覆盖刚完成的业务命令。增量与full load的trigger执行方式不同，不能拿某个trigger当普遍可靠业务发布钩子。

### Q5: Snowflake hybrid tables是否消除了所有一致性和集成边界？

它提供行级锁、enforced keys和受支持的混合事务，不应与普通分析表混淆。[W6] 但当前limitations说明默认session-based reads对别session变化可能有短暂陈旧，需按需求核READ_LATEST_WRITES；不要把“查到一行”当刚才别会话命令的确认。[W7] 同事务hybrid表需在同一database，且streams、replication、dynamic tables等功能不能照抄standard表假设。实际地区/账户、热点/限额、备份恢复和外部事件发布要先核；内部row/object存储副本不是要求应用手工协调的双writer。

### Q6: GCP和AWS为何仍要把primary与分析复制路径分开？

本轮GCP示例选AlloyDB primary读写，自身read pool只读；BigQuery消费合格CDC用于分析，不把max_staleness配置当业务状态锁。[W8][W9] 直接全文还核到：超过窗口的runtime merge仍可只保证max_staleness范围内，不一定包含截至query此刻的全部变化，且可能绕过partition pruning增加扫描。不要沿用旧索引片段的“必定完全最新”。AWS Aurora zero-ETL是事务源向支持的Redshift/SageMaker lakehouse等目标复制，实际engine/region另核；S3 Tables路径为Preview。[W10] 目标分析可用不等于源命令提交或反向同步成功。

### Q7: 数据治理、Agent工具权限和事务成功如何分工？

模型生成的建议不是业务批准，分析角色也不自动获得命令权限。可信后端绑定当前调用者、业务对象、允许动作、预期状态、操作ID和批准证据，在权威服务内处理；返回明确成功/拒绝/待确认，并另记录复制水位。数据库约束、隔离、工具权限、审计和人审各自验收，不能用源SELECT或某个sessionId证明写回授权。这里不实现认证、审批或通用事务协调器，也不宣称跨云原子提交。

### Q8: 怎样比较两条路径的TCO，不让“统一平台”掩盖迁移与停机风险？

现有业务系统满足需求时先评估受控API集成；确需迁移/新应用时，才比较合格原生operational store。两者都计客户端/连接池、热点重试、命令结果对账、同步/副本、事件发布、IAM、备份恢复、网络和on-call，迁移另计并行与回滚。下面A=6500+1100N、B=13500+600N，N百万相同scope命令/月，在14百万相交，只是合成工程预算，不是vendor费率、吞吐拐点或应换库结论。真实尾延迟/失败行为/业务规则先验收，再填报价。

## 🧭 架构、决策树与时序

数据面分权威业务命令与分析读模型；控制面将当前身份、业务状态版本和获准动作绑定到唯一writer。提交结果和下游复制水位分别记录，Agent只呈现可证实的结果。

```mermaid
flowchart TD
 A[Data+AI应用要改业务状态] --> B{已有合格业务writer/API?}
 B -->|是| C[优先复用; 分析读取治理副本]
 B -->|否或明确新业务| D[核原生operational store与业务迁移]
 C --> E[当前身份 对象版本 业务规则 操作ID与批准]
 D --> E
 E --> F[唯一权威服务提交]
 F --> G{结果明确?}
 G -->|未知| H[查询/对账; 不盲目重复]
 G -->|成功或拒绝| I[如实回执]
 I --> J[另核复制水位与消费结果]
```

```mermaid
flowchart LR
 U[Current authenticated user] --> A[Agent or application]
 R[Governed analytics and evidence] --> A
 A --> P[Proposed business command]
 P --> G[Trusted identity rules version and approval gate]
 G --> W[Single authoritative operational writer]
 W --> O[Explicit operation receipt and audit]
 O --> A
 W --> C[Qualified asynchronous change path]
 C --> R
 M[Source destination watermark and reconciliation] --> R
 X[Unknown command outcome] --> Q[Query authoritative operation status]
```

```mermaid
sequenceDiagram
 participant U as Business user
 participant A as Application
 participant B as Business command service
 participant D as Authoritative database
 participant R as Analytical read model
 U->>A: Requested supported state change
 A->>B: Current identity object version and approved operation
 B->>D: Validated single-writer transaction
 D-->>B: Commit result or explicit uncertainty
 B-->>A: Operation receipt or status lookup requirement
 D-->>R: Asynchronous qualified replication
 A-->>U: Supported result; replica freshness separately labeled
 Note over A,R: Reference architecture only; no real commands or writes executed
```

![业务写回：唯一writer与分析读模型分离](enterprise-data-ai-20261223/enterprise-transactional-writeback-authority/architecture.zh-CN.svg)

**ACID、低延迟SELECT、near-real-time、sync成功或sessionId，都不自动授予业务写权限；副本新鲜度与权威命令结果必须分开。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用画像 | 权威写入层 | 分析/同步边界 | TCO/PoC重点 |
| --- | --- | --- | --- | --- |
| Fabric [W1–W4] | SQL业务与OneLake分析 | SQL database或既有合格业务API | Warehouse有事务；analytics endpoint只读复制 | 连接/身份/业务约束/镜像暂停/恢复 |
| Databricks [W5] | 湖仓画像特征加Postgres应用 | Lakebase应用自有权威表/业务API | synced rows/columns归pipeline，非双向主表 | sync modes、full load、连接/配额/事件 |
| Snowflake [W6][W7] | 轻量operational与仓内分析 | 合格hybrid表/业务服务 | session一致性；跨hybrid事务同database | 实际功能/限额/恢复/读取最新与业务校验 |
| GCP [W8][W9] | Postgres业务加BigQuery分析 | AlloyDB primary或既有writer | read pool只读；CDC max_staleness非业务锁 | 运行时merge/扫描/源容量/连接与恢复 |
| AWS [W10] | Aurora应用与原生分析 | 合格Aurora业务writer/API | zero-ETL单向至受支持目标；S3 Tables Preview | engine/region、复制/网络、命令与副本分账 |

按选定产品路径比较，不说所有分析SQL都只读，也不说所有Postgres表都由应用拥有。事务性质、复制方向、当前权限与业务批准是不同合同。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月；N百万相同scope业务命令。A既有业务API集成6500+1100N，B合格目标operational集成13500+600N；只比教学工程预算，native费率、迁移/并行风险和实际P95另填。

`A = 6500 + volume × 1100; B = 13500 + volume × 600`

| 百万合格业务命令/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 1 | 7,600 | 14,100 |
| 14 | 21,900 | 21,900 |
| 30 | 39,500 | 31,500 |

合成业务集成预算交点: **14** million matched qualified business commands/month. 14百万仅令假设相等，不是容量、性能、license或迁库门槛；不能满足业务规则/状态所有权的路径先排除。

未运行数据库、业务命令、写回、同步或权限操作。PoC另测热点并发、旧对象版本、重复/超时结果、同步覆盖、跨会话读新鲜度、当前权限与恢复；本地工作台只验证建议和预算。


## 🛠️ 售前与生产落地 Checklist

- [ ] 明确唯一业务writer及受支持命令/API
- [ ] 区分分析身份、工具权限和业务批准
- [ ] 记录对象版本、操作ID与明确结果状态
- [ ] 超时结果先查权威状态，不默认重发
- [ ] Fabric SQL本体、Warehouse和analytics endpoint分开
- [ ] Lakebase应用表与pipeline-owned synced表分开
- [ ] 核hybrid session consistency、事务scope和不支持功能
- [ ] CDC/zero-ETL方向、水位与源暂停/失败另测
- [ ] 预算含连接、复制、并行迁移、恢复与on-call
- [ ] 没有真实SLO/恢复/业务验收，不将示例直接上线

### 每日能力突破雷达（已核验与未核验分开）

当班现行边界追踪：Databricks12-18 synced-table文档明确pipeline所有权与full-load覆盖/trigger差异；Snowflake当前hybrid limitations列出session一致性和READ_LATEST_WRITES，以及同database事务范围。[W5][W7] BigQuery直接全文将旧indexed“runtime merge完全最新”细化为仍满足max_staleness的结果。[W9] 这是当前合同复核，非同日发布、吞吐排名或客户迁移成功。

### Sources / 来源

- **[W1] [Fabric data-store decision guide](https://learn.microsoft.com/en-us/fabric/fundamentals/decision-guide-data-store)** — Official full decision guide read. Operational transactions map to SQL database; Warehouse supports analytical SQL and full multi-table ACID. Having transactions is not a universal workload-fit guarantee.; accessed 2026-12-24.
- **[W2] [SQL database in Fabric](https://learn.microsoft.com/en-us/fabric/database/sql/overview)** — Official current overview read. Transactional SQL Database Engine and near-real-time OneLake replication are separate paths/connection contexts; current identity, region/network and source ownership still require qualification.; accessed 2026-12-24.
- **[W3] [Fabric SQL database analytics endpoint](https://learn.microsoft.com/en-us/fabric/database/sql/sql-analytics-endpoint)** — Full official page read. The endpoint reads replicated Delta data, not the operational SQL write endpoint; endpoint security applies to that access path. A SQL name alone does not identify authority.; accessed 2026-12-24.
- **[W4] [Fabric SQL database automatic mirroring](https://learn.microsoft.com/en-us/fabric/database/sql/mirroring-overview)** — Full current page read. Automatic supported-table replication into OneLake is not bidirectional business writeback; pending mirroring can pause with an idle paused SQL database. No source/mirror writes executed.; accessed 2026-12-24.
- **[W5] [Lakebase synced tables](https://docs.databricks.com/aws/en/oltp/projects/sync-tables)** — Current December18 official serving/mode/ownership and operations-to-avoid sections read. Applications use their own operational tables; the pipeline owns synced rows/columns. Full loads replace direct row changes, and full-load versus incremental trigger behavior differs. Administrative emergency write capability is not normal bidirectional ownership.; accessed 2026-12-24.
- **[W6] [Snowflake hybrid tables](https://docs.snowflake.com/en/user-guide/tables-hybrid)** — Full official overview read. Operational row-level locking/enforced keys and mixed atomic transactions differ from standard analytic tables; object-storage copies are internal, not an external CDC writeback loop.; accessed 2026-12-24.
- **[W7] [Snowflake hybrid-table limitations](https://docs.snowflake.com/en/user-guide/tables-hybrid-limitations)** — Official consistency/region/transaction/unsupported-feature sections read. Default session-based read consistency has cross-session staleness; READ_LATEST_WRITES qualifies reads. Hybrid tables in a transaction share one database; streams/replication/dynamic tables cannot be assumed supported. Documented bounds are not measured here.; accessed 2026-12-24.
- **[W8] [AlloyDB instance roles](https://docs.cloud.google.com/alloydb/docs/overview)** — Relevant official full HTML sections independently read over HTTPS after web adapter failures. Primary accepts reads/writes; read pools are read-only. This is one selected GCP operational option, not all deployments.; accessed 2026-12-24.
- **[W9] [BigQuery CDC freshness and runtime merges](https://docs.cloud.google.com/bigquery/docs/change-data-capture)** — Current full official HTML freshness/pruning/billing sections independently read. Runtime merge can still return data within max_staleness rather than necessarily latest-now. It can bypass partition pruning; background apply assignments and query work differ. This corrects an older indexed completely-up-to-date example, not a native execution claim.; accessed 2026-12-24.
- **[W10] [Aurora zero-ETL integrations](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/zero-etl.html)** — Full official overview read. Transactional source-to-supported analytics/lakehouse targets, engine/region prerequisites and separate source/target pricing. Aurora PostgreSQL to S3 Tables is Preview. Replication does not make the analytics destination the source transaction writer.; accessed 2026-12-24.

> 企业Data+AI分析/业务写回架构，合成预算；非真实事务、权限认证、支付/库存操作或云性能报告。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
