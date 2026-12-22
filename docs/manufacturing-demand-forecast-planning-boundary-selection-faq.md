# 制造需求预测选型 FAQ：预测销量 100，为什么不能直接下单补货 80？

> [English](manufacturing-demand-forecast-planning-boundary-selection-faq.en.md) · [H5](enterprise-data-ai-20261222/manufacturing-demand-forecast-planning-boundary/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261222/manufacturing-demand-forecast-planning-boundary/cards.zh-CN.html)
> 合成计划情景与架构预算；不训练/调用预测模型、不做效果benchmark、不查询真实库存或执行采购。 Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **销量不等于需求**：有货时卖0与缺货时卖0含义不同；先固定SKU/仓库/单位、业务日历、可售状态、退货与数据水位。
- **选A：先在现有主栈建立基线**，用受治理Gold和原生SQL/Notebook能力评估数据可用性；不要为一个预测函数先迁移全部平台。
- **选B：复杂层级/修正/治理需求**，评估独立预测数据产品与MLOps；业务计划、人工调整、版本批准及下单由独立服务负责。
- **合成反例**：预测100、现货20，简单相减80忽略在途30与已占用10；改假设后净供应40、缺口60，但两者都不是完整采购批准。
- **版本与新客资格影响选型**：Databricks forecast V2 GA但默认仍V1 Preview；GCP默认TimesFM2.5与3.0 Preview不同；Amazon Forecast不接新客户，不等于已有客户停服。[P2][P4][P6]
- **不报告效果赢家**：本轮只比较数据/模型生命周期与计划边界；配置95%区间不等于在客户新数据上已实现95%覆盖或95%库存服务水平。

## 🎯 客户与架构师 Q&A

### Q1: 客户说预测需求，为什么不能直接拿销售流水训练？

先确认目标是需求量、已售量、净销售、出库还是金额。缺货、渠道断报、促销限购、门店关闭、退货和包装单位变化会改变观测含义。保留可售/缺货与缺失状态，不把所有空值补0；多SKU/仓库必须有稳定群组键、时间粒度和版本。数据合同不明确时，更复杂的模型只会学习混杂口径。

### Q2: 预测100、库存20，为什么补货不是80？

合成情景中还存在在途30与已占用10，则名义净供应为20+30−10=40，缺口变为60。这只是说明假设影响，不是完整订货量：还要考虑到货日期、运输/采购提前期、MOQ/包装、退货待检、容量、服务政策与批准。预测给未来情景，ATP/库存预留/PO是业务事务；分析Agent不得凭预测文本直接下单。

### Q3: 未来促销价格已知，可以把未来真实销量/天气也放进回测吗？

不能把事后已知信息冒充预测当时可用特征。计划促销/节假日可在当时已批准且可得时使用；未来真实销量与后来修正数据不能泄露到历史预测。按时间顺序做滚动评估，保留data-asof、feature-known-at、模型/函数版本、预测origin/horizon和实际回填版本。情景协变量变化给出条件预测，不自动证明降价或营销的因果效果。

### Q4: Fabric、Databricks与Snowflake的工作量差在哪？

Fabric官方示例是Notebook开源模型、MLflow记录和Power BI消费的工程工作流，不能把教程结果当本客户accuracy。[P1] Databricks V2 GA有未来/仅历史协变量、holiday与positive_only等，必须显式指定version => '2'；默认V1仍Preview，部分workspace还需admin在Previews启用V2，UI位置不改变官方GA范围。[P2] Snowflake需创建FORECAST模型对象再推理，有外部特征时需相应future inputs；模型/输入/结果版本与业务计划仍需治理。[P3]

### Q5: BigQuery与AWS的新项目要避免哪些过时说法？

BigQuery AI.FORECAST内置TimesFM不必创建用户模型，但默认2.5、3.0 Preview与multivariate Preview的上下文/参数/horizon不同；ARIMA_PLUS/XREG又是另一有训练模型的生命周期，不能说所有SQL预测都零训练维护。[P4][P5] Amazon Forecast已不向新客户开放，现有客户可继续正常使用，不可说已全面关停。新项目可评估当前可用SageMaker Canvas/AI流程，但仍核对账户/region与输入/填补政策；Canvas默认补值不代替缺货业务语义。[P6][P7]

### Q6: 预测区间95%，是不是95%不会缺货？

不是。区间是模型及配置下对目标未来值的不确定范围，真实覆盖需在匹配业务数据与漂移条件下验证；库存服务水平还依赖提前期、供应可靠性、政策和业务执行。不要把一个nominal参数当实测校准，也不能跨厂商直接比较区间宽度就评准确率。按SKU/渠道/冷启动、促销和缺货等组分别看误差/偏差、零/缺失和实际成本影响；本轮没有运行这些评测。

### Q7: 什么时候独立预测平台值得，TCO怎样算？

先让简单基线、数据口径与人工计划闭环可审计，再看复杂特征、层级协调、更新频率和复用是否需要独立产品。合成A现有栈内受治理预测、B独立预测服务；N千条相同horizon的序列刷新批次/月。A=3000+30N、B=12000+10N在450千批次/月相交，不是厂商报价或模型规模门槛。真实还计数据准备、特征可得、训练/推理、冷启动、人工复核、模型监控、存储、计划系统集成与回退；同负载验证后才能判断。

## 🧭 架构、决策树与时序

来源销售/库存/缺货/计划特征先形成as-of Gold；预测层只输出带版本/区间的情景，计划策略和人工调整独立，ERP/采购系统才执行批准动作。

```mermaid
flowchart TD
 A[制造需求与补货问题] --> B{需求/销量/可售/单位口径明确?}
 B -->|否| C[先修Gold与缺失/缺货合同]
 B -->|是| D{现有栈基线可满足治理/复用?}
 D -->|是| E[A 原生SQL或Notebook受审预测]
 D -->|否| F[B 独立预测数据产品/MLOps]
 E --> G[时间顺序评估与当时可用特征]
 F --> G
 G --> H[独立计划政策/人工调整]
 H --> I[ERP批准后执行PO/预留]
```

```mermaid
flowchart LR
 S[Sales/returns/availability] --> B[Bronze event and known time]
 B --> G[As-of Gold series and missingness]
 P[Approved planned covariates] --> G
 G --> F[Versioned native/custom forecast]
 F --> R[Forecast origin/horizon/interval record]
 R --> L[Planning policy and human review]
 I[Inventory/inbound/reservations/lead time] --> L
 L --> O[Separate ERP approval and PO]
 A[Authorized BI/Data Agent explanation] --> L
 C[Actuals/backfill/model monitoring] --> R
```

```mermaid
sequenceDiagram
 participant D as Data product
 participant F as Forecast service
 participant P as Planner
 participant E as ERP
 D->>F: Approved asof targets and known-at features
 F-->>P: Versioned forecast/intervals and explicit failures
 P->>P: Review supply, timing, policy and overrides
 P->>E: Separately approved plan/action
 E-->>P: Authoritative PO/reservation result
 Note over D,E: No model benchmark ran here; forecasts do not authorize actions
```

![制造需求：观测、预测、计划与采购事务边界](enterprise-data-ai-20261222/manufacturing-demand-forecast-planning-boundary/architecture.zh-CN.svg)

**预测值、名义区间或SQL函数成功，不证明真实需求、客户覆盖率、库存服务水平或采购批准。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用画像 | 模型/版本边界 | 工程与治理 | 性能/TCO待验 |
| --- | --- | --- | --- | --- |
| Fabric [P1] | 现有OneLake/Notebook/Power BI团队 | 示例工程工作流，不是通用一键预测保证 | Gold、开源模型/MLflow、时间评估与计划集成 | Notebook/训练/存储/人力/业务接口；同数据测 |
| Databricks [P2] | UC/SQL与原生forecast函数 | V2 GA需显式版本；默认V1 Preview | 历史/未来协变量、频率、interval/schema与已知时间 | SQL/函数/Gold/监控/计划集成；客户accuracy未知 |
| Snowflake [P3] | warehouse与SQL模型对象团队 | 创建模型再forecast，future features另供 | 输入/模型/结果对象版本和权限、回测/失败 | warehouse/训练/推理/保留/复核；无效果赢家 |
| GCP BigQuery [P4][P5] | SQL内置TimesFM或可管理ARIMA | 默认2.5与3.0/multivariate Preview分开 | 参数/上下文、协变量范围、解释/训练生命周期 | query/model/数据准备/重算与监控；同scope测 |
| AWS [P6][P7] | 现有Forecast客户或SageMaker新项目 | Forecast新客不可用非全面停服；Canvas政策另验 | 时间/目标/item、future values、缺失/补值与计划接口 | 训练/推理/流程/人工/保留；资格/region先核 |

比较的是企业预测能力接入现有平台的职责，不是forecast模型benchmark。没有同语料/时间切分/目标/评估，就不按官方示例给accuracy或速度排名。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：A现有栈内受治理预测，B独立预测服务；N千条固定粒度/历史窗口/horizon的序列刷新批次/月。全部预算假设含计划内运维，不是原生计费单位或报价。

`A = 3000 + volume × 30; B = 12000 + volume × 10`

| 千条同scope序列刷新批次/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 4,500 | 12,500 |
| 450 | 16,500 | 16,500 |
| 2,000 | 63,000 | 32,000 |

合成稳态预算交点: **450** thousand matched series-refresh units/month. 450千单位/月只是预算线相交；不同历史、horizon、协变量、人工评审与治理会改变TCO，不表示原生吞吐或必选MLOps门槛。

100/20/30/10是合成计划输入，不是模型输出。未训练/运行任何forecast、回测、校准或库存政策；没有实测accuracy、覆盖、服务水平、收益或P95。


## 🛠️ 售前与生产落地 Checklist

- [ ] 区分需求/销量/金额与缺货/缺测/已知零
- [ ] 固定SKU/仓库/单位/日历/target与horizon
- [ ] 保留as-of与feature-known-at，不泄露未来实际值
- [ ] 锁定函数/模型/region/GA或Preview版本
- [ ] 按时间顺序与业务分组做获准评估
- [ ] 名义区间与实测覆盖/服务水平分开
- [ ] 人工override、版本、监控与回退可追溯
- [ ] 预测解释不执行PO；ERP授权业务动作

### 每日能力突破雷达（已核验与未核验分开）

当前官方能力追踪：Databricksai_forecast V2 GA但默认仍V1 Preview，协变量/多区间需看版本；BigQuery默认TimesFM2.5与3.0/multivariate Preview有独立生命周期/输入；Amazon Forecast明确新客不可用而非已有客户停服。这些是本轮架构选型变化，不声称今天发布或模型效果已复现。[P2][P4][P6]

### Sources / 来源

- **[P1] [Fabric sales forecasting workflow](https://learn.microsoft.com/en-us/fabric/data-science/sales-forecasting)** — Notebook/open-source model workflow with MLflow/autologging and Power BI, not a universal one-call managed forecast or customer accuracy result.; accessed 2026-12-23.
- **[P2] [Databricks ai_forecast](https://docs.databricks.com/aws/en/sql/language-manual/functions/ai_forecast)** — Version2 GA is recommended but version1 Preview remains default. Version2 adds covariates/holidays/nonnegative/multiple intervals; selected workspaces need an admin toggle despite GA.; accessed 2026-12-23.
- **[P3] [Snowflake ML forecasting](https://docs.snowflake.com/en/user-guide/ml-functions/forecasting)** — Create a forecast model object, then forecast; external features need future inputs. Prediction intervals and examples are not independently validated customer coverage.; accessed 2026-12-23.
- **[P4] [BigQuery AI.FORECAST](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/bigqueryml-syntax-ai-forecast)** — TimesFM2.5 default, TimesFM3.0 Preview and multivariate Preview have different inputs/context/horizons; model and interval configuration do not imply observed quality.; accessed 2026-12-23.
- **[P5] [BigQuery forecasting overview](https://docs.cloud.google.com/bigquery/docs/forecasting-overview)** — Built-in TimesFM differs from managed ARIMA_PLUS/XREG model lifecycle and explainability/customization. Vendor accuracy labels are not reproduced here.; accessed 2026-12-23.
- **[P6] [Amazon Forecast availability](https://docs.aws.amazon.com/forecast/latest/dg/what-is-forecast.md)** — No longer available to new customers; existing customers may continue normally. Not a shutdown claim or a new-customer deployment recommendation.; accessed 2026-12-23.
- **[P7] [SageMaker Canvas time series](https://docs.aws.amazon.com/sagemaker/latest/dg/canvas-time-series)** — Tabular time/target/item inputs, future features and missing-value policies. Default fills differ from business meaning; stockout zero versus observed zero explicitly matters.; accessed 2026-12-23.

> 制造需求预测到计划的架构与假设预算；无模型benchmark、真实库存、自动采购、预测accuracy或收益宣称。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
