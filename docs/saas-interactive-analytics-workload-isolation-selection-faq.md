# SaaS经营分析Serving选型 FAQ：看板、自由问数与批处理分池，RT标签不是端到端SLO

> [English](saas-interactive-analytics-workload-isolation-selection-faq.en.md) · [H5](enterprise-data-ai-20261221/saas-interactive-analytics-workload-isolation/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261221/saas-interactive-analytics-workload-isolation/cards.zh-CN.html)
> 合成多租户分析服务与预算；无云压测、SQL运行、warehouse/pool创建、driver升级、加速开关或队列配置变更。 Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric**：custom SQL pools可分应用/statement workload，但两个SELECT应用不会因默认读写分池自动隔离；GPU query acceleration为limited Preview，语义/region/eligibility须核验。[Q1][Q2]
- **Databricks**：Lakehouse//RT12-16 PublicPreview适合选择性read，高并发scale-out与单query size不同；API/driver协议、query guardrails与metadata freshness影响完整应用路径。[Q3][Q9]
- **Snowflake**：interactive warehouse可查多种table，不应沿旧资料说只能interactive table或Hybrid完全不支持。预热、最短运行/auto-suspend与fallback重跑进入SLO/TCO。[Q4]
- **BigQuery**：BI Engine是memory acceleration，可能部分/全部回标准slots，不等于query-result cache或reservation并发隔离；RLS等路径影响eligibility。[Q5][Q6]
- **AWS**：provisioned Auto WLM priority与Serverless queue-based QMR不同。Serverless当前确有query queues，但不支持priority等旧参数，不能说“没有queue”或直接拷贝provisioned配置。[Q7][Q8]
- **共同门禁**：按同tenant/权限/语义/水位/query mix/冷暖cache与峰值并发，测含queue、reject、timeout、fallback的客户端完整结果；不以快查询子集或产品名承诺业务实时。

## 🎯 客户与架构师 Q&A

### Q1: 为什么同一SaaS经营系统要分三类负载？

固定看板通常是重复且可预聚合的选择性读取，自由AI问数可能生成大范围join/scan，批处理还会改写数据或集中消耗资源。先给三者分别定义freshness、结果大小、允许query形态、队列/失败行为与预算，再决定共享pool加限流或独立serving。Compute隔离不取代tenant RLS/ACL，也不保证source→Gold已足够新。

### Q2: Fabric分池和GPU加速能否直接解决所有noisy neighbor？

默认SELECT/nonSELECT只能分读写；BI与自由问数同为SELECT时需合适application分类。一个workspace仅一类classifier，regex重叠没有priority保证，应观察真实program/pool归属。Maximum resource percentage不是业务SLO或用户授权。Query acceleration当前limited Preview，受region、query与字符串/collation等eligibility限制；不为了加速把中文字段/排序语义改错，切换开关还可能取消运行query。[Q1][Q2]

### Q3: Lakehouse//RT为什么不是把原SQL warehouse切个名字？

它是新warehouse类型，不能直接把existing类型原地upgrade/downgrade。Query size管单query compute与运行时minimum，autoscaling管服务并发，并非越大单query size就越适合并发。只支持相应read/table/SQL范围，有guardrail可直接error；需要Statement Execution路径，强制Thrift会失败，driver/auth路径也影响性能。最近cached table metadata使一般读可能落后latest commit，不能由RT名称推出事务实时性。[Q3]

### Q4: Snowflake interactive是否必须先复制成特殊表？

不必泛化。当前guide支持直接查standard/dynamic/Iceberg等，Hybrid只有compatibility用途且不推荐作为该负载主表；interactive table另有特性/refresh取舍。Warehouse暂停/恢复会重新预热，最小auto-suspend与billing period不是标准仓库的直觉值；短查询超时可透明重跑到已配置fallback warehouse，需权限且有额外compute。客户端时延/成本应包含fallback，不只统计interactive快结果。[Q4]

### Q5: BigQuery BI Engine与AWS queues各解决什么？

BQ BI Engine按project/region分配memory、选择preferred tables并加速可支持阶段，不支持的部分回标准slots；如RLS不支持加速，不能为跑分移除权限。Reservation的maximum concurrency target是并发上界，增加不保证实际同时跑更多query；on-demand不能自设该target。AWS provisioned Auto WLM可定义优先级，Serverless queue以role/query-group匹配QMR，但没有同样priority/手工内存并发key；启用Serverless queues是永久变更，需先审批。[Q5][Q6][Q7][Q8]

### Q6: 什么样的性能比较才对客户决策有用？

从客户端发起到获准结果，分source/Gold水位、connect/auth、queue、执行、cache、fallback、model与交付阶段。固定同query ID cohort、参数/tenant分布、表/权限、冷暖与峰值，不让一个引擎只跑简单query而另一个跑全部。成功延迟与error/reject/timeout/fallback/结果正确率分别报告；不能删掉慢失败或回退记录后叫全业务更快。本轮没有执行这类云benchmark。

### Q7: 专用serving何时值得付额外固定费用？

稳定高并发、关键看板被自由问数干扰时，先验证专用路径支持业务SQL/权限/driver且满足cold/warm与freshness，再测native用量/最低运行费/预热/refresh/fallback/存储/ops。合成A共享池协调与B专用interactive治理在800千次同scope查询/月相交仅为预算假设，不是原生每query价格或latency拐点。低频/大量wide queries/未通过Preview评审的客户不因该交点就迁移。

## 🧭 架构、决策树与时序

OLTP湖仓水位与各consumer的资源调度分别治理；模板化看板、自由AI问数和批处理按可验证的完整SLO与权限选择共享或专用serving。

```mermaid
flowchart TD
 A[SaaS经营分析] --> B[同tenant/权限/语义/水位]
 B --> C{负载形态?}
 C -->|固定选择性看板| D[评审专用interactive/cache路径]
 C -->|自由wide AI query| Q[标准分析compute+边界/队列]
 C -->|批处理/写| W[独立pipeline/compute窗口]
 D --> V[Feature/region/driver/rights兼容]
 Q --> V
 W --> V
 V --> P[Cold-warm/queue/reject/fallback完整PoC]
 P --> F[原生meter+最低费+预热+恢复成本]
 F --> O[Owner批准共享或隔离]
```

```mermaid
flowchart LR
 S[OLTP/events] --> G[Governed Gold/watermarks]
 U[Trusted tenant identity] --> A[Query class/admission]
 A --> D[Dashboard selective path]
 A --> Q[Ad-hoc AI standard path]
 A --> B[Batch/data engineering]
 G --> D
 G --> Q
 G --> B
 D --> F[Approved fallback if configured]
 D --> E[Complete result/query evidence]
 Q --> E
 B --> E
 F --> E
 E --> O[Correctness/freshness/client SLO]
 E --> C[Native meters/warm/refresh/fallback costs]
 P[Row-column rights] --> G
```

```mermaid
sequenceDiagram
 participant U as Tenant client
 participant A as Admission/classifier
 participant W as Serving compute
 participant F as Approved fallback
 participant E as Evidence
 U->>A: Identity/query/parameters/deadline
 A->>W: Approved class and supported driver
 W-->>E: Queue/cache/run/reject status
 W->>F: Only configured authorized fallback
 F-->>E: Actual rerun/usage/status
 W-->>U: Authorized result or explicit failure
 E->>E: Include full client path and source watermark
 Note over W,E: Fast finished subset isn't the complete workload
```

![多租户经营Serving：三类负载、完整SLO与回退证据](enterprise-data-ai-20261221/saas-interactive-analytics-workload-isolation/architecture.zh-CN.svg)

**资源分类不是tenant授权，低执行latency不是源数据实时；回退、排队和失败不能从端到端结果分母中消失。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用业务 | Serving边界 | 工程运维责任 | TCO/PoC |
| --- | --- | --- | --- | --- |
| Fabric [Q1][Q2] | 共享BI与独立问数 | Classifier/pool资源上界；GPU limitedPreview | 真实分类/语义/region/加速证据 | Capacity/OD/预聚合/队列 |
| Databricks [Q3][Q9] | 选择性高并发应用read | RT PublicPreview/协议/guardrail/metadata | Query size/scale-out/driver/OAuth/rights | 运行minimum/scale/拒绝/重算 |
| Snowflake [Q4] | 重复selective serving | 多table类型/预热/timeout fallback | Table/workload适配/双方权限/实际回退 | 热运行/预热/refresh/fallback |
| BigQuery [Q5][Q6] | BQ/BI看板 | Memory acceleration与slots/queues不同 | RLS/eligibility/preferred tables/并发target | BI memory/slots/回退/refresh |
| AWS [Q7][Q8] | Redshift多类负载 | Provisioned priority≠Serverless QMR queues | Role/query-group/engine/变更审批/monitor | 运行/scale/queue/abort/ops |

不比较厂商未经复现的sub-second/QPS口号；以同语义、权限、driver和完整成功/失败/回退结果比较。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A共享分析池协调与B专用interactive服务治理，volume千次同scope查询/月，固定query mix/rights/freshness与SLO目标。Native运行费、memory、最低费、预热与fallback实际meter另行quote/测量。

`A = 6000 + volume × 26; B = 22000 + volume × 6`

| 千同scope查询/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 8,600 | 22,600 |
| 800 | 26,800 | 26,800 |
| 4,000 | 110,000 | 46,000 |

合成Serving协调交点: **800** thousand matched serving queries/month. 800千次是预算交点，不是QPS/latency/最低费或支持性已经验证；不适配的query不能按便宜自动路由。

同tenant/query cohort/表/参数/权限/水位/driver与冷暖峰值；记录queue、reject、timeout、fallback、结果和完整native费用，不删掉失败分母。


## 🛠️ 售前与生产落地 Checklist

- [ ] 区分看板、自由问数与batch的完整SLO
- [ ] Classifier标签只做QoS，不代替tenant授权
- [ ] 核验实际region/Preview/SQL/table/driver兼容
- [ ] 不要为加速删除RLS或改变业务字符串语义
- [ ] 单query资源与并发scale-out分别定容
- [ ] 冷暖/queue/error/fallback都进入客户端结果
- [ ] 预热/最低费/refresh/回退/存储进TCO
- [ ] Owner审批资源/队列变更，保留回滚与真实证据

### 每日能力突破雷达（已核验与未核验分开）

近期核验：Lakehouse//RT12-16 PublicPreview，当前driver/Statement API与freshness规则明确；Snowflake原文已支持多种table和Hybrid兼容，不能沿旧unsupported摘要；Redshift Serverless当前有QMR queues但无provisioned priorities。Fabric GPU路径仍limitedPreview。未声称本日launch或实际性能胜出。[Q2][Q3][Q4][Q8][Q9]

### Sources / 来源

- **[Q1] [Fabric custom SQL pools](https://learn.microsoft.com/en-us/fabric/data-warehouse/custom-sql-pools)** — Workspace resource classification by statement/application/regex; only one classifier type, overlapping regex selection isn't priority. QoS isn't authorization.; accessed 2026-12-22.
- **[Q2] [Fabric query acceleration](https://learn.microsoft.com/en-us/fabric/data-warehouse/query-acceleration)** — Limited Preview, regions/eligibility and active-query cancellation on toggle; don't change business string/collation semantics solely for acceleration.; accessed 2026-12-22.
- **[Q3] [Databricks Lakehouse Real-Time](https://learn.microsoft.com/en-us/azure/databricks/compute/sql-warehouse/real-time)** — Public Preview selective reads, query-size/autoscaling distinction, protocol/driver constraints, guardrail errors, metadata freshness and actual query evidence.; accessed 2026-12-22.
- **[Q4] [Snowflake interactive analytics](https://docs.snowflake.com/en/user-guide/interactive)** — Current standard/dynamic/interactive/Iceberg support plus compatibility-only hybrid path differs from older snippets. Warm-up/minimums and transparent fallback count toward workload outcomes/cost.; accessed 2026-12-22.
- **[Q5] [BigQuery BI Engine](https://docs.cloud.google.com/bigquery/docs/bi-engine-intro)** — Memory acceleration/preferred tables, feature/RLS exclusions and standard-slot fallback. Not a universal query-result cache or concurrency reservation.; accessed 2026-12-22.
- **[Q6] [BigQuery query queues](https://docs.cloud.google.com/bigquery/docs/query-queues)** — Reservation/on-demand dynamic concurrency, reservation maximum target and queue timeout differ; higher target doesn't guarantee more actual concurrent execution.; accessed 2026-12-22.
- **[Q7] [Redshift automatic-WLM priorities](https://docs.aws.amazon.com/redshift/latest/dg/query-priority.html)** — Provisioned queue/query priority semantics; not automatically transferable to Serverless.; accessed 2026-12-22.
- **[Q8] [Redshift Serverless query queues](https://docs.aws.amazon.com/redshift/latest/mgmt/serverless-workgroup-query-queues.html)** — Current Serverless queues have role/query-group monitoring rules, but not provisioned priority/concurrency/memory keys. Enabling queues is a permanent change.; accessed 2026-12-22.
- **[Q9] [Databricks December releases](https://learn.microsoft.com/en-us/azure/databricks/release-notes/product/2026/december)** — Dec16 Lakehouse RT PublicPreview; associated lineage/UDF/driver features have their own scope and maturity.; accessed 2026-12-22.

> 企业多租户分析Serving设计与公开能力核验，预算合成；无云压测、query执行、资源/driver/队列或加速设置变更，不能据此签业务latency SLA。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
