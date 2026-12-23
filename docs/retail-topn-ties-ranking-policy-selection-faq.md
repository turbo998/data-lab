# 零售TopN问数选型 FAQ：“前三商品”为什么可以合理返回3、4或5行？

> [English](retail-topn-ties-ranking-policy-selection-faq.en.md) · [H5](enterprise-data-ai-20261223/retail-topn-ties-ranking-policy/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261223/retail-topn-ties-ranking-policy/cards.zh-CN.html)
> 手写五SKU定义示例与合成预算；无销售数据、native SQL、推荐模型、客户排序或商业决策执行。 Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先确认客户说的“前三”**：最多3个商品位置、竞赛名次不大于3、前三档不同销售额，是三种业务政策；不能由Agent随意挑ROW_NUMBER/RANK/DENSE_RANK。
- **合成反例**：A/B销售额100，C/D为90，E为80；按sales降序、SKU升序取3个位置得A/B/C；按sales的RANK<=3得A/B/C/D；DENSE_RANK<=3得全部5个。
- **选A单一受审报表定义**：少量稳定看板用现有平台明确政策与排序。**选B共享版本化排名语义**：多个报表/Agent复用时统一粒度、指标、范围、ties与显示顺序；不是另建排序算法。
- **稳定顺序与保留并列要分开**：为精确位置加唯一tie-breaker；要保留相同sales为同名次时，不能把唯一SKU偷偷加入业务排名表达式。[K1–K6]
- **结果页完整不等于排名正确**：先按获准租户/期间/币种聚合到SKU，再排名和过滤；分页、展示与业务命令另验。

## 🎯 客户与架构师 Q&A

### Q1: 客户问“本月前三商品”，售前为什么不能直接写LIMIT3？

先确认是只展示最多3个位置，还是所有进入前三名次的并列商品，或前三档不同指标值。还需明确月历、净/毛销售、退货、币种、地区/租户范围及SKU粒度。一条SQL成功、结果正好3行，不能证明回答了客户真正的问题。语义层/Agent说明应该给出完整排名政策；有歧义先澄清，而不是让模型凭习惯选函数。

### Q2: 3、4、5行的例子如何核对？

手写五SKU：(A,100)、(B,100)、(C,90)、(D,90)、(E,80)，均为相同合成单位。精确位置按sales降序、SKU升序编号1到5，前三为A/B/C。只按sales排的竞赛RANK是1/1/3/3/5，<=3返回4行；DENSE_RANK为1/1/2/2/3，<=3返回5行。本地基础排序/定义核对过这些结果，不是任何云SQL或真实商业排名。三条结果都可能符合不同明确政策，不能把行数不同直接判成平台错误。

### Q3: 为什么给ORDER BY多加一个SKU，可能修好一个问题却破坏另一个？

要恰好最多3个位置时，需要获准且稳定的tie-breaker，否则同sales的商品谁占最后位置可能不稳定。[K1][K2][K6] 但若业务名次应只由sales定义，把唯一SKU放进RANK/DENSE_RANK的同一ordering会拆开原本并列组。应区分业务rank表达式与最终展示顺序：按sales保留名次，再按sales/SKU显示；位置政策才在ROW_NUMBER中使用其获准tie-breaker。最后的结果输出也要有明确排序，窗口内部order不自动等于展示顺序。

### Q4: 五平台能否照抄同一个排名模板？

先复用相同业务政策，不照抄全部语法/默认值。Fabric三种SQL入口支持范围按文档核，ROW_NUMBER为临时query值，不能拿它替代商品主键。[K1] Databricks明确nonunique order会不确定。[K2] Snowflake RANK/DENSE_RANK区分是否留空名次。[K3][K4] BigQuery本轮官方索引也说明peer ROW_NUMBER不确定。[K5] Redshift对未指定/不唯一order同样有明确警告。[K6] 分区、NULL、collation、数值精度、外层过滤/排序与实际引擎另验；不承诺统一QUALIFY或WITH TIES语法，也未跑native SQL。

### Q5: 业务粒度、权限、空值和刷新会怎样改变榜单？

先把合格事实按获准租户/地区/期间及同币种/定义聚合到SKU，避免对订单行或重复join行直接排名。未知sales不是默认0；是否排除或单列由业务政策明确。行级授权和允许用途贯穿查询，不能先做跨租户全局榜再假定应用过滤后仍是客户自己的TopN。新发布/退款更正可能改变名次，固定结果/发布revision和tie政策，不能把row number当永久实体引用。稳定排序也不等于商业公平或推荐质量认证。

### Q6: 怎么让看板与Data Agent解释一致，并比较TCO？

保存指标/粒度、scope、期间/版本、位置或名次/档位政策、tie-breaker、NULL策略与显示顺序；业务答案明说“前三档销售额，含并列，共5商品”等，而不强行截成3行。PoC覆盖边界并列、全并列、少于N、NULL、重复join、用户范围与退款更正，再核native输出与完整交付。合成预算A=1500+12N、B=7500+4N，N千次同scope排名请求/月，在750千次相交，只比单报表维护与共享语义工程，不是云费率、算法吞吐或应建服务的阈值。

## 🧭 架构、决策树与时序

指标金层先保证SKU粒度/单位/范围，版本化排名政策分开定义业务名次与显示顺序；同一受审定义供BI和Agent解释，返回稳定实体键与发布revision而非永久化行号。

```mermaid
flowchart TD
 A[零售前三商品] --> B[核scope 指标 SKU粒度 期间与版本]
 B --> C{业务要哪种前三?}
 C -->|最多3个位置| D[获准唯一顺序的ROW_NUMBER政策]
 C -->|竞赛名次<=3| E[保留指标并列的RANK政策]
 C -->|前三档不同值| F[DENSE_RANK政策]
 C -->|未知| G[澄清; 不猜默认]
 D --> H[核native语法/NULL/外层过滤与展示]
 E --> H
 F --> H
 H --> I[返回稳定SKU/政策/revision; 不按行数误判]
```

```mermaid
flowchart LR
 S[Approved sales facts] --> A[Eligible SKU-grain metric]
 P[Metric scope period and revision contract] --> A
 A --> R[Versioned slots/rank/bands policy]
 R --> Q[Selected native engine query]
 Q --> V[Ties NULL grain and ordering review]
 V --> D[BI ranked result]
 V --> G[Data agent explanation with policy]
 K[Stable SKU identities and result revision] --> D
 K --> G
```

```mermaid
sequenceDiagram
 participant U as Retail user
 participant A as BI/data agent
 participant M as Approved metric layer
 participant Q as Native query path
 U->>A: Top3 products for an explicit period
 A->>U: Clarify slots versus ranks/value bands if needed
 A->>M: Effective scope and approved metric revision
 M-->>A: SKU-grain query contract
 A->>Q: Reviewed ranking/tie/display policy
 Q-->>A: Supported entity/rank/result evidence
 A-->>U: Policy-labeled result with row count and revision
 Note over A,Q: No native query, real sales or recommendation test
```

![零售TopN：先选名额/名次/档位，再排名与展示](enterprise-data-ai-20261223/retail-topn-ties-ranking-policy/architecture.zh-CN.svg)

**3行不证明回答正确；RANK与DENSE_RANK不是等价换名，唯一tie-breaker可能改变并列组；行号不是业务主键或商业批准。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用画像 | 排名合同 | 工程与治理 | TCO/PoC重点 |
| --- | --- | --- | --- | --- |
| Fabric SQL [K1] | Warehouse/endpoint/SQL业务看板 | ROW_NUMBER需正确order；临时行号非SKU键 | 粒度/排名政策/显示顺序与当前scope分开 | 查询/共享定义/回归；不假设所有语法相同 |
| Databricks SQL [K2] | Delta指标与Genie应用 | nonunique ordering导致ROW_NUMBER不确定 | 位置tie-breaker与业务并列组分开 | SQL/语义版本/更正与完整交付 |
| Snowflake SQL [K3][K4] | 仓内零售与Cortex问数 | RANK有跳号，DENSE_RANK无跳号 | 获准ties政策、NULL/类型与展示另验 | warehouse/语义维护/边界并列 |
| BigQuery [K5] | BigQuery零售指标 | 官方索引说明peer row numbers不确定 | 实际函数/排序/null/type待native PoC | 扫描/slots/定义/版本；无native执行 |
| AWS Redshift [K6] | Redshift/S3零售分析 | 不唯一或省略order均可能不确定 | 按实际engine做partition与结果顺序 | 计算/排序/回归/权限与修订 |

这是业务排名政策与实现边界，不是推荐/搜索模型排行榜，也不是平台准确率对比。源事实与当前用户范围先于排名，结果传输完整性另验。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月；N千次同scope排名请求。A单报表定义维护1500+12N，B共享版本化语义7500+4N。只比工程假设，不含全部native查询/存储/审核与迁移。

`A = 1500 + volume × 12; B = 7500 + volume × 4`

| 千次合格排名请求/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 1,620 | 7,540 |
| 750 | 10,500 | 10,500 |
| 2,500 | 31,500 | 17,500 |

合成排名语义预算交点: **750** thousand matched qualified ranking requests/month. 750千次只使预算相等，不是云吞吐、质量、并发或必须建共享层的门槛。

五SKU的3/4/5行反例仅用本地基本排序按定义核对；没有native SQL、真实sales/权限或推荐模型测试。H5只给排名政策指导与预算，不执行云排名。


## 🛠️ 售前与生产落地 Checklist

- [ ] 明确N表示位置、竞赛名次还是不同指标值档位
- [ ] 先固定获准scope、期间、币种、指标和SKU粒度
- [ ] 聚合与joins不产生重复SKU事实
- [ ] 精确位置有获准稳定tie-breaker
- [ ] 业务并列rank表达式不被唯一SKU意外拆开
- [ ] 窗口排序与最终展示顺序分别定义
- [ ] NULL/少于N/全并列/边界并列逐案验
- [ ] 返回稳定实体键与发布版本，不永久化row number
- [ ] BI与Agent复用同政策并如实说明含并列行数
- [ ] 业务授权、推荐质量和原生性能不由排序成功认证

### 每日能力突破雷达（已核验与未核验分开）

当班现行复核：Microsoft11-02 ROW_NUMBER文档与Databricks明确nonunique ordering不能承诺相同位置；Snowflake/BigQuery与Redshift分别说明ties或顺序合同。[K1–K6] 未确认当天新增商业TopN语义功能，不把访问日或SQL基础能力包装成模型/平台突破。

### Sources / 来源

- **[K1] [Fabric T-SQL ROW_NUMBER](https://learn.microsoft.com/en-us/sql/t-sql/functions/row-number-transact-sql?view=fabric)** — Official applicable-service and ordering sections read. Fabric Warehouse/SQL analytics endpoint/SQL database are listed; sequential row numbering and nonunique-order nondeterminism differ from RANK ties. A row number is query-time, not a persistent business key.; accessed 2026-12-24.
- **[K2] [Databricks row_number](https://docs.databricks.com/aws/en/sql/language-manual/functions/row_number)** — Full relevant official function sections read. ORDER BY required; row_number breaks ties and is nondeterministic if ordering is not unique. Rank/dense-rank distinction shown in the official example; no native query.; accessed 2026-12-24.
- **[K3] [Snowflake RANK](https://docs.snowflake.com/en/sql-reference/functions/rank)** — Official syntax/ties/examples sections read. Peers share rank and subsequent ranks have gaps. Rank ordering and outer result ordering are separate responsibilities.; accessed 2026-12-24.
- **[K4] [Snowflake DENSE_RANK](https://docs.snowflake.com/en/sql-reference/functions/dense_rank)** — Official relevant function sections read. Equal ordered values share a rank, next distinct value advances by one without gaps. Adding a unique key into the ranking expression changes peer groups.; accessed 2026-12-24.
- **[K5] [BigQuery numbering functions](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/numbering_functions)** — Official indexed ROW_NUMBER/RANK/DENSE_RANK descriptions independently verified. Peer row-number order can be nondeterministic; RANK gaps versus DENSE_RANK no gaps. Full runtime/syntax/null configurations not executed.; accessed 2026-12-24.
- **[K6] [Redshift ROW_NUMBER](https://docs.aws.amazon.com/redshift/latest/dg/r_WF_ROW_NUMBER.html)** — Full official page read. Nonunique or omitted ordering yields nondeterministic row assignment; partition restarts numbering. This is the Redshift path, not a universal AWS pagination/ranking API.; accessed 2026-12-24.

> 零售指标/TopN架构与合成预算，非真实榜单、推荐评测、商业公平或云性能认证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
