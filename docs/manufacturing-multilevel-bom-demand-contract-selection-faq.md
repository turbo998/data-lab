# 制造业多层BOM问数选型 FAQ：同一个零件出现在两条路径，为什么不能DISTINCT后再算需求？

> [English](manufacturing-multilevel-bom-demand-contract-selection-faq.en.md) · [H5](enterprise-data-ai-20261223/manufacturing-multilevel-bom-demand-contract/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261223/manufacturing-multilevel-bom-demand-contract/cards.zh-CN.html)
> 合成BOM毛需求与平台选型；无真实工艺、工程/采购资料、云SQL、ERP写入、物理装配或操作建议。 Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **可达零件清单不等于数量需求**：同一component沿多个合法BOM位置出现，需要逐路径乘数量再合计，不能全局去重抹掉贡献。
- **选A合格引擎按需展开**：查询频率低、版本/层级/输出有界；选B预展开获准Gold版本**：重复查询多、BI/Agent需稳定低复杂度消费，团队能治理重算/失效。两者都先满足同版本/单位/完整性合同。
- **合成10个KIT需要PART70个**：每KIT有2个SUB，每SUB有3个PART，KIT另直用1个PART；两条路径贡献60与10，不是只数到一个PART或把三条关系相加。
- **Fabric nested CTE不是recursive CTE**：当前Warehouse/SQL endpoint未支持recursive，不能把Fabric SQL database或其他engine的支持直接套过来。[P1][P2]
- **递归查询成功不证明业务完整**：循环、缺BOM、截断、版本/单位错配与路径重复都要独立核；深度/行数限额触发应HOLD，不解除保护只求“跑通”。[P3–P6]
- **毛需求不等于采购建议**：本例不含库存净算、替代料、损耗/良率、批量与交期，也不批准ERP或实际装配动作。

## 🎯 客户与架构师 Q&A

### Q1: 为什么组织树的去重方法不能直接拿来算BOM？

组织图或依赖图常问“哪些节点可达”，同一节点只出现一次可能合理；BOM毛需求问“每条有效位置贡献多少”，同component通过不同路径可能都要算。应保留BOM revision、plant/variant/effectivity、行/位置ID、每父用量和统一单位的业务合同。本轮只对一个已声明获准版本、每件单位each、正整数用量做局部核对，不处理真实工程/工艺资料。DISTINCT零件ID不能替代需求量；也不能把重复投递的同一line ID误算成另一个合法位置。

### Q2: 70个PART如何算出来，哪里容易出错？

合成KIT→SUB每件2，SUB→PART每件3，KIT→PART另1。10个KIT经SUB路径贡献60个PART，直达路径贡献10，毛需求70；summary.json保留两条path及贡献。模块按当前路径检查循环，不用全局visited集合把第二条合法路径删掉；输入关系倒序不改变结果。它要求assembly有完整声明recipe，不能因为找不到子关系就把未知assembly当购买叶子。component节点类别由输入明确声明。这里不是完整MRP、源完整性证明或供应商/工程认证。

### Q3: Fabric Warehouse、SQL database、Spark为什么不能只按Fabric一个名字比较？

Microsoft官方明确Warehouse/SQL analytics endpoint支持standard/sequential/nested CTE但不支持recursive CTE；nested只是CTE内部定义另一CTE，不会自动沿BOM反复展开。[P1] 递归T-SQL文档适用的SQL database in Fabric是另一服务范围，不等于Warehouse支持。[P2] Fabric方案可由合格处理引擎/工作流预展开并发布Gold，供Warehouse/BI/Agent消费；具体Spark/SQL实现要另核runtime、权限、版本和原子发布，不在没有证据时编一条万能recursive SQL。不能因为一个engine缺此语法就说整个平台不能做BOM。

### Q4: Databricks、Snowflake、BigQuery和Redshift如何分工？

Databricks当前支持范围有runtime/SQL版本、递归level/result safeguards与DML限制，语法不能当全平台无限遍历承诺。[P3] Snowflake把anchor/recursive member与最终汇总分开，recursive member不允许GROUP BY/聚合/window等列举构造；数量展开后再在合格外层汇总。[P4] BigQuery有明确iteration guard，官方DISTINCT reachability例子不等于BOM数量结果；Redshift也要求termination并有row/buffer guards。[P5][P6] 本轮不抬高/取消保护，不给任何平台虚构深度、吞吐或成本优胜。选项先满足路径/版本/完整输出合同。

### Q5: 循环、超深和中途LIMIT应怎样对待？

被选产品路径出现循环，应按数据/版本问题显式失败，不把某次重复节点当“已算过”默默跳过。业务预算或引擎深度/输出限额触发时，不能返回部分数量却叫complete；另选合格有界流程、修正BOM或经批准拆分/物化并独立对账。本地模块在缺recipe、cycle、超预算、未知/小数/溢出时抛出明确错误，不输出半截毛需求。客户端page/row LIMIT同样要与完整结果范围区分，尤其Agent汇总不能因SQL返回几行就批准采购。

### Q6: 预展开表是不是更简单且永远正确？

它把计算成本移到受控发布阶段，不消除业务责任。展开结果需绑定source BOM revision、plant/variant/effectivity选择、单位、根产品与规则版本；变更后依赖产品需重算/失效，旧新输出不能无标识混用。查询当前的获准版本不等于历史当时已知版本，也不是授权查看所有工厂配方。逐component保留来源路径/贡献用于对账，但避免把敏感源配置复制到无权使用的Agent。预展开只给分析毛需求；库存、替代、损耗、批量、交期和正式订单由另一个合格规划/业务流程处理。

### Q7: TCO与PoC该怎样固定比较合同？

N千次同scope BOM分析查询/月；固定revision/effectivity、单位、路径与完整输出、身份/保留/恢复SLO。合成A按需=800+90N，B预展开发布=9800+15N，在120千次/月相交。它不是vendor计算费率、查询延迟或真实规划收益；缺递归能力的engine不能未经补齐就当A参与。计展开CPU/扫描、预展开存储/重算、变更失效、权限、检查/回执、失败/人工复核和值班。获准synthetic/sandbox PoC覆盖共享子件、多位置、重复line、cycle、缺recipe、版本/单位不符、限额/截断和发布失败；本轮无云性能、采购节省、缺料减少率或制造优化结果。

## 🧭 架构、决策树与时序

获准BOM版本与根需求先经节点/行/单位/循环和范围核对，再由合格按需或预展开路径生成带贡献证据的毛需求；Gold/BI/Agent只消费批准范围，采购和实际操作保持独立。

```mermaid
flowchart TD
 A[制造BOM毛需求分析] --> B[批准revision/plant/variant/effectivity/单位]
 B --> C[完整recipe与行身份/循环/数量检查]
 C --> D{数据完整且有界展开可用?}
 D -->|否| E[明确HOLD; 不补默认BOM或取消保护]
 D -->|是| F{查询低频且合格engine支持?}
 F -->|是| G[有界按需展开]
 F -->|高频或服务层需简化| H[预展开获准Gold版本]
 G --> I[按路径乘量再按component汇总]
 H --> I
 I --> J[完整范围/权限/回执验收]
 J --> K[分析视图; 采购与执行另行批准]
```

```mermaid
flowchart LR
 B[Approved BOM revision and explicit nodes/positions] --> Q[Effectivity units recipe identity and cycle gate]
 R[Approved root demand quantity] --> Q
 Q --> A[Qualified bounded on-demand expansion]
 Q --> P[Versioned pre-expansion and invalidation]
 A --> C[Per-path quantity contributions]
 P --> C
 C --> G[Component gross demand and completeness evidence]
 G --> V[Owner-approved planning Gold]
 V --> U[Permitted BI and analytical agent]
 X[Independent inventory/substitution/procurement workflow] -.-> V
```

```mermaid
sequenceDiagram
 participant O as Planning owner
 participant D as BOM data product
 participant E as Qualified expansion
 participant A as Analytical consumer
 O->>D: Approved revision effectivity units and root demand
 D->>D: Check declared recipes lines and cycle scope
 D->>E: Qualified bounded request or versioned rebuild
 E-->>D: Full contributions/totals or explicit error
 D-->>O: Reconcile scope and approve analytical revision
 A->>D: Current caller and approved revision
 D-->>A: Permitted gross demand with limitations
 Note over O,A: No engineering data, cloud SQL, ERP writes or physical instructions
```

![BOM毛需求：保留路径贡献而非只列可达零件](enterprise-data-ai-20261223/manufacturing-multilevel-bom-demand-contract/architecture.zh-CN.svg)

**可达不等于数量；shared component不是全局去重对象；缺recipe不是叶子；部分展开不是完整毛需求；毛需求不授权采购或物理操作。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用画像 | 展开方式与范围 | 不能混称 | PoC/TCO重点 |
| --- | --- | --- | --- | --- |
| Fabric [P1][P2] | 获准计算后发布OneLake/Warehouse/BI | Warehouse不支持recursive；其他engine另核 | nested、SQL database与Warehouse非同一能力 | 处理/物化/版本失效/发布与权限 |
| Databricks [P3] | SQL/runtime合格的湖仓展开 | recursive CTE有版本/level/result与DML限制 | LIMIT不是完整BOM或无限处理承诺 | 共享路径/预算/变更重算/结果验收 |
| Snowflake [P4] | 仓内分层展开与汇总 | anchor/member、外层汇总明确分离 | member不可直接套所有aggregate/window语法 | 终止/cycle/类型/路径量与warehouse成本 |
| BigQuery [P5] | GoogleSQL层级数据分析 | WITH RECURSIVE及iteration guard | DISTINCT reachability非数量BOM | 迭代/扫描/共享子件/物化/完整性 |
| AWS Redshift [P6] | Redshift层级/BOM分析 | recursive seed/member与termination/row guards | 提高max rows不修复cycle或业务recipe | buffer/预算/版本/发布与对账 |

比较可交付的有界BOM毛需求分析，不给一个厂商打通用图算法分数，不用语法支持代替工程或业务正确性。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月；N千次同scope BOM查询，先匹配revision/单位/路径/完整性/身份/恢复。A合格按需展开，B预展开发布；非vendor费率、云性能或规划收益。

`A = 800 + volume × 90; B = 9800 + volume × 15`

| 千次同scope BOM查询/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 1,700 | 9,950 |
| 120 | 11,600 | 11,600 |
| 600 | 54,800 | 18,800 |

合成BOM分析实施预算交点: **120** thousand matched BOM analysis requests/month. 120千次/月仅为预算相交；缺功能/完整性方案先淘汰，不由此推断ERP/MRP可替代。

本地合成each整数版：10KIT得到PART70（路径60+10）；仅声明版本毛需求。无工艺/工程有效性、真实BOM/SQL、库存净算、采购/物理动作或云时延实测。


## 🛠️ 售前与生产落地 Checklist

- [ ] Owner确定BOM revision/variant/effectivity和身份
- [ ] 节点类别/完整recipe/line位置ID明确
- [ ] 统一each单位；未知/小数/溢出不猜测
- [ ] 按路径保留共享子件贡献，不全局去重
- [ ] cycle/深度/输出预算触发显式失败不交部分总量
- [ ] 按实际engine/runtime核recursive与外层汇总
- [ ] 预展开变更失效/重算/权限与回滚可核
- [ ] 毛需求与库存/替代/采购/实际执行分开

### 每日能力突破雷达（已核验与未核验分开）

当班Microsoft Learn MCP完整核到Fabric Warehouse/SQL endpoint的nested≠recursive边界；Databricks当前递归支持有runtime和层级/输出保护，Snowflake/BigQuery/Redshift各有member/iteration/row限制。[P1–P6] 业务选型应从“能写WITH”推进到完整路径数量与发布合同，不宣称这些能力均为今日新发布。

### Sources / 来源

- **[P1] [Fabric Warehouse nested versus recursive CTE](https://learn.microsoft.com/sql/t-sql/queries/nested-common-table-expression?view=sql-server-ver17)** — Microsoft Learn MCP search and full fetch verified Warehouse/SQL analytics endpoint supports standard/sequential/nested CTEs but not recursive CTEs. Nested-query depth is not BOM recursive expansion. This scope does not say all Fabric engines lack recursion.; accessed 2026-12-24.
- **[P2] [Recursive CTEs in Transact-SQL](https://learn.microsoft.com/sql/t-sql/queries/recursive-common-table-expression-transact-sql?view=sql-server-ver17)** — Microsoft Learn official search describes recursive BOM examples and applies to specific transactional SQL services including SQL database in Fabric. Do not copy that support into Fabric Warehouse merely because both use T-SQL.; accessed 2026-12-24.
- **[P3] [Databricks recursive CTE](https://docs.databricks.com/aws/en/sql/language-manual/sql-ref-syntax-qry-select-cte)** — Current docs/search specify supported SQL/runtime scope, maximum-level and result-row safeguards; recursive CTE support is not support in UPDATE/DELETE/MERGE. Result LIMIT is not proof of complete business demand. This study does not disable guards or run queries.; accessed 2026-12-24.
- **[P4] [Snowflake recursive CTE](https://docs.snowflake.com/en/user-guide/queries-cte)** — Anchor and recursive member differ; the recursive member excludes aggregates/windows/GROUP BY/ORDER BY/LIMIT/DISTINCT. Final aggregation is separate. Termination, cycle/incorrect projection and timeout risks need explicit handling.; accessed 2026-12-24.
- **[P5] [BigQuery recursive CTE](https://docs.cloud.google.com/bigquery/docs/recursive-ctes)** — Full official page retrieved. Recursive CTE has a documented iteration guard and errors on exhaustion. Reachability examples using DISTINCT do not define quantity-sensitive BOM path aggregation. No support-limit increase or query was requested.; accessed 2026-12-24.
- **[P6] [Redshift recursive WITH](https://docs.aws.amazon.com/redshift/latest/dg/r_WITH_clause.html)** — Recursive seed/member and termination clauses support hierarchical/BOM use. max_recursion_rows and working buffers limit execution; AWS recommends against raising the default row guard. Recursive-member syntax differs from final query aggregation.; accessed 2026-12-24.

> BOM毛需求架构/合成each算术；非工程、采购、物理流程或云benchmark。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
