# 零售大促分析成本选型 FAQ：预算告警不是硬上限，降级分析不能停结账

> [English](retail-peak-analytics-cost-controls-selection-faq.en.md) · [H5](enterprise-data-ai-20261225/retail-peak-analytics-cost-controls/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261225/retail-peak-analytics-cost-controls/cards.zh-CN.html)
> 零售峰值分析参考架构与合成声明练习；未运行云查询、预算阻断、真实账单或大促压测，不将产品计费单位当等价性能。 Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先隔离交易与分析优先级**：结账/库存预留留在获准OLTP服务；看板、问数、批处理可有独立排队、缓存或经批准暂停。不能把分析省钱开关直接接核心交易。
- **预算、请求阻断和最终账单分开**：Azure预算只告警；Snowflake resource monitor不覆盖serverless/AI；Databricks All不提供Block usage，Unity Gateway有特定范围的阻断。[P1][P3][P4]
- **低峰频繁唤醒要核最低计费与缓存**：假设30次独立20秒运行，Standard XS按1分钟最低得到0.5 Platform credits；Interactive XS按1小时最低得到18。不是30次查询或等价性能。[P5][P6]
- **BigQuery和AWS控制的是特定用量/请求**：maximum bytes billed、on-demand日查询配额与RPU-hour Turn off user queries不是整张云账单cap；region、reset时区与额外费用要核。[P7–P10]
- **先补完整报价再选SKU**：Fabric暂停结算剩余平滑用量，Interactive回退还可能启动另一个warehouse；Databricks旧Standard已退役。挂牌单价不覆盖生产资格、成本和SLA。[P2][P6][P11]

## 🎯 客户与架构师 Q&A

### Q1: 大促一来问数成本升高，能不能设预算到额就自动停服务？

先分开结账/库存交易与分析消费。核心交易不能依赖看板/问数容量是否有预算；高优先级经营看板和探索性问数也要隔离。预算通常观察已发生或预测费用，原生阻断只针对特定资源/请求，最终账单还有采集、存储、网络、AI、许可与运维。设计低优先级请求拒绝/排队、受控缓存、明确“数据截至时间”和人工批准降级；本文没有实现或授权生产停机。

### Q2: Fabric预算、容量暂停和throttling是不是同一个成本硬闸？

不是。Azure Cost Management预算告警不影响资源，也不停止消费；费用通常8–24小时可见、预算每日评估，不能当实时限流器。[P1] Fabric F容量暂停会把剩余累计overages/smoothed operations结算到账单，可能令内容不可用；恢复又恢复计费。[P2] 停暂停可以解除throttling，不代表抹去已消费费用。须核业务窗口、最小RBAC、受影响workspace/内容、恢复时长与余量，不能为省分析账单停交易。

### Q3: Databricks和Snowflake都叫budget/monitor，阻断范围怎么不同？

Databricks当前All-product budget没有Block usage；Unity Gateway特定范围可阻断用户请求，但不覆盖provisioned throughput，Genie成本控制另有合同。按list-price USD含add-ons观察不等于客户净账单；Webhook为Beta，标签和payload可向外部接收者透露身份。[P3] Snowflake resource monitor管warehouse而非serverless/AI；Notify不暂停，Suspend与Suspend Immediate对运行查询不同，cloud services仍可能在warehouse暂停后发生费用。[P4] 原生规则应按实际路径验收，不能概括“所有预算仅告警”或“有monitor就覆盖全平台”。

### Q4: 同样30次20秒查询，为什么不能直接用0.5对18 credits选赢家？

本练习是30次确实独立start/resume、各运行20秒且各触发最低计费，不是30次查询。Standard XS每小时1 credit、最低1分钟：共1800计费秒=0.5 credit；Interactive XS每小时0.6、最低60分钟：30计费小时=18。[P5] Interactive生产通常持续低延迟服务，自动暂停最低1小时；手动提前暂停不免最低费，恢复会重建/预热cache。[P6] 连续warm运行、自动扩缩cluster、回退与真实响应曲线不同，不能拿本合成边界例认证同性能或省36倍；未知/不完整唤醒记录HOLD，美元不自动转换。

### Q5: BigQuery的LIMIT/maximum bytes和AWS RPU限额能限制什么？

BigQuery官方搜索证据显示maximum bytes billed在预估超限时拒绝查询；clustered预估可能高于实际，non-clustered LIMIT不减少所读bytes。日on-demand配额是query-volume，按Pacific Time重置，不是BJT月度USD账单。[P7][P8] 本班Google完整页面/浏览器访问失败，不宣称实测完整执行或超额保证。Redshift RPU-hour的Log/Alert不阻断，Turn off user queries才停查询；storage/transfer/ML等另计，取消查询、未结束事务和connection-pool SELECT1都可计费。[P9][P10] 这些不是跨服务零超额开关。

### Q6: 售前如何比较五平台峰值SLA与成本，而不被小单价误导？

冻结查询形状、数据截至时间、峰值并发、请求优先级、warm/cold、拒绝/排队比例与持续时间，再测整条数据+BI/Agent路径。Snowflake5秒是interactive query回退门槛，不是端到端P95，回退需要两warehouse权限并另计费用。[P6] Azure DatabricksStandard已在2026-10-01退役；public add-ons的比例/促销范围不应叠加错或当永久折扣。[P11] 完整报价至少有compute、storage、ingestion、network、BI、AI、operations与迁移/双跑。本篇A/B支持预算与160交点都是合成教学，不是容量SKU榜或采购建议。

## 🧭 架构、决策树与时序

交易与分析数据面分离。经营看板、自然语言问数和批分析按优先级进入原生资源/查询控制；预算观察、控制动作、数据时效与人工降级属于独立控制平面。

```mermaid
flowchart TD
 A[零售大促分析与问数] --> B[冻结交易隔离与请求优先级]
 B --> C{需要硬限制分析请求?}
 C -->|是| G[核原生query/resource gate实际覆盖]
 C -->|否| O[预算观察与人工处置]
 G --> D[低优先级排队/拒绝/缓存; 核时效]
 O --> D
 D --> S{会暂停容量或warehouse?}
 S -->|是| R[核已消费费用 最低计费 cache 恢复 权限]
 S -->|否| Q[核查询预算与剩余费用]
 R --> H[批准降级; 不停核心OLTP]
 Q --> H
 H --> T[全链路warm/cold PoC与完整报价]
```

```mermaid
flowchart LR
 O[Checkout and reservation OLTP] --> C[CDC and governed analytical data]
 C --> P[Priority BI/Agent/batch requests]
 P --> G[Path-specific query/resource controls]
 G --> V[Freshness-aware response or explicit rejection]
 B[Budget observations and scoped bill] -.-> R[Authorized degradation reviewer]
 R -.-> G
 I[Caller policies native scope reset recovery] -.-> G
 O --> X[Transaction service independent of analytics budget]
 V --> A[No OLTP writes or automatic shutdown authority]
```

```mermaid
sequenceDiagram
 participant U as Analyst or agent
 participant G as Authorized query gate
 participant D as Analytical platform
 participant B as Budget observer
 participant R as Operations reviewer
 U->>G: Caller scope priority freshness requirement
 G->>D: Permitted query or explicit reject/queue
 D-->>U: Result as-of or fallback status
 D-->>B: Usage record under product timing rules
 B-->>R: Budget observation; not universal shutdown
 R->>G: Separately approved degradation/recovery
 Note over U,R: Core checkout and reservations remain on independent OLTP paths
```

![零售峰值：保交易、分分析、核原生成本闸](enterprise-data-ai-20261225/retail-peak-analytics-cost-controls/architecture.zh-CN.svg)

**预算观察、请求阻断、账单结算和业务停机批准不同；身份/RLS、时效、warm/cold与恢复分别验收。**

## 📊 平台与架构选型矩阵

| 平台 | 业务/数据路径 | 实际控制范围 | 身份与运维 | 峰值/SLA核对 | TCO漏项 |
| --- | --- | --- | --- | --- | --- |
| Fabric [P1][P2] | 共享分析容量、BI/问数 | Budget告警；F pause结算余量 | 最小RBAC、workspace影响、恢复批准 | Throttle/时效/暂停内容，不代替压测 | 平滑余量/BI/AI/网络/恢复 |
| Databricks [P3][P11] | UC数据+BI/Genie/Gateway | All预算无block；Gateway有特定block | Admin/manager、tag/payload外发、Beta | 请求scope、PT excluded、Tier资格 | DBU/VM/add-ons/AI/运维 |
| Snowflake [P4–P6] | Warehouse+BI/Analyst | Monitor管warehouse；不覆盖AI/serverless | Suspend区别、fallback两仓USAGE | Warm/cold、1h minimum、5s非P95 | fallback/cache/AI/storage/cloud services |
| BigQuery [P7][P8] | 治理表+BI/问数 | Query bytes/on-demand daily scope | 角色、Pacific reset、完整执行待核 | clustered预估与LIMIT差异；非USDcap | storage/BI/AI/network/完整报价 |
| AWS [P9][P10] | Redshift Serverless+BI/Agent | RPU-hour log/alert/off不同 | Workgroup作用域、事务/pool健康查询 | Scaling/取消/记录延迟/时效 | storage/ML/transfer/snapshot |

按真实业务优先级和控制路径比较，不把CU、DBU、credit、bytes、RPU当等价算力或同一账单边界。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：N日常分析工作负载组；共享支持A=2800+80N，优先级隔离支持B=10800+30N。只是维护假设，不含完整云费、不是大促测量。另有sealed summary.json最低唤醒练习。

`A = 2800 + volume × 80; B = 10800 + volume × 30`

| 分析工作负载组N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 40 | 6,000 | 12,000 |
| 160 | 15,600 | 15,600 |
| 320 | 28,400 | 20,400 |

合成支持预算交点: **160** analytical workload groups. 160只是给定维护假设交点；不是并发、CU、SLA或选择平台的生产阈值。

未运行真实预算/阻断/暂停、查询压测或云账单；Standard/Interactive合成最低计费不比较等价性能，未知费用保持null。

### Independent-resume exercise / 独立唤醒练习

每次独立start/resume假设20秒并触发所给最低计费；不是查询次数、等价性能或客户账单。美元保持null，未知/不完整不能补零。

| Declared case / 声明情形 | State / 状态 | Billable seconds / 计费秒 | Platform credits |
| --- | --- | --- | --- |
| Standard XS: 30 independent 20-second resumes | illustrative | 1800 | 0.5 |
| Interactive XS: same declared independent resumes | illustrative | 108000 | 18 |
| Unknown/incomplete starts: HOLD | hold | unknown | unknown |
| Explicitly complete no-activity scope | illustrative | 0 | 0 |

[Sealed input/results / 已封存声明与结果](enterprise-data-ai-20261225/retail-peak-analytics-cost-controls/summary.json)

### Public rate observations / 公开计费基线

这些是公开挂牌/示例价格观察，不是客户报价；不同计费单位不能当等价算力。

| Platform / 平台 | Meter / 计费项 | Public price / 公开价 | Scope / 范围与来源 |
| --- | --- | --- | --- |
| Fabric | Selected capacity and complete workload bill | not verified / 未核价 | Not selected; No exact SKU/customer quotation; budget and pause semantics are not a price; [P1/P2] |
| Databricks | Selected SKU and add-on bill | not verified / 未核价 | Not selected; Static Azure page dollar fields unpriced; Standard retired October 1, 2026; [P3/P11] |
| Snowflake | On-demand Platform credit, Standard edition | 2 USD/Platform credit | AWS US East (Northern Virginia); Effective December 18, 2026 table 2(a); not a quote or Interactive edition qualification; [P5] |
| BigQuery | Complete workload bill | not verified / 未核价 | Not selected; Cost-control documentation/search is not a regional price quotation; [P7/P8] |
| AWS | Selected RPU and complete Redshift bill | not verified / 未核价 | Not selected; RPU-hour limits exclude separate storage/transfer/ML and do not supply a rate; [P9/P10] |

| Modeled query bill / 合成查询账单 | Usage / 假设量 | Free / 免费量 | Billed / 计费量 | USD |
| --- | --- | --- | --- | --- |


## 🛠️ 售前与生产落地 Checklist

- [ ] 核心OLTP与分析容量/成本动作隔离
- [ ] 冻结查询形状/并发/时效/优先级
- [ ] Budget观察与原生block路径分开
- [ ] Monitor/Gateway/query/RPU覆盖精确列出
- [ ] 取消/事务/pool健康查询费用核对
- [ ] Minimum/warm/cold/fallback验收
- [ ] reset时区/currency/list vs净价明确
- [ ] 最小RBAC、tag/payload隐私检查
- [ ] 暂停/恢复和降级经独立批准
- [ ] 补齐七类报价与双跑迁移

### 每日能力突破雷达（已核验与未核验分开）

本班核到Databricks预算页面12月23日更新：Unity Gateway特定范围block与All预算不同，webhooks为Beta。[P3] Snowflake公开消费表12月18日生效，Platform/AI credits与warehouse最低计费需分别核。[P5] 未核到12月25/26日新发布，不包装成当日性能突破。

### Sources / 来源

- **[P1] [Microsoft Cost Management budgets](https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/tutorial-acm-create-budgets)** — Fetched: alerts do not stop consumption; cost data typically 8–24 hours and budget evaluation every 24 hours. Scopes/currencies differ.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P2] [Fabric capacity pause and resume](https://learn.microsoft.com/en-us/fabric/enterprise/pause-resume)** — Native Microsoft Learn fetch: pausing bills remaining cumulative overages/smoothed operations, can make content unavailable; least-privilege read/write/suspend/resume actions required.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P3] [Databricks budgets](https://docs.databricks.com/aws/en/admin/account-settings/budgets)** — Fetched, updated December 23: All-product budgets do not offer Block usage; Unity Gateway scoped budgets do. Provisioned throughput excluded; webhooks Beta; tags/payloads can disclose identities.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P4] [Snowflake resource monitors](https://docs.snowflake.com/en/user-guide/resource-monitors)** — Fetched: warehouses only, not serverless/AI; notify and suspension differ; cloud-services monitoring differs from bill adjustments and costs can continue after suspension.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P5] [Snowflake public Service Consumption Table](https://www.snowflake.com/legal-files/CreditConsumptionTable.pdf)** — Public unencrypted PDF downloaded and locally parsed; effective December 18, 2026, SHA256 633ef7556d49056683d7f0869e5a0ebd5eaf4e2427b5756ade8bc3c4a294908a. Tables 1(a)/1(d): XS 1/0.6 Platform credits/hour; minimum standard/interactive 1/60 minutes. Table 2(a) Standard AWS Northern Virginia USD2/credit. PDF binary not archived.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P6] [Snowflake interactive analytics](https://docs.snowflake.com/en/user-guide/interactive)** — Fetched: one-hour minimum billing and auto-suspend; manual earlier suspension permitted but minimum remains; resume cache warming and five-second query fallback have separate latency, permissions and cost.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P7] [BigQuery estimate and control costs](https://docs.cloud.google.com/bigquery/docs/best-practices-costs)** — Current official search excerpts verified: maximum bytes billed rejects over-estimate queries before charged execution; clustered estimates can overstate actual; non-clustered LIMIT does not reduce read bytes. Direct Google documentation transport/browser navigation failed; full cloud enforcement not tested.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P8] [BigQuery custom query quotas](https://docs.cloud.google.com/bigquery/docs/custom-quotas)** — Official search excerpts: on-demand query volume scopes, daily reset at midnight Pacific Time; not all-service dollar budget. Direct fetch failed; no complete enforcement/overshoot guarantee asserted.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P9] [Redshift Serverless usage limits](https://docs.aws.amazon.com/redshift/latest/mgmt/serverless-workgroup-max-rpu.html)** — Fetched: daily/weekly/monthly RPU hours; log/alert informational, Turn off user queries disables query processing. Cross-region sharing limit separate.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P10] [Redshift Serverless billing](https://docs.aws.amazon.com/redshift/latest/mgmt/serverless-billing.html)** — Fetched: minimum 60 seconds, open transactions/cancelled queries/system and connection-pool health queries can cost RPUs; storage/transfer/ML separate; usage recorded after transactions finish.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P11] [Azure Databricks public pricing](https://azure.microsoft.com/en-us/pricing/details/databricks/)** — Fetched: Standard retirement October 1, 2026; enhanced security 10% selected workspace product spend, Mission Critical 30% with stated 50% promotion through June 30, 2027 includes security. Dollar SKU fields unpriced in static response; no customer quote inferred.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> 面向零售业务、Data/AI、SRE与采购负责人；公开合同与合成练习，不给出容量报价、生产停止或SLA批准。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
