# 供应链需求预测选型 FAQ：预测销量不是采购量，缺货、缺数与真实零需求要分开

> [English](demand-forecast-to-procurement-selection-faq.en.md) · [H5](enterprise-data-ai-20261220/demand-forecast-to-procurement/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261220/demand-forecast-to-procurement/cards.zh-CN.html)
> 合成供应链架构与预算；未训练真实需求模型、执行采购或测量库存节省。 Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric**：已有Power BI金层与数据团队时，评估notebook/MLflow批预测、版本化forecast tables与问数。教程不是生产需求准确率，Data Agent消费结果而不自动训练/下采购单。[D1][D2]
- **Databricks**：多SKU/区域、特征工程与ML团队强时入围；classic/serverless forecasting不同，当前serverless页仍标Preview，不能将UI默认选项当GA/同功能。[D3][D4]
- **Snowflake / BigQuery**：仓内结构化销售预测可减少搬运；比较SQL函数、可解释/自建模型与预训练路线，未来covariates及Preview支持必须明确。[D5][D6][D7]
- **AWS**：新客户评估SageMaker Canvas或自有模型训练；Amazon Forecast不接新客户但既有客户可用，不能沿用旧免费层/新建指南作为新方案。[D8][D9][D10]
- **共同门禁**：补货量还取决于库存、在途、供应lead time、MOQ、预算与采购审批；预测区间或高分不授权下单，时间回测与业务损失比宣传准确率重要。

## 🎯 客户与架构师 Q&A

### Q1: 客户真正需要预测什么？

SKU×门店/区域的需求与采购决策相关但不同。先明确销量、净销量、未满足需求、退货、单位、自然日/业务周与渠道。缺货会压低可观察销量，缺报不等于零需求；不处理这些差异，模型会把数据问题当需求变化。

### Q2: 怎么防止离线效果虚高？

按时间滚动回测：用当时已知数据训练，预测之后的窗口，再与该窗口真实可用标签对照。促销、价格、供货与节假日covariates要记录可得时间；不能用实现之后才知道的销量/库存填未来特征。分开新SKU/低销量/缺货群体与成熟主力SKU。

### Q3: 为什么预测销量不能直接变成采购单？

采购需独立使用可用库存、在途到货、供应提前期、包装/MOQ、预算与风险政策。预测只给计划证据，采购负责人审核，原ERP验证金额、状态、权限和幂等后执行。预测区间不是服务水平保证，模型不能修改供应合同或自动批准付款。

### Q4: Fabric与Databricks怎么取舍？

Fabric适合复用现有金层/BI与MLflow批任务；Databricks适合较强特征/ML工程团队和多系列管理。Classic/serverless支持、模型产物、split/weights和feature integration不同。先比较同SKU/历史/频率/回测/业务指标，不看一个演示模型的低误差就宣称平台最优。[D1][D2][D3][D4]

### Q5: 仓内函数与预训练forecast有什么边界？

Snowflake SQL forecasting需要明确schema/warehouse、时间频率、系列与未来features。BigQuery可用无需每系列建模的TimesFM或可解释ARIMA路线；TimesFM3.0/多变量相关能力为Preview。简单函数调用不取消数据质量、时间回测与用途权限；库内输出不证明商业需求真实。[D5][D6][D7]

### Q6: 缺值自动填充能解决缺货吗？

不能。Forward-fill/零填充等策略会改变业务标签与趋势，必须按业务含义区分传输缺失、关闭门店、缺货和真实零销售。保留imputation标记与原值，回测应包括各种异常群体。源记录被补全不等于客户未满足需求被恢复。[D3][D4]

### Q7: Amazon Forecast的生命周期怎么选？

官方关闭新客户访问，已有客户仍可正常用，不是完全shutdown。新方案可按Canvas低代码或SageMaker自有训练评估，迁移需要输入数据、模型调用、验证/产物与运行成本对齐。2024博客的速度/成本改善是vendor claim，不是本研究2026实测。[D8][D9][D10]

### Q8: 如何比较TCO与业务结果？

固定series数、history、frequency、horizon、重训/预测频次、外部features与批/在线路径。计入query、训练、评分、存储、数据准备、人工复核与过量/缺货业务成本；季节性朴素baseline也要纳入。评价缺货/库存/服务指标与误差分群，不把最低训练费等同总体省钱。

## 🧭 架构、决策树与时序

交易销售/库存先对齐银层；金层按时间可得信息构建需求序列与回测。版本化预测进入计划层，再由原ERP采购控制执行。

```mermaid
flowchart TD
 A[需求预测与采购计划] --> B{已有数据/团队底座?}
 B -->|Microsoft BI| F[Fabric notebook/MLflow batch]
 B -->|ML/多系列工程| D[Databricks classic/serverless分开验]
 B -->|SQL仓库| S[Snowflake / BigQuery forecasting]
 B -->|AWS新客户| W[Canvas / SageMaker custom]
 W --> X[不默认新建Amazon Forecast]
 A --> P[定义需求 缺货 缺值 与时间回测]
 F --> T[同series/horizon/业务成本验收]
 D --> T
 S --> T
 T --> H[原ERP采购审批与事务]
```

```mermaid
flowchart LR
 S[销售交易] --> Q[Silver单位/时间/缺货/缺值]
 I[库存/在途/供应计划] --> Q
 Q --> H[Gold需求历史]
 H --> B[滚动时间回测与baseline]
 B --> M[版本化预测模型/函数]
 M --> F[Forecast表与区间/误差]
 F --> P[采购计划 人审]
 I --> P
 P --> E[ERP权限/状态/幂等]
 C[用途 身份 features可得时间 模型版本] --> B
 C --> M
```

```mermaid
sequenceDiagram
 participant D as 需求数据
 participant M as 版本化forecast
 participant P as 采购计划
 participant H as 审核人
 participant E as ERP
 D->>M: 当时可得history/features + 数据标记
 M-->>P: 预测/区间 版本 与误差证据
 P->>P: 结合库存 在途 MOQ lead time 预算
 P->>H: 计划与风险/缺口（非自动批准）
 H->>E: 已批准采购请求
 E->>E: 权限 状态 金额 幂等校验
 Note over M,E: 预测/区间不替代采购政策或付款授权
```

![需求到采购：历史证据、预测计划与ERP事务分离](enterprise-data-ai-20261220/demand-forecast-to-procurement/architecture.zh-CN.svg)

**预测不是采购或付款授权；缺货/缺数不默认为零需求，业务计划必须独立审核。**

## 📊 平台与架构选型矩阵

| 平台/架构 | 客户与forecast路线 | 质量/功能验收 | 开发运维成本 | TCO 与生命周期 |
| --- | --- | --- | --- | --- |
| Fabric [D1][D2] | Gold + notebook/MLflow batch + BI问数 | 教程样本不证明需求效果；PIT/series/horizon回测 | 现有BI/批任务复用；模型/数据/计划lifecycle | 容量/query/train/batch/人审；不是免费forecast服务 |
| Databricks [D3][D4] | Classic或serverless AutoML + Gold计划 | Serverless Preview；split/features/产物不同 | ML工程/多系列复用；支持/数据imputation明确 | Compute/trials/features/scoring/运维；不以UI默认当同SKU |
| Snowflake [D5] | SQL ML.forecast + 计划应用 | 频率/series/未来feature/区间校准 | 仓内少搬运；模型/计划/人审仍维护 | Warehouse training/inference/storage/application |
| BigQuery [D6][D7] | TimesFM函数或ARIMA/ARIMA-XREG | TimesFM3/multivariate Preview；解释与历史窗口不同 | SQL/预训练路线简便；质量与模型管理取舍 | Scans/slots/models/functions/features/计划成本 |
| AWS [D8][D9][D10] | Canvas或自有SageMaker训练；既有Forecast另评 | 新客户Forecast不可；输入/调用/验证迁移 | Managed低代码与自管模型责任不同 | 训练/评分/存储/复核/迁移；旧free tier不可默认 |

Forecast质量、计划可行性与采购事务是不同门禁。模型区间不自动保证库存service level，也不由技术最小样本数证明业务效果。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A/B预测实施预算，volume为千个预测series-run/月；不是provider pricing meter。加入history/horizon、重训/评分、query、features、计划与人审完整成本。

`A = 1600 + volume × 8; B = 4000 + volume × 2`

| 千个series-run/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 2,400 | 4,200 |
| 400 | 4,800 | 4,800 |
| 1,600 | 14,400 | 7,200 |

合成预测路径成本交点: **400** thousand forecast series-runs/month. 只用于预算，不证明预测误差、库存节省或采购资格；真实业务成本需独立回测与审核。

PoC目标（非测量）：同series/history/horizon的滚动回测、cold-start、缺货/缺数、未来feature泄漏与分群误差；测完整训练/评分时间、成本与计划业务结果，不宣称真实库存收益。


## 🛠️ 售前与生产落地 Checklist

- [ ] 定义需求/净销量/未满足需求/单位与业务时间
- [ ] 分开缺货、缺数、关店与真实零，保留填补标记
- [ ] 时间回测只使用当时可得features并对比朴素baseline
- [ ] 分群评估成熟/新SKU/低销量与库存业务影响
- [ ] 确认classic/serverless、函数路线和Preview边界
- [ ] 新客户不默认Forecast，已有客户迁移单独评审
- [ ] Forecast输出版本/区间不自动变为采购或付款
- [ ] ERP执行审批/权限/状态/幂等，TCO计入全部数据/模型/人工

### 每日能力突破雷达（已核验与未核验分开）

本轮关注可核验选择边界：BigQuery当前TimesFM2.5默认与TimesFM3/多变量Preview不同；Databricksserverless页仍标Preview且旧更新日期不能当本日发布；Fabric 11-30教程只提供训练/评估方法；AWS Forecast自2024-07-29起不接新客户、既有继续，Canvas迁移声明不作本研究效果数据。[D1][D4][D7][D8][D9] 未核验本日新发布或复现实测forecast质量。

### Sources / 来源

- **[D1] [Fabric time-series training/evaluation](https://learn.microsoft.com/en-us/fabric/data-science/time-series-forecasting)** — Nov 30 docs: notebook/lakehouse forecasting sample; not demand-planning accuracy or a production managed forecast SLA. No example property records copied.; accessed 2026-12-21.
- **[D2] [Fabric model versions](https://learn.microsoft.com/en-us/fabric/data-science/machine-learning-model)** — MLflow versions/signatures/metrics and batch Spark scoring; business purchase approval independent.; accessed 2026-12-21.
- **[D3] [Databricks classic forecasting](https://docs.databricks.com/aws/en/machine-learning/automl/forecasting)** — Classic compute requirements, time-series identifiers/horizon/frequency, imputation and output models; UI defaults to separate serverless path.; accessed 2026-12-21.
- **[D4] [Databricks serverless forecasting](https://docs.databricks.com/aws/en/machine-learning/train-model/serverless-forecasting)** — Live page marked Public Preview, last updated 2024-12-16; UC registration and custom splits differ from classic. Reverify current workspace support.; accessed 2026-12-21.
- **[D5] [Snowflake forecasting](https://docs.snowflake.com/en/user-guide/ml-functions/forecasting)** — Warehouse/schema privileges, fixed-interval series, features/future feature values and forecast intervals; sample outputs not reproduced.; accessed 2026-12-21.
- **[D6] [BigQuery forecasting overview](https://docs.cloud.google.com/bigquery/docs/forecasting-overview)** — TimesFM without per-series model creation versus managed ARIMA/ARIMA-XREG; explainability/customization differ.; accessed 2026-12-21.
- **[D7] [BigQuery AI.FORECAST](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/bigqueryml-syntax-ai-forecast)** — Default TimesFM 2.5; TimesFM 3.0/multivariate features Preview; horizon/context/covariate/interval contract.; accessed 2026-12-21.
- **[D8] [Amazon Forecast availability](https://docs.aws.amazon.com/forecast/latest/dg/what-is-forecast.html)** — No new customers; existing customers may continue. Not full shutdown.; accessed 2026-12-21.
- **[D9] [Forecast to SageMaker Canvas transition](https://aws.amazon.com/blogs/machine-learning/transition-your-amazon-forecast-usage-to-amazon-sagemaker-canvas/)** — Official 2024-07-29 closure/new-feature notice and Canvas transition; vendor speed claims not reproduced or used.; accessed 2026-12-21.
- **[D10] [SageMaker model training](https://docs.aws.amazon.com/sagemaker/latest/dg/how-it-works-training.html)** — Canvas versus built-in/custom training options, infrastructure and customization responsibilities.; accessed 2026-12-21.

> 面向零售/制造供应链的架构学习；无真实销售/采购数据、训练实验、采购执行或库存收益证明。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
