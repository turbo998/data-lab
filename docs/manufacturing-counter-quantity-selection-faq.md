# 制造运营数据选型 FAQ：累计读数100到105，差5；105到2不应变成负产量或自动补2

> [English](manufacturing-counter-quantity-selection-faq.en.md) · [H5](enterprise-data-ai-20261223/manufacturing-counter-quantity/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261223/manufacturing-counter-quantity/cards.zh-CN.html)
> 公开官方窗口函数合同、手写合成计数器与合成预算。仅声明epoch下的两读数算术；没有真实设备、native SQL、物理产量认证、跨班分配、推断重置或设备控制。 Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先区别三种数据**：逐件业务事件、累计计数器、瞬时状态读数不是同一粒度；把每条累计值SUM成产量，或把负差截成0，都会改变业务含义。
- **选A：已有累计读数的受审区间差层**，适合同一计数器/定义、可靠累计轮次epoch和明确采样边界；保留原始读数、时间、sample ID与异常，不能让prev/LAG替代来源合同。[P1–P5]
- **选B：获准逐件事件/边界读数等更丰富来源**，适合需要逐件追溯、精确班次/工单归属或现有counter信息不足的场景；这可能需要来源团队配合，不是换一个SQL引擎就能恢复。
- **合成反例**：同声明epoch下100→105只得到区间差5；105→2若epoch改变或同epoch下降，完整跨区间量都保留未知，不取绝对值、不假设重置后读数就是完整区间产量。
- **区间差不等于班次产量**：11:58到12:02的差4不能只按12:02采样时刻全部放进下一班；需要边界/逐件证据或明确标注并获准的估计策略，本例不做分配。

## 🎯 客户与架构师 Q&A

### Q1: 为什么看板上的“产量”不能直接SUM设备上报值？

先由设备/业务负责人说明字段是本次完成件数、从某轮开始的累计件数，还是瞬时状态/速率。累计读数100和105不是205件；其差值只在同计数器定义、来源epoch和可信边界条件下有区间意义。阶段数据缺失、单位变更、换设备、归零和计数器回绕都需要额外证据。本研究不解析真实工业协议，也不提供设备操作步骤。

### Q2: prev/LAG已经能找上一个值，为什么还会算错？

它们找的是前序行，不是自动找“同设备、同计数器、同轮累计、恰好一分钟前”的可信样本。Kusto prev要求serialized row set，仍要组织正确业务顺序；SQL路径需要正确partition/order。[P1–P5] 首行没有基线时默认NULL有明确含义，把它改成0会把第一条105捏造成区间产量。还要让计数、时间、epoch来自同一个前序样本；不同列用不同NULL跳过规则可能拼出不相干的配对。[P3]

### Q3: 105降到2，可以根据负数自动认定设备重置吗？

不能仅凭下降区分重启归零、回绕、错序、口径变更或错误读数。即使来源声明新epoch，也可能缺少旧epoch尾段/新epoch起点，不能把2当成整个跨区间完成量。本例只有epoch相同且读数非下降才给出declared_interval_delta；其他情况返回显式状态，不做ABS、clamp0或补当前值。epoch本身也是需现场核验的来源声明，本地函数不会认证设备真实性。

### Q4: 两次读数一样，是否说明停机？IGNORE NULLS能补掉漏点吗？

相同值只使本例的声明差为0，不证明设备停机；来源可能未刷新、缓存或口径不同，需要原始采样/测量时间和健康证据。IGNORE NULLS会改变前序行选择，并不创造丢失的测量。[P3][P5] 若跨越更长时间，也必须带上对应起止时间，不能仍标成每分钟产量。对缺值、缺epoch、缺基线和重复/逆序样本分别展示，不能把未知统一成0。

### Q5: 如何把区间量交给班次看板、工单分析与Data Agent？

铜层保留原读数与来源合同；银层发布带起止时间、计数定义/epoch和lineage的受审区间候选；金层按批准班次/工单政策归属。跨班的区间没有逐件时刻就不能声称精确拆分。需要更细来源或单独批准且标注为estimated的分配方法，本例不实现。Data Agent可以解释“本段声明差4、班次归属待核”，不应把它改写成“下一班产量4”。任何设备动作走独立业务流程，本文不授权。

### Q6: 五平台怎么选，PoC和TCO要核什么？

优先在已有受治理遥测的引擎建立统一语义层，不因函数都叫LAG就认为迁移完成。Fabric Eventhouse、Databricks、Snowflake、BigQuery和Redshift分别核顺序、NULL、分组、类型和起始边界。[P1–P5] PoC用已核来源验证epoch、采样/测量时间、计数含义、下降/回绕、缺基线和跨班边界，再验native查询与真实端到端水位/P95。本例A=1200+4N、B=7800+N在2200个计数流相交，仅合成工程预算；B的逐件/边界来源改造、采集量、存储和运维另计，不是假定更便宜就能替代业务证据。

## 🧭 架构、决策树与时序

控制面定义计数器含义、单位、epoch与班次政策；铜层保留原始对齐样本；银层区分声明区间差与异常；金层必须另核班次/工单归属，运营Agent不具有设备控制权。

```mermaid
flowchart TD
 A[制造运营产量分析] --> B{输入是逐件事件还是累计读数?}
 B -->|逐件事件| C[按获准事件粒度与来源证据归属]
 B -->|累计读数| D{同计数器/定义/epoch及基线明确?}
 D -->|否| E[未知/冲突; 不补0/取绝对值]
 D -->|是且非下降| F[保留起止时间的区间候选]
 F --> G{跨班/工单边界?}
 G -->|是且缺明细| H[补边界证据或明确批准估计; 不称精确]
 G -->|否或证据足够| I[独立业务范围审核]
 C --> I
 H --> I
 I --> J[金层指标供BI/Agent; 控制另批]
```

```mermaid
flowchart LR
 D[Authorized cumulative telemetry] --> B[Bronze raw samples counts times and IDs]
 C[Control plane: counter definition unit epoch and business boundaries] --> S[Silver aligned sample pairs]
 B --> S
 S --> X[Missing baseline/epoch/reset/decrease/order queue]
 S --> Q[Declared same-epoch interval delta]
 E[Approved per-item or boundary source if required] --> R[Independent shift/work-order review]
 Q --> R
 X --> R
 R --> G[Gold approved quantity with scope and watermark]
 G --> A[Operational BI and data agent]
 A --> N[No automatic equipment action]
```

```mermaid
sequenceDiagram
 participant D as Telemetry source
 participant P as Preparation layer
 participant R as Operations data reviewer
 participant A as BI or data agent
 D->>P: Raw count, source epoch and aligned timestamps
 P->>P: Check same counter/version, baseline, order and epoch
 P-->>R: Declared interval delta or explicit unknown state
 R->>R: Verify source truth and shift/work-order allocation evidence
 R-->>A: Approved scoped metric or pending evidence
 Note over D,A: No actual equipment, native SQL or control operation is executed here
```

![累计遥测、区间候选与班次业务量分层](enterprise-data-ai-20261223/manufacturing-counter-quantity/architecture.zh-CN.svg)

**前序行、同epoch声明、非负差或刷新成功，都不单独认证物理产量、停机、精确跨班分配或设备控制许可。**

## 📊 平台与架构选型矩阵

| 平台读取路径 | 适用画像 | 前序/NULL/边界合同 | 工程与治理 | TCO/PoC待核 |
| --- | --- | --- | --- | --- |
| Fabric Eventhouse KQL [P1] | 已有实时遥测与运营BI | prev基于serialized row set，不自懂设备epoch | 组织正确设备/定义/时间配对与异常队列 | 容量/扫描/保留/源验证；无native PoC |
| Databricks SQL [P2] | Delta流批与制造数据工程 | lag按ORDER BY的行offset，非固定时间 | 保存同一前序样本的count/time/epoch | SQL/作业/排序/回放和来源治理 |
| Snowflake [P3] | Warehouse制造运营与Cortex | IGNORE/RESPECT NULLS改变选行，默认NULL | 列间前序记录需对齐；不把缺基线变0 | warehouse/刷新/重建/业务审核 |
| Google BigQuery [P4] | BigQuery遥测与分析应用 | LAG默认/offset是行和typed NULL合同 | 显式设备分组、顺序与区间边界 | 扫描/slots/排序/保留；搜索证据 |
| AWS Redshift + lakehouse [P5] | S3与Redshift制造分析组合 | LAG的NULL/partition/order与frame限制 | 按实际引擎核；不是通用AWS窗口SDK | 计算/源改造/保留/分配与审核 |

本矩阵比较已有遥测的分析路径，不给平台物理产量准确率打分。数学差值不替代设备语义，更多SQL算力不能恢复从未采集的逐件/边界证据。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：N为计数器语义流。A现有counter区间层预算1200+4N，B更丰富来源/共享事实编排预算7800+N。只是教学工程假设，不是云SKU或设备改造报价；真实采集量、来源改造、存储、保留、业务审核与控制系统集成未完整计价。

`A = 1200 + volume × 4; B = 7800 + volume × 1`

| 计数器语义流数量 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 1,600 | 7,900 |
| 2,200 | 10,000 | 10,000 |
| 8,000 | 33,200 | 15,800 |

合成工程预算交点: **2,200** counter-definition streams. 2200只令假设预算相等。缺少业务所需证据时必须补源/明确估计，不因成本选择伪造精确班次产量。

production-counter.cjs只查手写两样本的身份/版本、基线、声明epoch与顺序，使用精确整数字符串求非负差。无实际设备/协议、native SQL、reset推断或班次分配；telemetry_truth_verified/shift_allocation_verified/control_action_authorized均为false。


## 🛠️ 售前与生产落地 Checklist

- [ ] 确认字段是逐件、累计还是瞬时量，并定义单位
- [ ] 保留device/counter/版本/epoch/sample ID与原始时间
- [ ] 区分测量时间、采集时间、查询水位
- [ ] 前序count/time/epoch必须来自同一可信配对
- [ ] 缺基线/读数/epoch、重复/逆序和下降分别挂起
- [ ] 不把负差ABS/clamp0或把第一条读数当区间量
- [ ] 区间跨班/工单时补边界/逐件证据，估计须标识
- [ ] 原生逐案PoC与源合同/真实P95独立验收
- [ ] 运营解释不自动变成停机诊断、控制或设备动作

### 每日能力突破雷达（已核验与未核验分开）

当班已核12月23日Zerobus persistent streams Beta及其限定交付语义，但该能力不定义设备累计轮次、重置或物理完成量。[P6] 本轮重新核五家前序行/NULL/顺序合同，未发现可确认的当天新增counter业务语义功能，不把文档访问日包装成突破。

### Sources / 来源

- **[P1] [Fabric Kusto prev](https://learn.microsoft.com/en-us/kusto/query/prev-function?view=microsoft-fabric)** — Official page fetched; explicitly applies to Fabric. Reads an offset row in a serialized row set, default offset1/default valueNULL. It does not certify counter semantics or business quantity.; accessed 2026-12-24.
- **[P2] [Databricks lag](https://docs.databricks.com/aws/en/sql/language-manual/functions/lag)** — Official search excerpts verified. ORDER BY is required, offset counts rows, and out-of-range default isNULL unless specified. Not a fixed-time or reset-aware production measure.; accessed 2026-12-24.
- **[P3] [Snowflake LAG](https://docs.snowflake.com/en/sql-reference/functions/lag)** — Official page fetched. Partition/order and IGNORE/RESPECT NULLS affect previous-row choice; default isNULL. Per-column NULL skipping can select different preceding rows.; accessed 2026-12-24.
- **[P4] [BigQuery navigation functions](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/navigation_functions)** — Official search excerpts verified. LAG returns preceding-row values; absent offset rows use typed default/NULL. Native query execution is not claimed.; accessed 2026-12-24.
- **[P5] [Amazon Redshift LAG](https://docs.aws.amazon.com/redshift/latest/dg/r_WF_LAG.html)** — Official page fetched. Offset is rows, partition/order are explicit, NULL policies differ; OVER cannot contain a window-frame specification. This is Redshift, not every AWS engine.; accessed 2026-12-24.
- **[P6] [Databricks December2026 releases](https://docs.databricks.com/aws/en/release-notes/product/2026/december)** — Official page fetched earlier this shift. Dec23 Zerobus persistent streams Beta is a delivery contract, not device reset/quantity interpretation or a physical-production receipt.; accessed 2026-12-24.

> 主流制造运营数据语义参考设计；合成计数器，AI辅助整理，需来源/制造业务/数据负责人审核。不是物理产量认证、设备诊断或控制授权。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
