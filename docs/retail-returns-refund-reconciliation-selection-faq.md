# 零售退货退款选型 FAQ：申请、收货、结算与退款授权必须分层

> [English](retail-returns-refund-reconciliation-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/retail-returns-refund-reconciliation/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/retail-returns-refund-reconciliation/cards.zh-CN.html)
> 零售逆向物流与退款对账参考，含封存合成金额与维护预算；无真实客户记录、支付、库存写回或云性能测试，不替代财务与客服审批。 Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **订单、退货单、包裹、退款申请和支付结算是不同粒度**：先固定关联键、币种、业务截止与冲正合同，不能把退货件数直接当已退款订单数。
- **现有 Azure SQL + Power BI 团队先评估 Fabric**：Mirroring 降低采集运维，但源 CDC 冲突、DDL 重种与目标权限重建是硬门禁。[R1]
- **复杂事件更正与多源加工可评估 Databricks、Snowflake 或独立 CDC**：CT/表差量不保证每个业务状态转换，保留获准事件证据与当前快照两条路径。[R3–R5]
- **Google/AWS 的 CDC 与 zero-ETL 也需 gold 对账层**：复制不是业务关联、财务结算或所有源跨库一致性；失败/未知状态不能强行标绿。[R6–R8]
- **Data Agent 只读解释差异，不自动退款**：合成申请140元、结算120元、差额20元；未知/未成熟/不完整 HOLD，差额不是应付金额或厂商效果。

## 🎯 客户与架构师 Q&A

### Q1: 客户为什么看到“已收货”，却仍问不出准确退款金额？

OMS记录订单/明细，WMS记录实际退回包裹和质检，客服记录退款申请，支付与财务记录授权、执行、结算和冲正；它们的键、时点和金额口径不同。先明确哪一个字段代表申请、批准、执行与结算，保留订单行/退货行/包裹/退款/支付事件关联，区分税费、运费、券、部分退回与多次退款。铜层保留原始获准证据；银层规范键与币种、去重和更正；金层按批准截止形成可解释的对账差异。语义层统一指标，问数不能把物流状态推成支付成功。

### Q2: 选 Fabric 时，源表镜像过来就能直接把源权限与金额当真吗？

不能。Azure SQL Mirroring只支持可写primary，启用源CDC等情况冲突，源RLS、object permissions与mask不会自动传给OneLake；DDL变化可触发该表完整snapshot/reseed，类型与时间精度也有约束。[R1] 先评估现有CDC是否可共存、财务字段是否完整映射与稳定键，不能为镜像关闭保护或截断字段。目标raw访问、金层RLS/CLS、semantic与保存回答/cache各设权限并负测。Data Agent按当前请求者只读查询，不共享源采集principal权限、不执行退款。[R2] 单表复制freshness不证明OMS/WMS/支付同一业务截止。

### Q3: Databricks或Snowflake能否完整恢复每个退款状态变化？

只有在输入合同与保留路径明确时才能谈事件完整性。Databricks SQL Server CT有PK时推荐，捕获发生变化而不是每次操作；CDC有历史但源负载与保留/权限不同。[R3][R4] Snowflake stream是表offset间最小变化，自己不保存tabledata，查询不推进offset，成功DML消费才推进。[R5] 当前表差量不等完整申请→批准→执行事件日志。需要完整状态证据的客户保留获准业务event/outbox或相应CDC历史；独立规定eventID/version、late/replay和stream消费职责，不把多消费者共享offset当每个下游都有独立回放。

### Q4: BigQuery与AWS复制更省运维，为什么仍会出现对账差异？

BigQuery CDC的key、顺序、max_staleness与background/runtime merge影响查询时看到哪个版本，源业务时间不能只依赖到达顺序；本轮官方search有证据但fullfetch失败，客户PoC待核。[R6] AWS zero-ETL现支持多种数据库、应用与self-managed源，不应沿用只有Aurora的旧假设。[R7] 但destination read-only、复制中不变换、默认只查Synced、源删除可留旧target、数据库独立复制及collation/key差异仍存在。[R8] 不开启非Synced查询或字段截断来追green；获准raw→silver→gold和currentaudience分开，空数据不当退款0。

### Q5: 系统怎么把对账差异交给客服/财务，而不是让Agent误触发退款？

每条case记录来源范围、refundID、当前快照/事件版本、截止、缺项和已获准证据。Agent提供可读解释与对应source引用；实际退款申请/审批/执行由权威支付或财务系统保持幂等键和receipt，客服权限与审批职责独立。余额相同不证明身份/币种/期间正确，物流到达也不证明支付结算。缺源、未成熟、部分数据、错误join、冲正、撤权及历史cache要负测；状态明确HOLD或待复核。本文不连接支付、不改变客户账户、不处理真实PII，也不把本地声明核对当客户结算认证。

### Q6: 典型规模如何算TCO，合成练习到底证明什么？

本地3条归一化refund声明：申请10000+5000−1000=14000分，结算10000+3000−1000=12000分，差额2000分；保留部分结算与负冲正，不将差额自动视作欠款或授权退款。金额/完整性/成熟度由输入声明，真实币种、映射、日期、支付identity均未验证。合成月支持成本A=5600+70N、B=14000+30N，N为千复核单位，交点210、两者20300美元；不是native单价或性能阈值。真实报价含采集、history/state、计算/存储/网络、BI/AI、人工复核、保留/审计、迁移双跑与失败回放，先过权限/截止/金额门禁再选便宜路线。

## 🧭 架构、决策树与时序

交易权威系统与分析旁路分开；获准事件/快照→铜层原键→银层粒度/币种/版本→金层申请/结算对账→当前允许的BI/只读Agent→人审case与权威receipt。

```mermaid
flowchart TD
 A[零售退货退款对账] --> K[冻结grain keys currency cutoff]
 K --> E{要每次业务状态变化?}
 E -->|是| L[获准event/CDC历史与replay]
 E -->|否| S[当前snapshot/change合同]
 L --> G[Silver/gold对账与目标RLS]
 S --> G
 G --> V{当前源完整且截止成熟?}
 V -->|否| H[HOLD;未知不是零]
 V -->|是| B[BI/只读Agent解释差异]
 B --> R[人审case/权威退款receipt]
 R --> T[完整TCO与受控PoC]
```

```mermaid
flowchart LR
 O[OMS订单行] --> R[获准raw snapshots/events]
 W[WMS退回/质检] --> R
 P[支付/财务authority] --> R
 R --> S[Silver keys currency versions]
 S --> G[Gold申请/结算/冲正/截止]
 G --> A[当前权限BI/只读Agent]
 A --> C[人审差异case]
 C --> F[独立获准authority流程]
 I[身份/RLS/CLS/审计] -.-> G
 I -.-> A
 X[未知/late/reseed] --> H[HOLD]
```

```mermaid
sequenceDiagram
 participant O as Source owners
 participant D as Data pipeline
 participant A as Read-only Agent
 participant R as Finance reviewer
 participant P as Payment authority
 O-->>D: Approved keys/events/versions
 D-->>A: Gold request/settlement evidence orHOLD
 A-->>R: Current-scope explanation
 R-->>P: Separately approved request
 P-->>R: Actual receipt
 Note over O,P: Analytical differences never authorize payment
```

![零售退货：业务粒度、对账与退款authority分开](enterprise-data-ai-20261226/retail-returns-refund-reconciliation/architecture.zh-CN.svg)

**OLTP/payment authority、复制状态、分析对账、只读问数与case审批独立；保留event和snapshot合同，不从一个green推全部成功。**

## 📊 平台与架构选型矩阵

| 路径 | 输入合同 | 对账/权限 | 运维/失败 | PoC门禁 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [R1][R2] | Primary mirror/CDC冲突 | Gold/targetRLS/semantic | DDLreseed/类型精度 | 粒度/源完整/currentuser | CU/存储/BI/AI/人审 |
| Databricks [R3][R4] | CT vsCDC/events | Delta/gold/UC/case | 源权限/保留/replay | 状态证据/版本/映射 | DBU/source/history/支持 |
| Snowflake [R5] | Ingest+offset changes | Gold/roles/semantic | 消费offset/schema/retention | 净变化≠完整业务event | Warehouse/ingest/AI/人审 |
| BigQuery [R6] | CDC keys/order/apply | Gold/currentaudience | Staleness/runtime merge | Fullnative/顺序/截止待PoC | Apply/query/storage/AI |
| AWS [R7][R8] | Zero-ETL supportedsource | Synced/read-only+gold | 独立DB/target残留/keys | 状态/币种/roles/更正 | Source/warehouse/Glue/AI |

不是五平台最快退款或统一最低价格排名。Source permissions、业务event、跨源截止、native meters与真实支付authority分别验收。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月：N千对账维护单位；定制A=5600+70N，整合B=14000+30N。交点210，各20300。只为维护预算，不是厂商价/付款差额/性能。

`A = 5600 + volume × 70; B = 14000 + volume × 30`

| 千对账维护单位N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 9,100 | 15,500 |
| 210 | 20,300 | 20,300 |
| 400 | 33,600 | 26,000 |

合成退款对账维护交点: **210** thousand reconciliation-maintenance units. 210是预算算术，不是退款授权、支付SLA或native价格阈值。

未运行真实CDC/warehouse/payment/Agent，未处理客户记录。P95、源完整性、身份/币种/截止、法律与实际结算均需客户授权PoC；Googlefullpage失败保持未验证。


## 🛠️ 售前与生产落地 Checklist

- [ ] 冻结订单/明细/包裹/refund/payment粒度
- [ ] 保留request/approve/execute/settle/reverse区别
- [ ] Currency/税券/运费/部分退回合同
- [ ] Event vs snapshot/CT/CDC/offset路径明确
- [ ] 目标RLS/CLS/currentuser/cache负测
- [ ] Late/reseed/duplicate/unknown/HOLD验证
- [ ] 跨源截止与完整性证据
- [ ] 人审case/幂等authorityreceipt独立
- [ ] 不放宽Synced状态或截断关键字段
- [ ] 完整报价含history/replay/BI/AI/人工/双跑

### Synthetic request/settlement review / 合成申请与结算复核

合成输入只包含归一化refund ID、signed cents与complete/mature声明。部分结算及冲正保留；未知/空/未成熟/不完整HOLD。结果永不授权退款、不认证source或真实支付。

| Case | State | Requested cents | Settled cents | Difference cents |
| --- | --- | --- | --- | --- |
| Three declared refunds with a partial settlement and reversal | review-ready | 14000 | 12000 | 2000 |
| An unknown settlement is not zero | hold | unknown | unknown | unknown |
| Known amounts with incomplete evidence HOLD | hold | unknown | unknown | unknown |
| An immature cutoff HOLDs | hold | unknown | unknown | unknown |

[Sealed declarations/results](enterprise-data-ai-20261226/retail-returns-refund-reconciliation/summary.json)

### 每日能力突破雷达（已核验与未核验分开）

12月26重新取证：Fabric源权限不传、DDL重种；Databricks12月23CT/CDC职责；Snowflakeoffset净变化与AWSzero-ETL新源/状态限制已核。[R1][R3–R8] 未核到12月26新launch，不把更新日期当能力突破或退款bench。

### Sources / 来源

- **[R1] [Fabric Azure SQL Mirroring limitations](https://learn.microsoft.com/en-us/fabric/mirroring/azure-sql-database-limitations)** — Fresh Microsoft Learn fetch on December26: writable primary, source CDC conflict, RLS/object permissions/masks not propagated, DDL reseeds, precision and type restrictions; no customer lag or source change executed.; accessed 2026-12-26.
- **[R2] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Fresh fetch: read-only requesting-user SQL/DAX/KQL and semantic Read, English/region/output restrictions; not refund or inventory authority.; accessed 2026-12-26.
- **[R3] [Databricks SQL Server source setup](https://docs.databricks.com/aws/en/ingestion/lakeflow-connect/sql-server-source-setup)** — Fresh December23 page: CT recommended with PK, CT captures changed rows rather than every operation, CDC history/load differs; source setup is not business event completeness.; accessed 2026-12-26.
- **[R4] [Databricks ingestion privileges](https://docs.databricks.com/aws/en/ingestion/lakeflow-connect/sql-server-privileges)** — Fresh fetch: dedicated ingestion user and source/variant privileges; ingestion identity does not grant every analyst the same source rights.; accessed 2026-12-26.
- **[R5] [Snowflake streams](https://docs.snowflake.com/en/user-guide/streams-intro)** — Fresh fetch: minimal changes between table offsets, stream stores offset not data, SELECT does not advance, committed DML consumption advances; not every intermediate refund business event or automatic source connector.; accessed 2026-12-26.
- **[R6] [BigQuery CDC ingestion](https://docs.cloud.google.com/bigquery/docs/change-data-capture)** — Fresh official search: upserts/deletes, key/ordering/max_staleness and background/runtime-merge tradeoff. Full-page transport failed; no real native PoC or uniform five-platform freshness claim.; accessed 2026-12-26.
- **[R7] [AWS zero-ETL](https://docs.aws.amazon.com/redshift/latest/mgmt/zero-etl-using.html)** — Fresh fetch lists supported databases, applications and self-managed sources; source-specific regional/configuration qualification, not zero business transformations or free capacity.; accessed 2026-12-26.
- **[R8] [AWS zero-ETL considerations](https://docs.aws.amazon.com/redshift/latest/mgmt/zero-etl.reqs-lims.html)** — Fresh fetch: destination read-only, no transformations during replication, Synced-state query default, retained targets after source deletion, collation/trailing-key/PK/independent-database restrictions. Do not weaken query-state or truncate fields for a green reconciliation.; accessed 2026-12-26.

> 面向零售客服/逆向物流/财务、DataAI与identity/SRE；公开来源与合成声明，AI-assisted synthesis，不执行真实退款。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
