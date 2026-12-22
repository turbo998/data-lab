# 财务KPI口径发布选型 FAQ：数据没变，为什么仪表盘和Data Agent仍可能报出不同的净收入？

> [English](finance-kpi-semantic-definition-release-contract-selection-faq.en.md) · [H5](enterprise-data-ai-20261222/finance-kpi-semantic-definition-release-contract/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261222/finance-kpi-semantic-definition-release-contract/cards.zh-CN.html)
> 企业KPI语义发布架构与合成预算；无真实财务数据、模型部署、生产查询、报表修改或财务/审计认证。 Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **数据版本和指标定义版本是两条轴**：同一Gold表也可能因退款范围、确认时点、币种、维度/过滤与聚合口径不同而产生不同答案。
- **选A少量指标的受控人工回归**：owner/fixture/消费方明确且评审SLO可控；选B语义合同与自动回归流水线**：跨团队/BI/Agent变更多，团队能维护测试、发布/回滚和依赖。两者都先满足同一业务与权限合同。
- **Git/语法通过不是业务验收**：TMDL、metric view、semantic view、LookML和分析级公式各有作用域，统一命名不证明算得一样。[P1–P5]
- **比例/去重/余额不能随便二次求和**：先定义可用维度、聚合行为、空/未知、分母与期末/期间语义，再用同一获准样本核总计与切片。
- **发布包括消费方和当前身份**：定义revision、数据cutoff、权限、报表/Agent配置与缓存/刷新状态一起留证，不能只替换一份schema就宣称全面生效。
- **回滚定义不等于回滚数据**：旧指标、数据snapshot和当时权限是不同证据；历史重述与当前口径分别标示，不偷偷改过去的经营结论。

## 🎯 客户与架构师 Q&A

### Q1: 净收入名字相同，为什么SQL、DAX与Agent答案仍会不同？

名称/同义词不是计算合同。明确退款/折扣/税费是否纳入、交易/确认时点、币种/汇率、业务明细grain、维度/过滤、空值/未知与总计逻辑，指定owner和生效版本。物理数据相同也不保证这些一致。Snowflake semantic view把facts、metrics、dimensions分开，Databricks metric view分离measure与runtime fields/group/filter；它们能集中表达逻辑，但不能替业务owner决定“净收入”究竟指什么。[P2][P3] Agent自然语言理解和SQL/语义执行也须按实际消费路径核，不因命中了同义词就认定指标正确。

### Q2: 为什么比例、去重客户数和期末余额不能直接汇总子报表？

这些指标可能是非加性或只沿部分维度可加：分组比率的平均不等于整体分子/分母，重叠客户组的去重计数不能相加，期末状态也不能简单跨时间累计。用通俗合同描述允许的维度/聚合与分母/时点，在同一获准fixture上核分组、总计、过滤与缺失状态；不能为了让结果对上而任选AVG/SUM。数据与定义都要有版本，测试语义应由业务owner批准，不把平台引擎正常执行当业务定义已验证。

### Q3: TMDL进Git或LookML Validator通过，还缺哪层证据？

TMDL便于文本diff/协作，不等于Fabric/Power BI服务上已部署、刷新或按目标身份验证。Power BI项目local cache.abf含模型/数据，不应归档；pending unappliedChanges应用时还可能覆盖外部编辑的queries，必须核实际最终定义。[P1] Looker官方也说明validation不会捕获所有问题，例如数据库权限。[P4] 所以语法/schema、业务fixture、消费方兼容、当前身份/行列权限、实际部署revision与回滚各有检查。本文没有打开含业务数据的项目、上传cache或运行发布。

### Q4: AWS PRE_FILTER是不是代表公式在所有安全过滤前计算？

不能这样推断。官方顺序只描述analysis内部，dataset层的计算、过滤和security在其外部先作用于基础数据；PRE_FILTER/PRE_AGG、visual aggregation、table calculation与totals又有各自阶段。[P5] 移动公式或过滤位置可能改变分母/总计，应以实际层级和获准身份验收，而不是把PRE_FILTER理解为绕过dataset/源权限。跨平台迁移也不能只把函数名翻译成近似表达式，就假设与DAX或metric view的上下文相同。

### Q5: 如何做一次可回滚的指标口径变更？

先记录旧/新合同差异、owner批准、生效/重述策略、数据cutoff、依赖报表/Agent/导出与权限范围。对获准fixture做双定义回归，解释预期变化和不该变化的切片，再发布版本化语义对象/消费方配置，核实际revision、刷新/缓存与用户路径。旧定义/fixture/数据revision与最小必要收据保留在批准范围；发生问题由既定流程回滚定义/配置，不假装恢复了历史数据或当时权限。未知消费方或权限失败显式HOLD，不能关掉RLS/掩码让测试通过。

### Q6: 五平台的语义资产怎样选，不把定义层与仓库混淆？

Fabric/Power BI偏TMDL/DAX与报表语义生态；Databricks UC metric views把指标定义与查询维度分开，相关joins/relationships有独立Beta范围；Snowflake semantic views是库内schema对象，可用于SQL/BI/Agent；GCP可用Looker/LookML覆盖合格BigQuery等来源，不能把BigQuery表创建当LookML已上线；AWS Quick Sight要明确dataset/analysis/visual计算层级。[P1–P5] 选择按团队现有消费方、表达能力、权限、版本/验证/迁移与运维，而不是挑一个“统一语义层”名字就认为对象/公式能无损互换。

### Q7: TCO与PoC如何固定比较合同？

N获准KPI定义变更/月；合成A人工回归=900+180N、B合同/自动回归=3900+30N，在20项变更/月相交。固定同指标/维度/数据样本/权限/消费方覆盖、审阅/回滚SLO，缺覆盖的方案不按低价入选；预算不是vendor许可证或模型调用报价。计语义建模、fixture维护、环境/数据准备、依赖发现、消费方兼容、身份测试、发布/刷新、回滚与owner评审。获准合成/沙箱PoC覆盖退款时点、空/未知、非加性总计、权限、旧缓存、schema破坏和历史重述；本轮无实际DAX/SQL执行、指标一致率或Agent准确率。

## 🧭 架构、决策树与时序

业务owner批准定义合同与fixture，绑定数据/语义/权限及消费方revision；通过语法、业务、身份与依赖回归后发布，核实际生效与回滚，不把Git或引擎成功当所有KPI正确。

```mermaid
flowchart TD
 A[财务KPI定义变更] --> B[Owner批准grain/时点/币种/过滤/聚合]
 B --> C[固定定义revision/数据fixture/权限与消费方]
 C --> D{少量稳定依赖且人工回归可控?}
 D -->|是| E[受控人工语法/业务/身份回归]
 D -->|否| F[语义合同与自动回归流水线]
 E --> G[解释旧新差异与历史重述策略]
 F --> G
 G --> H{消费方/权限/发布/回滚均合格?}
 H -->|否| I[显式HOLD; 不关安全过滤]
 H -->|是| J[发布并核实际revision/刷新/缓存]
 J --> K[获准范围验收和回滚证据]
```

```mermaid
flowchart LR
 O[Owner-approved metric and effective policy] --> C[Versioned semantic contract]
 D[Qualified data revision and fixtures] --> T[Syntax business identity and dependency tests]
 C --> T
 I[Current caller and row/column policies] --> T
 T --> P[Approved release and rollback gate]
 P --> S[Qualified platform semantic objects]
 S --> B[Versioned BI reports and dashboards]
 S --> A[Qualified Data Agent consumer]
 B --> V[Observed revision context and result scope]
 A --> V
 V --> R[Owner acceptance and defined rollback]
 R --> C
```

```mermaid
sequenceDiagram
 participant O as Metric owner
 participant S as Semantic release
 participant T as Validation
 participant C as BI/Agent consumers
 O->>S: Approved definition and effective/restatement policy
 S->>T: Old/new contracts data fixtures rights and consumers
 T-->>O: Explained differences and explicit failures
 O->>S: Approve qualified release or HOLD
 S->>C: Versioned semantic/configuration release
 C-->>S: Actual revision refresh context and scoped results
 S-->>O: Acceptance and rollback evidence
 Note over O,C: No financial records, production queries, deployments or report changes
```

![KPI口径发布：定义、数据和消费方共同验收](enterprise-data-ai-20261222/finance-kpi-semantic-definition-release-contract/architecture.zh-CN.svg)

**相同数据/指标名不保证相同口径；编译通过不等于业务/权限正确；定义回滚不等于数据或历史权限回滚。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用画像 | 语义定义资产 | 不可省的边界 | TCO/PoC重点 |
| --- | --- | --- | --- | --- |
| Fabric/Power BI [P1] | DAX/报表与现有语义团队 | TMDL/TMSL与DAX/配置 | Git不是部署；pending queries/cache分开 | fixture/权限/刷新/依赖/回滚；不归档业务cache |
| Databricks [P2] | UC指标与SQL/Genie消费 | metric views的measure/fields/runtime上下文 | 相关join/relationship有Beta；定义非业务批准 | 语义表达/维度/总计/权限/消费兼容 |
| Snowflake [P3] | 库内SQL/BI/Agent语义 | semantic views的facts/metrics/dimensions | schema对象/消费路径不等于口径已验 | grain/关系/源权利/定义/查询回归 |
| GCP + Looker [P4] | BigQuery等数据源加LookML | Looker模型与Git/validation | validator不捕获全部问题；仓表非语义部署 | 来源权限/业务样本/消费引用/发布另核 |
| AWS Quick Sight [P5] | dataset/analysis可视分析 | 计算字段与LAC/visual/totals阶段 | PRE_FILTER仅analysis上下文，不绕过dataset安全 | 过滤/分母/非加性总计/权限/定义迁移 |

比较指标表达、消费上下文与发布责任，不假设同名函数、同一仓表或统一schema意味着完全可移植。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月；N获准KPI定义变更，固定同指标/维度/fixture/权限/消费与回滚合同。A受控人工回归，B合同/自动回归；不是许可证或AI费率。

`A = 900 + volume × 180; B = 3900 + volume × 30`

| 获准KPI定义变更/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 5 | 1,800 | 4,050 |
| 20 | 4,500 | 4,500 |
| 100 | 18,900 | 6,900 |

合成语义发布实施预算交点: **20** approved KPI definition changes/month. 20项/月只对应预算线，不是指标一致率、平台性能或必然自动化阈值。

未读取财务资料、打开业务cache、执行DAX/SQL、部署语义模型或改报表/权限；无指标一致率、Agent准确率、发布成功率或P95。Looker限官方索引核对。


## 🛠️ 售前与生产落地 Checklist

- [ ] Owner批准grain/时间/币种/范围/聚合与空值语义
- [ ] 数据cutoff与指标合同分别有revision
- [ ] 非加性/总计/过滤fixture由业务确认
- [ ] 语法与业务/身份/依赖回归分开
- [ ] 排除业务cache并核pending query变更
- [ ] 消费方实际revision/刷新/缓存可观察
- [ ] 生效/历史重述与旧定义证据明确
- [ ] 回滚不扩大权限或冒充历史数据恢复

### 每日能力突破雷达（已核验与未核验分开）

当前Databricks UC semantics/metric views把measure定义、runtime fields与agent metadata进一步分工，相关view joins/relationships仍各有Beta范围。[P2] Power BI项目文档强调pending unappliedChanges可覆盖外部query编辑，不能仅审Git diff就忽略最终定义。[P1] AWS当前评估顺序区分dataset security与analysis PRE_FILTER，跨平台迁移要按上下文验，不靠函数名对照。[P5]

### Sources / 来源

- **[P1] [Power BI project semantic model folder](https://learn.microsoft.com/en-us/power-bi/developer/projects/projects-dataset)** — TMDL/TMSL definitions, DAX queries and project metadata have distinct roles. Local cache.abf contains model/data and is excluded from Git by default. Pending unappliedChanges can overwrite externally edited queries when applied; a Git diff is not service deployment or KPI acceptance.; accessed 2026-12-23.
- **[P2] [Unity Catalog metric views](https://docs.databricks.com/aws/en/uc-semantics/metric-views)** — Central measure/field definitions are evaluated with runtime group/filter context. Agent metadata and lifecycle are separate concerns. Joins between metric views and relationships have their own Beta scope, not a blanket claim that every semantic feature is generally available or interchangeable.; accessed 2026-12-23.
- **[P3] [Snowflake semantic views overview](https://docs.snowflake.com/en/user-guide/views-semantic/overview)** — Schema-level semantic views define logical tables, facts, metrics, dimensions and relationships, with SQL/BI/agent consumers. A shared definition is not proof the business owner approved it or that every query uses an identical execution path.; accessed 2026-12-23.
- **[P4] [Looker LookML validation](https://docs.cloud.google.com/looker/docs/lookml-validation)** — Official indexed documentation recommends validation before production and explicitly notes it does not catch every issue, including database permissions. Direct Google documentation retrieval failed; this is Looker over qualified sources such as BigQuery, not a claim that BigQuery tables automatically deploy a semantic model.; accessed 2026-12-23.
- **[P5] [AWS Quick Sight calculation evaluation order](https://docs.aws.amazon.com/quick/latest/userguide/order-of-evaluation-quicksight.html)** — Dataset-level calculations/filters/security occur outside the analysis evaluation sequence. PRE_FILTER/PRE_AGG, visual aggregation, table calculations and totals occupy distinct stages. PRE_FILTER does not mean bypass dataset/source security. No analyses or dataset definitions changed.; accessed 2026-12-23.

> KPI语义发布架构/合成预算；无财务数据、生产执行或指标正确率评测。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
