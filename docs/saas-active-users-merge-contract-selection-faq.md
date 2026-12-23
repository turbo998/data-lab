# SaaS活跃用户选型 FAQ：每天都是2个活跃用户，两天去重可能是3，也可能是4

> [English](saas-active-users-merge-contract-selection-faq.en.md) · [H5](enterprise-data-ai-20261223/saas-active-users-merge-contract/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261223/saas-active-users-merge-contract/cards.zh-CN.html)
> 公开官方来源、手写合成非个人ID与合成预算。仅运行JavaScript精确集合示例；未运行HLL/sketch、云SQL或模型，不宣称真实用户、误差率、性能或计费正确性。 Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先锁定指标与身份**：活跃用户、设备、账号和付费席位不是一个单位；同一租户、身份版本、活跃定义与窗口合同才能合并。源数据缺失不等于0人。
- **选A：原生精确DISTINCT**，适合结算/合同要求精确、样本不大或需逐条解释的范围；不要因为合成预算较高就换成近似结果。
- **选B：同引擎可合并近似状态**，适合允许明确近似误差的大规模运营趋势；保存受审状态与元数据，再按原生合同merge后estimate，不是SUM每天的估计数。[U2–U8]
- **合成反例**：日1={u1,u2}、日2={u2,u3}，两日去重3；若日2={u3,u4}则为4。两种情况下每日数都为2，只有标量无法恢复交集。
- **五平台函数不是通用二进制格式**：Fabric Warehouse的近似bigint、Eventhouse KQL状态、Databricks sketch buffer、Snowflake HLL、BigQuery BYTES与Redshift HLLSKETCH分别适配，不能只因都叫HLL就互相导入。[U1–U8]

## 🎯 客户与架构师 Q&A

### Q1: 把DAU相加成为MAU，问题只是重复事件没有去重吗？

不是。即使每个事件恰好写入一次，同一个真实用户也会在不同天活跃。每天内部去重只能得到各日人数，不保留跨日重叠关系。合成工作台展示同样2和2对应合并3或4；标量范围2到4只是可能集合大小的算术边界，不是置信区间、模型预测或真实MAU。月活还需要定义事件资格、身份、租户、业务时区、窗口覆盖与源水位。

### Q2: 精确去重、近似最终数与可合并sketch怎样分清？

精确DISTINCT基于所选输入求唯一值；近似最终数是一个估计标量；可合并sketch是特定引擎的中间状态。后者才能按受支持合同合并后再估计，且仍是近似结果。Fabric Warehouse APPROX_COUNT_DISTINCT返回bigint估计，不等于Eventhouse的hll/hll_merge状态。[U1][U2] Databricks hll_sketch_agg/hll_union_agg与approx_count_distinct也不是同一个输出合同。[U3][U4] 不要把一个近似整数再包装为“可合并状态”。

### Q3: Snowflake、BigQuery与AWS的数据平台如何比较？

Snowflake通过ACCUMULATE/COMBINE/ESTIMATE分开保存状态、合并和估计；其平均相对误差描述不等于每次查询都落在固定误差带。[U5] BigQuery INIT产生BYTES，MERGE返回数值、MERGE_PARTIAL返回状态，合并要核原始类型和精度；本轮仅核官方搜索片段，未声称直连文档全量获取或云端PoC。[U6][U7] Redshift有自己的HLLSKETCH持久化/合并和稀疏/稠密导出表示。[U8] 比较应包含已有数据位置、原生状态生命周期、身份/指标版本和重建成本，不能把各家误差参数当成同一测试排名。

### Q4: 为什么同一租户也不能随便合并两个状态？

登录ID改成设备ID、活跃事件从登录改为页面浏览、大小写/字符串规范化改变，都会改变唯一值含义。每个分区与状态至少绑定租户、身份命名空间/版本、指标定义、时间窗口、源水位、原始类型、算法/状态版本和精度。Kusto不允许不同accuracy的HLL直接合并；Databricks默认拒绝不同lgConfigK；BigQuery的相关精度规则又不同。[U2][U4][U7] 权限范围必须在聚合前约束，不能合并全租户状态后声称可恢复单租户授权结果。

### Q5: 删除、用户身份修订与精确计费，能从近似数里减1解决吗？

不能把估计数减1当作某个用户已从底层状态移除。BigQuery明确HLL++ sketch不支持删除值，因此删除或身份修订需要按保留/重建政策处理受影响窗口。[U6] 其他引擎也要核其原生支持，不能从一个厂商外推全部。Sketch不是自动匿名化证明；原始数据、派生状态、缓存和发布结果有各自治理责任。精确计费/席位合同应走其获准计量与对账流程，运营MAU不自动授权收费。

### Q6: 怎样做PoC和TCO才不会被漂亮数字误导？

先用可获准使用且人工核对过的集合做参考，覆盖跨日重叠、全新用户、空分区、缺失分区、匿名/登录变化、跨租户冲突和迟到修订，再对比所选原生精确/近似路径。分别记录估计误差的定义与分布、内存/扫描/计算、重建成本和端到端P95。本轮只有手写集合算术，没有运行sketch或上述性能实验。合成A=800+3N、B=3200+N在1200个租户报表窗口相交；这是教学预算，不是厂商报价、产品门槛或使用近似的业务许可。

## 🧭 架构、决策树与时序

铜层保留获准事件与身份合同；银层按租户/窗口做原生精确聚合或受支持状态；兼容性与源范围审核后，金层发布带exact/approx标签的指标供嵌入式BI和Agent消费。

```mermaid
flowchart TD
 A[SaaS跨日活跃用户] --> B{业务必须精确?}
 B -->|是| C[原生精确DISTINCT与获准源范围]
 B -->|可明确接受近似| D{保留兼容原生状态?}
 D -->|否; 只有标量| E[不能恢复跨日交集; 回原始输入/受审重建]
 D -->|是| F[核租户/身份/指标/类型/状态版本/精度]
 C --> G[源覆盖与发布范围独立审核]
 F --> G
 G --> H[标明exact/approx的指标; 不自动计费]
```

```mermaid
flowchart LR
 E[Authorized tenant events] --> B[Bronze event and identity lineage]
 C[Control plane: metric identity window and precision contracts] --> S[Silver scoped partitions]
 B --> S
 S --> X[Native exact DISTINCT]
 S --> K[Native mergeable states]
 K --> V[Compatibility and scope check]
 V --> M[Native merge then estimate]
 X --> R[Independent source and audience review]
 M --> R
 R --> G[Gold metric method/version/watermark]
 G --> A[Embedded BI and data agent]
 G --> N[Not a billing or anonymity certificate]
```

```mermaid
sequenceDiagram
 participant E as Tenant event pipeline
 participant P as Native aggregation path
 participant V as Metric reviewer
 participant A as BI or data agent
 E->>P: Approved identity definition and scoped partitions
 P->>P: Exact DISTINCT or native state accumulation
 P->>P: Compatible state merge before final estimate when applicable
 P-->>V: Value, method, contract, window and source coverage
 V-->>A: Approved exact/approx metric or explicit hold
 Note over E,A: One write per event does not remove cross-day user overlap
```

![活跃用户：保留可合并信息，而不是相加标量](enterprise-data-ai-20261223/saas-active-users-merge-contract/architecture.zh-CN.svg)

**事件exactly-once不代表用户只在一天出现；每日去重数相加不是MAU。状态合并也不证明身份、权限、源完整或计费批准。**

## 📊 平台与架构选型矩阵

| 平台与路径 | 适用画像 | 最终数与状态 | 治理/可迁移性 | 成本/性能待验 |
| --- | --- | --- | --- | --- |
| Fabric Warehouse / Eventhouse [U1][U2] | Power BI/实时运营既有栈 | T-SQL近似bigint与KQL HLL状态是不同引擎 | KQL accuracy一致；不承诺稳定跨版本二进制 | 容量/扫描/状态保留/重建；无实测排名 |
| Databricks [U3][U4] | Delta分析与原生SQL流水线 | sketch buffer→union→estimate；非最终标量相加 | 核输入类型/配置/版本；不假设跨厂商互通 | SQL/作业/状态与重建；需原生PoC |
| Snowflake [U5] | 集中Warehouse与Cortex指标 | ACCUMULATE/COMBINE/ESTIMATE分责 | 平均相对误差不是每次查询保证 | warehouse/状态/刷新/审核；同口径核价 |
| BigQuery [U6][U7] | BigQuery租户分析与嵌入应用 | MERGE给数；MERGE_PARTIAL给状态 | 同原始类型/精度规则；删除需重建治理 | 扫描/slots/状态/重建；本轮搜索证据 |
| AWS Redshift + lakehouse [U8] | S3与Redshift分析应用组合 | HLLSKETCH状态持久化并合并 | 稀疏/稠密导出不是通用跨云合同 | 计算/状态/回放/治理；非所有AWS引擎 |

原生近似函数的误差定义、参数和生命周期不同，不在本轮比较数值“谁更准”。迁移需要核兼容性或从获准原始输入重建，不能仅按BINARY/BYTES类型导入。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：N为租户×报表窗口的计算单元；A原生精确重算预算800+3N，B原生状态管理/近似合并预算3200+N。包含的处理/运维单价只是教学假设，不是云报价或实测加速；业务需精确时不得因预算改用B。

`A = 800 + volume × 3; B = 3200 + volume × 1`

| 租户报表窗口/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 1,100 | 3,300 |
| 1,200 | 4,400 | 4,400 |
| 10,000 | 30,800 | 13,200 |

合成预算交点: **1,200** tenant-report windows/month. 1200仅来自假设预算相等；不代表产品限额或近似路径已获批准。隐私删除、身份修订、保留与全窗口重建需单独报价和验证。

active-union.cjs只用合成ID和JavaScript Set说明精确并集与标量信息损失；大整数字符串测试不生成对应数量的用户。未实现/运行HLL或sketch，没有云误差、吞吐、token或时延数据；始终不授权计费或认证源完整性。


## 🛠️ 售前与生产落地 Checklist

- [ ] 定义用户/设备/账号/席位及活跃事件资格
- [ ] 固定租户、身份版本、指标版本、业务日与窗口
- [ ] 区分原始值、可合并原生状态与最终估计数
- [ ] 按实际引擎核类型/精度/版本兼容性
- [ ] 权限与租户范围先于聚合/合并
- [ ] 缺分区、空分区、NULL身份分别展示
- [ ] 删除/身份修订有受审重建与保留政策
- [ ] BI/Agent明确标注exact或approx及源水位
- [ ] 精确计量/收费合同与运营MAU分开验收

### 每日能力突破雷达（已核验与未核验分开）

当日一手追踪：Databricks官方12月23日记录Zerobus Ingest persistent streams Beta，支持其限定写入范围的exactly-once与失败后resume；该页同时明确分阶段推出。[U9] 对SaaS架构师的行动不是直接相加DAU，而是分开验写入交付语义与跨日用户指标。本文没有执行Zerobus、原生sketch或业务效果测试，也不把Beta写成GA。

### Sources / 来源

- **[U1] [Fabric Warehouse APPROX_COUNT_DISTINCT](https://learn.microsoft.com/en-us/sql/t-sql/functions/approx-count-distinct-transact-sql?view=fabric)** — Official page fetched; explicitly applies to Fabric Warehouse/SQL analytics endpoint. Returns a finalized bigint estimate of unique non-null values, not an exposed mergeable sketch.; accessed 2026-12-24.
- **[U2] [Fabric Eventhouse/Kusto hll_merge](https://learn.microsoft.com/en-us/kusto/query/hll-merge-aggregation-function?view=microsoft-fabric)** — Official page fetched. Same accuracy is required for merging Kusto HLL states; binary representation may change. This is a different engine/path from Warehouse T-SQL.; accessed 2026-12-24.
- **[U3] [Databricks hll_sketch_agg](https://docs.databricks.com/aws/en/sql/language-manual/functions/hll_sketch_agg)** — Official page fetched. Produces a persistent binary sketch through Apache DataSketches. Do not equate it with the finalized approx_count_distinct result or other vendors' formats.; accessed 2026-12-24.
- **[U4] [Databricks hll_union_agg](https://docs.databricks.com/aws/en/sql/language-manual/functions/hll_union_agg)** — Official page fetched. Merges compatible native buffers; differing lgConfigK values are rejected by default unless explicitly allowed, in which case smaller configuration is used.; accessed 2026-12-24.
- **[U5] [Snowflake approximate cardinality functions](https://docs.snowflake.com/en/user-guide/querying-approximate-cardinality)** — Official page fetched. HLL_ACCUMULATE, HLL_COMBINE and HLL_ESTIMATE separate stored state, merging and final estimation. Average relative error is not a per-query deterministic guarantee.; accessed 2026-12-24.
- **[U6] [BigQuery HLL++ functions and sketches](https://docs.cloud.google.com/bigquery/docs/sketches)** — Official search excerpts verified. Sketches support re-aggregation; finalized approximate aggregates do not expose stored state in the same way. HLL++ values cannot be deleted from a sketch.; accessed 2026-12-24.
- **[U7] [BigQuery HLL_COUNT functions](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/hll_functions)** — Official search excerpts verified. INIT creates BYTES state; MERGE returns a count while MERGE_PARTIAL returns state. Merge requires the same underlying type and can downgrade precision.; accessed 2026-12-24.
- **[U8] [Amazon Redshift HyperLogLog sketches](https://docs.aws.amazon.com/redshift/latest/dg/hyperloglog-overview.html)** — Official page fetched. HLLSKETCH can be stored and combined; sparse/dense export representations differ. This is Redshift's contract, not every AWS lakehouse engine.; accessed 2026-12-24.
- **[U9] [Databricks December2026 product releases](https://docs.databricks.com/aws/en/release-notes/product/2026/december)** — Official page fetched. Dec23 Zerobus persistent streams Beta; Dec22 AI Functions Async API GA. Staged rollout and feature scope remain separate from business-metric correctness.; accessed 2026-12-24.

> SaaS运营指标与原生聚合合同参考设计；合成非个人ID，AI辅助整理，需产品/数据/隐私负责人审核。不是模型benchmark、真实MAU或计费认证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
