# SaaS 嵌入式分析选型 FAQ：客户数据互不可见，为什么仍会被别人的大查询拖慢？

> [English](saas-embedded-analytics-workload-isolation-selection-faq.en.md) · [H5](enterprise-data-ai-20261222/saas-embedded-analytics-workload-isolation/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261222/saas-embedded-analytics-workload-isolation/cards.zh-CN.html)
> 多租户分析架构与合成预算；不创建token、改RLS/角色/容量/warehouse/reservation/WLM，不运行客户流量或P95测试。 Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **数据隔离、计算隔离、成本归属是三条轴**：RLS/workspace限制谁看什么；capacity/warehouse/reservation/WLM处理谁用多少算力；标签/账单分摊又不是权限。[P1–P7]
- **选A共享治理池**：租户负载可控且获准SLO能验证，应用做可信路由/准入与预算；选B分层独立计算池**：关键租户需要更可控资源边界并接受额外成本，数据权限仍要保留。
- **workspace-per-tenant不自动等于capacity-per-tenant**；更多cluster也不自动加快一条坏查询，更不承诺每客户P95。[P1][P3][P4]
- **排队与拒绝是显式状态**：不能把capacity rejected、timeout或未取全包装成空数据/金额0；无界重试只会放大负载和账单。
- **五平台的“最大值/自动扩容”不是统一硬SLA**：baseline、autoscale、idle借用、admission cap与query timeout各有作用域，须按部署模式核。
- **本合成模型没有非负价格交点**：共享A=4000+30N，分层隔离B=7000+60N，N≥0时B始终更贵。隔离选择要用SLO/恢复/治理证据解释，不能编一个规模省钱拐点。

## 🎯 客户与架构师 Q&A

### Q1: 已经做了RLS，为什么还会有noisy neighbor？

RLS限制数据行，不给每个租户预留独立CPU、内存或查询队列。分workspace/semantic model可以隔离对象和配置，但多个workspace仍可能共享capacity；同一warehouse/reservation也可能承接多类客户负载。[P1][P2][P4][P5] 因而数据互不可见和算力互不争抢不是同一个验收。SaaS要分别设计租户身份/数据scope、计算池、请求准入、故障范围和成本owner，不能在售前只画一个“Tenant A/Tenant B”框就宣布全部隔离。

### Q2: 什么时候共享池足够，什么时候给关键租户分层隔离？

先批准每类租户业务范围、峰值/查询复杂度、排队预算、恢复/维护与SLO；用获准流量验证共享池能否满足。共享加可信准入/轻重负载分流通常便于利用资源；高优先级或受治理边界要求的租户可分配独立/分层池。两种都须保持同样的数据权限和指标口径。隔离池也可能冷启动、打满本身上限或依赖共享源/模型服务，不能据此承诺永远不排队，更不能为性能改用跨租户缓存或更高权限公共身份。

### Q3: Fabric容量的interactive，等于用户在页面点了按钮吗？

不一定。容量按实际operation分类与调用链处理，Warehouse/SQL endpoint多数操作按background报告，某些模型/报表等操作有例外。[P1][P7] Smoothing是消耗评估机制，不等于应用响应时间或每租户资源预约；capacity可delay/reject新请求，在途与新请求又不同。启用的on-demand类别在共享provisioned限制外单独计费，不能把所有工作负载都套同一曲线。[P1] 用Capacity Metrics和实际请求链定位消费capacity/operation，不凭“每客户一个workspace”推导计算隔离。这里不暂停容量或更改计费配置。

### Q4: Databricks多cluster和Snowflake multi-cluster能解决所有慢吗？

先分队列等待、单查询执行与下游/模型耗时。Databricks serverless IWM按资源调度/排队/扩容，classic/pro又有各自设置；spilling/重查询与并发拥堵不一定同一种扩容方案。改warehouse-level timeout还可能触发重启，需获准变更窗口。[P3] Snowflake multi-cluster主要扩并发，不是单条慢SQL的万能加速；查询形状/warehouse size与实际QAS另看。当前文档还说新建multi-cluster可默认启QAS，已有单cluster改multi不自动同样改变，TCO应核实际配置而非只算cluster数。[P4] 这些不是本项目已测性能结论。

### Q5: BQ reservation或Redshift queue里的max，就是每租户硬上限吗？

不能只看名字。BQ默认按project/folder/org assignment用region内reservation，也支持获授权的runtime override；不要求为每租户机械建一个project。Baseline、autoscaling与借来的idle容量不同，依赖别人闲置的性能不应当稳定承诺；project maximum slots是近似cap，concurrency cap主要在admission生效，不取消正在跑的查询。[P5] Redshift provisioned Auto WLM按工作量管理内存/并发，可用roles/groups/query labels路由优先级；标签不是数据权限，也不直接保证每租户P95。[P6] 应由可信网关按获准租户/套餐映射池与标签，不让调用者随意选择高优先级。

### Q6: 应用网关、缓存和失败返回还要做什么？

把租户/角色/政策版本映射到获准data scope与compute pool，分别限制并发、排队、时间/费用与重试预算；未知映射显式拒绝，不落到更宽权限默认池。缓存键包含受众/参数/指标与数据水位等必要合同，不因隔离compute就复用跨租户结果。记录request/query ID、排队/执行/取全/推理等阶段与实际端到端耗时；不能把各阶段P95相加当全链路P95。Busy/rejected/cancelled/timeout/partial与业务无数据分别返回，不能成功形状回退为0；取消/重试需按原生API与幂等业务合同验证。本轮不实现生产网关或压测。

### Q7: 为什么不展示“客户到多少就隔离更省钱”的统一拐点？

本合成固定范围下A=4000+30N、B=7000+60N，N为同负载/SLO/保护与恢复合同的活跃租户，B固定项和边际项均更高，所以无非负交点。N=100时A=7000、B=13000，仅是假设预算，不是SKU报价。若共享达不到必需SLO则不合格，不能靠便宜入选；若隔离的业务收益未测也不凭空填收入或风险减少。完整TCO计双端许可/计算/存储、保留/刷新、AI、队列/网关、HA/恢复、监控/分摊与值班。未来真实报价/闲置/客户组合改变可重算，但不能为了“有拐点”制造交叉坐标。

## 🧭 架构、决策树与时序

可信网关分别处理身份/data scope、准入/compute routing与计费标签；共享或分层计算池之后仍验证数据权限、结果完整性与故障行为。

```mermaid
flowchart TD
 A[SaaS嵌入式分析与问数] --> B[批准租户数据/套餐/SLO/恢复合同]
 B --> C[分身份/data scope、compute、cost三轴]
 C --> D{共享池在获准峰值可满足?}
 D -->|是| E[共享治理池加可信准入]
 D -->|否/关键边界要求| F[分层独立池与必要baseline]
 E --> G[验每类租户允许/拒绝/队列/执行/失败]
 F --> G
 G --> H{数据与SLO硬门槛通过?}
 H -->|否| I[显式不合格/受限; 不扩大权限]
 H -->|是| J[比较完整TCO与业务价值]
 J --> K[监控实际pool归属/水位/账单]
```

```mermaid
flowchart LR
 U[Tenant request and authenticated identity] --> G[Trusted SaaS gateway]
 G --> D[Approved data/role/policy scope]
 G --> A[Admission queue timeout retry and cost budget]
 A --> S[Shared governed compute pool]
 A --> T[Tier-isolated compute pools]
 D --> S
 D --> T
 S --> R[Result coverage and scoped cache]
 T --> R
 R --> O[Bounded embedded BI/agent response]
 S --> M[Queue execution and chargeback telemetry]
 T --> M
 M --> V[Per-tier observed SLO and cost review]
```

```mermaid
sequenceDiagram
 participant U as Tenant user
 participant G as Trusted gateway
 participant P as Qualified compute pool
 participant R as Result gate
 U->>G: Analytical request with authenticated identity
 G->>G: Resolve approved scope tier pool and budget
 alt Admission unavailable or mapping invalid
 G-->>U: Explicit queued/rejected/unavailable status
 else Qualified admission
 G->>P: Scoped query with approved workload routing
 P-->>R: Execution state and result coverage
 R->>R: Check policy revision watermark and complete output
 R-->>U: Qualified result or explicit failure/partial state
 end
 Note over G,P: Workload labels and separate pools never replace data authorization
 Note over U,R: No tokens, roles, compute settings or tenant traffic changed
```

![多租户分析：数据、计算与账单不是同一道边界](enterprise-data-ai-20261222/saas-embedded-analytics-workload-isolation/architecture.zh-CN.svg)

**数据隔离不是计算预约；query tag不是授权；autoscale上限不是每租户SLA；排队/拒绝不等于金额零。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用画像 | 计算/排队合同 | 数据与路由边界 | TCO/PoC重点 |
| --- | --- | --- | --- | --- |
| Fabric/Embedded [P1][P2][P7] | Power BI/Fabric SaaS嵌入与问数 | capacity/operation链、smoothing/throttling；on-demand另算 | RLS/OLS/workspace/嵌入身份与capacity独立核 | 许可/容量/overage或on-demand/准入/恢复；不承诺免排队 |
| Databricks SQL [P3] | UC/SQL产品与动态查询负载 | serverless IWM与classic/pro不同；单条spill和并发分诊 | warehouse路由不替代caller/UC行列权限 | warehouse/cluster/队列/AI/网关；timeout变更/冷暖需验 |
| Snowflake [P4] | SQL多租户分析与仓间分流 | multi-cluster扩并发，size/查询形状/QAS另核 | warehouse不是tenant数据权限或独立应用SLO | cluster活跃时段/自动QAS/缓存/查询/值班全计 |
| BigQuery [P5] | region内reservation与获准项目/运行路由 | baseline/autoscale/idle、assignment/project caps不同 | runtime override须授权；project slot cap近似，scope另验 | baseline/扩容/idle依赖/AI/准入；借闲置不当稳定承诺 |
| Redshift Auto WLM [P6] | provisioned集群中的SQL SaaS负载 | 动态并发/内存、priority/eligible scaling与监控规则 | role/group/query label路由非数据隔离；其他模式另核 | cluster/scaling/队列/网关/恢复；无每租户原生P95证明 |

分别比较data、compute与chargeback；不把capacity/warehouse/reservation/queue或其最大值当可互换权限与SLA单位。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月；N同scope活跃租户，固定查询/AI组合、峰值/SLO、权限/水位/恢复。A共享治理池，B分层隔离。此固定假设B始终更贵，无非负交点；实际报价可不同。

`A = 4000 + volume × 30; B = 7000 + volume × 60`

| 合格同scope活跃租户/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 4,300 | 7,600 |
| 100 | 7,000 | 13,000 |
| 500 | 19,000 | 37,000 |

合成预算无非负交点: **无非负交点** matched active SaaS tenants/month. A=4000+30N、B=7000+60N，N≥0时B>A。隔离理由要用获准SLO/风险/业务证据，不伪造价格交点。

未创建embed token、改role/RLS、capacity/warehouse/reservation/WLM或运行客户流量；无P95、隔离率、队列长度、原生扩容或真实费用实测。


## 🛠️ 售前与生产落地 Checklist

- [ ] 把data/compute/cost三轴和owner分开
- [ ] 租户scope/有效身份/缓存受众不可因路由变宽
- [ ] 按实际operation/warehouse/reservation/WLM模式核队列
- [ ] 可信准入限制并发/队列/时间/重试与预算
- [ ] 区分单条慢SQL、并发拥堵、取全与模型耗时
- [ ] busy/rejected/timeout/partial不当成功空值或0
- [ ] 同租户套餐/峰值下验允许/拒绝与实际端到端SLO
- [ ] 完整TCO不强造交点，原生默认配置与附加计费另核

### 每日能力突破雷达（已核验与未核验分开）

当前Fabric文档明确enabled on-demand类别在provisioned限制外单独计费；BigQuery文档有获授权runtime reservation override和近似project slot caps，不只是静态按project分配。[P1][P5] Snowflake当前说明新建multi-cluster默认QAS与把已有warehouse改multi的行为不同，需查实际配置而非只算cluster数。[P4] 以上未由本轮扩容或压测复现。

### Sources / 来源

- **[P1] [Fabric capacity throttling and smoothing](https://learn.microsoft.com/en-us/fabric/enterprise/throttling)** — Throttling is capacity-scoped with delay/rejection states, carryforward and operation chains. On-demand categories operate outside the provisioned limit and bill separately. No native timing/performance figures are adopted as our measurements.; accessed 2026-12-23.
- **[P2] [Power BI embedded data-security choices](https://learn.microsoft.com/en-us/power-bi/developer/embedded/embedded-row-level-security)** — RLS/OLS and workspace isolation are data-access patterns. App-owns-data embed identity differs from simply assigning service roles; none establishes separate compute capacity by itself.; accessed 2026-12-23.
- **[P3] [Databricks SQL warehouse scheduling](https://docs.databricks.com/aws/en/compute/sql-warehouse/warehouse-behavior)** — Serverless IWM, queuing and classic/pro cluster settings differ. Query complexity/spilling and concurrency need different remedies. Warehouse timeout updates can restart the warehouse.; accessed 2026-12-23.
- **[P4] [Snowflake multi-cluster warehouses](https://docs.snowflake.com/en/user-guide/warehouses-multicluster)** — More clusters target concurrency, not automatically a slow individual query. New multi-cluster creation can enable Query Acceleration by default, unlike converting an existing warehouse; inspect actual settings/costs.; accessed 2026-12-23.
- **[P5] [BigQuery reservations and project caps](https://docs.cloud.google.com/bigquery/docs/reservations-workload-management)** — Regional baseline/autoscaling/idle sharing, default assignments and authorized runtime overrides differ. Project max slots is approximate; concurrency caps affect admission, not cancellation of running work.; accessed 2026-12-23.
- **[P6] [Redshift automatic WLM](https://docs.aws.amazon.com/redshift/latest/dg/automatic-wlm.html)** — Provisioned-cluster WLM manages concurrency/memory and queue priorities/groups/roles, with eligible concurrency scaling. Query group labels are workload routing, not data-access permissions or guaranteed tenant latency.; accessed 2026-12-23.
- **[P7] [Fabric warehouse-specific throttling](https://learn.microsoft.com/en-us/fabric/data-warehouse/compute-capacity-smoothing-throttling)** — Warehouse/SQL endpoint operation categories differ from a user's intuitive interactive action; most are background, with specific exceptions. In-flight operations and newly admitted requests behave differently.; accessed 2026-12-23.

> SaaS多租户嵌入式分析的资源/权限/成本架构；无身份配置、隔离测试、客户流量、模型benchmark或服务级别认证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
