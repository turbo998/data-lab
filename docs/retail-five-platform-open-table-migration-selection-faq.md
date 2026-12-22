# 零售集团五平台选型 FAQ：用了开放表格式，为什么迁移指标、权限和问数应用仍要花钱？

> [English](retail-five-platform-open-table-migration-selection-faq.en.md) · [H5](enterprise-data-ai-20261222/retail-five-platform-open-table-migration/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261222/retail-five-platform-open-table-migration/cards.zh-CN.html)
> 企业平台迁移架构与合成预算；不移动数据、改catalog/表格式、升级协议、授予权限或运行跨云性能测试。 Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先按业务与团队选平台**：Microsoft生态/BI协同、Spark与ML工程、SQL仓内治理、GCP分析、AWS可组合湖仓各有适配画像；没有不看负载的全局冠军。
- **开放表只是其中一层合同**：文件/表格式、catalog与写入协调、身份/策略、作业、语义指标、Data Agent/RAG、恢复与值班都要分别迁移/验收。
- **可读不等于可互写，也不等于最新完整**：OneLake虚拟化可能保留旧转换版本或省略不兼容列；Databricks Iceberg reads明确是该路径只读且异步。[P1][P3]
- **别把所有Iceberg看成同一种托管服务**：Snowflake的存储/catalog选项、BQ managed写入边界、AWS table bucket与IAM集成都有不同责任。[P4–P6]
- **选A留在现状**：既有合同已满足、迁移成本回不来；选B渐进迁移**合格候选**：先迁一个Gold业务边界，双跑核对数值/权限/水位/应用，不大爆炸切换。
- **每月便宜不等于期限内省钱**：合成旧月费12000、新9000，一次70000加2个月旧平台重叠得过渡94000；简单回本31.33个月，24个月迁移路径仍更贵。

## 🎯 客户与架构师 Q&A

### Q1: 五个平台分别适合什么客户，怎样避免品牌站队？

把下列画像当架构假设而非性能排名：Fabric适合重用既有Power BI/Entra与统一分析协作；Databricks适合已有Spark/流/ML工程与受治理多引擎需求；Snowflake适合SQL数据产品/共享与仓内语义团队；BigQuery适合GCP数据与SQL/Looker分析；AWS Lakehouse适合S3/Glue/Lake Formation及多个分析引擎的组合。每个画像还要按真实数据源、权限、地域、SLO、技能/值班、AI受众与采购边界核验。不同团队可能分别保留合格平台，再共享获准Gold；不必为所谓统一而迁走所有业务。下面来源验证表互通边界，不宣称证明某品牌对任意画像最便宜。

### Q2: 开放表格式能带走什么，不能自动带走什么？

它帮助兼容引擎理解表数据和相关元数据，但并不自动重建DAX/SQL指标、RLS/列掩码、catalog身份、工作流、告警、Data Agent工具定义、RAG文档ACL、模型版本或审计/恢复流程。即使保留相同文件，目标环境仍需证明同范围数值、有效授权、查询/新鲜度和运维合同。若在同一治理域内换格式，部分策略可以延续；跨catalog/云/身份域则不能直接把“原来有策略”当已迁移。不能为互通扩大原始存储权限或禁用保护。

### Q3: OneLake转换成功，为什么还要核schema和版本？

当前原文区分conversion fails与feature dropped：失败不产生新目标metadata，可能继续保留上个成功版本；成功也可能省略不支持的列或分区特征。[P1] 因而数据产品必须校验所需金额/时间/维度字段、源-目标版本/水位、删除/更新、日志与实际消费引擎。不能因为目录里有Iceberg表就宣称所有字段最新完整。文件夹搬家也不自动重写metadata里的位置引用；应使用支持catalog/表迁移的现有工具，不手工改底层文件。这里不展开存储引擎内部实现。

### Q4: 可被Iceberg客户端读取，就能让多个引擎随意写同一目录吗？

不能。OneLake native Iceberg的create/commit与Delta虚拟Iceberg/shortcut不同，后两者不支持同样的catalog commit。[P2] Databricks Iceberg reads让Iceberg客户端读Delta数据，属于该路径只读，metadata异步生成且版本不一一对应；这不意味着Databricks的所有native Iceberg能力都只读。[P3] BQ managed Iceberg明确要求使用其受支持写入路径，外部改文件或重叠prefix可能导致数据丢失。[P5] 按具体catalog/协议/client协调获准writer，不把“开放”当取消提交并发和生命周期合同，更不在本轮执行写入/清理。

### Q5: Snowflake与AWS的开放表责任为什么仍不同？

Snowflake当前支持其管理的存储与客户external volume，两者数据保护、存储账单和Fail-safe责任不同；catalog管理方式也影响可用特性与读写集成，跨区/云另计实际流量。[P4] AWS S3 Tables是table bucket与s3tables权限空间，结合Glue/分析引擎与自动维护，不等于普通S3文件夹加任意通用bucket策略即可。[P6] 选型要列谁拥有存储、谁能提交、谁维护、谁恢复、谁付费与谁执行细粒度策略；不用“都是Iceberg”抹平服务边界。当前V3支持也不代表每个reader/client或跨格式转换都支持全部特性。

### Q6: 怎么从零售会员/订单Gold渐进迁移，而不是重建一切？

先选单个获准业务产品，固定订单/行/币种/有效时间/受众与指标版本。盘点source capture→Bronze/Silver→Gold、catalog/身份、指标、BI/Agent/RAG及恢复依赖；先在隔离目标验证只读消费，再按支持的写入/变更路径做双跑。按同一快照/水位核金额、未知、权限允许与拒绝、删除/修订、查询结果完整性、P95/并发与成本。设计明确owner批准的切换、停止条件与回退，保留获准源直到验收，不把一个SELECT成功当全应用迁完，也不自动把所有平台SQL/DAX/YAML视为可互换。

### Q7: 稳态TCO便宜，为什么24个月仍可能不值得迁？

合成默认N=100百万同scope分析任务/月时，A=5000+70N=12000，B=7000+20N=9000。一次迁移70000，加新平台运行期内旧平台重叠2个月×12000，过渡94000；每月差3000，简单回本31.33个月；24个月留旧288000，迁移310000。迁移期限表是固定默认场景，修改H5月用量/单价不会自动改该表。假设未计折现、增长、税费与风险，不是厂商节省承诺。一次费应包括指标/权限/作业/Agent重做、验证与人员；稳态费包含源、计算、存储、AI、网络、许可、治理与值班。先过业务硬门槛，再算期限TCO；无正节省就没有正回本期。

## 🧭 架构、决策树与时序

按Gold业务产品把数据平面与catalog/身份控制、指标/应用和恢复责任逐层验收；开放表互通只是迁移的一部分。

```mermaid
flowchart TD
 A[零售集团五平台整合] --> B[固定业务合同/团队/地域/治理/SLO]
 B --> C{现状是否合格?}
 C -->|否| D[评估满足硬门槛的候选路径]
 C -->|是| E[保留现状作为真实基线]
 D --> F[核表/catalog/writer/身份/指标/Agent依赖]
 E --> F
 F --> G[单个Gold产品隔离验证和双跑]
 G --> H{数值/拒绝/水位/恢复均合格?}
 H -->|否| I[停止或回退; 不以低价补偿]
 H -->|是| J[包含迁移与重叠的期限TCO]
 J --> K{目标期限内有可接受收益?}
 K -->|否| L[保留或缩小迁移范围]
 K -->|是| M[Owner批准渐进切换]
```

```mermaid
flowchart LR
 S[Retail OLTP and approved capture] --> T[Open-table data plane]
 C[Catalog identity policy and writer coordination] --> Q[Qualified source/target engines]
 T --> Q
 Q --> G[Governed Gold business product]
 G --> M[Versioned metrics and BI]
 G --> A[Agent tools and scoped RAG]
 M --> V[Parallel value/access/freshness/recovery checks]
 A --> V
 O[Existing platform baseline and operations] --> V
 V --> R[Owner-approved cutover or rollback]
 H[Migration overlap and horizon budget] --> R
```

```mermaid
sequenceDiagram
 participant B as Business owner
 participant S as Existing platform
 participant T as Qualified target
 participant V as Acceptance gate
 B->>V: Fix product scope metrics identities watermark and SLO
 S-->>T: Approved compatible table/catalog access
 T->>T: Recreate qualified policies jobs metrics and tools
 S-->>V: Baseline values denials freshness and costs
 T-->>V: Matched values denials freshness and costs
 V->>V: Check required schema versions deletes recovery and horizon
 alt Any hard gate fails
 V-->>B: Stop or retain approved baseline
 else All required evidence accepted
 V-->>B: Reviewable gradual-cutover decision
 end
 Note over S,T: No table conversion, file movement, grants or cutover executed in this study
```

![五平台渐进迁移：数据可读只是第一道门](enterprise-data-ai-20261222/retail-five-platform-open-table-migration/architecture.zh-CN.svg)

**开放格式不是全应用可移植；读取不是写入权限；转换成功不是字段/水位完整；月费下降不是期限内回本。**

## 📊 平台与架构选型矩阵

| 平台画像 | 适用团队/生态假设 | 互通与退出边界 | 责任/治理需验 | TCO/迁移重点 |
| --- | --- | --- | --- | --- |
| Fabric [P1][P2] | 既有Power BI/Entra与统一分析协作 | Delta/Iceberg虚拟化与native Iceberg写入分开 | 转换日志/字段/水位；catalog/read API与身份合同 | 容量/源/BI/AI/治理；语义/权限与自管切换不能漏 |
| Databricks [P3] | Spark/流/ML与UC工程团队 | Iceberg reads是Delta的异步只读兼容路径 | 版本对应、runtime/client与writer支持；非全平台只读 | compute/平台/online/ops；作业/指标/Agent与协议迁移 |
| Snowflake [P4] | SQL数据产品/共享/仓内语义团队 | Snowflake或external catalog、内外存储不同 | 保护/恢复/Fail-safe归属、访问与跨云流量 | warehouse/services/storage/egress；表达式与共享依赖 |
| BigQuery [P5] | GCP数据与SQL/Looker团队 | managed Iceberg可外读，不允许随意外改文件 | 支持写入路径/独立位置/连接身份与策略 | 查询/容量/存储/网络/AI；SQL与模型/流程重建 |
| AWS Lakehouse [P6] | S3/Glue/LF与多引擎组合团队 | S3 Tables专用table bucket与集成权限空间 | catalog/engine/IAM协调、维护与恢复owner | 存储/引擎/维护/治理/值班；组件集成不等于零工程 |

客户画像是待验证的架构适配判断，不是厂商排名。开放表、兼容读取、catalog写入、权限与业务应用逐层评估。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月；N百万同scope分析任务，固定查询/AI组合、数据/身份/水位/SLO。A现状，B合格候选，不指定品牌赢家。下方迁移期限是N=100的固定独立情景，不随输入自动变化。

`A = 5000 + volume × 70; B = 7000 + volume × 20`

| 百万合格分析任务/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 5,700 | 7,200 |
| 100 | 12,000 | 9,000 |
| 500 | 40,000 | 17,000 |

合成稳态预算交点: **40** million matched analytical tasks/month. 40百万任务/月是月费线交点，不是迁移回本。固定N=100情景简单回本31.33个月，24个月不能声称已省钱。

未创建/转换/迁移表、操作catalog、改权限、跑五云查询或切换应用；无实测兼容率、P95、迁移成功率或厂商节省。


### Migration horizon / 迁移期限

合成假设：一次性迁移 USD 70,000，旧平台月费 USD 12,000，新平台月费 USD 9,000，旧平台重叠运行 2 个月。

迁移加双跑成本 USD **94,000**；稳定月度节省 USD **3,000**；从新平台开始运行起的简单回本期：**31.33 个月**。24 个月内：旧路径 USD **288,000**，迁移路径 USD **310,000**。无正节省时无正回本期；未包含折现、增长、税费和风险。


## 🛠️ 售前与生产落地 Checklist

- [ ] 先固定业务产品/团队/地域/治理/SLO
- [ ] 盘点表、catalog、writer、身份、作业、指标与Agent依赖
- [ ] 区分native写入与虚拟/只读兼容路径
- [ ] 校验必需字段/版本/水位/删除与转换日志
- [ ] 禁止手改托管文件或未经协调多引擎写入
- [ ] 对照同范围允许/拒绝、数值、性能和恢复
- [ ] TCO包含一次费、双跑、AI/网络/治理与值班
- [ ] Owner批准阶段切换/停止/回退，不按品牌或月费单指标决定

### 每日能力突破雷达（已核验与未核验分开）

当前OneLake文档明确转换失败保留旧版本与成功但省略不支持列的两类结果；native Iceberg IRC写入和Delta虚拟metadata的只读兼容也分开。[P1][P2] Databricks UniForm入口现重定向Iceberg reads，文档明确异步与客户端只读边界；Snowflake当前还区分其管理存储和客户external volume。[P3][P4] 当前能力不等于所有reader/策略/应用天然互通，本轮未做互通测试。

### Sources / 来源

- **[P1] [OneLake Delta/Iceberg metadata virtualization](https://learn.microsoft.com/en-us/fabric/onelake/onelake-iceberg-tables)** — Conversion failure can retain the previous converted version; successful conversion can omit unsupported columns/partitioning. Logs, required schema and source-to-target versions must be verified. Moving folders alone does not rewrite absolute references.; accessed 2026-12-23.
- **[P2] [OneLake Iceberg metadata API](https://learn.microsoft.com/en-us/fabric/onelake/table-apis/iceberg-table-apis-overview)** — Native Iceberg create/commit differs from read-compatible virtual metadata over Delta or table shortcuts. Supported clients coordinate storage writes and catalog commits; row-read/security APIs have distinct roles.; accessed 2026-12-23.
- **[P3] [Databricks Iceberg reads, formerly UniForm entry](https://docs.databricks.com/aws/en/delta/iceberg-reads)** — Async metadata enables Iceberg reads of Delta data; this path is read-only for Iceberg clients, not a blanket statement about native Iceberg tables. Delta/Iceberg versions need explicit correspondence; writer compatibility changes require planning.; accessed 2026-12-23.
- **[P4] [Snowflake Iceberg table storage and catalogs](https://docs.snowflake.com/en/user-guide/tables-iceberg)** — Current storage choices include Snowflake-managed storage or customer-managed external volumes, with different protection/billing. Catalog choices/read-write support and cross-region egress must be qualified; not all Iceberg tables have identical Fail-safe or feature support.; accessed 2026-12-23.
- **[P5] [BigQuery Iceberg managed tables](https://docs.cloud.google.com/bigquery/docs/biglake-iceberg-tables-in-bigquery)** — Customer-owned buckets and external reading do not authorize direct external file changes. BigQuery warns untracked/overlapping-prefix or externally modified files can be lost/corrupt; use supported managed write paths.; accessed 2026-12-23.
- **[P6] [AWS S3 Tables and table buckets](https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-tables.html)** — Iceberg table buckets, managed maintenance, distinct s3tables IAM namespace and Glue/analytics integration. Current docs include V3 support, not universal support in every reader or a complete semantic/governance migration.; accessed 2026-12-23.

> 零售企业平台画像、开放表退出路径与合成期限经济性；无格式内部源码研究、生产迁移或云benchmark。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
