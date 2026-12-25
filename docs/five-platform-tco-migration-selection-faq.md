# 五平台 TCO 与迁移选型 FAQ：月费省4000，18个月仍可能多花30000

> [English](five-platform-tco-migration-selection-faq.en.md) · [H5](enterprise-data-ai-20261225/five-platform-tco-migration/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261225/five-platform-tco-migration/cards.zh-CN.html)
> 企业Data+AI成本参考设计；一个已核公开查询单价与合成用量/迁移预算分开，非客户报价、厂商性能排名或节省承诺。 Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **按同一业务服务合同报价，不按CU/DBU/credit/slot/RPU直接比**：统一数据、质量、新鲜度、身份、并发与可恢复性；计费单位不是等价算力。[T1–T7]
- **先用客户现有资产判断迁移收益**：平台整合可减少工程责任，但新平台便宜不自动抵消重建语义、权限、应用和双跑验证。
- **合成迁移例：旧月费20000、新16000，迁移42000、旧平台重叠3个月**：迁移+双跑102000，月差4000，简单回本25.5个月；18个月旧360000、新390000，多30000。不是厂商节省。
- **Fabric F0/on-demand preview不等于免费**：category独立计费、storage另算、滚动spend limit非硬账单cap；F0 mirroring无provisioned存储allowance。[T2][T9]
- **未知报价保持null，不用文档例价填齐五平台榜**：本轮只核BigQuery Iowa查询bytes单价；Databricks有效cost缺失、Snowflake示例和Redshiftstarting headline都不能冒充合同。[T3–T7]

## 🎯 客户与架构师 Q&A

### Q1: 客户要“最低TCO的数据平台”，先冻结什么比较条件？

冻结业务问题/指标、数据源与保留、每天/峰值查询、扫描/缓存、批/流更新时间、有效用户/行列权限、AI文档/问数范围、恢复与运维责任。然后分别找符合条件的原生架构，不强行让五家买同一个“算力数字”。同一业务结果与服务等级下比较完整周期报价，性能或治理不达标的方案不参与最低成本选择。

### Q2: 五平台常漏掉哪类费用，原生整合能算零工程吗？

Fabric要区分provisioned容量、on-demand类别、storage、BI和AI；Databricks除DBU还要底层/cloud或serverless/AI/add-ons等具体合同；Snowflakewarehouse/serverless/cloud services/storage/transfer与Cortex等feature费用分开；BigQueryscan或slots之外有storage/streaming/BI Engine/AI；AWSlakehouse还需采集/目录/Redshift/BI/AI等组件。[T1–T7] 原生整合减少适配，但数据质量、身份、词汇、评测、审计和支持仍要预算，不默认0。

### Q3: Fabric的smoothing、F0和spend limit是不是成本硬保险？

Smoothing将provisioned consumed compute分摊未来时间，carryforward与pause会产生对应计费，不是免费的burst。[T8] On-demand category在共享CU之外运行并单独收费；F0无upfront provisioned CUs但仍为preview按量计费，storage不因pause免除。[T2] Spend limits按滚动24小时每5分钟检查且in-flight继续，可能超设定阈值；retail meter单价已经包含multiplier，不能再乘一次。[T2][T9] F0 mirroring也不能套用provisioned F2+复制compute/存储allowance。

### Q4: Databricks成本表、Snowflakecredit和BigQueryslots能直接换算吗？

不能直接当等价性能。Databrickscost表Beta可显示usage/add-on/correction，effective_cost在部分Azure/reseller场景为null；original usage记录通常不是即时到达，要保留RETRACTION/RESTATEMENT。[T3][T10] Snowflake价格依合同/region，overview里的示例不代表当前报价。[T4] BigQueryreservation按hierarchy/job type/region决定算力池，baseline/autoscale不同，slot不授予数据权限。[T6] 先核实际账单/合同scope、有效价格和完整usage，再给同负载成本，不填未知为0。

### Q5: 月费省4000，为什么18个月迁移反而更贵？

合成例将新平台稳定月费16000运行18月，再加一次性42000与旧平台重叠3月×20000，合计390000；不迁移18月×20000=360000。迁移/双跑总102000除月差4000，简单回本25.5月。从新平台开始运行计时；未折现、无增长、税费/汇率/风险另核。不能只拿每月4000×12说“年省48000”而漏掉过渡成本，更不能把这组假设作为某厂商优势。

### Q6: 公开查询价格与客户PoC如何配合？

本轮核BigQuery Iowa on-demand每TiB6.25 USD，账户每月首1TiB免费。[T5] 合成500TiB示例查询费499×6.25=3118.75；0.5TiB在此假设下查询费0，但storage、AI、BI、其他query minima等不自动免费。所有其他平台报价未知。用客户实测query/刷新/模型/身份/恢复结果和完整合同填五平台工作表；只有服务合同通过，再评估迁移/退出锁定与敏感性。

## 🧭 架构、决策树与时序

同一业务/权限/性能合同约束五平台原生设计；按各自meter收集完整报价和实测usage，加入迁移、旧平台重叠与恢复，最后作周期TCO决策。控制平面不因低价而省略。

```mermaid
flowchart TD
 A[企业Data+AI平台选型] --> B[冻结业务 数据 身份 SLO与恢复合同]
 B --> C[各平台原生候选与客户资产复用]
 C --> D{同负载PoC/治理通过?}
 D -->|否| H[不参与最低成本排名]
 D -->|是| Q[核完整meter报价/币种/合同]
 Q --> U{报价或usage缺失?}
 U -->|是| X[未知/HOLD; 不补0]
 U -->|否| M[加入迁移 旧平台重叠 与退出]
 M --> T{周期内回本且风险可接受?}
 T -->|否| K[共存或优化现有平台]
 T -->|是| R[评审迁移/恢复/退出计划]
```

```mermaid
flowchart LR
 B[Business data identity SLO contract] --> P[Five native platform candidates]
 P --> E[Same-workload PoC evidence]
 P --> Q[Native meter quotes and usage]
 E --> V[Accepted service and cost scope]
 Q --> V
 M[Migration overlap exit and recovery] --> T[Horizon TCO]
 V --> T
 T --> D[Reviewed selection or coexistence]
 C[Currency contract versions corrections budgets] -.-> Q
 C -.-> T
```

```mermaid
sequenceDiagram
 participant C as Customer architect
 participant P as Platform team
 participant F as FinOps
 C->>P: Identical data identity SLO and workload
 P-->>C: Native architecture and PoC evidence
 P->>F: Complete meters quotes and scope
 F->>F: Keep missing rates unknown and reconcile usage
 F-->>C: Horizon cost with migration and overlap
 C->>C: Review performance governance recovery and exit
 Note over C,F: A cheaper monthly estimate does not approve migration
```

![五平台 TCO：从服务合同到迁移期限](enterprise-data-ai-20261225/five-platform-tco-migration/architecture.zh-CN.svg)

**服务合同与实际meter/usage必须一致；未知报价、未测性能、权限或恢复未过门禁，不能靠一个成本总数批准迁移。**

## 📊 平台与架构选型矩阵

| 平台 | 合适客户资产 | 计费与资源模型 | 治理/规模边界 | 性能验收 | TCO/迁移 |
| --- | --- | --- | --- | --- | --- |
| Microsoft Fabric [T1][T2][T8][T9] | Power BI/OneLake整合 | Provisioned/OD类别/F0preview+storage | 类别limit非hardcap；provisioned/OD分开 | 峰值/refresh/smoothing/完整答案实测 | BI/AI/storage/支持；F0 allowance不同 |
| Databricks [T3][T10] | UC/工程/ML资产 | SKU usage/DBU/cost/add-ons | Beta有效cost可null；纠错保留 | Job/SQL/AI/流完整负载与恢复 | 源/compute/storage/AI/支持/迁移 |
| Snowflake [T4] | SQL/已有warehouse资产 | Warehouse/serverless/cloud services/credit | scope/region/feature costs另核 | queue/query/refresh/AI与恢复 | storage/transfer/Cortex/app/支持 |
| BigQuery [T5][T6] | Google/serverless/LookML资产 | Scan或slots+storage/其他meters | reservation/job/region不等于权限 | 扫描/slot/缓存/AI完整业务负载 | BI/streaming/AI/支持/迁移 |
| AWS lakehouse/Redshift [T7] | S3/AWS数据与应用资产 | Provisioned或serverless RPU+组件 | base/max/reservation与其他服务分开 | source→gold→BI/AI峰值与恢复 | 采集/目录/storage/AI/BI/支持 |

按客户资产和完整服务合同收敛候选，不以不同meter单位做固定平台榜；所有厂商性能与合同价仍需客户核验。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：N每月业务查询次数；A=9600+0.2N、B=2400+0.8N，仅示意高固定低变动与低固定高变动预算，不映射某平台、容量或实际query性能。

`A = 9600 + volume × 0.2; B = 2400 + volume × 0.8`

| 月业务查询次数N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 1,000 | 9,800 | 3,200 |
| 12,000 | 12,000 | 12,000 |
| 50,000 | 19,600 | 42,400 |

合成预算交点: **12,000** monthly business queries. 12000只是当前教学假设下的算术交点，不能外推任何CU/DBU/slot容量或迁移阈值。

未运行云query、读取客户账单或取得合同报价；公开查询单价只用于标注范围的合成用量。迁移与月费模型是教学算术，不是平台收益。

### Public rate observations / 公开计费基线

这些是公开挂牌/示例价格观察，不是客户报价；不同计费单位不能当等价算力。

| Platform / 平台 | Meter / 计费项 | Public price / 公开价 | Scope / 范围与来源 |
| --- | --- | --- | --- |
| Google BigQuery | On-demand query bytes | 6.25 USD/TiB | Iowa us-central1; Observed public rate; first1TiB/month/account free; storage/BI/AI/streaming and other meters excluded; [T5] |
| Microsoft Fabric | Capacity/on-demand CU-hour | not verified / 未核价 | Customer-selected region; Dynamic dollar fields not returned; quote must be supplied; preview on-demand/meter multipliers separate; [T1] |
| Databricks | SKU-specific DBU and add-ons | not verified / 未核价 | Customer-selected cloud/region; No account-specific rate queried; list/effective prices and correction rows differ; [T3] |
| Snowflake | Credits/storage/transfer/features | not verified / 未核价 | Customer-selected cloud/region; No contract rate; documentation example is not a quote; feature costs separate; [T4] |
| AWS Redshift | Provisioned/serverless/storage | not verified / 未核价 | Customer-selected region; No selected regional RPU/SKU quote; starting-price headline not a complete bill; [T7] |

| Modeled query bill / 合成查询账单 | Usage / 假设量 | Free / 免费量 | Billed / 计费量 | USD |
| --- | --- | --- | --- | --- |
| Synthetic Iowa query usage below the observed free tier | 0.5 TiB/month | 1 | 0 | 0 |
| Synthetic Iowa query usage500TiB | 500 TiB/month | 1 | 499 | 3,118.75 |

### Migration horizon / 迁移期限

合成假设：一次性迁移 USD 42,000，旧平台月费 USD 20,000，新平台月费 USD 16,000，旧平台重叠运行 3 个月。

迁移加双跑成本 USD **102,000**；稳定月度节省 USD **4,000**；从新平台开始运行起的简单回本期：**25.5 个月**。18 个月内：旧路径 USD **360,000**，迁移路径 USD **390,000**。无正节省时无正回本期；未包含折现、增长、税费和风险。


## 🛠️ 售前与生产落地 Checklist

- [ ] 冻结同业务/数据/身份/SLO与恢复条件
- [ ] 定义真实日/峰值查询、刷新、流与AI负载
- [ ] 分开平台meter和完整架构成本分类
- [ ] 保留合同/地区/币种/有效价格与纠错
- [ ] 未知报价/usage不补零
- [ ] 核spend limit/预算不等于hard invoice cap
- [ ] 计入迁移与旧平台重叠但不双计新平台
- [ ] 按完整周期核回本/敏感性和退出
- [ ] 性能/授权/恢复不合格不参与低价排名
- [ ] 售前报价与客户PoC证据分别批准

### 每日能力突破雷达（已核验与未核验分开）

本轮未核到12月25/26日新发布。现行Fabric on-demand/F0仍preview，retail meter包含multiplier且spend controls非硬cap；F0mirroring收费与provisioned不同。[T2][T9] Databrickscost system table为Beta，effective cost的Azure/reseller缺失必须保留null。[T3] 这些是当前计费合同，不冒称今日降价或实测节省。

### Sources / 来源

- **[T1] [Microsoft Fabric pricing](https://azure.microsoft.com/en-us/pricing/details/microsoft-fabric/)** — Official page fetched: provisioned/on-demand, OneLake/mirroring/BI categories and pause/storage behavior. Regional dollar fields were not returned; no fabricated rate.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[T2] [Fabric on-demand billing](https://learn.microsoft.com/en-us/fabric/enterprise/on-demand-billing)** — Official page fetched: preview category/F0/hybrid billing; separately billed categories; rolling spend checks and in-flight charges mean limits are not hard invoice caps.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[T3] [Databricks cost system table](https://docs.databricks.com/aws/en/admin/system-tables/cost)** — Official page fetched: Beta cost rows, usage/add-ons/corrections and list/effective prices; effective cost can be null for Azure/reseller cases.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[T4] [Snowflake overall cost](https://docs.snowflake.com/en/user-guide/cost-understanding-overall)** — Official page fetched: warehouse/serverless/cloud services, storage and transfer; feature-specific costs excluded from that overview. Historical example is not today's contract quote.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[T5] [BigQuery pricing](https://cloud.google.com/bigquery/pricing)** — Official page fetched: Iowa on-demand USD6.25/TiB after first1TiB/month/account, scan and slot paths, other meters and per-query minima. Synthetic usage examples here are not cloud runs.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[T6] [BigQuery reservations](https://cloud.google.com/bigquery/docs/reservations-workload-management)** — Official page fetched: baseline/autoscaling/idle sharing, job-type and hierarchy assignments; reserved slots are compute pools, not data-access grants.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[T7] [Amazon Redshift pricing](https://aws.amazon.com/redshift/pricing/)** — Official page fetched: provisioned/serverless RPU-hours, managed storage and reservations; no regional SKU selected or quoted here.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[T8] [Fabric throttling and smoothing](https://learn.microsoft.com/en-us/fabric/enterprise/throttling)** — Official page fetched: provisioned smoothing/carryforward/pause billing; on-demand categories run/bill separately. Smoothing does not mean consumed compute is free.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[T9] [Fabric meter/multiplier mappings](https://learn.microsoft.com/en-us/fabric/enterprise/on-demand-billing-meters-multipliers)** — Official page fetched: operation/category/meter mappings; retail meter rate already includes multiplier; F0 mirroring differs from provisioned-capacity allowances.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[T10] [Databricks billable usage](https://docs.databricks.com/aws/en/admin/system-tables/billing)** — Official page fetched: ORIGINAL/RETRACTION/RESTATEMENT, usage metadata and typically12-hour original-record availability; usage table is not complete immediate net invoice.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> 面向Cloud & AI Solution Architect、数据/应用/FinOps负责人；公开计费观察、合成算术与客户合同分别标注，未批准迁移。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
