# 企业资金预测选型 FAQ：预计回款不是可用现金，Finance insights 退役必须与核心现金管理区分

> [English](treasury-cashflow-forecast-contract-selection-faq.en.md) · [H5](enterprise-data-ai-20261220/treasury-cashflow-forecast-contract/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261220/treasury-cashflow-forecast-contract/cards.zh-CN.html)
> 合成架构与重算预算；无真实财务记录、客户付款预测、模型训练、银行访问或支付执行。 Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric**：已有ERP、OneLake与Power BI时，先统一实际余额/预计收付Gold与只读问数，再独立管理预测模型；Data Agent不预测或审批支付。[C1][C4]
- **Databricks**：适合有工程团队维护多公司/多币种特征、版本与滚动回测；serverless forecasting是Public Preview，不把托管训练当资金业务SLA。[C5]
- **Snowflake / BigQuery**：已有仓内数据可评估原生预测，按series、features、缺失处理与模型生命周期验收；不因SQL简便就跳过账务对账。[C6][C7]
- **AWS**：新客户不能把Amazon Forecast列为可新购主方案；既有客户另评估持续使用与迁移，其他训练路径需独立设计，不自动等价替代。[C8]
- **本轮关键变化**：Finance insights从2026-12-08禁止新安装，2027-06-08移除AI现金预测等及其模型/历史/配置；Cash and bank management核心预测不受影响，官方没有直接替代品。[C2][C3]

## 🎯 客户与架构师 Q&A

### Q1: 财务负责人真正需要哪三种答案？

分别回答已核对实际现金、按账期与假设预计的收付、以及经批准可执行的资金动作。每个答案绑定company、currency、账户范围、cutoff与来源；预计回款不是已到账，模型置信区间也不是银行承诺。

### Q2: 为什么先做账务合同，而不是先选预测模型？

GL、AP、AR、订单、税费与外部计划各有产生、到期、预计支付和实际结算时间。Bronze保留来源与变更，Silver统一公司/币种/单位、状态和known-at，Gold分开actual与forecast。不要把发货日期当回款日期，或把同一凭证与计划重复相加；对账差异与未映射行显式列出。[C1]

### Q3: Finance insights现在还能给新客户推荐吗？

不能作为可新安装方案。官方退役计划说2026-12-08起停止新安装，既有环境继续受支持至移除；2027-06-08移除付款预测、AI增强现金预测及相关模型/历史/配置。核心Cash and bank management计算不受影响，Budget proposals已于2026-01-31移除，没有直接替代品。提前按授权导出快照/外部计划与Dataverse历史，不把旧配置教程误当新能力。[C2][C3]

### Q4: 13周现金预测应怎样做公平回测？

13周是本方案规划假设，不是厂商效果。保存每次as-of快照、预测发布日期、horizon与series，特征只能使用当时已知的记录。滚动训练/测试，不把后来确认的付款或修订FX率泄漏到过去；同时比较财务规则基线、模型误差、区间覆盖与业务可解释性。零余额、无记录和未到账是三种状态，不能统一补零。

### Q5: 多币种与多公司能直接相加吗？

先保留原币金额、公司、账户与汇率日期/版本/用途，再按批准政策换算展示币种。避免跨公司交易双方重复计入集团现金，区分账面余额、受限资金与可用余额；汇率变化和现金流变化分别解释。公司级行权限与敏感账户列权限贯穿SQL、预测结果、导出与聊天，不由模型上下文自行决定。

### Q6: 五平台原生预测与Data Agent的分工是什么？

原生预测产生版本化结果和区间，Gold与语义层解释actual/forecast/horizon，Text-to-SQL只读查询，RAG解释批准的财务政策。Fabric Data Agent不代替训练；Databricks Preview需成熟度评审；Snowflake/BigQuery各模型的series/features/缺失处理需独立验收；AWS新方案不能依赖关闭新客户的Amazon Forecast。[C4][C5][C6][C7][C8]

### Q7: 预测资金缺口能否自动发起支付或借款？

本架构不能。模型仅生成建议，资金owner审核场景、限额、职责分离与当前银行/ERP状态，执行在原有授权系统，保留action revision、幂等key、结果与明确失败。批准时重新读取当前可用余额，不能拿昨夜Gold、LLM解释或消息accepted当支付成功。本研究不连接银行或产生真实金融动作。

### Q8: 什么规模下独立工程平台更省心？

共享日批/BI适合稳定series和有限重算；独立工程路径适合特征、多个horizon、重训与治理流程复杂的团队。比较相同series、预测频率、保留期与权限，成本包括CDC、存储、训练/推理、重算、回测、导出与财务复核。下面500千次重算/月交点来自合成预算，不是厂商价格、盈利承诺或精度赢家。

## 🧭 架构、决策树与时序

交易与计划分别进入Bronze/Silver/Gold；模型只消费当时已知特征并发布版本化预测。只读SQL与政策RAG解释，资金批准与银行/ERP执行保持独立。

```mermaid
flowchart TD
 A[企业资金预测] --> B[Actual/forecast/company/currency/cutoff合同]
 B --> C{既有数据底座?}
 C -->|Fabric| F[Gold/BI +独立模型 +只读问数]
 C -->|Databricks| D[Features/版本回测 Preview gate]
 C -->|Snowflake| S[Native forecast/semantic SQL]
 C -->|BigQuery| G[选择模型/features/lifecycle]
 C -->|AWS| W[新客户不选Amazon Forecast]
 F --> V[对账/as-of/权限/区间验收]
 D --> V
 S --> V
 G --> V
 W --> V
 V --> H[资金owner批准 原系统当前状态]
```

```mermaid
flowchart LR
 E[ERP actual/预计计划] --> B[Bronze来源/版本]
 B --> S[Silver company/currency/known-at]
 S --> G[Gold actual/forecast合同]
 G --> M[版本化训练/滚动回测]
 M --> P[Forecast horizon/interval]
 G --> Q[权限SQL/只读问数]
 P --> Q
 D[批准资金政策] --> R[RAG引用]
 Q --> H[资金owner复核]
 R --> H
 H --> A[原ERP/银行授权系统]
 A --> L[实际回执/审计]
```

```mermaid
sequenceDiagram
 participant E as 账务
 participant M as Forecast
 participant Q as SQL
 participant H as 资金批准
 participant A as 原系统
 E->>M: 当时已知company/currency/记录快照
 M-->>Q: Model版本/as-of/horizon/区间
 Q-->>H: Actual/forecast分开与对账缺口
 H->>A: 有权批准的action/revision
 A->>A: 当前余额/权限/幂等检查
 A-->>H: 真实执行回执或明确失败
 Note over M,A: 预测不是到账或支付授权
```

![资金预测：账务事实、模型结果与授权动作分离](enterprise-data-ai-20261220/treasury-cashflow-forecast-contract/architecture.zh-CN.svg)

**实际现金、预计收付与授权动作是三份合同；forecast、聊天建议和支付成功不能互相替代。**

## 📊 平台与架构选型矩阵

| 平台/架构 | 适用团队 | 模型/成熟度边界 | 开发运维成本 | TCO与验收 |
| --- | --- | --- | --- | --- |
| Fabric [C4] | ERP/OneLake/BI复用 | 只读问数不是预测/支付 | Gold/独立模型/语义治理 | CDC/训练/BI/复核 |
| Databricks [C5] | 特征/重训工程团队 | Serverless forecast Preview | Series/缺失/版本/回测 | Compute/重算/治理 |
| Snowflake [C6] | 仓内native预测 | 模型输入/区间需验证 | 数据/模型/SQL版本 | Warehouse/训练/复核 |
| BigQuery [C7] | GCP仓内series | 模型/features/lifecycle各异 | As-of/成本/回测合同 | Scans/slots/模型/存储 |
| AWS [C8] | 已有AWS数据/模型团队 | Forecast关闭新客户 | 既有续用/新模型独立设计 | Pipeline/训练/迁移/运营 |

匹配company/currency/series/horizon/known-at/权限；原生模型或置信区间不是实际可用现金与资金动作认证。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A共享日批/BI与B独立特征/回测协调，volume为千次场景重算与检查/月；非厂商报价，不能推导真实预测精度。

`A = 1800 + volume × 9; B = 4800 + volume × 3`

| 千次场景重算/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 2,700 | 5,100 |
| 500 | 6,300 | 6,300 |
| 2,000 | 19,800 | 10,800 |

合成重算路径交点: **500** thousand scenario recalculations/month. 含训练/重算/回测与财务复核；500千次交点不是产品并发或实际金融收益。

PoC目标，非实测：同series/horizon/as-of、迟到修订/FX、actual-plan对账、零与未知、权限/导出、滚动回测与生命周期。无真实预测或支付。


## 🛠️ 售前与生产落地 Checklist

- [ ] 定义actual/forecast/action三份合同
- [ ] 保留company/currency/account/cutoff/known-at
- [ ] AP/AR/计划/凭证去重与差异对账
- [ ] FX版本与集团重复项单独核验
- [ ] 滚动as-of回测，禁止未来信息泄漏
- [ ] 缺失不是零，模型/区间/版本可解释
- [ ] Finance insights移除前授权导出并验证依赖
- [ ] 原系统批准/当前余额/权限/幂等/回执

### 每日能力突破雷达（已核验与未核验分开）

本轮核验Finance insights 2026-12-08禁新安装与2027-06-08移除，无直接替代；核心Cash and bank management不受影响。Databricks serverless forecast仍Public Preview，Amazon Forecast关闭新客户。文档更新不称同日发布或真实精度改善。[C1][C2][C3][C5][C8]

### Sources / 来源

- **[C1] [Dynamics cash and bank forecasting](https://learn.microsoft.com/en-us/dynamics365/finance/cash-bank-management/cash-flow-forecasting)** — Cash/liquidity account configuration and expected AP/AR/project/inventory/external cash schedules; forecasts are not settled bank funds.; accessed 2026-12-21.
- **[C2] [Finance insights removal plan](https://learn.microsoft.com/en-us/dynamics365/finance/finance-insights/finance-insights-removal)** — Dec8,2026 no new installations; June8,2027 AI cash forecasting/payment predictions and stored models/history/configuration removed. Core Cash and bank management remains; no direct replacement.; accessed 2026-12-21.
- **[C3] [Cash forecast lifecycle](https://learn.microsoft.com/en-us/dynamics365/finance/finance-insights/cash-flow-forecast-intro)** — Dec16 documentation repeats deprecation; historical snapshots/multiple currencies do not make the feature a new supported installation.; accessed 2026-12-21.
- **[C4] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Read-only structured analytics, not model training, bank settlement evidence or payment approval.; accessed 2026-12-21.
- **[C5] [Databricks serverless forecasting](https://docs.databricks.com/aws/en/machine-learning/train-model/serverless-forecasting)** — Public Preview managed forecasting experimentation; regular-frequency/missing-step handling needs business validation, not a production cash-flow guarantee.; accessed 2026-12-21.
- **[C6] [Snowflake forecasting functions](https://docs.snowflake.com/en/user-guide/ml-functions/forecasting)** — Native time-series models/series/features/intervals; model output still needs as-of validation, accounting reconciliation and governance.; accessed 2026-12-21.
- **[C7] [BigQuery forecasting overview](https://docs.cloud.google.com/bigquery/docs/forecasting-overview)** — Forecasting paths have different model/features/lifecycle contracts; platform documentation examples are not reproduced financial benchmarks.; accessed 2026-12-21.
- **[C8] [Amazon Forecast lifecycle](https://docs.aws.amazon.com/forecast/latest/dg/what-is-forecast.html)** — Closed to new customers, existing customers may continue. No assumption of a direct replacement or new-customer free tier.; accessed 2026-12-21.

> 企业资金预测商业架构，预算合成；未处理真实财务/账户/客户记录、训练模型或执行金融操作。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
