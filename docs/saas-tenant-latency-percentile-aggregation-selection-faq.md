# SaaS租户体验看板选型 FAQ：平均各租户P95，为什么不等于全部请求的P95？

> [English](saas-tenant-latency-percentile-aggregation-selection-faq.en.md) · [H5](enterprise-data-ai-20261223/saas-tenant-latency-percentile-aggregation/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261223/saas-tenant-latency-percentile-aggregation/cards.zh-CN.html)
> 合成请求分布与架构预算；无客户遥测、云查询、模型测试或服务SLA认定。不实现sketch、分位数研究算法或生产监控系统。 Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先写清指标的总体**：全部请求P95、平均租户P95、多少租户达到目标，是三个不同业务问题；不能都标成“平台P95”。
- **合成反例**：租户A的1次请求10000ms，租户B的99次请求各100ms；本例合并P95为100ms，平均租户P95为5050ms，按请求数加权两个P95也只得199ms，不是合并P95。
- **选A保留合格原始请求再算**：适合可接受的保留/扫描范围与精确回放需求。**选B使用选定引擎支持的分布聚合路径**：适合大规模看板，但要核方法、误差、版本、scope与保留；标量P95不能直接合并。
- **五平台函数不等价**：Fabric KQL为nearest-rank估计，Databricks/Snowflake有continuous interpolation，BigQuery区分连续分位数与近似boundaries，Athena engine3近似输出可随版本变化。[P1–P6]
- **P95达标不自动说明每个租户都满意**：大租户请求量可主导请求总体，低流量关键租户另看样本量和分组；timeout/缺失遥测也不能默默补零。

## 🎯 客户与架构师 Q&A

### Q1: 客户要一张“所有SaaS客户体验”的卡片，为什么要先反问分母？

如果问一次随机请求有多慢，就对合格请求总体算P95；如果问典型租户的尾部体验，就保留逐租户指标并明确如何汇总；如果问合同目标，就按各租户适用scope、窗口和样本量评审。平均租户P95可以是合法产品指标，但不能改名为全请求P95。没有方法/分母的单一红绿灯，很容易让业务团队误以为每位客户都达标。这里不认定真实SLA或补偿。

### Q2: 100ms、5050ms、199ms的反例如何产生，是否是云性能排名？

不是。手写合成集合有100条请求：A仅1条10000ms，B有99条100ms；两租户各自P95为10000与100。平均两标量得5050，按1/99请求数加权得199；合并原请求按nearest-rank P95为100，连续插值在这份集合也为100。已用本地标准排序/统计运算核对，未调用任何云或模型。它只说明分位数标量不携带完整分布，不能把平均或加权P95冒充合并P95；不能据此比较A/B租户或供应商真实速度。

### Q3: 只有逐小时P95和count，还能还原整天精确P95吗？

通常不能。小时标量丢掉了每小时内部值分布；增加count也没有补回这些信息。需要获准原始请求，或保留选定引擎/版本支持的分布聚合状态及其scope合同，按原生文档合并后再取分位数。本文不设计/实现任何sketch，也不声称不同厂商的状态二进制、精度或合并API可互通。如果只剩P95/count，就如实显示“逐小时P95”，不要虚构一个精确全天P95；按业务需要补采/调整保留。

### Q4: Fabric、Databricks、Snowflake的P95为什么不能只替换函数名？

Fabric KQL percentile/percentiles计算nearest-rank的估计，percentile参数使用95这种0–100范围，误差位置和数值幅度是两件事；不能把某个rank误差解释为毫秒也仅差同百分比。[P1] Databricks percentile_cont使用0–1参数和连续插值，percentile_approx是另一近似合同。[P2][P3] Snowflake PERCENTILE_CONT同样按连续分布插值、忽略NULL；只有一条输入时仍会返回那条值，并不证明样本充分。[P4] 类型、排序、空值、distinct、窗口与runtime都要按函数核，不能把95直接抄到要求0.95的接口。

### Q5: BigQuery和Athena有哪些需要架构师额外记录的边界？

BigQuery官方catalog把PERCENTILE_CONT列为线性插值，把APPROX_QUANTILES列为近似边界；本轮只核官方索引，未把未取得的详细NULL/类型规则当已验。[P5] Athena这里固定engine3，官方说明approx_percentile近似结果可与旧版本不同，并警告关键应用不能依赖该近似函数。[P6] 不因一次升级后的P95变化就宣称服务变快/变慢。把engine/方法/参数版本纳入看板元数据，比较相同合格总体；近似方法、SLO判断和客户合同要由合适负责人批准。

### Q6: 采样、超时、重复和租户权限如何影响这张看板？

先定义观测单位是逻辑业务请求、每次重试attempt还是trace span；不要把一个用户动作的多个span都当独立请求。按实际记录保留duration/状态，timeout与未完成/缺失单独统计，不随意补0或编造最终时长。采样比例、漏报、租户范围、窗口边界、服务版本与过滤变化都可能改变总体。跨租户平台视图只授予合格人员，客户嵌入式看板仍按其允许范围查询；一个全局聚合值不授权下钻其他租户原始请求。

### Q7: TCO与落地怎样选，而不是为了省扫描只保存P95？

先满足实际可复现性、保留、授权与SLO评审。请求量可控时保留必要原始样本和结果血缘；长期大规模看板可评估原生分布聚合，但保存方法/版本/scope、必要验证样本和异常计数。下面A=2500+400N、B=9700+100N，N百万合格请求/月，在24百万相交，只是合成工程预算，不是vendor价、吞吐拐点或近似正确率。纳摄取/采样、原始/聚合保留、查询/merge、租户过滤、恢复与on-call；没有实测不画五云延迟柱形图。

## 🧭 架构、决策树与时序

铜层定义请求/attempt/span及原始状态，银层形成明确租户/窗口/方法的合格总体；金层分别发布请求P95、逐租户P95和目标覆盖指标，保留方法版本和样本量供Data Agent解释。

```mermaid
flowchart TD
 A[SaaS客户体验看板] --> B{问题针对请求还是租户?}
 B -->|请求总体| C[明确合格请求 tenant范围与窗口]
 B -->|租户体验| D[逐租户scope 样本量 与目标定义]
 C --> E{保留合格原始分布?}
 E -->|是| F[按选定精确定义重算]
 E -->|否但有原生合格状态| G[按实际方法/版本合并再取分位数]
 E -->|只有P95/count| H[不可冒充整体P95; 明示缺口]
 D --> I[按明确租户指标发布]
 F --> J[注明方法/样本/权限; 不冒称SLA通过]
 G --> J
```

```mermaid
flowchart LR
 T[Authorized request telemetry] --> B[Bronze request/attempt/span provenance]
 B --> S[Silver eligible tenant/window/status population]
 S --> R[Qualified raw distribution retention]
 S --> D[Selected native aggregate contract]
 R --> Q[Method-specific percentile calculation]
 D --> Q
 Q --> P[Request-population P95 with count/method]
 S --> C[Per-tenant experience with sample counts]
 P --> V[Current authorized dashboard or Data Agent]
 C --> V
 M[Engine method units sampling and scope versions] --> V
 X[Only scalar P95/count remains] --> H[Explicit reconstruction gap]
```

```mermaid
sequenceDiagram
 participant O as Product owner
 participant D as Data pipeline
 participant E as Selected analytics engine
 participant B as Authorized BI or agent
 O->>D: Define request population tenant scope window and method
 D->>D: Preserve raw/state and missing/timeout counts
 D->>E: Qualified inputs under actual method/version
 E-->>D: Percentile result with population metadata
 D->>D: Keep request and tenant metrics distinct
 D-->>B: Permitted metrics counts method and caveats
 Note over O,B: No cloud query, real SLA or native sketch execution
```

![SaaS体验：先定义请求总体，再计算与发布分位数](enterprise-data-ai-20261223/saas-tenant-latency-percentile-aggregation/architecture.zh-CN.svg)

**P95标量不是可加事实；加count不还原分布；全请求P95不证明每租户达标，近似/版本变化不等于服务性能变化。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用画像 | 分位数合同 | 工程与治理 | TCO/PoC重点 |
| --- | --- | --- | --- | --- |
| Fabric Eventhouse/KQL [P1] | 流式运营/客户体验 | estimated nearest-rank；95参数不是0.95 | 保留总体/样本/方法；rank误差非ms误差 | 摄取/热冷保留/查询；不默认精确SLO |
| Databricks SQL [P2][P3] | Delta遥测与工程团队 | continuous与approx函数不同 | runtime/accuracy/排序与scope版本 | 扫描/保留/预聚合；不平均P95 |
| Snowflake SQL [P4] | 仓内SaaS体验与嵌入分析 | CONT线性插值；NULL忽略；单值仍返回值 | count/窗口/访问与结果发布独立 | warehouse/retention/方法验证 |
| Google BigQuery [P5] | BigQuery遥测与看板 | CONT插值与APPROX_QUANTILES边界不同 | 完整语法/null/type待实际核；本轮索引证据 | 扫描/slots/原始或聚合保留 |
| AWS Athena engine3 [P6] | S3遥测按需分析 | approx输出可能随engine版本改变 | 关键用途遵从原生警告；固定方法/版本 | 扫描/分区/验证样本/升级回归 |

功能合同不是五云P95速度排名；同名指标不证明同总体、同算法定义或同误差。分布状态仅按原生合格路径使用，不声明跨引擎兼容。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月；N百万同scope合格请求。A原始重算工程2500+400N，B合格原生聚合工程9700+100N。预算不代替保留/方法/客户用途资格，且非云服务费率。

`A = 2500 + volume × 400; B = 9700 + volume × 100`

| 百万合格请求/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 1 | 2,900 | 9,800 |
| 24 | 12,100 | 12,100 |
| 60 | 26,500 | 15,700 |

合成看板工程预算交点: **24** million matched eligible requests/month. 24百万只对应教学假设，不是P95容量门槛、采样率、精度或供应商性能。

100请求反例用本地标准排序/统计核对；没有native percentile/sketch、云/模型请求、客户trace或SLA实测。H5只展示指导与预算；真实采样/过滤/权限/误差与升级另做PoC。


## 🛠️ 售前与生产落地 Checklist

- [ ] 明确请求总体、逐租户指标或目标覆盖率，名称不混用
- [ ] 固定request/attempt/span、单位和半开窗口合同
- [ ] 保留count、timeout、缺失、采样与过滤证据
- [ ] 不平均或加权P95标量冒充全量分位数
- [ ] 原始或原生合格状态及方法版本可追踪
- [ ] 区分nearest-rank/continuous/approx与参数量纲
- [ ] 少样本/空值/单值结果另核，不假装SLO可靠
- [ ] 跨租户平台视图与客户下钻权限分别验
- [ ] 引擎升级后按相同总体重验，不能将估计差异当性能变化
- [ ] 法律保留/客户合同/SLA由负责人另行批准

### 每日能力突破雷达（已核验与未核验分开）

当班现行合同复核：KQL明确rank误差不等于value误差；Athena engine3官方明确近似输出可能跨版本变化且不应用于关键依赖。[P1][P6] Databricks/Snowflake连续插值与各自近似入口分开。[P2–P4] 这不是访问日新发布或实测性能突破，避免在Data Agent/看板迁移中制造虚假的P95改善。

### Sources / 来源

- **[P1] [Fabric KQL percentile and percentiles](https://learn.microsoft.com/en-us/kusto/query/percentiles-aggregation-function?view=microsoft-fabric)** — Full official page read. KQL returns estimated nearest-rank percentiles, uses0–100 percentile arguments and distinguishes rank error from value error. Not equivalent to continuous SQL interpolation; no estimator algorithm implemented or measured.; accessed 2026-12-24.
- **[P2] [Databricks percentile_cont](https://docs.databricks.com/aws/en/sql/language-manual/functions/percentile_cont)** — Full official function sections read. Continuous interpolated percentile with0–1 argument, numeric scalar/array forms and defined ordering. Native runtime/type/workload remain untested.; accessed 2026-12-24.
- **[P3] [Databricks percentile_approx](https://docs.databricks.com/aws/en/sql/language-manual/functions/percentile_approx)** — Relevant official function sections read. Approximate aggregate and configurable accuracy have a distinct contract from continuous interpolation. No internal state/math or native outputs reproduced.; accessed 2026-12-24.
- **[P4] [Snowflake PERCENTILE_CONT](https://docs.snowflake.com/en/sql-reference/functions/percentile_cont)** — Full official page read. Continuous interpolation, ignored NULLs, constant0–1 argument, single-value groups and DISTINCT/window restrictions. A percentile result is not a request-weight or mergeable distribution.; accessed 2026-12-24.
- **[P5] [BigQuery percentile function catalog](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/aggregate_functions)** — Official indexed catalog independently verified: PERCENTILE_CONT uses linear interpolation; APPROX_QUANTILES returns approximate boundaries. Full navigation-function retrieval failed; exact syntax/null/type configurations require native documentation/PoC rather than assuming cross-engine equivalence.; accessed 2026-12-24.
- **[P6] [Athena engine3 percentile compatibility](https://docs.aws.amazon.com/athena/latest/ug/engine-versions-reference-0003.html)** — Official engine3 approximate-percentile and breaking-change sections read. Approximation outputs can change across versions; AWS warns against relying on approx_percentile for critical applications. No sketch implementation, reverse engineering or vendor latency comparison.; accessed 2026-12-24.

> SaaS体验指标与平台选型参考，合成分布/预算；不是模型benchmark、客户遥测、SLA或云性能排名。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
