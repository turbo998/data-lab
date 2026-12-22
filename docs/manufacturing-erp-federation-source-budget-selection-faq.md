# 制造业 ERP 问数选型 FAQ：零复制联邦查询，为什么仍可能挤占生产数据库？

> [English](manufacturing-erp-federation-source-budget-selection-faq.en.md) · [H5](enterprise-data-ai-20261222/manufacturing-erp-federation-source-budget/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261222/manufacturing-erp-federation-source-budget/cards.zh-CN.html)
> 合成读负载与预算工作表；不连接ERP、执行查询、改权限、降级保护或批准生产容量。 Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **选A：低频探索且源端有获准余量**，评估query federation/只读副本；零复制不等于零源CPU、连接、IO或网络。[P1][P2]
- **选B：持续看板、并发问数与稳定业务窗口**，评估CDC/数据库镜像到受治理分析副本；隔离查询不代表capture对源端零影响。[P4]
- **先过业务硬门槛再比价格**：同一数据范围、新鲜度、权限、峰值业务窗口、恢复与一致性要求；不满足者不参与便宜方案评选。
- **三种访问不能混称**：query federation把SQL送往远端；database mirroring复制数据；object/table shortcut引用已有对象/表，不能凭名称当任意ERP直连。[P1][P4][P5]
- **五平台按连接器验**：Databricks/BigQuery/Athena有不同联邦路径；Fabric/Snowflake此处引用的是特定镜像/shortcut能力，不据此宣称跨平台任意源等价。
- **工作表只验假设**：100用户×6图表×12刷新/h=7200逻辑请求；50%假设缓存与1调用系数下3600模型调用/h，20 CPU毫秒/调用得72 CPU秒/h。不是SQL实测或延迟。

## 🎯 客户与架构师 Q&A

### Q1: 零复制为什么不等于不影响ERP？

联邦查询仍可能在远端执行过滤、扫描、聚合，再把结果传回分析引擎。Databricks明确使用两端compute；BigQuery提示源负载、配额与只读副本。[P1][P2] 制造企业白天的库存预留/出库事务与每5分钟刷新的看板共享源资源时，即使不复制数据，也会争用CPU、IO和连接。先让DBA给出分析预算、业务峰值与停止阈值；本轮不连接源，不能凭平均工作表保证事务SLO。

### Q2: 联邦、只读副本、数据库镜像和shortcut有什么差别？

联邦是查询位置/执行方式，只读副本是源端隔离拓扑，两者可以组合，不能简单当互斥产品。数据库镜像复制数据到分析侧，需捕获、水位、重播与对账；Fabric把database mirroring与metadata mirroring分开。[P4] OneLake shortcut是支持对象/表路径的引用，不是把任意ERP SQL变成零影响直连。[P5] 只读副本仍有复制成本/延迟，CDC也有源捕获成本；隔离收益须在目标故障与源高峰下验证。

### Q3: 100个用户为什么不能直接换算100条SQL？

合成工作表先算用户×图表×刷新频率，再乘缓存未命中比例与每图表调用系数。100×6×12=7200逻辑请求/h；50%命中、系数1得到3600模型源调用，假设每次20 CPU毫秒则72 CPU秒。缓存失效到0%变为144 CPU秒，对假设120秒预算超出24秒。每次20 CPU毫秒不是20毫秒响应时间；真实查询可拆分、合并、重试、并行或做本地聚合，系数需测量。工作表不推断同时连接数、峰值、锁等待、IO或P95。缓存必须匹配用户/租户权限、参数、数据水位与失效合同，不能跨受众复用授权结果。

### Q4: 只要有WHERE和LIMIT，就能承诺源端只读少量行吗？

不能。谓词、聚合、连接和LIMIT是否下推，受连接器、表达式、类型与SQL路径影响；分析侧最后只显示10行，不证明远端只扫描10行。[P1][P2][P3] PoC要保存实际计划、远端请求、源CPU/IO/连接与事务指标，区分解释计划和实测。BigQuery联邦路径不能直接依赖maximum bytes billed作为通用成本上限；应按源/连接/服务配额、只读最小权限、获准超时与停止流程分层控制。[P2] 不因接口不支持DML就省去源只读授权，也不为兼容性降低身份/网络/加密保护。

### Q5: 五个平台该怎样进入同一张选型表？

Databricks JDBC federation适合发现、PoC与渐进迁移，高量/低时延需求应同时评估managed ingestion；foreign catalog只镜像元数据。[P1] BigQuery EXTERNAL_QUERY受支持源、region、类型与pushdown约束。[P2] Athena要分当前Glue federated catalog与Lambda data-catalog/custom路径，不能沿用“全部需要Lambda”。[P3] Fabric分别看源匹配的database mirror、metadata shortcut与目标计算。Snowflake Postgres mirroring只证明该特定来源复制，不是任意PostgreSQL/ERP SQL联邦。[P4–P6] 没核实的直连标待核，不凭搜索缺失宣称不存在。

### Q6: 复制之后，可以直接替代ERP承诺库存吗？

不能。分析副本有数据水位与来源一致性边界，不等于跨表/跨系统事务快照。制造看板与Data Agent应呈现库存口径、as-of水位、未知与source generation；可用量承诺/预留仍由获授权交易服务执行。需要跨表一致性、删除处理、schema变化、重播与schema级新增表范围的，逐项定义合同。[P4][P6] Schema级镜像可能自动含未来表，需检查数据范围/治理流程，不把新增表默认公开给全部分析受众。

### Q7: 如何公平算TCO，工作台能批准选型吗？

不能批准。固定变更率、保留、区域与新鲜度假设，N为百万合格分析请求/月，合成A=2000+50N、B=8000+20N在200相交；A包含获准源隔离与连接/查询成本，B包含捕获、存储、目标查询与对账。它不是厂商报价，也没有把每小时工作表偷偷按某个月运行日程换算。真实TCO需同时报源请求/变更量、源/副本容量、capture、目标计算、存储、网络、缓存、权限、恢复和值班；若A影响交易SLO，即使纸面便宜也不合格。可本地运行source-budget.test.cjs，分别测试缓存丢失、精确边界、空白/非法与溢出；这只验证算术，不验证云连接器。

## 🧭 架构、决策树与时序

低频查询与持续分析按获准源预算分流；联邦可对只读副本，复制路径建立Bronze/Silver/Gold与可见水位，问数不绕过交易服务。

```mermaid
flowchart TD
 A[制造ERP看板与问数] --> B[定义同范围/权限/新鲜度与交易SLO]
 B --> C{低频且源端获准余量?}
 C -->|是| D[评估联邦与获准只读副本]
 C -->|否/持续负载| E[评估CDC/镜像到分析副本]
 D --> F[验真实下推/源负载/配额/停止流程]
 E --> G[验capture负载/水位/重播/权限]
 F --> H{硬门槛全部满足?}
 G --> H
 H -->|否| I[显式不合格; 不按低价入选]
 H -->|是| J[在匹配范围比较TCO与运维]
```

```mermaid
flowchart LR
 E[Protected ERP OLTP] --> R[Approved read replica optional]
 R --> F[Connector-qualified query federation]
 E --> C[Approved CDC/database mirroring]
 C --> B[Bronze capture and watermark]
 B --> S[Silver typed scope and reconciliation]
 S --> G[Gold governed metrics]
 F --> Q[Authorized analytical gateway]
 G --> Q
 Q --> A[BI/Data Agent with freshness]
 D[DBA source budgets and stop controls] --> F
 D --> C
 A --> P[Separate authorized transaction service]
 P --> E
```

```mermaid
sequenceDiagram
 participant U as Analyst
 participant G as Governed gateway
 participant R as Read path
 participant E as Protected ERP
 U->>G: Scoped analytical question
 G->>G: Check identity/freshness/source budget policy
 alt Qualified federation
 G->>R: Read-only connector query
 R->>E: Source-qualified pushdown under approved budget
 E-->>R: Result under source semantics
 else Governed replica
 G->>R: Query scoped Gold with watermark
 end
 R-->>G: Result plus scope and freshness evidence
 G-->>U: Bounded answer; no stock reservation side effect
 Note over R,E: This is a design flow, not measured isolation or a global snapshot guarantee
```

![ERP联邦与分析副本：源预算先于便宜结论](enterprise-data-ai-20261222/manufacturing-erp-federation-source-budget/architecture.zh-CN.svg)

**零复制不是零源负载；源CPU秒不是响应时延；只读拓扑、执行路径、复制与对象引用各有合同。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用画像 | 源端与复制合同 | 工程与治理 | 性能/TCO待验 |
| --- | --- | --- | --- | --- |
| Databricks [P1] | 发现/PoC/渐进迁移与既有Lakehouse | JDBC联邦用两端compute；metadata catalog非副本 | 实际pushdown/只读授权；高量另评估ingestion | 源与目标compute/网络/连接；不报固定P95 |
| BigQuery [P2] | 支持来源的EXTERNAL_QUERY与GCP分析 | 源配额/region/type/pushdown；建议只读副本 | 源只读权限/timeout/监控；非通用bytes-billed上限 | 源扫描/复制与查询、网络分别计；峰值待测 |
| Athena [P3] | AWS查询层与连接器适配的外部来源 | Glue federated与Lambda catalog/custom分路径 | connector/网络/spill/权限与实际执行计划 | 源工作、扫描/连接器/传输；不能统称Lambda费用 |
| Fabric [P4][P5] | 已有Fabric且来源适配的持续分析 | database mirror复制；shortcut引用对象/表 | capture水位/目标权限；shortcut不是任意ERP SQL | 源/capture/查询容量/对账；近实时不等于SLO |
| Snowflake [P6] | 匹配Snowflake Postgres的复制范围 | 该特定源mirror不证明任意ERP JDBC支持 | 表/Schema未来表scope；目标授权/业务水位 | 源与复制/存储/查询/治理；不采用厂商秒数为实测 |

这是连接方式与部署边界的比较，不把所有平台强行说成同一源、同一原生连接器或同一事务一致性。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月；N百万同范围分析请求/月，变更率/保留/地域假设固定。A获准联邦/源隔离，B获准复制+目标查询；真实费用需另报CDC量和峰值。每小时工作表与月预算互不自动换算。

`A = 2000 + volume × 50; B = 8000 + volume × 20`

| 百万合格分析请求/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 20 | 3,000 | 8,400 |
| 200 | 12,000 | 12,000 |
| 1,000 | 52,000 | 28,000 |

合成预算交点: **200** million eligible analytical requests/month. 200百万请求/月只是固定假设预算线交点；源SLO不通过的路径不合格，不能靠低价补偿。

72与144是合成源CPU秒/h，不是响应时延；未运行SQL/ERP/云连接器、事务压测或真实配额与成本核验。工作表与单元测试不批准生产。


## 🛠️ 售前与生产落地 Checklist

- [ ] 统一数据范围/新鲜度/一致性与ERP交易SLO
- [ ] 由DBA批准分析源预算、峰值及停止门槛
- [ ] 区分联邦/只读副本/数据库复制/object shortcut
- [ ] 核连接器实际源/region/types/pushdown
- [ ] 源只读最小权限且不降低保护
- [ ] 实测源CPU/IO/连接与事务指标，不用返回行数替代
- [ ] 复制路径验capture影响、水位、重播与新增表范围
- [ ] TCO报源请求与变更量，未知不作零

### 每日能力突破雷达（已核验与未核验分开）

当前Athena文档已区分2026年4月21日后部分Glue federated catalogs的Lambda-free路径，与data-catalog/custom SDK仍需Lambda的路径；旧“联邦一律Lambda”说法需改。Databricks当前文档也区分查询联邦、managed ingestion和scheduled query-based ingestion，不能把后者当CDC。[P1][P3] 这些是当前文档核验，不声称今天首发。

### Sources / 来源

- **[P1] [Databricks database federation](https://docs.databricks.com/aws/en/query-federation/database-federation.md)** — JDBC federation uses remote and Databricks compute; pushdown varies. Ad hoc/PoC/incremental migration differs from managed ingestion or scheduled query-based ingestion. A foreign catalog is not a data replica.; accessed 2026-12-23.
- **[P2] [BigQuery federated queries](https://docs.cloud.google.com/bigquery/docs/federated-queries-intro)** — External queries consume source resources; source-specific quotas, type mappings, regions and pushdowns apply. Read replicas are recommended. Maximum bytes billed is not supported for federation; grant the source connection read-only rights explicitly.; accessed 2026-12-23.
- **[P3] [Athena federated queries](https://docs.aws.amazon.com/athena/latest/ug/federated-queries.md)** — Current docs distinguish Lambda-free Glue federated catalogs for supported connectors from data-catalog/custom SDK Lambda connectors. Do not claim every federation path needs Lambda or that every connector has identical pushdown/spill behavior.; accessed 2026-12-23.
- **[P4] [Fabric database and metadata mirroring](https://learn.microsoft.com/en-us/fabric/mirroring/overview)** — Database mirroring replicates data; metadata mirroring references existing source data through shortcuts. Source support and change volume affect freshness. Query compute remains separately billable.; accessed 2026-12-23.
- **[P5] [OneLake shortcuts](https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcuts)** — Shortcuts reference supported table/object paths, not arbitrary ERP JDBC queries. Source access, caching and governance must be checked for the chosen path.; accessed 2026-12-23.
- **[P6] [Snowflake Postgres data mirroring](https://docs.snowflake.com/en/user-guide/snowflake-postgres/postgres-data-mirroring)** — A specific Snowflake Postgres replication path, not arbitrary PostgreSQL JDBC federation. Explicit table scope differs from schema scope including future tables; vendor latency descriptions are not our measurements or an ERP SLO.; accessed 2026-12-23.

> 企业ERP分析读路径与源预算架构研究；无源访问、权限测试、性能benchmark或生产隔离认证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
