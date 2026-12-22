# 金融经营问数选型 FAQ：把欧元金额显示成美元，为什么不等于完成换汇？

> [English](finance-fx-rate-grain-reporting-policy-selection-faq.en.md) · [H5](enterprise-data-ai-20261222/finance-fx-rate-grain-reporting-policy/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261222/finance-fx-rate-grain-reporting-policy/cards.zh-CN.html)
> 合成汇率、金额与预算；非真实行情、会计准则意见、财务报送、分录过账或云模型benchmark。 Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先锁金额的单位与口径**：原币金额、报告币金额、恒定汇率分析是不同指标；日期、方向、批准版本、舍入粒度由Finance owner明确。
- **选A：灵活低频多币种探索**，在受治理语义层按获准粒度查汇率并计算；选B：月结/高频复用与可复核版本，物化带rate/policy revision的转换事实。
- **格式不是换汇**：Power BI动态格式、Looker value_format_name、QuickSight currency display处理展示；实际换算仍需数值表达式和汇率数据。[P1][P5][P6]
- **先匹配再汇总**：合成两笔EUR100，分别用USD/EUR=1.10和1.20得USD230；全部用1.20得240。哪种适合某报表由获准政策决定，不靠Agent猜。
- **缺汇率不是1也不是0**：重复、多候选、币种方向错误和未知目标都要显式阻断/标记，不丢行后给一个漂亮总额。
- **五平台是执行与治理底座**：Fabric/Power BI、Databricks、Snowflake、BigQuery+Looker、AWS分析+QuickSight都仍需同一业务汇率合同与端到端验收。

## 🎯 客户与架构师 Q&A

### Q1: 美元符号为什么不能证明数字已换算？

格式控制显示，数值表达式决定金额。Power BI文档先单独建立Exchange Rate与Converted Sales Amount，再设置动态格式；FORMAT还会把结果转为字符串，而动态格式保留数值类型。[P1] Looker明确value_format_name不改变数据库值；QuickSight该API只有symbol/scale/小数/分隔等显示配置。[P5][P6] 金融集团问“美元收入”时，答案要含报告币、汇率政策、日期与版本，不能只把EUR100的前缀换成USD。也不据此声称这些产品整体没有换算实现能力。

### Q2: 应该在语义层换，还是入湖仓时先物化？

A适合获准目标币种/时间口径变化频繁、低频探索且团队能管理语义模型的场景；每次执行要保持正确rate join、粒度和权限。B适合固定发布口径、多工具复用、审阅月结版本，把原币、转换金额、rate key、policy revision和重算generation一起保存。两条都需原始事实、获准汇率与对账；物化不自动等于已获财务签字，语义层也不自动等于无法复核。比较前先规定同一报告范围、可见水位、修订/重开与审阅证据。

### Q3: 日汇率、期末汇率、平均汇率与恒定汇率如何进模型？

把rate type、quote direction、有效日期/期间、实体、目标币与批准版本作为显式合同；日历月和财务期间也须区分。本轮假设两笔EUR100分别选1.10与1.20，显式分配得USD230；统一分配1.20得240。反例说明政策改变会改变值，不规定收入/余额在所有法域应采用哪种汇率。恒定汇率分析应单列指标与固定基期规则，不伪装成实际账面数。会计/监管要求由Finance/合规专业人员批准，本研究不提供会计意见。

### Q4: 钱只有两位小数，为什么总计还是差一分？

舍入阶段也是口径。合成两条原币1分、rate=1.5，逐行按half-away-from-zero得到2+2=4目标分；先合并为2分再换算得3分。两种算术都可复现，但不能混用后把差异归咎云平台。Looker默认measure格式在聚合后舍入，不代表它执行了Finance批准的逐行舍入。[P5] 本地练习只支持明确的相同两位minor scale、四位scaled正向汇率与逐行半远离零；不推广到任意币种小数位、三角汇兑或生产会计精度。

### Q5: 缺汇率、反向报价、重复候选和退款怎么处理？

保留未定价行及原因，完整总额为null/blocked而非把缺失当1、0或内连接丢掉。重复key即使值相同也不任取第一条；反向USD/EUR不能未经政策自动倒数；退款保留负号。本地translateAssignedRates用整数minor与scaled quote做显式key算术，测试覆盖这些边界；它不解析key中的日期，不验证市场源、批准状态或政策合法性。真正的生产管线还要验证日期匹配、发布版本、精度与财政日历，不能拿此练习当会计或汇率服务。

### Q6: Data Agent与五个平台各负责什么？

语义层统一金额定义与适用对象，Agent选择已治理指标而非自行生成隐含FX假设。Power BI calculation items可按ISSELECTEDMEASURE限定指标，不把汇率套到人数/比例。[P2] Databricks metric views集中measures/dimensions/joins与当前参数/物化能力，Snowflake semantic views区分facts/metrics/dimensions；两者都不凭此自动得到权威汇率。[P3][P4] BigQuery+Looker把SQL数值与展示格式分开，AWS SQL/转换事实与QuickSight展示同理。[P5][P6] 任一native FX/data-agent细节未核实时保留待核，不强凑功能等价。

### Q7: 怎样算TCO和验收，才不是只比较一个DAX函数？

在同一事实范围、获准政策、新鲜度、重算/关账版本与查询组合下，N百万同scope转换处理行/月；合成A=1500+30N、B=7500+10N在300相交。它不是SKU价格或性能阈值。真实成本计汇率供数许可/摄取、模型开发、查询计算、物化存储/刷新、修订回算、权限、对账和审阅运维。PoC测试目标币多选/空白、缺率、多候选、方向、负数、舍入、期间边界、政策修订、已发布快照重现与Agent返回单位。单元测试与封存summary.json只证明本地显式算术，不是五平台实测或财务签字。

## 🧭 架构、决策树与时序

原币事实与获准汇率先按政策/日期/方向/版本匹配；查询时语义换算或物化转换事实共享同一合同，展示格式最后应用，Agent展示政策与水位。

```mermaid
flowchart TD
 A[金融多币种经营问数] --> B[Finance批准币种/日期/方向/舍入/版本]
 B --> C{灵活低频且可管理语义模型?}
 C -->|是| D[获准粒度的查询时换算]
 C -->|固定发布/高频复用| E[物化转换事实与rate/policy revision]
 D --> F[验证单一rate匹配与数值类型]
 E --> G[验证刷新/修订/快照重现]
 F --> H{缺率/歧义/未知目标?}
 G --> H
 H -->|是| I[显式阻断完整总额并保留原因]
 H -->|否| J[发布带单位/政策/版本的获准指标]
 J --> K[格式最后应用; 财务签字另行完成]
```

```mermaid
flowchart LR
 L[Original-currency ledger facts] --> V[Policy and rate coverage checks]
 R[Approved FX date/direction/revision] --> V
 P[Finance policy calendar and rounding] --> V
 V --> S[Governed query-time semantic conversion]
 V --> M[Versioned materialized converted facts]
 S --> N[Numeric amount unit policy and watermark]
 M --> N
 N --> F[Display format only]
 F --> A[Authorized BI/Data Agent]
 V --> X[Missing/ambiguous rates block total]
 A --> O[Separate review and posting authority]
```

```mermaid
sequenceDiagram
 participant U as Finance analyst
 participant A as Governed analytical agent
 participant M as Metric product
 participant R as Rate policy service
 U->>A: Revenue in target currency and policy period
 A->>M: Approved metric with explicit target/revision
 M->>R: Match date/type/direction/approved revision
 alt Missing or ambiguous quote
 R-->>M: Explicit coverage issue
 M-->>A: No complete total; preserve affected rows
 else Qualified quote set
 R-->>M: Exactly matched quotes and policy evidence
 M->>M: Convert at approved grain and round by policy
 M-->>A: Numeric result plus unit/revision/watermark
 end
 A-->>U: Bounded answer; display format after calculation
 Note over A,R: Architecture only, not a financial approval or production FX service
```

![金融FX问数：数值、政策、版本与格式分开](enterprise-data-ai-20261222/finance-fx-rate-grain-reporting-policy/architecture.zh-CN.svg)

**符号不是汇率；完整算术不是会计批准；显式key练习不推断日期/政策；未知金额或汇率不变成零。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用画像 | 指标与换算边界 | 工程与治理 | TCO/验收 |
| --- | --- | --- | --- | --- |
| Fabric/Power BI [P1][P2] | 既有语义模型与多币种经营报表 | 数值measure与动态format分开；限定calculation item指标 | rate/date/方向/政策与上下文；不把缺率变1 | 模型/容量/供数/回算/对账；无原生时延结论 |
| Databricks [P3] | Lakehouse统一指标与多消费工具 | metric view定义measures/joins；参数/物化各有合同 | rate key/维度/修订；新特性按实际状态与runtime核 | pipeline/SQL/存储/治理；汇率源另行提供 |
| Snowflake [P4] | 仓内语义指标与Cortex消费 | facts/metrics/dimensions不自动提供FX政策 | 表达式、rate join、授权与发布revision | warehouse/存储/重算/审阅；不推断自动FX功能 |
| BigQuery+Looker [P5] | SQL转换事实与LookML治理 | value_format_name仅显示，不改变底层值 | SQL换算/粒度、格式聚合舍入与政策分别验 | SQL扫描/物化/BI开发/供数与重算；非只比符号 |
| AWS+QuickSight [P6] | AWS数据层与经营分析展示 | currency display API是symbol/scale/decimal配置 | 转换事实/计算与数据源合同独立于展示 | SQL/刷新/存储/BI/对账；未核原生功能不冒称缺失 |

比较指标执行/治理分工，不声称任何semantic object自带权威汇率、会计准则合规或自动财务签字。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月；N百万同scope转换处理行，固定查询组合/政策/回算与新鲜度。A查询时语义换算，B物化发布；真实供数许可、刷新与审阅成本均需报价。

`A = 1500 + volume × 30; B = 7500 + volume × 10`

| 百万合格转换处理行/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 30 | 2,400 | 7,800 |
| 300 | 10,500 | 10,500 |
| 1,500 | 46,500 | 22,500 |

合成处理预算交点: **300** million matched conversion rows/month. 300百万行/月仅为固定假设预算交点；不代表DAX/SQL吞吐、平台容量限制或会计口径优劣。

封存合成23000/24000目标minor与4/3舍入反例；无真实FX行情、财务系统、会计政策批准、五云执行或模型benchmark。


## 🛠️ 售前与生产落地 Checklist

- [ ] Finance明确原币/报告币/恒定汇率指标
- [ ] 锁定quote方向、rate type、期间/日历与批准版本
- [ ] 按获准粒度转换并声明舍入规则
- [ ] 缺率/重复/方向错保持显式，完整总额不丢行
- [ ] 负数/退款和政策修订可重现
- [ ] 金额保持数值，格式不执行换算
- [ ] 语义规则限定金额类指标且权限一致
- [ ] PoC覆盖目标多选/空白、期间、修订、回算与签字边界

### 每日能力突破雷达（已核验与未核验分开）

当前Databricks指标文档已重定向到Unity Catalog semantics命名空间，列出参数、物化与agent metadata，同时relationships/user joins另标Beta。Snowflake当前semantic view文档区分facts/metrics/dimensions及Cortex消费。它们加强指标治理的接口，但没有在本轮证据中提供自动FX供数/会计批准；不能把当前目录更新说成今日FX新品。[P3][P4]

### Sources / 来源

- **[P1] [Power BI dynamic format strings and separate conversion measures](https://learn.microsoft.com/en-us/power-bi/create-reports/desktop-dynamic-format-strings)** — Formatting preserves numeric measure type; the example separately creates exchange-rate and converted-amount measures. Sample yearly averages/defaults are not a universal accounting policy.; accessed 2026-12-23.
- **[P2] [ISSELECTEDMEASURE for calculation-item scope](https://learn.microsoft.com/en-us/dax/isselectedmeasure-function-dax)** — Calculation items can check explicit measure membership. It is not a general RLS policy or automatically approved currency-conversion rule.; accessed 2026-12-23.
- **[P3] [Unity Catalog metric views](https://docs.databricks.com/aws/en/uc-semantics/metric-views)** — Current docs centralize measures, dimensions, joins, parameters and materialization, with separate agent metadata. Relationship/user-join features have their own Beta labels; no automatic FX-rate service is established here.; accessed 2026-12-23.
- **[P4] [Snowflake semantic views](https://docs.snowflake.com/en/user-guide/views-semantic/overview)** — Facts, metrics, dimensions and relationships define business meaning; Cortex integrations consume definitions. Semantic metadata is not an authoritative FX feed or accounting approval.; accessed 2026-12-23.
- **[P5] [Looker value_format_name](https://docs.cloud.google.com/looker/docs/reference/param-field-value-format-name)** — Explicitly display-only; does not change database values. Default number rounding on measures occurs after aggregation, which is not the same as a chosen line-level financial rounding policy.; accessed 2026-12-23.
- **[P6] [QuickSight currency display format API](https://docs.aws.amazon.com/quicksight/latest/APIReference/API_CurrencyDisplayFormatConfiguration.html)** — Symbol, scale, separators and decimal-place settings describe display configuration. This API is not evidence that an FX provider, date-selection rule or converted financial fact has been supplied.; accessed 2026-12-23.

> 金融多币种经营指标的架构与合成算术研究；不是会计/投资意见、真实报价、FX服务或账务系统。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
