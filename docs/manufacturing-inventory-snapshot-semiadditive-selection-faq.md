# 制造库存看板选型 FAQ：昨天库存 1000、今天 100，为什么本期库存不是 1100？

> [English](manufacturing-inventory-snapshot-semiadditive-selection-faq.en.md) · [H5](enterprise-data-ai-20261222/manufacturing-inventory-snapshot-semiadditive/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261222/manufacturing-inventory-snapshot-semiadditive/cards.zh-CN.html)
> 合成两日库存估值与经营看板；不做库存承诺、财务确认、云查询或模型评测。 Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先分余额与流量**：销量/出库成本在约定期间可累加，库存是某时点余额。库存可在同一时点跨不重叠仓库相加，但不能直接跨日期相加。
- **选A：只问当前/期末**，明确业务日历和期末时点，用批准的期末余额度量；最后一个日历日与最后观测日不是同一概念。
- **选B：问平均占用/周转**，先批准采样、完整日期、缺测和估值口径，再构造平均库存与期间成本；不要对已聚合周转率再次简单平均。
- **选C：多部门/Agent复用**，把余额、期末、平均与覆盖状态分别发布为原生受治理指标，而不是把一个数值列默认SUM后交给自然语言猜。
- **合成反例**：两个完整日收盘估值1000和100 USD，期末100，等权样本均值550，跨日期求和1100都不是同一个业务量。
- **五平台能力要正确配置**：DAX期末上下文、Databricks semiadditive、Snowflake non-additive维度和SQL窗口各有边界；函数存在不等于快照完整。[P1–P6]

## 🎯 客户与架构师 Q&A

### Q1: 为什么库存比销售额更容易被看板加错？

销售额或出库成本是期间流量，库存是时点余额。昨天1000、今天100的两个完整收盘估值，不能相加称为库存1100；期末为100。跨仓库相加也需同一截止、相同估值/币种、互不重复的库存所有权，调拨在途、寄售与退货待检要按业务合同处理。图表控件默认SUM与真实指标定义是两件事。

### Q2: 平均库存与库存周转应该怎样解释给业务？

若明确只有两个完整日、每个日收盘等权，样本平均为(1000+100)/2=550 USD。这不是任意缺测序列的时间加权平均，也不是自动满足财务月平均政策。若同两日合计出库成本为1000 USD，则此约定下期间周转约1.82次，不能默认为年化。固定成本口径、估值、天数与缺测策略；全公司周转应按合适总成本/平均库存重算，不能平均各仓周转率。

### Q3: 月底没收到快照，取最后非空是不是总对？

不一定。没有记录可能是管线未到、仓库休息、源无库存变化，也可能来源失败；这些不等于零库存。向前携带最后值只在业务确认状态持续且陈旧度可接受时使用，并显示原观测时点与填补标记。期末余额、最后观测余额和估算余额分别命名；线性插值一般不能替代库存收发事实。日历缺口、重复快照与NULL/零必须明确验收。

### Q4: Fabric、Databricks与Snowflake能减少哪些手写逻辑？

DAX CLOSINGBALANCEMONTH在当前上下文的最后月日计算表达式，不是自动找到最后有快照日；日历、筛选与缺测需另外设计。[P1] Fabric Agent应消费已命名/验证指标，DAX生成GA不等于模板/配置也GA。[P2] Databricks window measure用order/range定义窗口，semiadditive first/last决定未按order分组时如何收拢，offset不会替代此规则，具体版本另核。[P3] Snowflake non_additive_dimensions可定义不可累加维度及排序/NULL规则，派生比率、数据权限与schema对象仍各自维护。[P4]

### Q5: GCP与AWS用SQL自建会不会天然更不准确？

不是。BigQuery可做时间分桶、对齐与GAP_FILL，NULL/LOCF/linear只是技术选项，业务要批准其含义并标注填补。[P5] Redshift LAST_VALUE取窗口frame最后行，必须明确定义分区、排序和完整frame；同时间多版本可非确定，IGNORE NULLS也不是自动合规补值。[P6] 在Gold先发布完整日历/覆盖和批准指标后，两者都能服务看板/问数。是否选原生语义层取决于复用、团队和审计，不是SQL与低代码谁天然正确。

### Q6: 怎么做五平台PoC和TCO，而不是只比较图表速度？

冻结SKU/仓库范围、所有权、日历/时区、币种/估值、快照截止和指标。用零库存、缺日、重复/迟到、月底无快照、多仓时点不齐、比率分母为零等用例对账。分别测值、覆盖、拒答、P95和刷新/交互并行。A按需指标查询与B专用快照/指标产品使用合成预算，N千次同scope查询/月；固定和单位预算不映射厂商，真实容量、保留、补数、语义/许可与运维需quote。

## 🧭 架构、决策树与时序

收发流量与库存快照分别落Bronze；Silver统一SKU/仓库/截止/币种与日历覆盖；Gold分开发布余额、期末、平均、周转和未知状态。

```mermaid
flowchart TD
 A[库存经营问题] --> B{需要哪一种业务量?}
 B -->|期末余额| C[固定日历/截止; 查覆盖与期末值]
 B -->|平均占用/周转| D[批准采样/权重/成本期间]
 B -->|多部门/Agent复用| E[发布独立受治理指标]
 C --> F[区分观测/补值/未知]
 D --> F
 E --> F
 F --> G[同SKU/仓库/币种/截止对账]
 G --> H[Owner审核; 不直接执行补货]
```

```mermaid
flowchart LR
 S[Stock snapshots] --> B[Bronze snapshots]
 M[Receipts/issues] --> C[Bronze movement facts]
 B --> V[Silver SKU/warehouse/cutoff/valuation]
 C --> V
 K[Business calendar/coverage contract] --> V
 V --> G[Gold closing/average/turnover/coverage]
 R[Native semantics and current rights] --> G
 G --> A[BI or Data Agent]
 A --> O[Owner review with as-of and unknowns]
```

```mermaid
sequenceDiagram
 participant U as Inventory analyst
 participant A as Agent/BI
 participant S as Semantic source
 participant G as Gold snapshots
 U->>A: Closing or average inventory question
 A->>S: Explicit metric/calendar/cutoff/scope
 S->>G: Reviewed time rollup plus coverage
 G-->>S: Balance and observed/imputed/unknown status
 S-->>A: Value/valuation/asof/coverage
 A-->>U: Answer with caveats; no replenishment action
```

![制造库存：快照、流量与半可加指标](enterprise-data-ai-20261222/manufacturing-inventory-snapshot-semiadditive/architecture.zh-CN.svg)

**库存余额不能跨日期直接求和；原生窗口、最后非空或gap fill都不能证明期末快照完整或业务批准补值。**

## 📊 平台与架构选型矩阵

| 平台 | 适用团队 | 时间聚合边界 | 工程与治理 | 延迟并发/TCO待验 |
| --- | --- | --- | --- | --- |
| Fabric/Power BI [P1][P2] | 既有DAX/经营指标与问数 | 期末日上下文非自动最后观测日 | 日历/显式measure/覆盖/源配置与权限 | 刷新/容量/许可/AI/补数；同scope测 |
| Databricks [P3] | UC Gold与metric views | window/order/range及semiadditive first/last | 版本/窗口边界/原始快照与复用指标 | pipeline/SQL/history/model维护；P95待测 |
| Snowflake [P4] | 已有semantic views与Cortex | non-additive维度/排序/NULL与派生比率 | native对象、估值/日历与当前权限 | warehouse/history/指标治理；非自动快照认证 |
| GCP BigQuery [P5] | SQL与完整日历数据产品 | GAP_FILL技术规则不等于库存事实 | 分桶/覆盖/LOCF批准/指标context | scan或slots+补数/存储/语义维护 |
| AWS Redshift [P6] | 已有warehouse和SQL/BI团队 | LAST_VALUE相对frame；ties/NULL需明确 | 分区/排序/时点与Gold指标/访问范围 | compute/刷新/保留/BI与值班；同负载验 |

半可加表示某些维度可加、时间维度不可直接加。原生语义可减少重复定义，但不能替业务决定日历、估值、覆盖和补值政策。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：A按需指标查询，B专用快照/指标产品；N千次同scope查询/月。固定预算假设含计划内工程/治理，单位预算假设含计算，未核真实报价不当零。

`A = 2500 + volume × 10; B = 7500 + volume × 5`

| 千次同scope库存查询/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 3,500 | 8,000 |
| 1,000 | 12,500 | 12,500 |
| 5,000 | 52,500 | 32,500 |

合成稳态预算交点: **1,000** thousand matched inventory queries/month. 1000千次/月仅为这组预算交点，不是库存数据量、原生并发或必选语义平台的门槛。

两日估值是明确合成讲解，不是原生引擎执行。PoC需验证时间聚合、覆盖、权限与冷暖/P95；本轮只验证生成、预算与封存页面。


## 🛠️ 售前与生产落地 Checklist

- [ ] 分开时点余额与期间收发流量
- [ ] 固定SKU/所有权/仓库/币种/估值
- [ ] 期末、最后观测、平均和估算分别命名
- [ ] 完整日历与NULL/零/缺口/迟到明确
- [ ] LOCF或插值有批准且保留原观测时间
- [ ] 比率按原始分子/分母重算，不平均比率
- [ ] 原生窗口/排序/frame与版本明确
- [ ] 问数给出截止/覆盖，不自动执行补货

### 每日能力突破雷达（已核验与未核验分开）

当前官方能力核验：Databricks11月25日文档明确window semiadditive默认last、first/last及offset独立性；Snowflake原生语义定义包含non_additive_dimensions；Fabric当前区分DAX生成GA和模板/配置Preview。它们是本轮架构能力追踪，不声称今天发布或已验证真实库存。[P2][P3][P4]

### Sources / 来源

- **[P1] [DAX CLOSINGBALANCEMONTH](https://learn.microsoft.com/en-us/dax/closingbalancemonth-function-dax)** — Evaluates the expression at the last calendar/context date, not an automatic last-observed inventory fill. Fiscal-calendar form and DirectQuery calculated-column/RLS limitations are separate.; accessed 2026-12-23.
- **[P2] [Configure Fabric semantic model sources](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-semantic-model-sources)** — Advanced DAX generation GA versus configuration/template Preview; authored model measures, scope and examples remain necessary. Schema selection is not authorization.; accessed 2026-12-23.
- **[P3] [Databricks window/semiadditive metric views](https://docs.databricks.com/aws/en/uc-semantics/metric-views/advanced-techniques)** — Window order/range and semiadditive first/last control rollup when order is absent from GROUP BY. Range/offset and runtime/YAML feature availability must be checked.; accessed 2026-12-23.
- **[P4] [Snowflake semantic view YAML](https://docs.snowflake.com/en/user-guide/views-semantic/semantic-view-yaml-spec)** — Native non_additive_dimensions include dimension, sort direction and null order; derived metrics and rights mode are separate. Not a portable cross-vendor metric file.; accessed 2026-12-23.
- **[P5] [BigQuery time-series processing](https://docs.cloud.google.com/bigquery/docs/working-with-time-series)** — Bucketing/alignment/GAP_FILL with NULL, LOCF or linear methods are SQL tools, not inventory truth or approved imputation policies.; accessed 2026-12-23.
- **[P6] [Amazon Redshift LAST_VALUE](https://docs.aws.amazon.com/redshift/latest/dg/r_WF_last_value.html)** — Last row is relative to an explicit frame; ordering ties can be nondeterministic. RESPECT/IGNORE NULLS changes results and is not a missing-inventory policy.; accessed 2026-12-23.

> 制造库存经营语义与假设预算；无原生云/模型benchmark、库存承诺或财务认证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
