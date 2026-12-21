# 零售导购A/B上线选型 FAQ：模型评分不等于转化增量，分组、真实曝光与订单结果要对齐

> [English](retail-experiment-exposure-evidence-selection-faq.en.md) · [H5](enterprise-data-ai-20261221/retail-experiment-exposure-evidence/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261221/retail-experiment-exposure-evidence/cards.zh-CN.html)
> 合成零售实验架构与预算；未运行模型benchmark、真实A/B、客户分流、促销发布或转化效果测量。 Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric**：已有销售/库存Gold和Power BI时，可保存分组/曝光/订单合同并做受治理分析；MLflow experiment记录模型run，不等于负责客户随机分流。[E3]
- **Databricks**：实验工程与模型迭代强的团队可关联MLflow与Gold，但production/development/judge数据要隔离，judge分数不能代替实际订单结果。[E4]
- **Snowflake**：当前Gateway已支持inference traffic-split与shadow及monitor，不能说只有离线评测；但shadow输出不返回客户，不是challenger真实曝光或转化因果证据。[E5]
- **BigQuery / AWS**：BigQuery ML评估模型fit，AppConfig按context控制稳定variant；共同仍需应用分组/曝光日志、结果窗口与可信分析，不把功能开关当整套实验平台。[E6][E7]
- **共同门禁**：预定义业务假设、分组单位、版本、总体/曝光口径、结果延迟与guardrails；先验遥测和SRM，再由业务owner决定扩大或回滚，不因一张漂亮dashboard自动宣称收入提升。[E1][E2]

## 🎯 客户与架构师 Q&A

### Q1: 客户要验证导购排序模型还是业务体验？

两种问题都重要但证据不同。离线模型评估看固定数据集上的预测/排序质量；线上实验看有明确分组与曝光的客户，在同结果窗口下是否产生业务变化，同时观察投诉、退货、延迟和可购买资格。点击多了不必然净销售更高，销量差异也可能来自库存/促销/季节而非模型。本文不提供任何真实增量数值。

### Q2: 端到端为什么要保留assignment和exposure两份日志？

Assignment表示系统分到哪组，exposure表示实际展示了哪个版本。请求失败、缓存、降级、shadow调用或客户端未渲染都可能导致两者不同。Bronze保留事件与实验/分组单位/版本；Silver做去重/完整性和事件时间校验；Gold分别保存assigned population、实际曝光与订单/退款结果。不能只留下买单用户再算转化，也不静默删除失败请求。

### Q3: 怎样避免同一客户跨设备/多请求把分母弄错？

提前决定实验单位是账户、会话还是请求，使用服务端批准的稳定标识与分组版本，明确跨设备/匿名转登录策略。按声明的统计口径聚合，分开每用户和每请求指标；不能用同一请求多次inference日志当多个独立客户。没有完整分组/曝光覆盖时先显示unknown与数据质量异常，不发布胜者。

### Q4: Snowflake Gateway A/B与shadow能直接证明业务提升吗？

当前确实有traffic_split和shadow_traffic、Auto Capture与迟到ground truth join。Shadow中primary处理客户响应，challenger结果只镜像观测，所以不能给challenger记真实展示或把相同订单同时归两组。Traffic split也需核验业务实验单位/稳定分组、UI曝光与结果ID，model accuracy/drift/latency不是自动的净转化因果结论。[E5]

### Q5: Fabric、MLflow与BigQuery模型评估为什么还不够？

Fabric/Databricks experiment能记录run/版本/模型和trace，BigQuery ML.EVALUATE评估模型与数据拟合；它们不自动补齐merchandising exposure/订单口径。Databricks新文档特别提醒production与development要用独立trace location，active dev也不阻止对既有prod traces运行evaluate后更新原trace；judge试验应使用copies并保留版本，避免污染生产证据。[E3][E4][E6]

### Q6: AWS feature flag与实验分析如何配合？

AppConfig multi-variant按输入context选择variant并支持随机但一致的traffic split，可作为执行层组件。应用仍需记录实际variant/规则版本/默认或fallback，以及真实曝光；分析层处理日志缺失、结果迟到、分组比例偏离和业务guardrails。不要把feature rollout、可手动改权重和统计胜者自动认证当一个合同。本文不调用AppConfig或修改任何流量。[E7]

### Q7: 如何评审胜者、规模与TCO而不堆数学？

先约定主业务指标、guardrail、结果成熟窗口与停止/扩大规则，避免边看边换指标/总体；SRM表示观察分组比例与计划明显不符，要先调查。独立复核漏日志、重复、版本切换与延迟退款。共享BI路径A适合有限实验，独立实验协调B适合多团队频繁rollout；TCO含分流、曝光日志、模型/SQL、保留重算与review。合成400千次实验检查/月交点不是业务收益或统计显著性。[E1][E2]

## 🧭 架构、决策树与时序

应用分组与实际曝光进入Medallion日志，订单/退款按预声明窗口对齐；模型trace是辅助证据，业务评审与受控发布独立。

```mermaid
flowchart TD
 A[零售导购体验实验] --> B[实验单位/分组/曝光/结果合同]
 B --> C{既有分析与执行底座?}
 C -->|Fabric| F[Gold/BI +MLflow run证据]
 C -->|Databricks| D[Gold/MLflow prod-dev隔离]
 C -->|Snowflake| S[Gateway split-shadow/monitor边界]
 C -->|BigQuery| G[SQL结果/ML model评估分开]
 C -->|AWS| W[AppConfig执行 +独立分析]
 F --> V[Assignment/exposure/outcome/质量评审]
 D --> V
 S --> V
 G --> V
 W --> V
 V --> H[Owner批准扩大/原系统回滚]
```

```mermaid
flowchart LR
 C[预定义实验合同] --> A[应用assignment/flag]
 A --> U[真实UI体验]
 A --> B[Bronze assignment日志]
 U --> E[Exposure/订单/退款事件]
 E --> B
 B --> S[Silver去重/单位/版本/水位]
 S --> G[Gold总体/曝光/结果窗口]
 M[模型run/trace/预测/labels] --> Q[独立模型证据]
 G --> R[质量/SRM/业务guardrail评审]
 Q --> R
 R --> H[Owner受控发布/回滚]
```

```mermaid
sequenceDiagram
 participant C as Contract
 participant A as Application
 participant G as Gold
 participant R as Reviewer
 participant P as Rollout
 C->>A: 实验单位/variant/rule版本
 A->>G: Assignment与真实exposure分别记录
 A->>G: Order/refund与结果时间
 G-->>R: 分母/缺口/窗口/guardrails
 R->>R: 排除数据问题后审阅业务证据
 R->>P: 有权批准扩大或回滚
 Note over A,P: Shadow不是客户曝光，model score不是增量
```

![零售A/B：分组、曝光、结果与上线决策分离](enterprise-data-ai-20261221/retail-experiment-exposure-evidence/architecture.zh-CN.svg)

**模型run、shadow请求与客户真实曝光不同；没有分母、窗口和数据质量证据，不宣称业务增量。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用团队 | 原生能力/明确边界 | 工程责任 | TCO/验收 |
| --- | --- | --- | --- | --- |
| Fabric [E3] | Gold/BI/模型团队 | MLflow记录runs非随机客户执行层 | Assignment/exposure/Gold/窗口 | Logs/compute/BI/review |
| Databricks [E4] | 频繁模型与实验工程 | Prod/dev/judge trace位置隔离 | 真实曝光/trace copies/结果对齐 | Jobs/SQL/models/保留/review |
| Snowflake [E5] | 仓内inference服务 | Gateway split/shadow真实存在；非自动转化因果 | 业务单位/曝光ID/labels/SQL结果 | Gateway/monitor warehouse/存储 |
| BigQuery [E6] | GCP SQL/ML评估 | ML.EVALUATE是model fit | 分组日志/Gold/业务分析/权限 | Ingest/query/模型/重算 |
| AWS [E7] | AppConfig执行层团队 | 稳定context split非完整实验分析 | Flag版本/曝光/数据质量/评审 | Flag/log/pipeline/SQL/review |

不把某家只描绘成离线或全自动：明确区分实验执行、模型监测和业务因果分析三层。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A共享实验Gold/BI与B独立多团队实验协调，volume为千次实验质量/结果检查/月，固定相同日志/窗口/评审合同。

`A = 2000 + volume × 18; B = 6000 + volume × 8`

| 千次实验检查/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 3,800 | 6,800 |
| 400 | 9,200 | 9,200 |
| 1,500 | 29,000 | 18,000 |

合成实验路径交点: **400** thousand experiment checks/month. 含assignment/exposure/结果存储、模型/SQL、review；非厂商定价或收入提升。

PoC目标非A/B结果：分组稳定性、真实render、shadow/fallback、重复/漏日志、结果迟到/退款、版本与分母、SRM与人工rollout批准。


## 🛠️ 售前与生产落地 Checklist

- [ ] 预声明假设/单位/总体/主指标/guardrails
- [ ] Assignment与真实exposure独立记录版本
- [ ] Fallback/shadow不误记challenger展示
- [ ] 订单/退款按明确成熟窗口和ID关联
- [ ] 保留重复/缺失/late/unknown与数据水位
- [ ] Model/production/dev/judge证据隔离且可复现
- [ ] 先排查SRM/漏日志再判断胜者，不事后换口径
- [ ] Owner有权扩大/回滚，原发布系统留真实回执

### 每日能力突破雷达（已核验与未核验分开）

当班核验近期能力：Databricks12-16实验隔离指引新增强调独立UC trace location与prod trace copies，production monitoring仍Beta；Snowflake当前支持Gateway inference A/B与shadow/迟到labels，不能误写为仅离线；Fabric MLflow3 surfaces和BigQuery model evaluation仍不等于零售业务曝光合同。未声称本日发布或真实转化效果。[E3][E4][E5][E6]

### Sources / 来源

- **[E1] [Microsoft experimentation platform architecture](https://www.microsoft.com/en-us/research/publication/the-anatomy-of-a-large-scale-experimentation-platform/)** — Portal/execution/log-processing/analysis separation; architectural prior art, not a current cloud-product feature or reproduced performance result.; accessed 2026-12-22.
- **[E2] [PlayFab experiment trustworthiness](https://docs.xbox.com/services/playfab/live-service-management/game-configuration/experiments/experimentation-keys)** — Current docs.xbox.com replacement for archived Learn page; SRM/data quality and preplanned experiment integrity principles, not a retail service compatibility claim.; accessed 2026-12-22.
- **[E3] [Fabric ML experiments](https://learn.microsoft.com/fabric/data-science/machine-learning-experiment)** — Runs/parameters/code/metrics and MLflow3 logged models/traces. Tracking model executions is different from randomized customer exposure.; accessed 2026-12-22.
- **[E4] [Databricks production/development/judge experiments](https://docs.databricks.com/aws/en/mlflow3/genai/recipes/set-up-experiments)** — Dec16 guidance: independent trace locations; evaluating existing production traces can update those traces even if development experiment active. Production monitoring Beta.; accessed 2026-12-22.
- **[E5] [Snowflake gateway A/B and shadow tests](https://docs.snowflake.com/en/developer-guide/snowflake-ml/inference/gateway-monitor-and-ab-testing)** — Real-time inference traffic split/shadow, Auto Capture and late labels; shadow responses aren't returned to clients. Model metrics aren't automatic merchandising causal outcomes.; accessed 2026-12-22.
- **[E6] [BigQuery ML evaluation](https://docs.cloud.google.com/bigquery/docs/evaluate-overview)** — Held-out model fit/quality metrics differ from randomized business experiment estimands and exposure/outcome contracts.; accessed 2026-12-22.
- **[E7] [AWS AppConfig multivariant flags](https://docs.aws.amazon.com/appconfig/latest/userguide/appconfig-creating-multi-variant-feature-flags-concepts.html)** — Consistent traffic splitting based on supplied context; flags/rules/rollout don't provide complete experiment logging or causal decision evidence.; accessed 2026-12-22.

> 企业零售上线证据设计；无真实客户/分组/订单、模型benchmark或流量修改，不输出虚构p-value、lift或收入。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
