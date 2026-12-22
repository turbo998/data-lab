# 游戏与 SaaS 留存选型 FAQ：D7 还没到，为什么不能把留存率写成 0%？

> [English](gaming-retention-cohort-maturity-selection-faq.en.md) · [H5](enterprise-data-ai-20261222/gaming-retention-cohort-maturity/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261222/gaming-retention-cohort-maturity/cards.zh-CN.html)
> 合成群组与观察窗口；不处理真实玩家/用户身份，不做增长归因、模型评测或云端留存查询。 Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先给指标命名**：D1/D7是第N个业务日是否回来、N×24小时窗口，还是截至第N天曾回来，三者不能混用。
- **未成熟不是零**：目标观察日还没结束或数据未完整到达，应显示not mature/unknown；只有定义明确且观察完整，0个回访才可计为已知零。
- **合成D1例子**：100名获准新用户中，完整D1日有20名至少一次有效活动，则D1为20%；同一群组D7尚未完成时没有D7率，不应画0%下降柱。
- **选A：已有指标栈**，优先保留Fabric/Power BI或既有warehouse，发布经过测试的cohort与maturity度量；函数或Agent不能代写业务定义。
- **选B：海量事件/多版本重算**，评估工程湖仓的去重、预计算群组与晚到修正；选C：跨平台迁移需求，先保留可移植业务合同和合成验收集。
- **平台比较要匹配身份、时区与完整性**：DAU、rolling active users、retention和NRR是不同指标；不能用同名日期函数宣称五云结果等价。

## 🎯 客户与架构师 Q&A

### Q1: D1、D7留存到底在问什么？

先定义新用户群组事件，例如首次合格注册、首次成功登录或首购，不能混用重激活用户；再定义回访事件、同一用户跨设备合并、机器人/测试排除、tenant与地区范围。Calendar D1是群组业务日之后的下一个业务日，rolling24小时是另一窗口，至D7曾回访又是累计定义。把指标名、分子、分母、日历和规则版本同时写进语义层。

### Q2: 为何最新几天D7是空白而非下降到零？

一个群组的第7观察日尚未结束，或者截至该日的数据水位未完整，就不能把未见事件解释成没有回访。显示未成熟、待补数或未知，并把成熟群组分母与全部新用户数分开。已知零需完整观察、合格分母和确定回访规则。比较新版本游戏/功能前后时匹配相同成熟度，不能把今天的新群组与一周前完整群组直接排名。

### Q3: 只改时区，D1为何就变了？

23:55注册、次日00:05回访只过10分钟，却已跨本地日边界；是否算D1取决于批准的日历口径。保留UTC原始时刻并在可信管道派生business_date，固定用户/产品时区政策与夏令时处理。BigQuery DATE(timestamp,zone)与默认UTC不同，TIMESTAMP DAY对应24小时；Snowflake/Redshift DATEDIFF按指定部分边界计算，不是“满了多少整天”的通用替代。[P5–P8] Databricks convert_timezone的NTZ和session默认也要在实际类型上验证。[P3]

### Q4: 平台的原生窗口与Data Agent能省掉什么？

Fabric/Power BI可把已批准cohort、分子/分母和成熟状态做成显式度量，Agent再查这些指标；DATESBETWEEN首尾日期包含，不能误当半开时间戳区间。高级DAX生成GA不等于模板/配置GA，也不等于用户身份/水位已验证。[P1][P2] Databricks metric-view window有anchor与inclusive/exclusive规则；rolling active users并非自动等于固定新增群组的retention。[P4] Snowflake、BigQuery和Redshift同样应先建合格群组/去重活动与完整日历Gold，再供原生语义或SQL问数消费。

### Q5: 晚到活动、更正身份和重复事件怎样处理？

保留event time与ingest/known time，按稳定事件键去重，并记录群组/身份/规则revision。定义首次发布后多久允许更正、哪些报表冻结、如何显示变化原因。后补注册历史可能使所谓new user变成旧用户，不能静默改全部分母；回放不会自动取得营销触达权限。本轮用匿名合成数量讲定义，不给个体画像、自动挽回或因果增长结论。

### Q6: 何时值得换平台或预计算，如何算TCO？

如果当前栈能稳定给出同身份、同群组、同成熟度的答案，通常先修语义而不是换云。重复查询多、事件量/修正频率高时，再比较预计算群组与按需扫描。A为按需cohort查询，B为专用群组产品，N千次同scope查询/月；A=2000+8N、B=6500+3N在900千次/月相交。它只是教学预算。真实成本包括事件保留/去重、身份治理、修正重算、日历、语义/许可、隐私与值班；PoC需测值、拒绝、完整性与P95，不只测一段SQL。

## 🧭 架构、决策树与时序

原始注册/活动分开留痕，Silver维护去重身份与业务日历，Gold将群组、回访集合与maturity/水位一起发布；Agent只读明确口径。

```mermaid
flowchart TD
 A[留存经营问题] --> B[固定cohort/return事件/身份/时区]
 B --> C{目标观察日和数据水位完整?}
 C -->|否| D[Not mature或unknown; 不报0]
 C -->|是| E[同群组唯一回访用户/合格分母]
 E --> F{重复查询/修正负载高?}
 F -->|否| G[A 现有主栈受审cohort查询]
 F -->|是| H[B 版本化预计算群组产品]
 G --> I[同成熟度与权限验收]
 H --> I
 I --> J[Owner审查; 不自动触达]
```

```mermaid
flowchart LR
 R[Registration events] --> B[Bronze event/known time]
 A[Activity events] --> B
 B --> S[Silver tenant/identity/event dedup]
 C[Timezone/calendar/rule contract] --> S
 S --> G[Gold cohorts and unique return sets]
 W[Completeness watermark] --> M[Maturity evidence]
 M --> G
 G --> N[Native semantic measures]
 I[Current audience rights] --> N
 N --> Q[BI/Data Agent with version and maturity]
```

```mermaid
sequenceDiagram
 participant U as Product analyst
 participant A as Agent/BI
 participant G as Cohort Gold
 participant W as Completeness evidence
 U->>A: D7 under named cohort/calendar
 A->>G: Cohort and rule revision
 G->>W: Is full target day complete?
 alt Not mature or incomplete
 W-->>A: Explicit not-mature/unknown
 else Complete
 G-->>A: Unique returns/eligible users plus watermark
 end
 A-->>U: Supported rate or unavailable state; no fabricated zero
```

![游戏/SaaS群组留存与观察成熟度](enterprise-data-ai-20261222/gaming-retention-cohort-maturity/architecture.zh-CN.svg)

**未观察完整不是0；跨日边界不是满24小时；滚动活跃、固定群组留存和收入留存不能共用一个模糊指标。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用画像 | 日期/群组边界 | 工程与治理 | 延迟并发/TCO待验 |
| --- | --- | --- | --- | --- |
| Fabric/Power BI [P1][P2] | 既有DAX/产品分析与问数 | 日期包含端点；Agent不自动确定maturity | 显式cohort/return/水位度量与来源权限 | 刷新/容量/许可/AI/重算；同成熟度测 |
| Databricks [P3][P4] | 大事件流、UC与多版本重算 | NTZ/session时区与window anchor另验 | 身份/去重/late revisions/metric views | pipeline/history/SQL/身份治理；P95待测 |
| Snowflake [P5] | 已有warehouse与Cortex分析 | DATEDIFF部分边界非通用整日时长 | cohort Gold、日历、规则版本与权限 | warehouse/预计算/保留/修正；实际并发验 |
| GCP BigQuery [P6][P7] | 事件分析与弹性SQL | DATE(zone)与TIMESTAMP24小时口径不同 | 去重/分区cohort/成熟度/语义context | scan或slots+摄取/重算/治理 |
| AWS Redshift [P8] | AWS现有数据仓/产品BI | DATEDIFF边界与午夜默认须明确 | 事件键/完整日期/cohort/受众与revision | compute/保留/BI/回填/值班；同scope测 |

这是业务合同与原生时间工具的职责比较，不是游戏增长或平台准确率排行榜。保留现有栈往往比为同一指标另建五套实现更简单。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：A按需cohort查询，B专用群组产品；N千次相同身份/窗口/成熟度查询/月。固定预算假设含计划内治理与维护，单位预算假设含计算，未核真实费率不置0。

`A = 2000 + volume × 8; B = 6500 + volume × 3`

| 千次同scope留存查询/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 2,800 | 6,800 |
| 900 | 9,200 | 9,200 |
| 3,000 | 26,000 | 15,500 |

合成稳态预算交点: **900** thousand matched retention queries/month. 900千次/月是预算假设交点，不是玩家数阈值、原生并发上限或预计算必选规模。

100名/20回访是明确合成讲解，不是用户数据或原生查询。未运行五云、身份去重或增长实验；日期/水位/权限/P95仍需获准PoC。


## 🛠️ 售前与生产落地 Checklist

- [ ] 固定新增群组与回访事件/身份版本
- [ ] 区分第N业务日、滚动时长与累计回访
- [ ] 保留UTC原时刻并明确业务时区/夏令时
- [ ] 群组成熟与数据完整水位分别记录
- [ ] unknown/not mature/known zero不混用
- [ ] 晚到/去重/身份修正有版本与重发布政策
- [ ] 同scope同成熟度核对分子与分母
- [ ] 分析结果不自动授权营销或个体决策

### 每日能力突破雷达（已核验与未核验分开）

当前官方能力追踪：Fabric当前语义来源文档仍提示Q&A于2026年12月退役及instance-value-indexing设置迁移，最终租户配置需复核，不能猜替代开关已启用；Databricks明确window anchor/inclusive/exclusive与版本条件。源文档和配置状态分开，不宣称本轮跑出留存提升。[P2][P4]

### Sources / 来源

- **[P1] [DAX DATESBETWEEN](https://learn.microsoft.com/en-us/dax/datesbetween-function-dax)** — Inclusive start/end date filters, date-table coverage and calendar input behavior; not a complete cohort or maturity definition.; accessed 2026-12-23.
- **[P2] [Fabric data-agent semantic sources](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-semantic-model-sources)** — Measures, scope and templates require testing; standard-runtime advanced DAX is GA while configuration/templates have separate Preview scope. Q&A-retirement/indexing setting migration is explicitly noted.; accessed 2026-12-23.
- **[P3] [Databricks convert_timezone](https://docs.databricks.com/aws/en/sql/language-manual/functions/convert_timezone)** — Converts to/from TIMESTAMP_NTZ semantics; omitted source zone uses the session zone. Preserve raw instants and test casts/source-zone assumptions.; accessed 2026-12-23.
- **[P4] [Databricks window metrics](https://docs.databricks.com/aws/en/uc-semantics/metric-views/advanced-techniques)** — Trailing/leading ranges exclude anchor by default; inclusive/exclusive and offsets have specific version/grammar requirements. A rolling active-user measure is not automatically retention.; accessed 2026-12-23.
- **[P5] [Snowflake DATEDIFF](https://docs.snowflake.com/en/sql-reference/functions/datediff)** — Counts requested date/time-part differences rather than complete elapsed units; NULL and session week semantics matter.; accessed 2026-12-23.
- **[P6] [BigQuery DATE and DATE_DIFF](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/date_functions)** — DATE(timestamp, zone) versus default UTC; DATE_DIFF counts boundaries of DATE inputs. Type-dependent behavior and week conventions require explicit contracts.; accessed 2026-12-23.
- **[P7] [BigQuery TIMESTAMP_DIFF](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/timestamp_functions)** — TIMESTAMP DAY is24 HOUR parts; elapsed-time units differ from a local calendar-day cohort. Preserve timezone and timestamp types.; accessed 2026-12-23.
- **[P8] [Amazon Redshift DATEDIFF](https://docs.aws.amazon.com/redshift/latest/dg/r_DATEDIFF_function.html)** — Counts crossed date-part boundaries; date-only input defaults to midnight. SQL availability does not certify ingestion completeness or cohort identity.; accessed 2026-12-23.

> 企业游戏/SaaS留存语义与假设预算；无真实身份、增长归因、模型benchmark或营销批准。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
