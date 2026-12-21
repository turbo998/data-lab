# 电商日志问数成本选型 FAQ：CU、DBU、credit与TiB不是等价算力，公开单价不能直接排TCO赢家

> [English](ecommerce-log-query-meter-economics-selection-faq.en.md) · [H5](enterprise-data-ai-20261221/ecommerce-log-query-meter-economics/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261221/ecommerce-log-query-meter-economics/cards.zh-CN.html)
> 公开计费观察与合成查询/迁移预算；没有真实日志、云查询、容量压测、客户报价或实际节省。 Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric**：已有共享分析/BI容量时先看实际operation/category/OD meter。官方eastus USD Warehouse OD目录rate为0.234/计量CU-hour，已包含OD multiplier，不能再乘一次或当F64整机小时价。[L1][L2]
- **Databricks**：按cloud/plan/warehouse类型核价，Serverless/Pro/Classic与RT Preview不同；本次页面动态数字未加载，价格null，不把未知费率写成免费。[L6][L8]
- **Snowflake**：按实际warehouse运行/恢复、serverless与cloud-services费用评估；credit不是固定美元或固定查询量。未获得指定合同/region美元价，保留unknown。[L7]
- **BigQuery**：可用per-TiB或slot路径，Iowa页面当前6.25USD/TiB与符合条件的account月度1TiB免费量要分开；LIMIT不保证少扫描，RLS dry-run返回0也不等于真query免费。[L3][L4]
- **AWS Athena**：engine3的per-TB scan/Capacity与DuckDB Preview compute计费不同。公开5USD/printed-TB例子不是所有region/engine报价，S3/Glue等费用也不消失。[L5]

## 🎯 客户与架构师 Q&A

### Q1: 电商运营问数到底需要比什么工作负载？

先固定批准的日志字段、脱敏/tenant权限、时间窗口、扫描列/partition、join/聚合、结果规模、并发与冷/热cache。比较每个成功业务答案的完整成本与满足目标的能力，而不是vendor公开一个unit的美元价。原始存储TB、逻辑处理TiB、压缩扫描bytes、CU/slot/DPU/credits是不同分母；未核定billing定义，不自作跨云字节或算力换算。

### Q2: Fabric API目录价如何避免重复计multiplier？

2026-12-22官方Retail GET返回eastus/USD、Fabric Capacity、Data Warehouse OD On-Demand Usage CU、1Hour、0.234，effective2026-10-01。Learn明确OD API的retailPrice/unitPrice已含multiplier；只有从区域PAYG每CU-hour推导时才应用映射multiplier。合成100CU-hours按该目录rate为23.40USD，不再乘1.3；这不是F64总小时价，也不涵盖其他operation/storage/网络/许可。[L1][L2]

### Q3: BigQuery免费量、LIMIT与dry-run有哪些预算误读？

页面Iowa当前按需6.25USD/TiB，eligible first1TiB/month/account不是每个项目都再送1TiB。合成10TiB在免费量尚未用时为56.25USD，用完后62.50USD，只是query compute。LIMIT输出行少不代表扫描列少，cache命中、partition/cluster与minimum影响账单。RLS目标dry-run可返回0bytes，不应读成无实际费用；按runtime billing/明确上限核验。[L3][L4]

### Q4: Athena是不是永远5美元每TB？

不能这样写。当前官方页面engine3扫描计费例子为5USD/printed TB，10MB per-query minimum等规则另有范围；还提供Capacity Reservations。现在DuckDB engine是Preview且按compute计费，不套engine3扫描价。本文10 printed-TB合成例子为50USD，并未证明与BQ10TiB有同样billablebytes/工作/region，因此不拿两数排便宜赢家。[L5]

### Q5: Snowflake与Databricks没拿到美元价，怎么继续评审？

把未核价明确列null。Snowflakewarehouse每次start/resume有60秒最低、之后per-second，反复暂停/恢复可能增加最低费；serverless与cloud-services分开。Databrickswarehouse类型/云/计划影响billing，动态价格没加载不是0。先收集同scope用量meter与合同rate，再做总价；不要把credits或DBU当固定vCPU-hours或相同查询量。[L6][L7][L8]

### Q6: 更低稳定月费为何第一年仍可能更贵？

本页另给合成迁移场景：一次性120000USD，旧25000/月，新18000/月，旧路径重叠3个月。迁移与双跑195000、稳定节省7000/月，简单回本约27.86个月；12个月旧300000、新路径411000。它与公开rate观察分开，未包含折现/增长/税/风险，不是五平台真实报价或vendor节省承诺。

### Q7: 如何决定按需还是承诺容量？

低频/强可剪枝/波动大先评估按需，稳定高并发与可预测负载再测capacity及queue/隔离；不是只看月平均。固定query合同后测billablebytes、CU/DBU/credit/slot/DPU用量、cache、峰值队列、冷启动与重试，再对齐region/货币/协议。工作台A共享按需与B独立capacity协调在合成400千次查询/月相交，不是实测成本拐点或CPU等价结论。

## 🧭 架构、决策树与时序

批准日志形成同语义/权限的查询合同，先采集各平台原生usage meter，再绑定独立rate/region/协议与完整账单范围；按需/capacity和迁移双跑分别评审。

```mermaid
flowchart TD
 A[电商日志查询预算] --> B[同字段/权限/窗口/并发/结果合同]
 B --> C{波动与固定容量责任?}
 C -->|低频波动/可剪枝| O[按需路径PoC]
 C -->|稳定高并发| R[Capacity/commitment PoC]
 O --> M[各平台原生meter与完整收费scope]
 R --> M
 M --> F[Fabric OD multiplier已含API rate]
 M --> D[DB cloud/plan/warehouse rate待核]
 M --> S[Snow credits/USD/最小费待核]
 M --> G[BQ TiB/slot/free tier/缓存]
 M --> W[Athena engine3 vs DuckDB Preview]
 F --> V[Quote/峰值/迁移双跑review]
 D --> V
 S --> V
 G --> V
 W --> V
```

```mermaid
flowchart LR
 E[Approved ecommerce logs] --> G[Gold typed/partitioned data]
 G --> Q[Matched queries/ACL/results]
 Q --> U[Native usage records]
 R[Public observations/contract rates] --> C[Scoped cost reconciliation]
 U --> C
 S[Storage/egress/ingest/AI/review] --> C
 C --> P[On-demand vs capacity decision]
 M[Migration/overlap/rollback assumptions] --> P
 P --> H[Owner/FinOps approval]
 L[Rate effective date/region/currency/source] --> R
```

```mermaid
sequenceDiagram
 participant B as Business
 participant Q as PoC plan
 participant U as Meter records
 participant R as Rates
 participant F as FinOps
 B->>Q: Same scope/ACL/window/concurrency/results
 Q->>U: Planned native meter collection
 R-->>F: Verified scoped prices or explicit unknown
 U-->>F: Actual usage only after approved PoC
 F->>F: Add storage/network/ops/migration overlap
 Note over Q,F: This study executes arithmetic only, no cloud queries
```

![电商日志TCO：工作负载、原生meter、rate与迁移成本分离](enterprise-data-ai-20261221/ecommerce-log-query-meter-economics/architecture.zh-CN.svg)

**公开rate、合成工作量与真实用量是三类数据；未测原生meter转换和同scope输出，不做五平台最低价或性能排名。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用客户 | 计量/报价边界 | 工程/FinOps责任 | 额外成本 |
| --- | --- | --- | --- | --- |
| Fabric [L1][L2] | 共享BI/数据平台 | CU/operation/category/OD非F64整机rate | API OD已含multiplier，scope别重复 | Storage/网络/OD/许可/容量 |
| Databricks [L6][L8] | 工程/SQL/BI团队 | Cloud/plan/warehouse；数字rate未核 | 收DBU/nativeusage与合同，RT Preview另验 | Cloud资源如适用/存储/网络/治理 |
| Snowflake [L7] | 仓内SQL/elastic团队 | Credit非美元/查询量，最低费/服务分开 | Quote+usage/暂停恢复/多cluster/负载 | Storage/serverless/cloudservices |
| BigQuery [L3][L4] | 按需scan或slots团队 | TiB/free-tier/minimum/cache/slot合同不同 | Billing account/分区/配额/峰值 | Storage/ingestion/API/AI/egress |
| Athena [L5] | S3日志与workgroups | Engine3 scan/capacity；DuckDB Preview compute | 按engine/region/rate核价，不混TB例子 | S3/Glue/网络/联邦Lambda如适用 |

计费单位不是等价资源规格；公开例子不同region/压缩/缓存时不作跨平台总价排序。

## 🧪 业务规模、TCO 拐点与七卡报告

A/B为合成共享按需与独立capacity协调，volume为千次相同日志查询/月，固定bytes/权限/负载假设。公开价表与迁移what-if另列，不从unitprice反推真实性能。

`A = 2500 + volume × 20; B = 6500 + volume × 10`

| 千次同scope查询/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 3,500 | 7,000 |
| 400 | 10,500 | 10,500 |
| 1,200 | 26,500 | 18,500 |

合成查询路径交点: **400** thousand matched log queries/month. 需要真实meter/queue/峰值证据才能验证；合成交点不是vendor容量或cost guarantee。

PoC目标非执行结果：同query/ACL/bytes/region、cache与minima、峰值queue、native usage/rate绑定、免费量已用状态、完整成本与迁移回滚。

### Public rate observations / 公开计费基线

这些是公开挂牌/示例价格观察，不是客户报价；不同计费单位不能当等价算力。

| Platform / 平台 | Meter / 计费项 | Public price / 公开价 | Scope / 范围与来源 |
| --- | --- | --- | --- |
| Microsoft Fabric | Data Warehouse OD On-Demand Usage CU | 0.234 USD / catalog 1 Hour per CU meter | eastus; Consumption;Fabric Capacity;effective2026-10-01;OD multiplier already included;not F64 instance price; [L1] |
| BigQuery | On-demand queries | 6.25 USD / TiB above eligible allowance | Iowa(us-central1) pricing-page default; First1TiB/month/account if eligible/unused;minimums/cache/other costs separate; [L3] |
| Athena engine3 | Official printed-TB scan example | 5 USD / printed TB in example | Pricing-page example;regional quote not independently obtained; Not DuckDB Preview or capacity;no TB/TiB equivalence assumed;S3/Glue extra; [L5] |
| Databricks SQL | Selected cloud/plan/warehouse price | not verified / 未核价 | Not quoted; Dynamic numeric table unavailable;unknown isn't zero/free; [L6] |
| Snowflake | Contract USD per credit | not verified / 未核价 | Contract/cloud/region not quoted; Credit usage semantics verified;dollar rate unresolved; [L7] |

| Modeled query bill / 合成查询账单 | Usage / 假设量 | Free / 免费量 | Billed / 计费量 | USD |
| --- | --- | --- | --- | --- |
| BQ10TiB,eligible1TiB allowance unused | 10 TiB | 1 | 9 | 56.25 |
| BQ10TiB,allowance already consumed | 10 TiB | 0 | 10 | 62.5 |
| Fabric DW OD100 assumed CU-hours,catalog rate final | 100 catalog CU-hours | 0 | 100 | 23.4 |
| Athena engine3,10 assumed printed TB,official example rate | 10 printed TB;not normalized to BQ bytes | 0 | 10 | 50 |

### Migration horizon / 迁移期限

合成假设：一次性迁移 USD 120,000，旧平台月费 USD 25,000，新平台月费 USD 18,000，旧平台重叠运行 3 个月。

迁移加双跑成本 USD **195,000**；稳定月度节省 USD **7,000**；从新平台开始运行起的简单回本期：**27.86 个月**。12 个月内：旧路径 USD **300,000**，迁移路径 USD **411,000**。无正节省时无正回本期；未包含折现、增长、税费和风险。


## 🛠️ 售前与生产落地 Checklist

- [ ] 先固定query语义/权限/数据窗口/输出与峰值
- [ ] 分清原始/逻辑/扫描bytes与每平台unit定义
- [ ] 保存rate来源/region/currency/SKU/effective时间
- [ ] OD API最终rate不重复乘multiplier
- [ ] 未知DB/Snow美元rate保留null，不当免费
- [ ] 核验free tier scope/cache/minimum/取消收费
- [ ] 按engine/plan/warehouse收全compute与附加费
- [ ] 迁移一次性/双跑/回滚/人工进TCO，报价前重核

### 每日能力突破雷达（已核验与未核验分开）

当班核验近期计费变化：Fabric12-02文档明确OD Retail API已含multiplier；Athena当前DuckDB engine为Preview且compute计费，engine3扫描价不可套用；BQ当前fluid scaling需opt-in才不同于默认minimum。不是本日launch或实测平台比较。[L2][L3][L5]

### Sources / 来源

- **[L1] [Azure Retail Prices API: Fabric eastus USD](https://prices.azure.com/api/retail/prices?api-version=2023-01-01-preview&currencyCode=USD&$filter=serviceName%20eq%20%27Microsoft%20Fabric%27%20and%20armRegionName%20eq%20%27eastus%27%20and%20priceType%20eq%20%27Consumption%27)** — Live GET observedDec22: Fabric Capacity/Data Warehouse OD On-Demand Usage CU,USD0.234 per1Hour,effectiveOct1,2026. A specific meter, not an F64 hourly instance quote.; accessed 2026-12-22.
- **[L2] [Fabric on-demand meters/multipliers](https://learn.microsoft.com/en-us/fabric/enterprise/on-demand-billing-meters-multipliers)** — Dec2 docs: operations/categories/OD meters, multiplier on regional PAYG CU-hour price. Retail API OD rates already include multiplier; do not multiply twice.; accessed 2026-12-22.
- **[L3] [BigQuery pricing](https://cloud.google.com/bigquery/pricing)** — Iowa default USD6.25/TiB above eligible first1TiB/month/account; per-query/table minimums, LIMIT/cache and slot options. Fluid scaling opt-in differs from default minimums.; accessed 2026-12-22.
- **[L4] [BigQuery cost controls](https://docs.cloud.google.com/bigquery/docs/best-practices-costs)** — Quotas/reservations/max bytes and dry runs; RLS dry-run zero bytes isn't a free actual query.; accessed 2026-12-22.
- **[L5] [Amazon Athena pricing](https://aws.amazon.com/athena/pricing/)** — Current engine3 printed-TB scan example USD5/TB; capacity alternative. DuckDB engine is Preview with compute billing, not the same scan meter. Example isn't a region-specific quote.; accessed 2026-12-22.
- **[L6] [Databricks Lakehouse SQL pricing](https://www.databricks.com/product/pricing/databricks-lakehouse)** — Cloud/plan/warehouse type change billing. Numeric price table did not load in retrieved page, so unit price remains unverified/null, not zero.; accessed 2026-12-22.
- **[L7] [Snowflake compute costs](https://docs.snowflake.com/en/user-guide/cost-understanding-compute)** — Warehouse credits/per-second after60-second resume minimum; serverless/cloud-services/pools separate. USD per credit not verified for a selected contract/cloud/region.; accessed 2026-12-22.
- **[L8] [Databricks SQL warehouse types](https://docs.databricks.com/aws/en/compute/sql-warehouse/warehouse-types)** — Serverless/pro/classic and Lakehouse RT Preview differ; vendor startup/throughput examples not reproduced or compared as measurements.; accessed 2026-12-22.
- **[L9] [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/)** — Requote region/currency/agreement before commitments; public retail observations aren't customer rates or availability guarantees.; accessed 2026-12-22.

> 已核验2026-12-22；官方API/文档明确的rate观察可信度高，未加载/未报价费率仍unknown；客户总价/性能未验证。报价前以Azure Pricing Calculator与各厂商同region合同重核。无真实日志、账户用量或云负载。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
