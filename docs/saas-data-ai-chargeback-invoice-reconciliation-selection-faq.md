# SaaS Data+AI 分账 FAQ：查询能归因，为什么仍对不上发票、也不能直接向租户收费？

> [English](saas-data-ai-chargeback-invoice-reconciliation-selection-faq.en.md) · [H5](enterprise-data-ai-20261222/saas-data-ai-chargeback-invoice-reconciliation/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261222/saas-data-ai-chargeback-invoice-reconciliation/cards.zh-CN.html)
> 企业FinOps/租户分账架构与合成整数分账本；无真实账单、客户财务数据、云计费查询、Preview启用、收费、资金操作或模型benchmark。 Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **用量归因、实际成本、发票、客户收费是四份合同**：SKU/单位、价格依据、账期/币种、范围和批准分摊政策不一致时，不能直接相加或宣称对账完成。
- **选A原生明细加受控人工结账**：少量稳定租户、能逐期复核；选B统一成本账本**：跨平台、更正/共享成本与映射变化多，且团队愿意承担schema/价格/账期治理。两者都保留未知与差额。
- **更正保留正负号，未知不变零**：Databricks cost Beta可有add-on和独立价格更正；Azure/reseller场景effective_cost可能为空，不是免费，也不能静默用list价冒充实付。[P3][P4]
- **BigQuery不是永远只能自行分摊**：默认slot归因是零费用信息行；当前有opt-in billed attribution Preview，但同计费账户、剩余容量和storage规则仍须核，不等于应用租户账单。[P5]
- **局部样本发票1000，已归属750，差额250待审**：含-100更正、已知未映射50和1条未定价；250不自动等于idle、也不是那条未知用量的价格。
- **客户只看获准租户汇总**：云项目、共享服务身份、query tag和应用租户不能天然互换；原始成本/合同折扣与其他租户明细不直接暴露给Data Agent或客户。

## 🎯 客户与架构师 Q&A

### Q1: 平台都能看query cost，为什么不能拿来当客户账单？

先分清四层：资源用量解释做了什么；价格/合同计算相应成本；供应商发票覆盖明确账期/币种/服务与调整；客户收费还受业务合同和批准分摊政策约束。Snowflake查询归因不含warehouse idle与多类其他费用，也不覆盖Adaptive Warehouse jobs，不能把一个view之和叫全部Snowflake账单。[P2] Fabric容量/operation指标也不是天然客户美元金额。[P1] 必须记录覆盖范围、账期截止/更新延迟、来源版本与未纳入项，不能为“对齐”强行摊平未知差额。

### Q2: Databricks不是只有usage乘list price，为什么仍须谨慎？

当前有system.billing.cost Beta，提供list/effective cost与add-on；related_usage_record_id连接usage.record_id，一条usage可有多条cost，直接join后再sum usage_quantity会重复量。[P3][P4] 按各自原生粒度分别汇总，保留RETRACTION/RESTATEMENT与正负金额，不只取ORIGINAL、不取ABS。价格修正也可能没有对应usage修正，不能要求二者更正一一出现。Azure usage和reseller的list-only记录effective_cost可为NULL；若需要list估算须显式换口径/标签，不能COALESCE后宣称实际账单。该表明确不含credits、support、commitment amortization、税费等发票级调整，因此effective合计也不等于发票；合成-100只示范有符号更正，不声称此表含退款。本文未启用Beta或读取企业合同。

### Q3: BigQuery查询项目显示0，是否说明租户免费？

不。默认editions容量计费在管理项目，Analysis Slots Attribution只是无费用的信息行；零费用行不代表资源未使用。[P5] 当前Preview可选择把实际compute成本按消费项目归属，但必须同一Cloud Billing账户，unused baseline/commitment及部分unused autoscaler成本仍可留管理项目，storage继续在dataset项目；不能简单说全部费用都跟query走。启用后的计费日/刷新与现有报表需按文档核，并非本轮执行。项目级归属也不自动解决一个项目内多个SaaS租户、跨项目共享服务或客户收费合同。

### Q4: Redshift与Fabric监控能直接补齐发票缺口吗？

它们能解释负载，不能未经范围核对就填平发票。Redshift SYS_SERVERLESS_USAGE只适用Serverless，compute_seconds不等于charged_seconds；交易尚未结束时charged可为0，要按原生完成/结算时间再核。[P6] AWS详细成本用合格billing export等来源另行对账，CUR2.0与legacy CUR不混为同一schema。[P7] Fabric当前默认GA报告与重设计Preview不同，on-demand/AI类别和容量指标需按计费来源/单位/监控窗口处理。[P1] query数、CU秒、slot-ms、DBU和RPU秒不能直接相加成美元。

### Q5: 如何保留共享成本、未知价格、退款与租户映射变化？

先固定source record ID、原生行粒度、资源/SKU/单位、账期/币种、价格依据和correction关系，再按当期有效的可信tenant mapping与分摊policy版本处理。共享/idle/未映射/未定价/范围差异分别保留，字段NULL须按各自schema解释，不把一切NULL都当同一种状态。原生高精度成本必须经过批准的精度/舍入/汇率政策；本地整数分例子不是provider解析器或税费处理器。客户契约可决定哪些共享成本可分摊，但不能把未解释差额当已经发生的idle、按结果倒推价格或默认均摊。

### Q6: 合成账本的750/250到底证明了什么？

固定局部教学样本：tenant-a 500加-100=400，tenant-b已知350，合计750；样本invoice1000减已归属750，residual250。另有已知金额50但tenant未知，以及tenant-b一条金额NULL。结果review，250包含未分配/未解释范围，不等于unknown行金额或可证明的idle。保持负更正、不把NULL变0，才没有制造虚假平账。该固定样本独立于H5可编辑A/B实施预算与租户规模；它只验证合成算术，不验证真实身份、费率、税费、合同、供应商发票完整性或收费授权。

### Q7: 五平台PoC和TCO该固定哪些东西？

统一账期/币种/价格口径、纳入服务、共享/idle政策、退款更正、可信tenant mapping、隔离/保留与结账SLO。A原生明细加人工结账=1800+180N，B统一账本=7800+60N，N活跃分账租户/月；合成预算在50租户相交，不是厂商报价或计费精度阈值。两者均须满足相同覆盖/复核合同，缺功能不能凭低价获选。另计采集/查询、价格与合同维护、存储、对账差异、映射审批、证据保留、客服争议和工程值班。PoC用获准合成/沙箱覆盖negative correction、1:N add-on、跨期/迟到、list-only NULL、未知映射与租户越界；本轮无云实验或实际客户结账。

## 🧭 架构、决策树与时序

原生用量与有依据成本按各自粒度入治理区，保留更正/账期/币种；版本化可信租户映射与共享政策只产生候选分账，发票差额审阅后发布获准租户汇总。

```mermaid
flowchart TD
 A[SaaS Data+AI成本归属] --> B[固定账期/币种/服务范围与合同]
 B --> C[原生计量及合格价格/账单源]
 C --> D{覆盖/价格/更正/映射均已知?}
 D -->|否| E[显式未定价/未映射/范围差额待审]
 D -->|是| F[按可信tenant mapping和policy版本归属]
 E --> G[Owner核实; 不补零或强摊]
 F --> H{稳定少租户且人工结账可控?}
 H -->|是| I[原生明细加受控人工结账]
 H -->|否| J[治理统一账本加自动核对]
 I --> K[合格发票/差额与隔离复核]
 J --> K
 K --> L[批准发布showback; 收费按另行合同]
```

```mermaid
flowchart LR
 U[Native usage records at source grain] --> N[Normalized governed usage]
 C[Qualified cost and billing sources] --> P[Signed costs and correction history]
 N --> M[Trusted tenant mapping revision]
 P --> M
 M --> A[Approved shared-cost allocation policy]
 A --> R[Invoice scope and residual reconciliation]
 I[Matched invoice period currency scope] --> R
 R --> E[Explicit unpriced unmapped or unexplained state]
 R --> V[Owner-approved versioned showback]
 V --> T[Tenant-isolated permitted aggregates]
 T --> B[Separate customer billing contract gate]
```

```mermaid
sequenceDiagram
 participant F as FinOps owner
 participant S as Native source
 participant L as Governed ledger
 participant T as Tenant view
 F->>L: Approved period currency scope mapping and policy
 S-->>L: Usage costs signed corrections and missing states
 L->>L: Preserve grain; aggregate corrections; no null-to-zero
 L->>L: Compare qualified invoice and explain residual
 L-->>F: Candidate allocations plus unresolved evidence
 F->>L: Approve qualified scope or retain review state
 L-->>T: Only permitted approved tenant aggregate
 Note over F,T: No account access, actual invoice, charging or customer records used
```

![SaaS分账：用量、价格、映射与发票分层](enterprise-data-ai-20261222/saas-data-ai-chargeback-invoice-reconciliation/architecture.zh-CN.svg)

**用量不是美元；query归因不是全量发票；项目不是应用租户；残差不自动等于idle；客户收费另需合同授权。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用画像 | 计量/成本入口 | 不可省的边界 | TCO/PoC重点 |
| --- | --- | --- | --- | --- |
| Fabric [P1] | 容量/operation与租户产品结合 | Metrics app、合格计费/合同来源另接 | GA默认/Preview报告分开；CU/AI类别不是自动美元 | 范围/窗口/价格/共享政策/身份映射/隔离 |
| Databricks [P3][P4] | 跨SKU用量与可用cost明细 | usage及cost Beta，按正确键/粒度处理 | 1:N add-on/有符号更正；Azure/reseller可list-only | 合同/NULL/更正/跨期与成本行去重规则 |
| Snowflake [P2] | 查询解释与完整成本另行合并 | QAH与其他合格meter/billing来源 | idle/其他服务另计；Adaptive Warehouse不能套QAH | 范围/刷新/多meter/共享idle/合格价格 |
| BigQuery [P5][P8] | 容量项目归属加应用租户映射 | 默认信息归因或billed attribution Preview | 同billing账户/管理项目余项/storage；project不等于tenant | 启用/账期/剩余容量/更正/项目内多租户 |
| AWS Redshift [P6][P7] | Serverless负载与AWS成本来源 | SYS_SERVERLESS_USAGE加合格CUR2.0等 | compute与charged时点不同；不是provisioned通用view | billing scope/schema/交易结束/共享与成本policy |

比较可解释且有结账责任的分账链路，不比较不同计量单位的裸数，也不把native成本列当客户收费许可。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月；N活跃分账租户，固定同scope、币种、价格依据、审阅/保护与结账SLO。A原生明细加受控人工结账，B统一账本；独立于固定局部教学invoice样本，不含厂商报价。

`A = 1800 + volume × 180; B = 7800 + volume × 60`

| 活跃分账租户/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 3,600 | 8,400 |
| 50 | 10,800 | 10,800 |
| 200 | 37,800 | 19,800 |

合成分账实施预算交点: **50** active chargeback tenants/month. 50租户只对应显式预算线；不是vendor费率、真实发票金额或必然自动化阈值。

本地有符号整数分样本含更正/未映射/未定价，结果必须review；无原生计费解析、合同/税费验证、账户查询、Preview启用或客户收费。BigQuery JOBS仅官方检索，P5相关全文已核。

### Local synthetic reconciliation / 本地合成对账

本地合成整数分账本，非真实云账单：账单 $1,000，已归属 $750，剩余 $250（未分类，不自动等于idle），已知未映射 $50；未定价 1 条，未映射 1 条。状态：review。不执行身份验证、税费处理或原生高精度计费转换。

| Record / 记录 | Mapped tenant / 租户映射 | Signed USD / 有符号金额 |
| --- | --- | --- |
| a-compute | tenant-a | 500 |
| a-correction | tenant-a | -100 |
| b-compute | tenant-b | 350 |
| unmapped-cost | unmapped / 未映射 | 50 |
| unpriced-usage | tenant-b | unpriced / 未定价 |

| Tenant / 租户 | Known assigned USD / 已知归属 |
| --- | --- |
| tenant-a | 400 |
| tenant-b | 350 |


## 🛠️ 售前与生产落地 Checklist

- [ ] 账期/币种/纳入服务/价格依据与发票范围一致
- [ ] 原生粒度与cost/usage连接基数明确
- [ ] 正负更正/add-on/跨期与迟到完整保留
- [ ] list-only/未定价/未映射不静默补零
- [ ] 项目/服务身份与可信应用tenant mapping分开
- [ ] 共享/idle/未知/范围差额分开解释并审批
- [ ] 原始合同/其他租户不可暴露给客户Agent
- [ ] 发票差额审阅、showback批准与收费合同分别留证

### 每日能力突破雷达（已核验与未核验分开）

当前Databricks cost system table Beta已提供list/effective与add-on/独立价格更正，不能继续假设只有usage乘公开list价。[P4] BigQuery当前billed compute attribution Preview可选择把实际compute归属消费项目，但有同计费账户、管理项目剩余项和storage边界，默认信息行仍不收费。[P5] 均未启用或访问实际计费数据。

### Sources / 来源

- **[P1] [Fabric capacity metrics app](https://learn.microsoft.com/en-us/fabric/enterprise/metrics-app)** — The default 3.0 report and redesigned Preview report differ. Capacity/operation metrics, including distinct on-demand/AI categories, are not automatically a customer-dollar invoice or a complete billing-period ledger. No app or billing data was accessed.; accessed 2026-12-23.
- **[P2] [Snowflake QUERY_ATTRIBUTION_HISTORY](https://docs.snowflake.com/en/sql-reference/account-usage/query_attribution_history)** — Query compute attribution excludes idle warehouse time and other service/storage/transfer/AI costs; query acceleration is separate. This view does not cover Adaptive Warehouse jobs: the documented QUERY_METERING_HISTORY path must be considered instead. Field-specific null semantics and freshness matter.; accessed 2026-12-23.
- **[P3] [Databricks billable usage system table](https://docs.databricks.com/aws/en/admin/system-tables/billing)** — Usage has units, SKU, available metadata/tags and ORIGINAL/RETRACTION/RESTATEMENT records. Preserve corrections and qualify populated fields rather than assuming every principal/job supplies a customer tenant.; accessed 2026-12-23.
- **[P4] [Databricks billing cost system table Beta](https://docs.databricks.com/aws/en/admin/system-tables/cost)** — Beta cost table includes list/effective costs and add-on rows; join related_usage_record_id to usage.record_id with one-to-many awareness. Corrections can reprice cost without a matching usage correction. Azure usage/reseller list-only records can have null effective_cost. It excludes credits, support, commitment amortization, taxes and other invoice adjustments, so totals do not match an invoice. No Preview was enabled.; accessed 2026-12-23.
- **[P5] [BigQuery reservation monitoring and billed attribution Preview](https://docs.cloud.google.com/bigquery/docs/reservations-monitoring)** — Default informational Analysis Slots Attribution is non-chargeable while compute is billed centrally. Opt-in billed cost attribution is Preview with same-billing-account and allocation rules; unused capacity can remain with administration, storage remains with dataset projects. Full relevant sections were retrieved; nothing enabled.; accessed 2026-12-23.
- **[P6] [Amazon Redshift SYS_SERVERLESS_USAGE](https://docs.aws.amazon.com/redshift/latest/dg/SYS_SERVERLESS_USAGE.html)** — Serverless scope only. compute_seconds and charged_seconds differ; charged values are finalized after transactions and can be zero while work is still active. Query/runtime observations are not complete invoices.; accessed 2026-12-23.
- **[P7] [AWS Data Exports overview](https://docs.aws.amazon.com/cur/latest/userguide/what-is-data-exports.html)** — CUR 2.0 is a detailed billing-export option, distinct from legacy CUR and other supported export formats. No billing export, account access or customer cost data was created or retrieved.; accessed 2026-12-23.
- **[P8] [BigQuery JOBS view](https://docs.cloud.google.com/bigquery/docs/information-schema-jobs)** — Official indexed examples expose billed bytes and slot time and exclude parent SCRIPT records in usage sums. Direct retrieval failed. No third-party rate formula or public price is used; capacity billing is grounded in the fully read monitoring page P5.; accessed 2026-12-23.

> SaaS FinOps/租户分账架构与本地合成算术；非客户财务记录、供应商账单验证、收费授权或云/模型benchmark。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
