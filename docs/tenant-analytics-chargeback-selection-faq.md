# 多租户分析 FinOps 选型 FAQ：查询归属不是客户账单，预算告警不是总费用硬上限

> [English](tenant-analytics-chargeback-selection-faq.en.md) · [H5](enterprise-data-ai-20261220/tenant-analytics-chargeback/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261220/tenant-analytics-chargeback/cards.zh-CN.html)
> 合成SaaS架构与整数分对账示例；无真实客户账单、云用量读取或计费策略变更。 Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric**：已有嵌入式BI共享容量时，按workspace/item/operation采集并连接应用租户ledger。Metrics app不是客户账单；on-demand类别另计，Preview spend limit不是总账硬cap。[F1][F2]
- **Databricks**：工程团队可用usage/cost系统表追踪SKU/资源/标签；cost table为Beta，add-on与调整一对多，Azure/reseller effective_cost可能null，不能SUM后当完整invoice。[F3][F4]
- **Snowflake / BigQuery**：查询credit、bytes或slot-ms适合分析，但费用范围/时点不同；idle、AI/token、折扣与未归属费用需单列，BigQuery项目归属Preview不等于客户账单。[F5][F6][F7][F8][F9]
- **AWS**：按可信workgroup划分分析路径；per-query取消与workgroup汇总告警不同，取消也可能收费，DuckDB Preview与engine3不能套同一种扫描价。[F10][F11][F12]
- **共同门禁**：服务器绑定tenant/request/query/price scope，保留有符号调整、未知价格与未映射费用。不要让客户端标签决定给谁收费，也不把剩余费用一律叫idle。

## 🎯 客户与架构师 Q&A

### Q1: 客户真正需要showback还是chargeback？

Showback解释各客户/团队使用量，chargeback需要可争议、可对账的商业计费规则。先定义客户合同、期间/时区、币种、包含的compute/storage/AI/网络及固定费分摊，再选择共享池或专属资源。平台账单、产品COGS与客户售价是三套不同账，不能把低CU/credit直接变成ARPU。

### Q2: 怎么把请求可靠地归属到租户？

应用服务器从获授权主体与客户合同解析tenant，记录request/trace与query/job ID，再与平台资源/用量/价格有效期关联。客户端可编辑query tag只是提示，不是支付责任或数据访问证明。共享service principal/warehouse owner也不等于最终客户。缺映射进入待对账项，不能随便分给一个默认租户。[F3][F7][F10]

### Q3: Fabric指标为何不能直接乘一个单价收费？

容量资源、CU消耗、shared capacity价格与on-demand meter不同。当前metrics app有GA默认报告和Preview重设计，AI Functions单列不代表账单金额或客户身份。启用的on-demand类别运行在shared CU外另计，五分钟评估与在途任务使limit可超；不能重复乘已包含的meter multiplier。[F1][F2]

### Q4: Databricks cost table更省事，是否就是最终账单？

不是。它将usage/add-on与调整记录关联到related_usage_record_id，合同/usage调整要按有符号金额处理，不过滤掉RETRACTION。有效金额在Azure/reseller场景可null，list cost只能标为估计；SUM忽略null可能只是部分总额。Credits、support、commitment amortization、tax等invoice级项目未包含；Beta与原始记录延迟独立评审。[F3][F4]

### Q5: Snowflake query attribution与idle怎么对齐？

Query view的credit不含warehouse idle、AI/token/存储/传输等，短查询与Adaptive Warehouse也有覆盖边界。Metering字段有不同到达延迟与cloud-services调整，需对齐scope/UTC/完整期间才估idle。整个USD invoice减query subtotal不等于idle，更不应把缺失query自动算免费。[F5][F6]

### Q6: BigQuery项目显示零费用，客户真的免费吗？

默认Analysis Slots Attribution只是信息项，实际容量账在admin project；billed attribution为Preview，要求同Billing account，unused baseline等仍在admin。JOBS的slot-ms不是直接现金价；RLS查询的bytes/stages可能空，dry-run可返回0，不能据此承诺免费或放行不限量请求。On-demand bytes额度和capacity slot设置各有边界。[F7][F8][F9]

### Q7: 预算门禁应该放在实时账单之后吗？

延迟用量适合对账，不宜单独控制在线突发。应用按合同实现可信租户限流/排队、查询范围/资源与预估上限，平台提供适用的query/项目额度。Fabric spend limit可超；Athena per-query取消仍可付费，汇总workgroup alert不自动停；BigQuerybytes硬限制也不是所有SKU/USD总账cap。告警与自动停用需分开授权，本研究不设置。[F2][F8][F11]

### Q8: 本地对账示例做了什么、没做什么？

示例输入是明确合成的整数分USD账单和有符号ledger。保留退款、未定价null与未映射tenant；生成已归属、已知未映射及未分类剩余，残差不自动标idle。重复record ID、缺金额字段或超safe integer报错，超分配标review不裁成零。它只演示算术，不验证身份/合同、税费或原生高精度meter转换；真实provider金额不能先逐条强制舍入到分。

### Q9: 如何比较共享池与专属资源的TCO？

固定客户数、每客突发/并发、请求复杂度、峰值窗口、SLA和隔离需求。共享池降低底费但需noisy-neighbor控制与可信分摊；专属资源更易归属但有idle与管理成本。纳入storage/AI tokens/egress、价格/折扣/调整、未归属池和对账人力。CU、DBU、credit、slot-ms、TB/DPU不是等价算力单位，不能只比某一查询的低价。

## 🧭 架构、决策树与时序

控制平面解析可信tenant与合同并实施准入；数据平面执行查询/AI。平台meter和应用trace进入独立ledger，按价格/期间对齐后展示已归属与待对账费用，客户商业invoice另行批准。

```mermaid
flowchart TD
 A[SaaS分析成本与计费] --> B{既有底座?}
 B -->|Microsoft embedded BI| F[Fabric容量+应用ledger]
 B -->|Databricks工程| D[Usage/cost Beta与资源关联]
 B -->|SQL仓库| S[Snowflake credit / BigQuery jobs]
 B -->|AWS| W[Athena workgroup/engine明确]
 F --> C[可信tenant 请求/查询 期间/价格scope]
 D --> C
 S --> C
 W --> C
 C --> R[有符号调整 未定价 未映射与残差]
 R --> H[Showback / 批准的商业chargeback]
 A --> P[实时准入独立于延迟账单]
```

```mermaid
flowchart LR
 U[获授权客户请求] --> A[Tenant/合同/用途准入]
 A --> R[共享或专属资源路由]
 R --> Q[SQL/BI/AI执行]
 Q --> T[请求-查询trace]
 Q --> M[平台meter/历史]
 T --> L[可信映射ledger]
 M --> L
 P[价格有效期/折扣/调整/期间] --> L
 L --> C[归属/未定价/未映射/残差对账]
 C --> H[客户账单owner审批]
 C --> S[内部showback]
 A --> B[限流/排队与适用资源额度]
```

```mermaid
sequenceDiagram
 participant A as 应用准入
 participant Q as 分析执行
 participant M as 平台meter
 participant L as 对账ledger
 participant H as 商业计费
 A->>Q: 可信tenant/request与资源限制
 Q-->>L: Query/job ID 状态 trace
 M-->>L: 延迟用量/价格/有符号调整
 L->>L: 核验期间/scope与未知记录
 L-->>H: 已归属 + 待对账（非自动invoice）
 Note over A,L: 在线准入不能只等待延迟meter
```

![多租户FinOps：准入、用量归属、对账与商业计费分离](enterprise-data-ai-20261220/tenant-analytics-chargeback/architecture.zh-CN.svg)

**平台用量不是客户售价；残差不是idle证明，未知价格不等于零，预算告警不自动提供总账硬cap。**

## 📊 平台与架构选型矩阵

| 平台/架构 | 适用客户与归属入口 | 计费/覆盖边界 | 开发运维成本 | TCO与预算门禁 |
| --- | --- | --- | --- | --- |
| Fabric [F1][F2] | Embedded BI共享容量+trace | CU/shared与on-demand不同；Preview/在途例外 | Metrics/资源与应用tenant关联；meter解释 | 容量+类别/存储/AI/网络；limit非总账硬cap |
| Databricks [F3][F4] | Usage/cost Beta +资源/标签 | 调整/add-on一对多；effective null；非最终invoice | Join/价格有效期/延迟/可信tenant ledger | DBU/产品meter/discount/adjustments/未归属 |
| Snowflake [F5][F6] | Query attribution + warehouse metering | Idle/AI/短query/Adaptive/延迟与scope | 查询tag与应用trace；meter/daily bill对齐 | Credit不是完整现金价；未知与residual另管 |
| BigQuery [F7][F8][F9] | Jobs/reservation/project attribution | RLS缺metrics，slot-ms非现金；billed Preview | Project/tenant映射与admin剩余/价格/period | On-demand或capacity不同；bytes quota非全SKUcap |
| AWS Athena [F10][F11][F12] | Workgroup/IAM/tags/query metrics | 取消可收费；汇总告警不自动停；engine不同 | 服务端配置、查询trace与Cost Usage关联 | Scan或DPU/预留+S3/Glue/网络，非全免费取消 |

按相同scope/时区/期间/币种和商业合同比较。可信tenant绑定、使用量解释、实际平台invoice与客户售价分别验收。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A共享池与B独立优化路径预算，volume为千次分析请求/月；双方需同一授权/准入/SLA。不是provider价目、实际ARPU或无噪声邻居证明；另有独立合成对账示例。

`A = 1500 + volume × 8; B = 4500 + volume × 2`

| 千次分析请求/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 2,300 | 4,700 |
| 500 | 5,500 | 5,500 |
| 2,000 | 17,500 | 8,500 |

合成共享/独立路径交点: **500** thousand analytics requests/month. 纳入idle、存储、AI/token、网络、未归属及对账人工；交点不证明每客利润或硬预算cap。

PoC目标（非测量）：可信tenant/request-query关联、有符号调整/重复ID/未知价格、meter时点/币种/期间、残差与burst准入。示例只本地整数分算术，无真实云账单/收费/限额变更。

### Local synthetic reconciliation / 本地合成对账

本地合成整数分账本，非真实云账单：账单 $1,000，已归属 $750，剩余 $250（未分类，不自动等于idle），已知未映射 $50；未定价 1 条，未映射 1 条。状态：review。不执行身份验证、税费处理或原生高精度计费转换。

| Record / 记录 | Mapped tenant / 租户映射 | Signed USD / 有符号金额 |
| --- | --- | --- |
| a-charge | tenant-a | 500 |
| a-adjustment | tenant-a | -100 |
| b-charge | tenant-b | 350 |
| unmapped-charge | unmapped / 未映射 | 50 |
| unpriced | tenant-b | unpriced / 未定价 |

| Tenant / 租户 | Known assigned USD / 已知归属 |
| --- | --- |
| tenant-a | 400 |
| tenant-b | 350 |


## 🛠️ 售前与生产落地 Checklist

- [ ] 区分showback、平台invoice、客户售价与合同
- [ ] 服务器绑定tenant/request/query，客户端tag不作责任证明
- [ ] 按meter/SKU/区域/价格有效期与期间对齐
- [ ] 保留RETRACTION/RESTATEMENT及add-on，不删负数
- [ ] Null价格/身份单列，known zero与missing不同
- [ ] 残差按scope核验，不自动全归idle或某客户
- [ ] 实时限流/排队与平台quota/告警类型分开
- [ ] 共享/专属TCO含storage/AI/网络/人力，商业账单人审

### 每日能力突破雷达（已核验与未核验分开）

本轮核验新计费可见性：Fabric metrics app 12-16文档有v3 GA默认与Preview报告、独立AI Functions分类；Databricks cost table为Beta且Azure/reseller有效金额可null；BigQuerybilled project attribution仍Preview，同Billing account/unused admin费用限制明确；Athena当前DuckDB SQL engine Preview为compute模式，不套engine3扫描价。无本日GA或真实客户账单声明。[F1][F4][F9][F12]

### Sources / 来源

- **[F1] [Fabric Capacity Metrics app](https://learn.microsoft.com/en-us/fabric/enterprise/metrics-app)** — Dec 16: v3 default GA report plus separate Preview report; capacity/workspace/item/operation usage, AI Functions taxonomy, not end-customer invoices.; accessed 2026-12-21.
- **[F2] [Fabric on-demand billing](https://learn.microsoft.com/en-us/fabric/enterprise/on-demand-billing)** — Preview, category meters outside shared capacity; five-minute rolling evaluations/in-progress exceptions mean spend limit is not hard billing cap.; accessed 2026-12-21.
- **[F3] [Databricks billable usage](https://docs.databricks.com/aws/en/admin/system-tables/billing)** — Dec 18: original rows typically within12h, corrections differ; nullable product-specific metadata, identity not end-customer tenant proof.; accessed 2026-12-21.
- **[F4] [Databricks cost table](https://docs.databricks.com/aws/en/admin/system-tables/cost)** — Beta: cost rows/add-ons/corrections join related_usage_record_id; effective_cost can be null for Azure/reseller; invoice-level adjustments excluded.; accessed 2026-12-21.
- **[F5] [Snowflake query attribution](https://docs.snowflake.com/en/sql-reference/account-usage/query_attribution_history)** — Up to8h; excludes idle, several charge types and short queries; Adaptive Warehouses use a different view. Credits are not a complete monetary invoice.; accessed 2026-12-21.
- **[F6] [Snowflake warehouse metering](https://docs.snowflake.com/en/sql-reference/account-usage/warehouse_metering_history)** — Compute/cloud-services/query-attribution timing and adjustments differ; some columns null for Adaptive Warehouses; aligned scope needed for idle estimates.; accessed 2026-12-21.
- **[F7] [BigQuery JOBS metadata](https://docs.cloud.google.com/bigquery/docs/information-schema-jobs)** — Bytes billed versus slot-ms, script parent/child IDs; RLS query bytes/stages can be empty, not free workload proof.; accessed 2026-12-21.
- **[F8] [BigQuery cost controls](https://docs.cloud.google.com/bigquery/docs/best-practices-costs)** — On-demand daily quotas/maximum bytes differ from capacity billing; RLS dry runs return0 bytes; exact per-query capacity cost cannot be predicted.; accessed 2026-12-21.
- **[F9] [BigQuery reservation attribution](https://docs.cloud.google.com/bigquery/docs/reservations-monitoring)** — Default informational slot attribution does not shift bill; billed project attribution Preview requires same billing account, retains unused baseline/admin charges.; accessed 2026-12-21.
- **[F10] [Athena workgroups](https://docs.aws.amazon.com/athena/latest/ug/workgroups-manage-queries-control-costs.html)** — Separate IAM/workload/configuration/metrics/tags; server-side workgroup settings can override clients.; accessed 2026-12-21.
- **[F11] [Athena data usage controls](https://docs.aws.amazon.com/athena/latest/ug/workgroups-setting-control-limits-cloudwatch.html)** — Per-query threshold cancels and may charge; aggregate workgroup alert does not automatically cancel; no actual alarms configured.; accessed 2026-12-21.
- **[F12] [Athena pricing](https://aws.amazon.com/athena/pricing/)** — DuckDB engine Preview bills compute, engine3 scan/capacity models differ; canceled scans/S3/Glue/egress costs remain, vendor examples not reproduced.; accessed 2026-12-21.

> 面向SaaS成本与商业计费架构学习；全部金额示例为合成，不是实际客户账单或税务/会计建议。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
