# 零售跨区域营业日选型 FAQ：同一UTC事件可属于不同营业日，不能用入仓日期代替日结口径

> [English](retail-business-calendar-close-selection-faq.en.md) · [H5](enterprise-data-ai-20261223/retail-business-calendar-close/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261223/retail-business-calendar-close/cards.zh-CN.html)
> 公开官方来源、显式手写UTC区间与合成治理预算。未调用云SQL、时区数据库或模型，不宣称金融关账、真实DST转换、业务完整性或日结批准。 Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先选业务合同，再选函数**：事件发生时刻、门店本地日历日、营业日标签、入仓时间和批准日结版本是不同字段；DATE(timestamp)不是通用营业日定义。
- **选A：各应用显式维护时区/营业日逻辑**，适合少量门店、单一消费者且规则稳定的团队；必须锁定输入类型、源时区与会话设置，不能依赖用户会话默认值。[T1–T5]
- **选B：共享版本化营业日区间表**，适合跨区域门店、多BI/Agent消费者和需重放的日结看板。按store_id、calendar_version与UTC半开区间归属，来源不全或版本未知就挂起，不退回UTC日期。
- **合成反例**：同一2026-12-22T19:30Z事件，在cutoff-04-v1标签为12月22日，在cutoff-03-v2标签为12月23日；这不是改写事件时刻，更不是自动重开已批准日结。
- **时区规则不等于营业政策**：DST、节假日、临时闭店和夜间营业要由受审日历决定；本地演示只读取明确UTC区间，不自行计算IANA规则，也不授权日结。

## 🎯 客户与架构师 Q&A

### Q1: 为什么同一笔夜间订单会出现在两个团队的不同日期？

常见原因是一个团队按UTC取日期，另一个按门店本地午夜，还有一个按凌晨闭店cutoff归属，而CDC流水线按入仓日分区。教学例把门店看作明确UTC+08，事件UTC19:30对应次日本地03:30；凌晨04:00闭店与03:00闭店会给出不同营业日标签。四种字段都可能有用途，但销售看板必须引用同一个批准政策。入仓分区可以服务扫描裁剪，不应暗中成为销售营业日。

### Q2: 五个平台有没有一个可以原样迁移的时间戳转换表达式？

没有。Fabric Warehouse持久化日期时间主要使用date/time/datetime2，datetimeoffset的表达式转换支持不能推成可直接持久化该列，也不能外推到全部Fabric引擎。[T1] Databricks convert_timezone针对TIMESTAMP_NTZ，其他输入会先转NTZ，省略源时区依赖会话。[T2] Snowflake两参/三参返回类型和源时区解释不同，NTZ/LTZ/TZ不能只靠同名列迁移。[T3] BigQuery TIMESTAMP是绝对时刻，转民用时间需要时区。[T4] Redshift省略源时区默认UTC，但缩写固定偏移与IANA名称的季节规则不同。[T5] 应逐路径验类型、时区、精度与边界，不复制一个万能SQL。

### Q3: 共享营业日表怎样建，才能让BI、Text-to-SQL和RAG讲同一天？

控制面维护门店ID、日历版本、营业日标签、start_utc、end_utc、政策生效/审批信息及生成时采用的时区规则版本。数据面保留不可变UTC事件，再按start<=event<end归属；金层发布绑定日历版本、源水位和批准日结范围的快照。语义模型与Data Agent引用金层业务日期，不让模型自己解释“昨天”。文档RAG可以解释政策，但数值归属由受审日历与查询完成。PIM、交易系统和财务总账不在本模块写入范围内。

### Q4: 夏令时重复/跳过一小时，为什么不能永远按UTC加24小时切分？

本地日历日和营业周期并非总是24小时；重复或不存在的本地时刻需要显式时区与消歧规则。受审日历生成应使用选定引擎/库的实际规则，再保存UTC边界和版本。本文手写23小时/25小时区间只验证持续时间算术与半开归属，并没有运行原生时区转换、验证某地区的DST政策或证明跨云结果一致。不能把这些离线用例当作已完成DST兼容测试。

### Q5: 迟到事件、临时闭店和政策变更，要直接重算昨天的日结吗？

不要静默覆盖批准快照。先保留原始发生时刻与入仓时刻，判定迟到/更正处理政策；以明确日历版本生成修订候选，标记影响门店/营业日、源范围和批准状态。截止时间改变不会自动授权重开日结，晚到也不应悄悄落进到达当天。新版本必须与旧版本并存以解释历史。日历存在重叠、缺口、未知门店或未知版本时给出显式冲突/未归属，不用最近一天或当前UTC日代替。

### Q6: 怎样比较成本和验收，而不是把日历表当成另一个复杂平台？

少量消费者可以保留各应用逻辑，但必须共用测试合同；多消费者若反复修同一问题，可评估共享日历表、版本发布和回放管道。成本包括门店政策维护、日历生成、回放、BI/Agent重测、监控和值班。合成预算A=200+5N、B=1800+1N在400门店相交，不是厂商门槛或云性能。PoC核午夜/cutoff两侧、精度舍入、时区缩写、DST重复/缺失、迟到与政策版本；另验源完整性、权限、真实端到端P95和日结审批。

## 🧭 架构、决策树与时序

交易UTC事件与入仓元数据分开；控制面发布版本化门店营业日区间；数据面做半开归属与异常队列；经过独立批准后，BI/Agent消费日结范围快照。

```mermaid
flowchart TD
 A[跨区域零售营业日分析] --> B{少量门店/单消费者/稳定cutoff?}
 B -->|是| C[显式原生类型/时区逻辑与共同测试]
 B -->|否| D[共享版本化门店营业日表]
 C --> E[固定UTC时刻与日历版本]
 D --> E
 E --> F{唯一半开区间且源/审批范围明确?}
 F -->|否| G[未归属/冲突/修订候选; 不默认日期]
 F -->|是| H[独立审核日结范围]
 H --> I[金层快照供BI和Agent]
```

```mermaid
flowchart LR
 O[OLTP event UTC] --> B[Bronze immutable events and ingestion metadata]
 C[Control plane: store policy and timezone-rule version] --> V[Versioned business-day UTC intervals]
 B --> S[Silver interval assignment]
 V --> S
 S --> X[Unmapped/conflict/late-event queue]
 S --> R[Independent close-scope review]
 X --> R
 R --> G[Gold approved snapshot plus source watermark]
 G --> P[Power BI / Genie / Cortex / BigQuery / AWS application]
 D[Policy documents] --> A[Hybrid assistant explanation]
 G --> A
```

```mermaid
sequenceDiagram
 participant O as Source events
 participant C as Calendar publisher
 participant L as Lakehouse pipeline
 participant R as Scope reviewer
 participant A as BI or data agent
 C->>L: Store calendar version and approved UTC intervals
 O->>L: Event UTC plus separate ingestion metadata
 L->>L: Match store/version and half-open interval
 L-->>R: Candidate scope, unmapped/conflict and late-event evidence
 R->>L: Separate approved scope revision or explicit hold
 A->>L: Query approved business-date snapshot
 L-->>A: Value with calendar version and source watermark
 Note over C,A: This offline study assigns declared intervals; no production close approval
```

![UTC事件、门店营业日与批准范围是三层合同](enterprise-data-ai-20261223/retail-business-calendar-close/architecture.zh-CN.svg)

**时间戳转换、区间命中或刷新成功，不证明源完整性，也不授权重开/批准营业日快照；本地函数不执行时区转换或生产改动。**

## 📊 平台与架构选型矩阵

| 平台读取路径 | 适用画像 | 类型/时区边界 | 运维与迁移 | 延迟并发/TCO待验 |
| --- | --- | --- | --- | --- |
| Microsoft Fabric [T1] | OneLake/Warehouse/Power BI企业报表 | 持久化类型与AT TIME ZONE表达式范围分开 | 固定目标引擎、精度、日历表与语义模型版本 | 扫描/容量/回放/政策运维；真实P95未测 |
| Databricks SQL [T2][T7] | Delta流批与多消费者分析 | convert_timezone的NTZ和会话默认不可忽略 | 保存类型/会话/SQL channel；重测日历边界 | SQL/作业/回放/规则维护；并发需PoC |
| Snowflake [T3][T6] | 集中Warehouse与Cortex分析应用 | 区分NTZ/LTZ/TZ和两参/三参转换 | 采集实际TZDB版本；不写死文档示例版本 | warehouse/刷新/发布/回放；无测量不排名 |
| Google BigQuery [T4] | BigQuery分析与Data Agent消费者 | TIMESTAMP绝对时刻；民用日期需明确zone | 分区日期与业务日期分开；同合同重放 | 扫描/slots/分区与日历维护；同口径核价 |
| AWS Redshift + lakehouse [T5] | S3与Redshift分析应用组合 | 省略源默认UTC；缩写固定偏移不同于IANA名 | 按Redshift/Athena等实际引擎分别验证 | 计算/网络/回放/共享日历；不是通用AWS SQL |

选择共享合同还是分散逻辑，主要取决于消费者数量与政策变化，不是平台谁“懂时间”。开放表可迁移日历区间，但原生类型/会话设置/时区规则与批准历史仍需显式迁移验收。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：N为需维护政策的门店数；A为各应用显式逻辑的治理预算200+5N，B为共享日历发布/回放的治理预算1800+1N。不是云服务单价，不包含全部湖仓/BI成本，不假设共享后业务错误率自动降低。

`A = 200 + volume × 5; B = 1800 + volume × 1`

| 门店政策数量 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 20 | 300 | 1,820 |
| 400 | 2,200 | 2,200 |
| 2,000 | 10,200 | 3,800 |

合成治理预算交点: **400** store policies. 400只对应本例预算；不代表产品限额、性能拐点或应强制集中化。迁移、并行验证、节假日例外和审批成本要按实际补齐。

business-calendar.cjs只查显式UTC毫秒时刻、门店/版本、区间几何与半开命中；不生成时区规则、不聚合销售额、不验证来源完整或审批身份。23/25小时是手写区间算术，不是云DST实测。所有结果daily_close_authorized=false。


## 🛠️ 售前与生产落地 Checklist

- [ ] 分开发生UTC、入仓时间、本地民用时间、营业日和批准版本
- [ ] 固定原生输入类型、精度、源时区与会话设置
- [ ] 采集所用引擎/库的实际时区规则版本
- [ ] 发布store_id与calendar_version绑定的半开UTC区间
- [ ] 重叠/未知/缺口显式挂起，不退回UTC日期
- [ ] 迟到、更正和临时闭店使用独立修订政策
- [ ] BI/Agent引用批准快照和同一业务日合同
- [ ] 午夜/cutoff/DST/精度/版本逐项做原生PoC
- [ ] 源水位/权限/真实P95与营业日批准分别验收

### 每日能力突破雷达（已核验与未核验分开）

当班核验的可操作能力是Snowflake可通过SYSTEM$GET_TZDB_VERSION读取当前会话采用的IANA版本，而非固定抄文档示例。[T6] Databricks官方12月16日记录2026.49 Current与2026.51 Preview，且分阶段推出；需要记录实际SQL channel并回归既有业务查询。[T7] 未确认12月23日当天新增时区能力，不把文档更新时间或滚动发布等同已部署。

### Sources / 来源

- **[T1] [Fabric Warehouse data types](https://learn.microsoft.com/en-us/fabric/data-warehouse/data-types)** — Official page fetched; updated Dec1,2026. Persisted date/time/datetime2 differ from expression capabilities; datetimeoffset is not a persisted Warehouse table type. Do not generalize to every Fabric engine.; accessed 2026-12-24.
- **[T2] [Databricks convert_timezone](https://docs.databricks.com/aws/en/sql/language-manual/functions/convert_timezone)** — Official page fetched. Converts TIMESTAMP_NTZ; other input types are converted to NTZ first. Omitted source zone uses the current session zone.; accessed 2026-12-24.
- **[T3] [Snowflake CONVERT_TIMEZONE](https://docs.snowflake.com/en/sql-reference/functions/convert_timezone)** — Official page fetched. Two/three-argument overloads and timestamp variants differ. Most ambiguous abbreviations are unsupported; current active IANA release can be queried.; accessed 2026-12-24.
- **[T4] [BigQuery timestamp functions](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/timestamp_functions)** — Official search excerpts verified. TIMESTAMP is an absolute instant; civil-time conversions need a zone, normally defaulting to UTC when omitted. Direct Google document fetching was unavailable this shift.; accessed 2026-12-24.
- **[T5] [Amazon Redshift CONVERT_TIMEZONE](https://docs.aws.amazon.com/redshift/latest/dg/CONVERT_TIMEZONE.html)** — Official page fetched. Omitted source defaults to UTC. IANA names follow seasonal rules, while timezone abbreviations use fixed offsets; this is a Redshift path, not every AWS lakehouse engine.; accessed 2026-12-24.
- **[T6] [Snowflake SYSTEM$GET_TZDB_VERSION](https://docs.snowflake.com/en/sql-reference/functions/system_get_tzdb_version)** — Official page fetched. Reports the session's active IANA TZDB release. A documentation example is not evidence of the reader's deployed version.; accessed 2026-12-24.
- **[T7] [Databricks SQL release notes 2026](https://docs.databricks.com/aws/en/sql/release-notes/2026)** — Official page fetched; updated Dec22. Dec16 announces2026.49 Current rollout and2026.51 Preview, not universal deployment or a same-day timezone feature.; accessed 2026-12-24.

> 零售营业日范围与跨云时间合同参考设计；不是金融关账、真实DST兼容认证或生产审批。公开来源，AI辅助整理，需门店运营与数据负责人审核。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
