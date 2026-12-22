# 零售经营问数选型 FAQ：2 笔各 100 美元订单，关联促销后为何变成 300 美元？

> [English](retail-order-grain-fanout-selection-faq.en.md) · [H5](enterprise-data-ai-20261222/retail-order-grain-fanout/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261222/retail-order-grain-fanout/cards.zh-CN.html)
> 合成订单与促销触点；本地整数分算术，不执行五云 SQL、模型推理、真实授权或营销归因。 Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先定粒度再问数**：订单金额一行一笔，触点一行一次。一个订单有两个触点，直接连接会重复金额；本地例子基线 200、错误连接 300，错误 SUM(DISTINCT amount) 又只剩 100。
- **选 A：已有语义团队、问题仍在探索**，先保留原始事实、用受审查询分别聚合订单和触点。不要为一句自然语言问题改写生产口径。
- **选 B：固定经营指标、高复用看板/问数**，发布经对账的 Gold 事实或原生指标层，统一粒度、币种、时间与门店权限；固定建设成本换取可复用的计算。
- **Fabric 不让 Ontology 代算**：Ontology 是 Preview 上下文，实际 SQL/KQL/DAX 在来源执行；命名和关系不能自动修复事实重复或授予权限。[P1][P2]
- **五平台没有通用防重复开关**：Databricks 支持有条件的一对多事实聚合；Snowflake 有语义验证；BigQuery/Redshift 的键声明不自动检查加载数据。都要验证实际粒度。[P3–P6]
- **合成成本交点 300 千次/月**：A=3000+30N，B=9000+10N；50 千次时 A 4500/B 9500，1000 千次时 A 33000/B 19000。不是厂商报价或吞吐上限。

## 🎯 客户与架构师 Q&A

### Q1: 业务负责人只是问销售额，为什么要讨论表粒度？

同一个订单可以同时有两条商品行、多个促销触点和分批退款。先把订单与触点直接连接，再 SUM 订单金额，得到的是重复后的行金额，不是订单净额。此例两笔各 100 USD，第一笔关联 A/B 两个触点，LEFT JOIN 后三行合计 300 USD；订单基线仍是 200 USD。退款应保留有符号金额并按批准的确认时点处理，币种不能未经换算混加。

### Q2: 加 DISTINCT 或 COUNT DISTINCT 就能修好吗？

COUNT(DISTINCT order_id)只修订单数，不修金额；SUM(DISTINCT amount)把两笔恰好相同的真实金额合并，本例错误变成100。先验证tenant+order业务键，再在正确粒度分别汇总；按campaign筛选可用半连接/存在性筛选。不能以金额相等判断同一交易。本地练习还拒绝重复订单、孤立触点、跨租户错误关联与未知金额。

### Q3: 促销 A 与 B 都带来 100，为什么全店不是 300？

这是重叠成员归属，不是互斥收入分摊。A/B都包含第一笔100，未归属订单另100；把三个分组行相加得到300并无全局可加性。若业务确需归因收入，需另外批准互斥归属或权重、时间窗、退款回冲及剩余桶；按订单权重守恒仍不证明因果增量。本轮不产生营销归因或自动触达。

### Q4: Fabric Data Agent + IQ 能否根据关系自动保证正确？

不能把语义上下文当数据质量或执行引擎。当前官方文档说Ontology context为Preview，agent选来源后生成SQL/KQL/DAX，由来源按请求用户权限执行；Power BI作为来源时还有上下文支持限制。要检查真实run steps、生成查询、数据水位和权限。Ontology默认每10分钟取最新上下文或手动刷新，这不是订单复制延迟SLA，也不是所有查询都有10分钟缓存。[P2] Power BI桥接/过滤方向需按模型审查，不应给所有关系开双向过滤。[P1]

### Q5: Databricks的一对多功能能替代Gold吗？

它可以减少某些手写跨粒度聚合，不能免除业务建模。文档支持cardinality: one_to_many，要求Runtime18.1+、YAML1.1；同级事实分支独立聚合再混合。嵌套一对多的订单数可能仍需distinct业务键，默认many_to_one遇到错误多匹配也不能当质量修复。rely.at_most_one_match不在运行时验证，错误声明会出错。是否保留物化Gold取决于复用、审计和实际负载，而不是语法是否更短。[P3]

### Q6: Snowflake、BigQuery和AWS要补什么责任？

Snowflake semantic views验证关系和表达式粒度，仍需维护实际业务键与归因口径。[P4] BigQuery和Redshift的PK/FK都不自动执行数据完整性检查；错键可能让优化后的结果也错，不能为了提速随意声明。[P5][P6] 在GCP/AWS数据平台上先用数据工程管道验证键和聚合，再给问数或BI消费。BigQuery可预聚合减少join数据，但CTE并不承诺物化，需看实际计划。[P7]

### Q7: 怎样公平做选型与TCO验收？

固定相同订单/触点/退款截止、币种、用户门店范围、问题集和查询并发。记录结果值、粒度、拒绝状态、扫描/计算量和端到端P95。A是按需受审查询，B是预计算/受治理指标路径，不分别代表某个厂商。合成预算用N千次获准问数/月；同时评估刷新、存储、工程、治理、许可、AI、网络和回退。工作台只复算假设，没有原生云执行，不能报告平台正确率、SLA或节省承诺。

## 🧭 架构、决策树与时序

订单和触点先各自保留业务粒度，Silver验证键与币种，Gold发布可加净额或明确非可加成员关系；语义/Agent只消费获准数据。

```mermaid
flowchart TD
 A[零售销售额与促销问数] --> B{订单粒度和币种已批准?}
 B -->|否| C[先定业务键/退款/时间/汇率]
 B -->|是| D{固定指标是否高复用?}
 D -->|否| E[A 按粒度分别聚合的受审查询]
 D -->|是| F[B 受治理Gold或原生指标]
 E --> G[同数据/身份/截止对账]
 F --> G
 G --> H{值/权限/负载均通过?}
 H -->|否| I[显式差异/不发布]
 H -->|是| J[Owner审查后交付]
```

```mermaid
flowchart LR
 O[Order OLTP] --> B[Bronze order facts]
 T[Campaign touch stream] --> C[Bronze touch facts]
 B --> S[Silver tenant/order/currency checks]
 C --> S
 S --> G[Order-grain Gold net sales]
 S --> M[Campaign membership bridge]
 G --> N[Native semantic layer]
 M --> N
 I[Effective caller/store rights] --> N
 N --> A[Data Agent or BI]
 A --> R[Values plus grain and watermark]
 R --> H[Separate business decision]
```

```mermaid
sequenceDiagram
 participant U as Store analyst
 participant A as Data Agent
 participant S as Semantic/query source
 participant G as Gold facts
 U->>A: Approved store scope and net sales question
 A->>S: Source-native query with reviewed join path
 S->>G: Aggregate at order grain / membership scope
 G-->>S: Values, currency, source watermark
 S-->>A: Result under effective caller rights
 A-->>U: Answer plus scope and non-additive warning
 Note over U,G: Context does not certify key uniqueness or authorize marketing
```

![零售订单、触点与经营问数的粒度边界](enterprise-data-ai-20261222/retail-order-grain-fanout/architecture.zh-CN.svg)

**关联成功、查询可编译、键声明或Ontology关系都不证明金额正确；重叠campaign成员金额不能直接相加。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用客户 | 粒度与权限边界 | 工程/运维责任 | 延迟并发与TCO验收 |
| --- | --- | --- | --- | --- |
| Fabric [P1][P2] | Power BI既有指标/门店问数 | 桥接与过滤方向；Ontology Preview非执行端 | Bronze/Silver/Gold、语义版本、RLS与源查询 | 共享容量+刷新+AI+许可；并发/P95待同scope测 |
| Databricks [P3] | UC Gold、工程/AI团队 | 一对多需指定版本；rely不验证 | 事实分支聚合、键检查、UC权限与回归 | 作业/SQL/治理人力；原生并发待测 |
| Snowflake [P4] | 已有warehouse和semantic views | 声明/表达式验证不等于业务数据正确 | 事实键、关系、metric及访问策略 | warehouse/服务与刷新；同问题P95待测 |
| GCP BigQuery [P5][P7] | BigQuery事实与弹性SQL | PK/FK不强制，预聚合与分区独立 | 键质量/扫描计划/指标context/IAM | bytes或slots+模型/运维；扫描与并发实测 |
| AWS Redshift [P6] | AWS现有湖仓与BI团队 | PK/FK/unique信息性，NOT NULL另论 | ETL维护键、聚合视图、IAM/应用边界 | compute+存储+BI/AI+ETL；不做跨平台算力等价 |

这是架构责任与客户适配矩阵，不是厂商打分。Gold是一种数据产品职责，不强制等于物理副本；是否物化按来源能力、刷新与负载决定。

## 🧪 业务规模、TCO 拐点与七卡报告

全部为synthetic预算USD/月：A按需受审查询，B建设可复用Gold/指标。N为千次同scope问数/月；假定固定预算已包含计划内工程/许可/刷新，单位预算包含计算/模型/网络，真实报价待补，未报价不当零。

`A = 3000 + volume × 30; B = 9000 + volume × 10`

| 千次同scope问数/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 4,500 | 9,500 |
| 300 | 12,000 | 12,000 |
| 1,000 | 33,000 | 19,000 |

合成稳态预算交点: **300** thousand approved questions/month. 300千次/月是这组假设的交点，不是容量上限或厂商性能拐点；增长、数据量和刷新策略改变后要重算。

本地order-grain.cjs只证明显式合成订单的整数分守恒与反例。五云查询、权限、并发、latency和模型accuracy均未执行；缺测保持null。


## 🛠️ 售前与生产落地 Checklist

- [ ] 写明订单/行/触点/退款粒度和复合业务键
- [ ] 验证维度唯一性、孤立键和晚到修正
- [ ] 禁止用金额DISTINCT修交易重复
- [ ] 重叠campaign成员与互斥分摊分别命名
- [ ] 按币种和获准tenant/store范围分别核算
- [ ] 核查Ontology/原生指标/查询实际版本
- [ ] 同scope测试值、拒绝、P95、并发和刷新
- [ ] 报价缺失保留未知，结果不自动批准业务动作

### 每日能力突破雷达（已核验与未核验分开）

2026-12-22官方页面核验：Fabric Ontology context页面12月10日更新，仍明确Preview、SQL/KQL/DAX来源执行和10分钟context刷新；Databricks当前join文档支持one_to_many独立聚合及rely未校验警告。它们是本轮值得验证的能力变化，不声称今天发布或已在租户启用。[P2][P3]

### Sources / 来源

- **[P1] [Power BI many-to-many relationship guidance](https://learn.microsoft.com/en-us/power-bi/guidance/relationships-many-to-many)** — Bridges, filter propagation and non-additive membership totals; direct fact-to-fact relationships are generally not recommended. Not a blanket instruction to enable bidirectional filters.; accessed 2026-12-22.
- **[P2] [Fabric data agent Ontology context](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-ontology-sources)** — Preview context integration; the underlying SQL/KQL/DAX source executes under requester permissions. Power BI supplemental context limits and the documented 10-minute context refresh are separate from data refresh.; accessed 2026-12-22.
- **[P3] [Databricks metric view joins](https://docs.databricks.com/aws/en/uc-semantics/metric-views/joins)** — one_to_many requires Runtime 18.1+ and YAML 1.1. Sibling facts aggregate independently; nested expansion still needs correct measures. rely.at_most_one_match is not validated at runtime.; accessed 2026-12-22.
- **[P4] [Snowflake semantic view validation](https://docs.snowflake.com/en/user-guide/views-semantic/validation-rules)** — Relationship and expression-grain validation; valid declarations do not certify loaded business key uniqueness or attribution policy.; accessed 2026-12-22.
- **[P5] [BigQuery primary and foreign keys](https://docs.cloud.google.com/bigquery/docs/primary-foreign-keys)** — Keys are not enforced. Violated assertions can produce incorrect optimized results.; accessed 2026-12-22.
- **[P6] [Amazon Redshift table constraints](https://docs.aws.amazon.com/redshift/latest/dg/t_Defining_constraints.html)** — Primary/foreign/unique constraints are informational planning hints; NOT NULL is enforced. ETL/application must maintain integrity.; accessed 2026-12-22.
- **[P7] [BigQuery query computation practices](https://docs.cloud.google.com/bigquery/docs/best-practices-performance-compute)** — Reduce input before joins and inspect execution plans. CTEs do not guarantee materialization or reuse.; accessed 2026-12-22.

> 公开来源架构综合与本地合成算术；不是模型benchmark、云性能复现、财务确认或生产批准。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
