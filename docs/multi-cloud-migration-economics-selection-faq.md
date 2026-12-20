# 五云湖仓迁移与 TCO 选型 FAQ：月费更低不保证第一年省钱，开放表格式不迁移业务语义

> [English](multi-cloud-migration-economics-selection-faq.en.md) · [H5](enterprise-data-ai-20261220/multi-cloud-migration-economics/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261220/multi-cloud-migration-economics/cards.zh-CN.html)
> 公开价格观察 + 合成用量/迁移预算；不是客户合同报价、云性能测试或保证节省。 Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先选共存，不默认整体搬迁**：已有 Fabric/Power BI 与 Databricks 数据工程可评估 metadata mirror/shortcuts；先验证对象支持、语义与访问路径，不能因零复制就承诺零延迟或零成本。[P8]
- **驻留平台优先比较真实工作负载**：Fabric CU、Databricks DBU、Snowflake credit、BigQuery slots/TiB、AWS DPU/TB 不是同一算力单位。按同数据/口径/权限/负载与完整账单比较。[P1][P2][P4][P5][P6]
- **开放格式只降低部分锁定**：Delta/Iceberg 能帮助文件/表互操作，不能自动迁移指标、RLS/CLS、索引、UDF、模型和运维。External view、source reader 与 recovery 边界需实际验收。[P9][P10][P12]
- **跨云引用也可能移动/缓存数据**：BigQuery cross-cloud connections 与 Omni 是不同架构；前者可把数据与 cache 带到 GCP 区域。数据驻留与源云 egress 先验，不把全部连接称为零拷贝。[P11]
- **先看迁移期限**：一次性迁移、旧平台双跑、重建与人力可能超过稳定月费节省。下面金额由 report.json 的合成假设计算；第一年与长期回本分开。

## 🎯 客户与架构师 Q&A

### Q1: 什么时候应该迁移，什么时候应该共存？

迁移应由业务增长、治理约束、团队效率或现平台无法满足的能力驱动，而不只是低单价。已有稳定 BI 和强数据工程可先共存，对一组清晰的数据产品验证同语义/权限。整体迁移前必须证明新平台在目标负载和责任边界下满足要求，并有按数据域回滚。

### Q2: 五平台价格为何不能简单排从低到高？

计费单位、资源占用、查询复杂度、扫描剪枝、缓存、运行时间、启动最小费与许可不一样。0.18/CU-hour、0.22/DBU、3/credit 或 6.25/TiB 不是同一个分母。公开 starting price 不是合同报价；有报价也不证明吞吐或单次成功业务答案成本。[P1][P2][P3][P4][P5][P6]

### Q3: Fabric F0/按需会不会让容量成本变成零？

不会。On-demand billing 仍为 Preview，只对支持 categories 生效，使用独立 meters；F0 没有 provisioned CUs，不等于没有 compute/storage 费。Retail API 的 on-demand meter rate 已含 multiplier，不能再乘一次；spend limit 不是硬 cap，运行中作业继续计费。该机制不能直接替代所有生产 F64 工作负载。[P7]

### Q4: 为什么本报告没有给 F64 精确时价？

当前公开价格页 numeric cells 显示 placeholders，API 以猜测的 armSkuName=F64 查询为空；这不证明 SKU 没价格。我们只保留已查到的具体 Eventhouse meter，不把它冒充 F64 容量报价。要估算生产方案，应获取确切 SKU/region/currency/offer 与对应 meter/usage，保留缺失值而不是用零填上。[P1][P3]

### Q5: Fabric 与 Databricks 共存能迁移所有指标吗？

Mirrored UC 只同步支持的 catalog objects 并走 shortcuts，views/metric views 不出现在选择中，变更传播可能需要时间。指标定义、业务时区、权限、缓存和 BI 模型需要额外对齐；不能将“能读取 Delta”当“现有所有语义与治理已迁移”。[P8]

### Q6: Iceberg REST/views 的开放边界是什么？

Databricks external engine 执行 view SQL，需要底层 referenced objects 的权限与兼容语法；Iceberg REST 访问不支持带 FGAC/UDF/custom resolution 的 views。Snowflake external-volume Iceberg storage 的 recovery 由客户负责且没有 Snowflake Fail-safe。开放 catalog 不是任意 engine 同功能/同政策承诺。[P9][P10]

### Q7: BigQuery cross-cloud 与 Omni 有何不同？

Cross-cloud connections 把 AWS/Azure 数据带入 BigQuery，可在 GCP connection region 缓存 blocks，默认 cache 关闭；Omni 是远端 compute/no-movement 的不同模式。客户要求“数据不离开源云”时必须根据实际 query/缓存路径决定，而不是根据“cross-cloud”产品名批准。[P11]

### Q8: 如何计算真实迁移回本期？

先列一次性开发/转换/验证/培训，再列重叠运行旧平台、数据复制/索引重建、网络、支持与人员。比较一致 horizon 的旧路径与新路径，不只算稳定月费差。report.json 的示例以迁移起点运行新平台、旧平台再双跑指定月份；回本期从该起点计算，不含折现或风险，负节省时不报告正回本。

### Q9: 用量模型里的 BigQuery 免费量如何处理？

按 account/month 的总 billable-byte 工作负载计算，不为每个 project 重复扣免费量。示例假设已考虑逐 query 最低计费/舍入，扣 first 1 TiB 后按 6.25 USD/TiB 算查询费。存储、AI、BI Engine、网络与 reservations 不在这个简化账单中，不能把它当完整项目费。[P2]

### Q10: 迁移验收怎样避免低价但错误？

冻结一组业务问题、语义版本、同一数据快照/水位、身份与缓存政策；在两平台做指标/结果/拒绝/导出对账，记录 P95、成功业务答案成本与运维工时。SQL 成功、字段类型能转换或 dashboard 能打开都不是验收代理。只有通过责任人审核的数据域才切换。

## 🧭 架构、决策树与时序

交易源不盲目双写；分析域在旧/新平台以同一数据契约做双跑对账。控制平面验证语义、身份、驻留、成本与回滚后，逐域切换消费。

```mermaid
flowchart TD
 A[多云平台选型] --> B{现平台满足业务与治理?}
 B -->|是| C[共存/优化优先]
 B -->|否| M[按数据域迁移]
 C --> F[Fabric/Databricks metadata shortcuts]
 C --> O[Snowflake Iceberg / BigQuery / AWS catalog]
 M --> P[冻结语义/身份/驻留与数据契约]
 P --> D[同负载双跑对账 + 完整 TCO]
 D --> H{在客户 horizon 内有可信收益?}
 H -->|是且验收通过| S[逐域切换与回滚]
 H -->|否/未核验| R[保留共存或重估]
 O --> G[确认实际数据/缓存移动与读权限]
```

```mermaid
flowchart LR
 T[业务 OLTP/源数据] --> C[统一接入/数据契约]
 C --> O[旧平台金层]
 C --> N[新平台金层或引用路径]
 O --> V[指标/权限/类型/输出对账]
 N --> V
 V --> A[逐域消费者切换]
 A --> R[回滚至旧路径]
 P[身份 语义版本 驻留/缓存政策] --> O
 P --> N
 B[Compute ingest storage network labor 全账单] --> V
 L[迁移期限 双跑/重建成本] --> V
```

```mermaid
sequenceDiagram
 participant O as 旧分析路径
 participant N as 新分析路径
 participant V as 验收/成本对账
 participant H as 业务与架构负责人
 O->>V: 同快照指标 身份/拒绝 账单
 N->>V: 同快照指标 身份/拒绝 账单
 V->>V: 类型/语义/权限/驻留与负载对齐
 V-->>H: 完整差异 期限 TCO 证据缺口
 H->>N: 已批准数据域切换
 Note over O,N: 原 OLTP 不因分析迁移盲目双写；回滚与保留明确
```

![多云共存/迁移：数据格式、语义政策与账单三层验证](enterprise-data-ai-20261220/multi-cloud-migration-economics/architecture.zh-CN.svg)

**开放格式不等于开放语义/权限；未匹配负载或缺报价时不承诺省钱和性能。**

## 📊 平台与架构选型矩阵

| 平台/架构 | 客户与共存路径 | 性能/治理验收 | 开发运维成本 | TCO/迁移锁定 |
| --- | --- | --- | --- | --- |
| Fabric [P1][P7][P8] | Power BI/Entra；UC metadata mirror/shortcuts 或按域迁移 | 支持对象/传播/语言/权限/按需 Preview；无实测 | BI 语义复用；跨栈 policy 与支持仍维护 | CU/按需/许可/存储/网络分项；不能用其他 meter 代 F64 |
| Databricks [P4][P9] | 工程/ML/UC；开放 REST/views 与 SQL apps | 外部语法/底表授权/FGAC-UDF限制；同负载测 | 强工程体系；多 engine 语义一致性与索引迁移 | DBU 不等价 CU；选定 cloud/tier/SKU 与 infra scope |
| Snowflake [P6][P10][P13] | SQL/治理共享；managed/external Iceberg | External recovery、query/refresh/政策与引用路径 | Warehouse/serverless/shared-data 多项支持 | Credit/起停最小费/存储/传输；外部存储无 Fail-safe |
| BigQuery [P2][P11] | GCP serverless SQL；cross-cloud 或 Omni 明确选路 | 数据/cache 移动、扫描/slots、权限与区域 | 托管 SQL；语义、连接与引用政策仍要维护 | TiB/slot-hour 非通用算力；AI/storage/network另计 |
| AWS [P5][P12] | S3/Redshift/Glue Iceberg + integrated engines | Lake Formation reader与format/engine支持；完整 query path | 多个 cloud-native services + engine/治理 on-call | Athena TB/DPU 与 S3/Glue/网络/人力；不是单一湖仓 SKU |

所谓生态开放应按文件/表、catalog、query dialect、语义、policy 与运营六层判断。公开价格只是计费基线；不直接排名五云。AWS example TB 与 GCP TiB 需核对实际 billed-byte 定义。

## 🧪 业务规模、TCO 拐点与七卡报告

通用 A/B 工作台是纯合成实施预算（volume 为千个有效分析请求/月），与下方公开厂商计费观察分开。公开 rates 不直接填成等价算力；query bill 与迁移 horizon 示例亦使用合成用量/费用假设。

`A = 2500 + volume × 1; B = 500 + volume × 6`

| 千个有效分析请求/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 2,600 | 1,100 |
| 400 | 2,900 | 2,900 |
| 1,600 | 4,100 | 10,100 |

合成实施路径成本交点: **400** thousand requests/month. 只反映 A/B 预算，不是厂商性能/合同回本。完整迁移还需要一次性与双跑成本、actual usage meters、质量和支持。

PoC 目标（非测量）：同快照、水位、业务语义、时区、身份与并发，比较指标、拒绝、缓存、导出、P95 与成功业务答案成本；按实际项目 horizon 比较全成本，缺报价保留 null。

### Public rate observations / 公开计费基线

这些是公开挂牌/示例价格观察，不是客户报价；不同计费单位不能当等价算力。

| Platform / 平台 | Meter / 计费项 | Public price / 公开价 | Scope / 范围与来源 |
| --- | --- | --- | --- |
| Microsoft Fabric | F64 provisioned capacity | not verified / 未核价 | eastus query; Pricing page returned placeholders; guessed armSkuName=F64 API filter returned zero rows. Not proof of no price; no rate inferred.; [P1] |
| Microsoft Fabric | Eventhouse Capacity Usage CU | 0.18 USD/metered CU-hour | eastus; Public Consumption meter observation, not F64 capacity quote. On-demand API rates already include their mapped multiplier.; [P3] |
| Databricks | Data Warehousing starting price | 0.22 USD/DBU | not selected; Advertised starting price, not selected cloud/tier/region or Azure Databricks quote; actual SKU and infrastructure inclusion must be checked.; [P4] |
| Google BigQuery | On-demand queries | 6.25 USD/TiB scanned | us-central1 displayed; First 1 TiB/account/month free; query minimums and billed bytes matter; excludes storage/AI/BI Engine.; [P2] |
| Google BigQuery | Enterprise slots PAYG | 0.06 USD/slot-hour | us-central1 displayed; Public default rate; not equivalent to CU or DBU; commitment/consumption model and allocation need matching.; [P2] |
| AWS Athena | Engine 3 scanned-data example | 5 USD/TB in official example | example, not separately selected; Public pricing example; normalize billing bytes and region before comparing. S3/Glue/network extra; DuckDB preview uses a different meter.; [P5] |
| Snowflake | Enterprise on-demand credit | 3 USD/credit | AWS US East Northern Virginia displayed; Public pricing guide rate, not contract quote. Warehouse/serverless/cloud-service/storage costs and resume minima separate.; [P6] |

| Modeled query bill / 合成查询账单 | Usage / 假设量 | Free / 免费量 | Billed / 计费量 | USD |
| --- | --- | --- | --- | --- |
| BigQuery below account quota | 0.5 TiB/account/month | 1 | 0 | 0 |
| BigQuery analytical workload | 100 TiB/account/month | 1 | 99 | 618.75 |
| BigQuery larger analytical workload | 500 TiB/account/month | 1 | 499 | 3,118.75 |

### Migration horizon / 迁移期限

合成假设：一次性迁移 USD 60,000，旧平台月费 USD 18,000，新平台月费 USD 15,000，旧平台重叠运行 2 个月。

迁移加双跑成本 USD **96,000**；稳定月度节省 USD **3,000**；从新平台开始运行起的简单回本期 **32 个月**。12 个月内：旧路径 USD **216,000**，迁移路径 USD **276,000**。无正节省时无正回本期；未包含折现、增长、税费和风险。


## 🛠️ 售前与生产落地 Checklist

- [ ] 定义业务驱动与共存优先策略，不因单价盲目搬迁
- [ ] 冻结同数据/语义/身份/负载/缓存条件
- [ ] 逐层核验表格式、catalog、dialect、语义与 policy 支持
- [ ] 明确 BigQuery connection/Omni 与跨云缓存的数据驻留
- [ ] 获取具体 cloud/region/tier/SKU/offer 的完整报价
- [ ] 校验免费量、minimum billing、meter multiplier 与双重计费
- [ ] 加入一次性迁移、双跑、重建、网络、人员与支持
- [ ] 逐数据域验收切换，保留回滚和原 OLTP 事务控制

### 每日能力突破雷达（已核验与未核验分开）

近期已核验：Databricks 12-17 external view docs 标明开放 REST 与 Iceberg access 的权限/FGAC限制；Fabric UC mirror 文档明确 views/metric views 不在选择中且变化不保证立即可见；BigQuery cross-cloud 可带数据/cache 到 GCP，不能混称 Omni。[P8][P9][P11] Fabric on-demand 为 Preview，公开 meter rate 已含 multiplier；Athena DuckDB 为不同的 Preview compute meter。没有核验到本日新发布或复现实测性能，价格观察不做热度排名。[P5][P7]

### Sources / 来源

- **[P1] [Microsoft Fabric pricing](https://azure.microsoft.com/en-us/pricing/details/microsoft-fabric/)** — Live page: F64=64 CUs but numeric capacity prices not rendered; capacity/on-demand/storage/network/license scopes differ. No inferred F64 quote.; accessed 2026-12-21.
- **[P2] [BigQuery pricing](https://cloud.google.com/bigquery/pricing)** — Live us-central1 display: on-demand 6.25 USD/TiB with first 1 TiB/account/month free; Enterprise default 0.06 USD/slot-hour; storage/AI/other operations separate.; accessed 2026-12-21.
- **[P3] [Azure public retail prices: Fabric eastus](https://prices.azure.com/api/retail/prices?$filter=serviceName%20eq%20%27Microsoft%20Fabric%27%20and%20armRegionName%20eq%20%27eastus%27)** — Read-only public API, 214 rows and no next page observed; Eventhouse Capacity Usage CU Consumption rate 0.18 USD per one-hour meter. armSkuName F64 filter returned no rows.; accessed 2026-12-21.
- **[P4] [Databricks pricing](https://www.databricks.com/product/pricing)** — Public advertised warehouse starting price 0.22 USD/DBU; Azure rates set by Microsoft; actual SKU/cloud/plan not selected.; accessed 2026-12-21.
- **[P5] [Athena pricing](https://aws.amazon.com/athena/pricing/)** — Engine 3 pricing example uses 5 USD/TB; S3/catalog/network extra. DuckDB engine Preview uses compute, not the same scanned-data model.; accessed 2026-12-21.
- **[P6] [Snowflake pricing guide](https://www.snowflake.com/pricing/pricing-guide/)** — Live default AWS US East N. Virginia: Enterprise 3 USD/credit; standard XS 1 credit/hour; one-minute minimum/per-second warehouse billing.; accessed 2026-12-21.
- **[P7] [Fabric on-demand billing Preview](https://learn.microsoft.com/en-us/fabric/enterprise/on-demand-billing)** — Preview; categories billed outside shared provisioned CUs. Retail meter includes multiplier already; spend limit not a hard cap; F0 supports only documented categories.; accessed 2026-12-21.
- **[P8] [Fabric mirrored Azure Databricks catalog](https://learn.microsoft.com/en-us/fabric/mirroring/azure-databricks)** — Metadata/shortcuts, no data replication; change propagation not instantaneous; views/metric views excluded from catalog selection.; accessed 2026-12-21.
- **[P9] [Databricks external view access](https://docs.databricks.com/aws/en/external-access/views)** — Dec 17 docs: external engine executes compatible view SQL; underlying object rights required. Iceberg REST views with FGAC/UDF/custom resolution unsupported.; accessed 2026-12-21.
- **[P10] [Snowflake Iceberg tables](https://docs.snowflake.com/en/user-guide/tables-iceberg)** — Managed versus external-volume storage differ; customer-managed external storage has no Snowflake Fail-safe; compute/refresh/transfer charges remain.; accessed 2026-12-21.
- **[P11] [BigQuery cross-cloud connections](https://docs.cloud.google.com/bigquery/docs/cross-cloud-connections)** — Brings remote data into BigQuery; optional cache in GCP region, disabled by default. Distinct from Omni's remote-compute/no-movement design.; accessed 2026-12-21.
- **[P12] [AWS lakehouse architecture](https://docs.aws.amazon.com/sagemaker-lakehouse-architecture/latest/userguide/what-is-smlh.html)** — Glue Iceberg REST catalog, S3/Redshift and integrated engines/Lake Formation; source format interoperability is not automatic policy/semantic migration.; accessed 2026-12-21.
- **[P13] [Snowflake compute cost](https://docs.snowflake.com/en/user-guide/cost-understanding-compute)** — Warehouse/serverless/compute pools/cloud services separate; resume/minimum billing; cloud-service adjustment calculated daily, not a flat monthly discount.; accessed 2026-12-21.

> 仅用于企业平台选型与迁移经济性学习；公开价格需重新核验并取得客户合同报价，云性能未实测。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
