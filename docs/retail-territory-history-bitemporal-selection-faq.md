# 零售历史口径选型 FAQ：门店改属大区，过去的销售额要跟着搬吗？

> [English](retail-territory-history-bitemporal-selection-faq.en.md) · [H5](enterprise-data-ai-20261222/retail-territory-history-bitemporal/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261222/retail-territory-history-bitemporal/cards.zh-CN.html)
> 合成门店归属与双时点选择；不处理人员/客户数据，不调用云CDC或数据库时间旅行，不认证历史财务报表。 Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **选A：按现组织重述**，适合当前负责人看全历史表现，明确标注重述口径；不能拿它冒充当时组织。
- **选B：按业务生效时间统计**，保留SCD2有效期/版本键，回答“销售发生时应归哪个大区”；晚到更正可能改变当前重算结果。
- **选C：复原当时已知**，再保留系统获知时间，固定报表数据/语义/规则版本，回答“当时我们知道什么”；SCD2单时间轴不自动满足。
- **金额可不变，分组会变**：合成12月15日同一笔100美元销售，按12月16日已知归East；12月20日收到12月1日生效的更正后，按12月21日已知归West，总额仍100。
- **五平台能力分层**：Fabric有SCD2实现模式；Databricks已有原生bitemporal AUTO CDC；Snowflake ASOF是匹配语法；BigQuery change history与Redshift ETL仍需业务历史合同。[P1–P6]
- **历史数据不恢复历史权限**：当前用户仍需当前获准访问范围；时间旅行、快照或旧报表存在都不是重新授权。

## 🎯 客户与架构师 Q&A

### Q1: 组织调整后，历史销售该按旧大区还是新大区？

先由业务owner选择报表用途。当前组织重述用于现负责人经营比较；业务生效口径用于交易当时归属；当时已知口径用于解释已出具报表或历史决策。三者可能都合理，应在标题/筛选器/语义指标中明确，不要让用户靠猜。“历史报表变了”未必是技术错误，也可能是未声明的口径切换。

### Q2: 一个日期字段为什么不够？

合成门店起初被记录为East；12月20日才收到“12月1日起属于West”的更正。对12月15日销售，按12月16日已知仍为East，按12月21日已知为West。业务生效与系统获知是两条轴，不应把收到时间改写成生效时间，也不能把后来知识填回旧决定。若只要固定已发布报表，受控快照加版本资产可能比给所有数据建完整双时态更简单。

### Q3: SCD2、双时态与数据库时间旅行分别解决什么？

SCD2用同一实体多条版本记录、surrogate key和有效期保留一条历史轴；其日期含义取决于来源与实现。双时态同时保留业务有效和系统获知范围，可重现修正前后的认知。数据库时间旅行/快照是存储版本能力，不自动发明业务生效日期、长期保留或业务批准语义。报表还要固定事实修正、汇率/日历、语义与规则版本。当前权限不因选择过去日期而自动回到过去。

### Q4: Fabric与Databricks怎样比较，避免把教程当产品保证？

Fabric官方Dataflow Gen2模式说明来源、dimension、变更检测和更新四项职责；团队仍需定义自然/代理键、日期和晚到更正，它不是自动双时间轴服务。[P1] Databricks当前文档明确bitemporal AUTO CDC，用SEQUENCE BY表示business time、SYSTEM SEQUENCE BY表示system time，并保留四个时间列与先前belief。来源必须提供可信时间；FROM SNAPSHOT不能直接写bitemporal，需要先派生change feed，且多flow、选择性history、IGNORE NULL等有限制。不要只看到新关键字就认定全部用法互通或全局GA。[P2][P3]

### Q5: Snowflake ASOF JOIN能否直接实现双时态？

ASOF为左侧行选择符合显式时间比较与分组条件的最近右侧行；它不会自动创建两条历史轴或证明选中行仍在有效期内。相同右侧时间有多个候选时可能非确定，不能靠任意first解决业务冲突。先按正确system-as-of筛选有效版本，再按business-as-of合同匹配、确认上下界与复合实体键；无匹配保持未知，多个候选明确歧义。复杂语义可选审查过的区间join，而不是为了使用ASOF而缩减业务要求。[P4]

### Q6: BigQuery和AWS已有ETL，需要把历史全部搬家吗？

先评估原有模型是否能满足业务合同。BigQuery APPENDS只覆盖追加，CHANGES需显式开启且处理变更历史有计算/存储成本；历史访问还有当前授权约束，不等于自动拥有业务有效/获知两轴。[P5] Redshift的官方SCD2模式可复用代理键、有效/到期日期与ETL完整性责任，但示例是按日加载语义，不能机械复制“昨日到期”到秒级有效区间，也不是2026新托管能力。[P6] 没有跨平台必要性时，版本化现有数据产品通常比迁移全部主数据更稳妥。

### Q7: 边界、冲突和迟到，落地要怎么验？

统一UTC或明确业务日历，约定左闭右开[start,end)；null在本地示例中显式表示开放上界，不表示未知。按tenant+store与版本标识验证区间。恰好在边界只能选新版本，重叠不能静默选first，缺口不能自动套当前大区；新更正保留旧系统认知。示例territory-history.cjs只从显式版本行选择，未实现原生CDC构造、SQL或授权；ambiguous/unknown与matched分开输出。

### Q8: TCO与迁移拐点该如何讨论？

先区分只需当前视图、有效期历史、完整双时态或冻结报表；不要为简单报表引入所有复杂度。A为按需关联/版本维护预算，B为专用历史数据产品，N百万关联/月；A=3000+6N，B=9000+3N，2000百万/月相交。它只是教学预算。真实成本取决于变更率、修正深度、历史保留、索引/聚合、审计、语义维护及重算；不能按事件数或SCD类型直接宣布平台更快更便宜。

## 🧭 架构、决策树与时序

事实时间与维度的业务有效/系统获知时间共同决定匹配；Gold明确当前重述、有效期或当时已知口径，当前身份与报表版本独立验证。

```mermaid
flowchart TD
 A[门店改属大区] --> B{报表要回答哪一种历史?}
 B -->|按现组织重述| C[A 当前维度; 标明重述]
 B -->|交易当时应归属| D[B 业务有效期SCD2]
 B -->|当时系统知道什么| E[C 双时态或受控发布快照]
 C --> F[固定事实/日历/汇率/语义版本]
 D --> F
 E --> F
 F --> G[验边界/重叠/缺口/当前权限]
 G --> H[Owner批准报表口径]
```

```mermaid
flowchart LR
 S[Sales facts with business time] --> J[Reviewed temporal join]
 M[Store master changes] --> B[Bronze changes and recorded time]
 B --> V[Silver valid/system history]
 V --> J
 C[Current/restated/asof contract] --> J
 J --> G[Versioned Gold report]
 I[Current effective rights] --> G
 R[Calendar/rates/semantic revision] --> G
 G --> A[BI/Data Agent with explicit temporal scope]
 P[Approved published snapshot] --> A
```

```mermaid
sequenceDiagram
 participant M as Master-data owner
 participant H as History pipeline
 participant A as Analyst
 participant G as Gold report
 M->>H: Correction with business effective and recorded time
 H->>H: Preserve earlier belief and add corrected ranges
 A->>G: Business-asof plus known-asof and current scope
 G->>H: Select exactly one contracted dimension revision
 H-->>G: Match or explicit unknown/ambiguity
 G-->>A: Value/territory/temporal contract/model revision
 Note over A,H: A later correction does not rewrite what was previously known
```

![零售门店归属、两条时间轴与报表版本](enterprise-data-ai-20261222/retail-territory-history-bitemporal/architecture.zh-CN.svg)

**存储快照、最新SCD行或最近ASOF匹配，都不自动证明业务生效、当时已知、语义版本和当前权限同时正确。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用画像 | 时间语义边界 | 工程与治理 | 延迟并发/TCO待验 |
| --- | --- | --- | --- | --- |
| Fabric [P1] | Dataflow/Power BI与企业经营历史 | SCD2实现模式不自动产生两时间轴 | 来源/维度/检测/更新、代理键和语义口径 | 刷新/重算/存储/语义维护；native查询待测 |
| Databricks [P2][P3] | CDC工程与需复原先前认知 | 原生bitemporal有API/来源/flow限制 | 双sequence、迟到修正、change feed与版本 | 历史扩张/管线/查询/运维；同scope测试 |
| Snowflake [P4] | 已有warehouse和时间匹配 | ASOF最近匹配非自动双时态；ties歧义 | 先筛system范围，再验证business区间 | 历史建模/warehouse/索引与重算；P95待测 |
| BigQuery [P5] | 已有BigQuery事实/增量ETL | APPENDS/CHANGES不同，变更记录非业务批准 | 显式历史模型、访问范围、变更抽取成本 | change metadata/compute/storage/语义与保留 |
| AWS Redshift [P6] | 已有星型模型与批量主数据 | 按日SCD2模式非秒级/双时态保证 | ETL维护键/区间、事实关联、发布与当前权限 | ETL/warehouse/history/审计/重算；不必先迁云 |

比较来源能力和业务历史需求，不把SCD2、storage time travel、ASOF与bitemporal当同义词；无需完整双时态时可选更简单合同。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：A按需关联/版本维护，B专用历史数据产品；N百万同scope维度关联/月。金额假设含计划内运维/计算，不是厂商报价；保留、修正、审计、日历/汇率与语义维护需真实quote。

`A = 3000 + volume × 6; B = 9000 + volume × 3`

| 百万维度关联/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 3,600 | 9,300 |
| 2,000 | 15,000 | 15,000 |
| 5,000 | 33,000 | 24,000 |

合成稳态预算交点: **2,000** million matched dimension lookups/month. 2000百万/月只对应预算线；不是历史保留上限、原生join吞吐或必须采用双时态的规模门槛。

本地选择器验证同一业务日不同known-asof归属、半开边界、未知、重叠与非法时间。未执行五云CDC/SQL、权限或性能对测；不能报告原生互通率或P95。


## 🛠️ 售前与生产落地 Checklist

- [ ] 在报表上明确当前重述/业务有效/当时已知
- [ ] 保存可信business与recorded时间来源
- [ ] 自然键、版本键与tenant范围分开
- [ ] 明确UTC/业务日历与半开区间
- [ ] 边界只匹配一个，重叠/缺口不静默兜底
- [ ] 固定事实修正/汇率/日历/语义版本
- [ ] 原生API/flow限制与历史保留单独验
- [ ] 历史查询仍按当前权限和发布策略执行

### 每日能力突破雷达（已核验与未核验分开）

2026-12-23核验：Databricks当前AUTO CDC文档明确原生bitemporal及FROM SNAPSHOT等限制，值得从“只有SCD1/2”的旧比较升级；本轮不推断未写明的GA状态。Snowflake ASOF可用于时间匹配，但tie与区间责任仍需设计。AWS2023模式只作基础参考，不冒称每日新突破。[P2][P3][P4][P6]

### Sources / 来源

- **[P1] [Fabric Dataflow Gen2 SCD2 pattern](https://learn.microsoft.com/en-us/fabric/data-factory/slowly-changing-dimension-type-two)** — Source/dimension/change detection/update responsibilities, surrogate keys and effective ranges. A tutorial is not native two-clock history or automatic business-effective timestamp capture.; accessed 2026-12-23.
- **[P2] [Databricks bitemporal AUTO CDC](https://docs.databricks.com/aws/en/ldp/cdc-bitemporal)** — Business and system sequencing create four temporal columns and retain previous beliefs; source timestamps and underlying AUTO CDC requirements remain necessary.; accessed 2026-12-23.
- **[P3] [Databricks AUTO CDC requirements and limitations](https://docs.databricks.com/aws/en/ldp/cdc)** — Bitemporal supported by AUTO CDC only, not FROM SNAPSHOT; snapshot sources need a derived change feed. Multiple flows to one bitemporal target, selective TRACK HISTORY and IGNORE NULL UPDATES are not supported.; accessed 2026-12-23.
- **[P4] [Snowflake ASOF JOIN](https://docs.snowflake.com/en/sql-reference/constructs/asof-join)** — Closest temporal match with explicit comparison/grouping; no-match null padding and ties can be nondeterministic. This construct alone does not create valid/system history.; accessed 2026-12-23.
- **[P5] [BigQuery change history](https://docs.cloud.google.com/bigquery/docs/change-history)** — APPENDS versus CHANGES, explicit enable_change_history, historical-access restrictions and compute/storage cost. Change extraction is not an automatically approved business history model.; accessed 2026-12-23.
- **[P6] [AWS Redshift SCD2 loading pattern](https://aws.amazon.com/blogs/big-data/simplify-data-loading-into-type-2-slowly-changing-dimensions-in-amazon-redshift/)** — Foundational2023 implementation pattern: surrogate keys, effective/expiry ranges, ETL integrity and date-based load semantics; not a new2026 feature or automatic bitemporal service.; accessed 2026-12-23.

> 企业零售历史语义与本地合成版本选择；非原生CDC构造、历史权限恢复、云性能benchmark或财务认证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
