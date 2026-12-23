# 制造业主数据入仓选型 FAQ：DDL写了PRIMARY KEY，为什么仍可能有重复供应商和悬空采购记录？

> [English](manufacturing-master-data-key-enforcement-selection-faq.en.md) · [H5](enterprise-data-ai-20261223/manufacturing-master-data-key-enforcement/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261223/manufacturing-master-data-key-enforcement/cards.zh-CN.html)
> 主数据完整性架构与合成行集核对；无真实供应商资料、云SQL、DDL/RELY配置或生产变更。 Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **约束声明、写入强制与质量收据是三件事**：迁移OLTP的DDL成功，不代表分析引擎会拒绝所有重复或悬空引用。
- **选A版本化分析发布前核验**：只要求获准Gold版本在发布时满足合同；选B事务主数据强制加下游核验**：业务请求本身需即时完整性。B不是只给湖仓多写一条PK，两者不能偷换业务要求。
- **按引擎/表类型/约束类型比较**：Fabric所述Warehouse键为NOT ENFORCED；Delta的NOT NULL/CHECK与信息性keys不同；Snowflake standard和hybrid也不同。[P1][P2][P4]
- **RELY不是校验按钮**：Databricks/Snowflake及其他优化器可相信键声明消除join/DISTINCT；假键不仅可能重复数据，还可能改变查询结果。[P3][P5–P7]
- **合成3行master、4行fact发现四类范围**：同厂SUP1重复一组，f1引用歧义、f2悬空、f4缺必需引用；另一厂同名SUP1本来可合法。
- **NULL引用与外键不同**：若业务要求每笔采购必须有供应商，就单独表达NOT NULL/必填规则；外键允许NULL的合同不能自动替代业务必填。

## 🎯 客户与架构师 Q&A

### Q1: ERP强制主键，复制到湖仓后为什么不能假定也强制？

源数据库的写入事务、schema与权限只保护其范围。CDC、文件导入、历史补数、跨工厂合并或人工修复可能进入另一执行路径；目标引擎也可能把PK/FK当信息而非执行拒绝。应登记目标引擎/表类型/约束版本、实际写入路径与业务唯一键。例如供应商编号可能只在company/plant内唯一，不能丢scope后再给单列supplier_id承诺全局唯一。本轮只用synthetic标识，不读取实际供应商或ERP。

### Q2: Fabric、Databricks与Snowflake谁真正执行哪些约束？

Fabric所述Warehouse/SQL analytics endpoint支持的PK/FK/UNIQUE是NOT ENFORCED，添加语法也不是任意SQL Server DDL可直接照搬。[P1] Databricks Delta的NOT NULL/CHECK被执行，PK/FK与当前Public Preview UNIQUE仍为信息性，需核runtime/UC与协议兼容。[P2] Snowflake standard的PK/FK/UNIQUE不执行，但NOT NULL和当前CHECK执行；hybrid的PK必需且执行，支持的FK/UNIQUE也执行。[P4] 不把一个引擎或表类型概括成“五平台都不执行”，也不能为要PK就默认将大分析仓替换成另一类事务表。

### Q3: 为什么给错误的键加RELY还可能让报表更难核？

RELY允许优化器在所支持场景利用唯一/引用保证做消除join或DISTINCT等改写，并不是先扫描数据验证。Databricks与Snowflake明确由用户维持完整性，假保证可能导致结果变化。[P3][P5] BigQuery和Redshift同样警告无效key assumptions可能产生错误结果。[P6][P7] 因而不要为速度收益给未经验证的列乱加键/RELY，也不要把开关关闭后某个结果“对上”当永久业务修复。先修正grain/key合同和获准数据发布流程，查询计划与业务结果分别用合格fixture验收；本轮未修改任何优化设置。

### Q4: 本地3行供应商和4行采购引用核出了什么？

master m1/m2同属plant-a的SUP1，违反该复合键唯一；m3是plant-b的SUP1，本来可合法共存。fact f1引用plant-a/SUP1，有两个匹配故歧义；f2引用plant-a/SUP2，无匹配故悬空；f3引用plant-b/SUP1正常；f4引用NULL，而本例业务要求必填，故另列missing required。模块不挑m1或m2、不自动去重/改供应商、不把NULL并入某个默认实体。summary.json保留输入与结果。这只核声明行集，不能证明源完整、并发写不再违规、真实快照一致或某个云引擎已强制约束。

### Q5: 外键、NOT NULL与CHECK可否互相替代？

不能。外键说明非空引用应指向合格父键，业务必填要另表达；BigQuery的外键合同允许NULL，所以“有FK”不代表每笔都有supplier。[P6] NOT NULL不解决重复或孤儿，单行CHECK也不等于跨表唯一。Snowflake当前CHECK条件TRUE或NULL可通过、FALSE失败，因此需要非空字段时还要核独立非空约束。[P4] 父表唯一、引用可解析、引用必填、数值范围与业务有效时点分别建规则，不用一个constraint名称替全部业务完整性。

### Q6: 只要求分析Gold正确，和每次业务交易即时正确应怎样分架构？

A在明确数据产品revision上核父键唯一、NULL/孤儿/歧义与获准源范围，失败则HOLD不发布Gold；检查和发布之间的新写入必须由版本化快照/合格原子切换等已有能力界定，不能验完后让可变表继续被任意写。B把需要强制的主数据维护放在合格事务服务/数据库，用真实写入约束/事务满足在线合同，再把批准版本送湖仓且继续核下游。若客户要求业务请求当下拒绝违规，A仅批次核验本就不合格；B也不能省略目标补数/转换带来的质量核验。BI/Agent只消费获准版本，不获得修供应商或绕过失败的写权限。

### Q7: PoC与TCO怎样避免只比DDL里有没有PRIMARY KEY？

固定目标完整性时点、产品范围/键、引用必填、质量/保护/恢复与发布SLO。若两条路线都满足同一分析发布合同，合成A=1600+40N、B=7600+10N，N获准数据产品发布/月，在200次/月相交。它不是约束开销、数据库价格或SQL性能；在线即时完整性必需时，先淘汰不满足的路线。计事务master、采集/补数、快照/质量扫描、隔离失败、下游语义、owner复核、RELY维护、回滚和值班。获准synthetic/sandbox PoC覆盖复合键、重复/NULL/孤儿、并发窗口、补数、表类型/协议变化和发布失败；本轮无云性能、优化收益、约束覆盖率或真实采购指标。

## 🧭 架构、决策树与时序

主数据维护权威与分析发布分开：合格事务约束在所需在线边界执行，湖仓对获准版本再核键/引用/必填与转换结果；检查、发布和消费绑定revision，优化器信任不能代替完整性证据。

```mermaid
flowchart TD
 A[制造主数据与采购分析] --> B[明确复合键/引用/必填与完整性时点]
 B --> C{业务写请求需即时强制?}
 C -->|是| D[合格事务master服务/约束; 湖仓另核]
 C -->|仅获准分析发布| E[版本化质量闸门及owner发布]
 D --> F[核目标引擎/表类/约束是否执行]
 E --> F
 F --> G[父键唯一/空值/孤儿/歧义独立核]
 G --> H{声明范围符合且发布绑定同revision?}
 H -->|否| I[显式HOLD; 不盲加RELY/默认实体]
 H -->|是| J[发布获准Gold/语义版本]
 J --> K[受控消费并维持约束信任证据]
```

```mermaid
flowchart LR
 M[Approved master-data maintenance] --> T[Qualified transactional enforcement if required]
 T --> L[Governed versioned lakehouse load]
 S[Approved source/key/nullability contract] --> Q[Snapshot key and reference validation]
 L --> Q
 Q --> H[Explicit duplicates orphans nulls ambiguity HOLD]
 Q --> P[Owner-approved immutable/versioned Gold]
 P --> B[Permitted BI and Data Agent]
 E[Maintained metadata and optimizer trust] --> Q
 V[Publication revision and recovery evidence] --> P
```

```mermaid
sequenceDiagram
 participant O as Data owner
 participant M as Master service
 participant L as Analytical load
 participant G as Gold gate
 O->>M: Approved write and key contract
 M-->>L: Qualified master/source revision
 L->>G: Explicit snapshot plus target constraint semantics
 G->>G: Validate unique parent keys required refs and orphan scope
 G-->>O: Violations/HOLD or declared-row evidence
 O->>G: Approve qualified revision release
 Note over O,G: No real suppliers, database writes, DDL or RELY changes
```

![主数据完整性：写入强制与分析发布分层](enterprise-data-ai-20261223/manufacturing-master-data-key-enforcement/architecture.zh-CN.svg)

**声明PK不等于执行唯一；FK不等于引用必填；RELY不校验数据；声明行集通过不保证完整源或未来并发写入。**

## 📊 平台与架构选型矩阵

| 分析路径 | 适用画像 | 约束执行分工 | 选型边界 | PoC/TCO重点 |
| --- | --- | --- | --- | --- |
| Fabric Warehouse [P1] | Fabric经营分析与语义模型 | 所述PK/FK/UNIQUE为NOT ENFORCED | 非SQL Server全部约束；写入/发布质量另建 | 目标key/ALTER语法/来源/版本与扫描 |
| Databricks Delta [P2][P3] | Delta产品与UC质量治理 | NOT NULL/CHECK执行；keys信息性 | UNIQUE Preview仍不强制；RELY需真实保证 | runtime/protocol、候选唯一/预期与回滚 |
| Snowflake [P4][P5] | standard分析或合格hybrid事务 | standard key不强制；hybrid key不同；CHECK/NN执行 | 按表类/约束类型核，不将hybrid当无代价替换 | key信任、NULL/CHECK、表类与工作负载 |
| BigQuery [P6] | BigQuery分析产品/约束优化 | PK/FK不执行，必须维护有效数据 | FK可NULL；无效假设可能改变结果 | source/目标质量、copy/schema、计划与业务核验 |
| AWS Redshift [P7] | AWS仓内主数据关联分析 | PK/FK/unique信息性；NOT NULL执行 | planning hints不是拒绝违规写入 | ETL完整性、查询假设与Gold发布责任 |

这是选定分析引擎/表类型比较，不宣称每家所有数据库都一样；按客户在线或分析发布时点要求先判合格，再比成本。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月；N获准产品发布，固定同键/引用/必填/保护/恢复与完整性时点。A版本化分析闸门，B事务master加下游核验；仅合格同合同路线可比，不是数据库费率。

`A = 1600 + volume × 40; B = 7600 + volume × 10`

| 获准数据产品发布/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 20 | 2,400 | 7,800 |
| 200 | 9,600 | 9,600 |
| 1,000 | 41,600 | 17,600 |

合成完整性实施预算交点: **200** approved data-product releases/month. 200次/月只是预算线相交；在线即时强制若必需，不合格批次路线不能靠低价入选。

仅本地合成3个master/4个fact与声明compound key/nullability；不连接云、验证真实事务约束、执行DDL/RELY或给出optimizer收益/源完整率。


## 🛠️ 售前与生产落地 Checklist

- [ ] 区分在线写入与分析发布完整性要求
- [ ] 定义company/plant等真正复合键与grain
- [ ] 逐引擎/表类/约束核是否执行及版本
- [ ] 唯一/非空/孤儿/歧义与业务必填分别查
- [ ] 检查与发布绑定同获准revision而非竞态窗口
- [ ] RELY前维持真实数据保证和计划/结果验收
- [ ] 失败HOLD不挑任意master或默认实体
- [ ] 同合同TCO含事务、质量、复核、恢复与值班

### 每日能力突破雷达（已核验与未核验分开）

当前Databricks约束文档把UNIQUE列为Public Preview且仍信息性；不能把“新增UNIQUE语法”写成已执行唯一。[P2] Snowflake当前standard CHECK已被执行，旧的“只有NOT NULL强制”概括也不应沿用；hybrid与standard keys不同。[P4] BigQuery/Redshift/RELY文档明确优化器信任有正确性前提。[P3][P5–P7] 这是现行能力复核，非同日发布宣称。

### Sources / 来源

- **[P1] [Fabric Warehouse and SQL endpoint key constraints](https://learn.microsoft.com/en-us/fabric/data-warehouse/table-constraints)** — The specified PK/FK/UNIQUE forms are NOT ENFORCED; PK/UNIQUE use NONCLUSTERED and constraints are added using ALTER TABLE, not inline CREATE TABLE. Scope is Warehouse/SQL analytics endpoint, not every Fabric storage or transactional service.; accessed 2026-12-24.
- **[P2] [Databricks constraints](https://docs.databricks.com/aws/en/tables/constraints)** — Delta NOT NULL/CHECK are enforced; PK/FK/UNIQUE are informational. Current UNIQUE support is Public Preview with runtime/UC requirements. This does not make informational uniqueness enforced; protocol/client compatibility also needs review.; accessed 2026-12-24.
- **[P3] [Databricks RELY optimization](https://docs.databricks.com/aws/en/sql/user/queries/query-optimization-constraints)** — RELY can allow removal of DISTINCT/joins on supported compute. Owners must maintain validity; unsatisfied constraints can produce incorrect results. Not permission to declare false keys or a reason to disable integrity checks.; accessed 2026-12-24.
- **[P4] [Snowflake constraint types and table categories](https://docs.snowflake.com/en/sql-reference/constraints-overview)** — Standard PK/FK/UNIQUE are not enforced, while NOT NULL and current CHECK constraints are enforced. Hybrid tables require an enforced PK and enforce supported FK/UNIQUE. CHECK true-or-null semantics do not replace NOT NULL. Do not blanket-label all Snowflake constraints informational.; accessed 2026-12-24.
- **[P5] [Snowflake RELY and join elimination](https://docs.snowflake.com/en/user-guide/join-elimination)** — RELY is an assurance that data satisfies key relationships for optimizer use. Invalid key data can change results relative to NORELY. A metadata declaration is not data validation.; accessed 2026-12-24.
- **[P6] [BigQuery primary and foreign keys](https://docs.cloud.google.com/bigquery/docs/primary-foreign-keys)** — Full official page retrieved this round. PK/FK are unenforced and optimizer assumptions require maintained validity. FK nullability differs from a business-required reference; copies/clones/snapshots and schema-change limitations have their own rules.; accessed 2026-12-24.
- **[P7] [Redshift table constraints](https://docs.aws.amazon.com/redshift/latest/dg/t_Defining_constraints.html)** — Uniqueness/PK/FK are informational planning hints; invalid assumptions may produce incorrect query results. NOT NULL is enforced. Redshift is the selected AWS analytical engine here, not a statement about every AWS database or Iceberg writer.; accessed 2026-12-24.

> 主数据完整性架构/合成核对；非真实采购、数据库约束或SQL性能测试。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
