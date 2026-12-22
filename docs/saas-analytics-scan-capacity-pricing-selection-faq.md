# SaaS 客户分析选型 FAQ：同叫 serverless，为何一个按扫描量、另一个按活跃计算时间付费？

> [English](saas-analytics-scan-capacity-pricing-selection-faq.en.md) · [H5](enterprise-data-ai-20261222/saas-analytics-scan-capacity-pricing/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261222/saas-analytics-scan-capacity-pricing/cards.zh-CN.html)
> 公开计费观察与假设SaaS负载；不运行查询或变更容量。示例账单不含完整TCO，不表示等价算力或云性能。 Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先选工作负载，再选计费路径**：少量、可裁剪、容许排队的临时报表可先评估按扫描；稳定持续与明确隔离需求再评估容量。每个平台都要看具体引擎/模式，不能只看serverless标签。
- **公开率与合成预算分开**：BigQuery页面Iowa选择显示6.25 USD/TiB与Standard 0.04 USD/slot-hour；Athena官方示例使用engine3的5 USD/TB和0.30 USD/DPU-hour。它们不是同一负载对测。[P1][P2]
- **Fabric不再只有预置容量视角**：当前F0/分类按需计费为Preview，混合容量可将启用分类移出共享CU、单独计费；Spark按需配置另论。[P3]
- **暂停、取消、限额并非一键归零**：Fabric暂停可结算尚未摊完的工作；Snowflake每次provision有60秒最低收费；Athena与BigQuery取消查询也可能付费。[P1][P2][P4][P6]
- **不把未知报价当0**：本轮Fabric动态页面仍返回$-，Databricks USD/DBU和Snowflake USD/credit未取得准确合同/region报价，报告保留null。
- **预算交点不是容量选型**：合成A=1000+5N、B=5000+N在1000千次/月相交。它只展示低固定与高固定架构预算，不指代任一厂商。

## 🎯 客户与架构师 Q&A

### Q1: 客户说“每月只有几天看报表”，为什么不能直接选最小serverless？

先列每租户查询数、同时到达峰值、每问扫描列/分区、允许等待、刷新截止和缓存失效条件。一个租户一次扫全历史，与很多租户读小聚合表，月查询次数一样也可能成本完全不同。低占空比可以支持按需或自动暂停的假设，但必须验证冷启动、排队、最小计费和保留的存储/服务费用；不能仅按用户数决定SKU。

### Q2: BigQuery的扫描与slot两种报价怎样读？

按需按查询处理的TiB计费，页面Iowa默认选择为6.25 USD/TiB，账户每月首1 TiB免费；MB舍入、每表/每query最低量、缓存及取消行为另有规则。容量按分配slot随时间计费，Standard默认展示0.04 USD/slot-hour；默认最短时长与可选Fluid scaling不同。两种路径底层都用slot，slot是虚拟计算调度单元，不是能与CU/DBU直接换算的一块固定独占CPU。项目无明确或继承reservation assignment时可能落回按需。[P1][P8]

### Q3: Athena还是一律5美元/TB吗？

不是。当前官方页面将按TB扫描限制于engine v3，也提供该引擎的Capacity Reservations；DuckDB引擎为Preview，按查询使用的计算时间计费，页面还有独立最低计费要求。5 USD/TB和0.30 USD/DPU-hour来自官方worked examples，不是所有区域/引擎通价。S3存储/请求/结果、Glue Catalog与联邦查询Lambda等可能另收费；取消查询按已扫描量计费。不能把免费查询失败理解为所有周边服务免费。[P2]

### Q4: Fabric F0与混合按需计费如何改变选型？

F0没有预置CU成本，但支持的操作按分类meter收费，不是免费Fabric。F2+可按分类启用按需，使相应操作不再吃共享容量、转为单独计费；别重复计入同一操作，也别漏掉共享容量账单。当前均为Preview，权限、region quota、支持类别和Spark独立配置要确认。Retail API某个按需meter的价格已含multiplier，不能再乘一次。分类spend limit看滚动24小时、每5分钟评估，新工作拒绝时已运行工作继续，不能当硬账单封顶。[P3]

### Q5: Databricks与Snowflake应如何避免“停得越勤越省”的误判？

Databricks serverless IWM会分配/排队和伸缩，单cluster大小与cluster数解决不同问题；根据query profile的spill与queued queries判断单问内存/并发，而不是套classic/pro建议给所有serverless。[P5] Snowflake每次provision最低60秒，之后按秒；例如连续61秒、停后再跑不足60秒，共计121秒，不是实际两段时长简单相加。暂停会失去warehouse data cache，不能把重新读取成本与首问体验当不存在。[P6]

### Q6: 公开价格例子怎样算，为什么不能拿结果判厂商输赢？

假设BigQuery月101 TiB已计费分析量且账户免费额度可用，扣1后100×6.25=625 USD；另一个假设Athena engine3月100 TB已计费扫描量，100×5=500 USD。TB与TiB不能当相同字节，扫描/裁剪/缓存语义也不同。另设BQ100 slots×176已分配小时×0.04=704 USD，Athena8 DPU×176预留小时×示例0.30=422.40 USD；这些不是同样SQL所需计算的实测换算。四个例子都不含完整存储、摄取、网络、BI/AI、运维或税费。

### Q7: 真正的TCO/性能拐点怎样验？

准备同一租户授权、Gold数据/水位、问题组合与到达曲线；分别运行冷/暖、刷新/交互并行和突发峰值。记录计费原始量、队列等待、执行时间、端到端P95、错误/取消与降级。总账纳入容量最低量、已承诺/闲置、存储、摄取、查询、模型、网络、治理/值班及退出。折扣和SKU在实际region重新quote；本轮只验证算术与架构，不声称任何实测平台赢家。

## 🧭 架构、决策树与时序

查询身份与Gold语义保持一致，路由/容量控制面选择原生计费路径；观测计费单位和用户端延迟分别回到相同负载的评审。

```mermaid
flowchart TD
 A[SaaS客户分析] --> B[固定租户/Gold/水位与峰值到达]
 B --> C{临时低占空比且扫描可裁剪?}
 C -->|是| D[评估原生按扫描/按需路径]
 C -->|否或需隔离| E[评估活跃/预留/自动伸缩容量]
 D --> F[计最低收费/冷暖/队列/周边费]
 E --> F
 F --> G{同scope SLO和完整TCO可接受?}
 G -->|否| H[优化Gold/路由/峰值隔离]
 G -->|是| I[Owner批准限额与降级方案]
```

```mermaid
flowchart LR
 U[Authenticated tenant dashboards] --> R[Trusted query routing]
 G[Governed Gold metrics/watermark] --> R
 C[Engine/mode/region/quotas control] --> R
 R --> A[Native scan-priced execution]
 R --> B[Native allocated/active compute]
 A --> M[Queue/runtime/usage observations]
 B --> M
 X[Storage/ingestion/network/BI/AI/labor] --> T[Complete matched-workload TCO]
 M --> T
 T --> O[Owner SLO and cost review]
```

```mermaid
sequenceDiagram
 participant U as Tenant user
 participant R as Trusted router
 participant E as Native engine
 participant M as Meter/observability
 U->>R: Question with current scope and SLO
 R->>E: Reviewed query under selected mode
 E-->>M: Queue/runtime and billable units
 E-->>U: Result or explicit failure/partial status
 M-->>R: Usage plus extras and freshness
 Note over R,M: Compare allocated capacity to actual billing, not CPU-time guesses
 R-->>U: Reviewable service and cost evidence
```

![SaaS多租户分析的工作负载、路由与计费](enterprise-data-ai-20261222/saas-analytics-scan-capacity-pricing/architecture.zh-CN.svg)

**Serverless不是计费单位；低单价、预算线交点、暂停成功或spend limit都不能证明满足用户SLO或硬账单封顶。**

## 📊 平台与架构选型矩阵

| 平台 | 适用画像 | 计费/执行边界 | 运维与生态 | 延迟并发/TCO验证 |
| --- | --- | --- | --- | --- |
| Fabric [P3][P4][P7] | Power BI/多工作负载主栈 | 共享F容量、Preview分类按需/F0分别计 | 分类meter/共享工作、权限/配额/许可 | 暂停可影响内容且结算；region报价未知 |
| Databricks SQL [P5] | 已有UC/数据工程与SQL应用 | serverless/pro/classic及cluster大小/数 | IWM/排队、spill、端点和业务版本 | DBU/infra合同待核；同负载P95与峰值待测 |
| Snowflake [P6] | 已有warehouse与受治理SQL | 每cluster活跃credits，provision最低60秒 | 自动暂停/恢复、data cache与并发 | USD/credit未核；冷暖/重启/存储另计 |
| BigQuery [P1][P8] | 弹性分析与按扫描/slots选择 | TiB或slot-time；assignment决定路径 | 分区/裁剪、reservation和计费账户 | Iowa公开率非性能；最低量/排队实测 |
| AWS Athena [P2] | S3湖仓的SQL/间歇分析 | engine3 scan/reservation；DuckDB Preview另计 | Workgroup/目录/结果、引擎与配额 | TB/DPU例子非全区报价；S3/Glue/Lambda另算 |

不把CU、DBU、credit、slot和DPU作固定换算；不把TB与TiB混用，也不把不同引擎的公开例子画成同负载性价比榜。

## 🧪 业务规模、TCO 拐点与七卡报告

以下A/B为synthetic全预算线，不是公开厂商报价：A低固定/高单位预算，B高固定/低单位预算；N千次同scope仪表板查询/月。后面的公开meter观察和假设用量例子单独列出，不能当等价负载TCO。

`A = 1000 + volume × 5; B = 5000 + volume × 1`

| 千次同scope查询/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 1,500 | 5,100 |
| 1,000 | 6,000 | 6,000 |
| 10,000 | 51,000 | 15,000 |

合成架构预算交点: **1,000** thousand matched dashboard queries/month. 1000千次/月只对应A/B教学预算；真实交点取决于扫描量、活跃时长、峰值隔离、最低收费与完整账单。

未运行云SQL、启停、扩缩容或用户并发。原始计费单位/region报价、端到端P95和冷暖行为须在获准PoC确认；缺测latency保留null。

### Public rate observations / 公开计费基线

这些是公开挂牌/示例价格观察，不是客户报价；不同计费单位不能当等价算力。

| Platform / 平台 | Meter / 计费项 | Public price / 公开价 | Scope / 范围与来源 |
| --- | --- | --- | --- |
| BigQuery | On-demand query analysis | 6.25 USD/TiB | Iowa us-central1 displayed selection; First 1 TiB/month/account free; billing minima and exclusions apply; public USD list observation, not customer quote; [P1] |
| BigQuery | Standard capacity default PAYG | 0.04 USD/slot-hour | Iowa us-central1 displayed selection; Allocated capacity-time assumption; default minimum duration versus opt-in Fluid scaling must be distinguished; [P1] |
| Athena | Engine v3 scanned data | 5 USD/TB | Official pricing worked example; regional quote not pinned; Only engine v3 per-scan path; not DuckDB Preview or every engine; per-query rounding/minimum and S3/Glue extras; [P2] |
| Athena | Engine v3 Capacity Reservation | 0.3 USD/DPU-hour | Official pricing worked example; regional quote not pinned; Example rate, not regional quote; provisioned DPU duration, not query CPU seconds; [P2] |
| Fabric | Regional SKU/on-demand meter | not verified / 未核价 | Not verified; Dynamic public page returned dollar-dash placeholders; exact SKU/region/category meter not quoted; [P7] |
| Databricks | SQL SKU/cloud/contract | not verified / 未核价 | Not verified; Serverless/pro/classic and contract differ; no normalized compute conversion; [P5] |
| Snowflake | Warehouse credits | not verified / 未核价 | Not verified; Warehouse credit consumption is not the contracted dollar rate; cloud/region/edition remain unquoted; [P6] |

| Modeled query bill / 合成查询账单 | Usage / 假设量 | Free / 免费量 | Billed / 计费量 | USD |
| --- | --- | --- | --- | --- |
| BQ hypothetical 101 TiB monthly billed-analysis workload | 101 TiB | 1 | 100 | 625 |
| Athena engine3 hypothetical 100 TB billed scanned workload | 100 TB | 0 | 100 | 500 |
| BQ Standard hypothetical 100 slots x 176 allocated hours | 17,600 slot-hour | 0 | 17,600 | 704 |
| Athena engine3 hypothetical 8 DPU x 176 reserved hours | 1,408 DPU-hour | 0 | 1,408 | 422.4 |

## 🛠️ 售前与生产落地 Checklist

- [ ] 固定引擎/计费模式/区域/币种/折扣范围
- [ ] 同租户/Gold/水位/查询与到达曲线
- [ ] 区分扫描bytes、分配时长与查询CPU时间
- [ ] 计最低量、取消、重启和未摊完消费
- [ ] 核查F0/分类按需Preview及各引擎状态
- [ ] 存储/摄取/网络/BI/AI/运维不漏项
- [ ] 冷暖与峰值排队/P95在同scope实测
- [ ] 未quote不置0，限额不是硬账单封顶

### 每日能力突破雷达（已核验与未核验分开）

当前官方能力核验而非同日发布宣称：Fabric12月2日文档将F0/分类按需明确标Preview，并说明meter已含multiplier；Athena当前价格页出现DuckDB Preview，故不能再写所有Athena都按5美元/TB。BQ两种模式都用slots。[P1][P2][P3][P8] Azure价格未能核出准确区域数字，保留未知。

### Sources / 来源

- **[P1] [BigQuery public pricing](https://cloud.google.com/bigquery/pricing)** — Displayed Iowa USD analysis and Standard slot-hour rates; account-level free tier, minima, cache/cancel behavior and capacity billing. Not equivalent workload measurements.; accessed 2026-12-23.
- **[P2] [Athena public pricing and engine examples](https://aws.amazon.com/athena/pricing/)** — Engine v3 scan or reservation models, DuckDB Preview compute model, example rates and additional S3/Glue/Lambda costs. Per-engine minima differ.; accessed 2026-12-23.
- **[P3] [Fabric on-demand billing overview](https://learn.microsoft.com/en-us/fabric/enterprise/on-demand-billing)** — Preview F0 or hybrid category billing; regional meter rates already include multipliers. Rolling spend limits reject new work with delay and are not hard bill caps.; accessed 2026-12-23.
- **[P4] [Fabric capacity pause/resume](https://learn.microsoft.com/en-us/fabric/enterprise/pause-resume)** — Pausing can make content unavailable and adds accumulated overages/smoothed work to the bill; it does not erase consumed work.; accessed 2026-12-23.
- **[P5] [Databricks SQL sizing and queues](https://docs.databricks.com/aws/en/compute/sql-warehouse/warehouse-behavior)** — Serverless IWM, cluster size versus cluster count, queuing and scope-specific statement timeout behavior. No public USD rate established here.; accessed 2026-12-23.
- **[P6] [Snowflake warehouse considerations](https://docs.snowflake.com/en/user-guide/warehouses-considerations)** — Per-cluster runtime credits, 60-second minimum per provisioning, subsequent per-second billing, and lost warehouse data cache on suspend.; accessed 2026-12-23.
- **[P7] [Microsoft Fabric public pricing](https://azure.microsoft.com/en-gb/pricing/details/microsoft-fabric/)** — Current page describes provisioned and on-demand models but retrieved numeric SKU prices are placeholders; no guessed regional rate.; accessed 2026-12-23.
- **[P8] [BigQuery slots and reservation assignments](https://docs.cloud.google.com/bigquery/docs/slots)** — Slots are virtual compute units; both pricing modes use them. Unassigned projects default to on-demand unless assignments are inherited/overridden.; accessed 2026-12-23.

> 公开计费语义与假设SaaS预算；价格观察不是合同报价，未做云/模型benchmark或等价算力评测。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
