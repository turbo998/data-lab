# 零售批流湖仓选型 FAQ：铜银金是质量分层，Lambda/Kappa 是处理路径，实时不取消重算

> [English](retail-medallion-batch-stream-contract-selection-faq.en.md) · [H5](enterprise-data-ai-20261220/retail-medallion-batch-stream-contract/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261220/retail-medallion-batch-stream-contract/cards.zh-CN.html)
> 合成全渠道零售架构与预算；未处理真实订单/会员事件、运行stream或测量实时性能。 Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric**：已有BI/OneLake团队用Bronze/Silver/Gold定义质量，选择lakehouse/warehouse组合；shortcut减少复制但不自动提高源质量，分层不等于三份无条件原始数据。[B1]
- **Databricks**：Lakeflow streaming tables适合增量/有界状态，materialized views适合重算型SQL结果；query/维表更新对旧数据行为不同，不把streaming当永远最新的Gold。[B2][B3][B4]
- **Snowflake**：Dynamic Tables可声明Gold依赖与staleness，但target lag不是refresh interval/SLA，DOWNSTREAM无consumer会不自动刷新；监控实际水位。[B5]
- **BigQuery / AWS**：Continuous stateful/stream-table Preview有权限与语义限制，Flink checkpoint也只解决部分processing状态；维表、重放、输出权限和业务动作要独立管理。[B6][B7][B8][B9]
- **共同门禁**：Medallion可搭Lambda或Kappa；前者分hot/cold结果避免重复，后者保留可重放事件与版本。不直接用未对账live聚合批准库存/付款，Gold口径与OLTP事务分开。[B10]

## 🎯 客户与架构师 Q&A

### Q1: 零售客户真正需要哪个“实时”结果？

运营看板可能要当前订单趋势，财务要对账净销售，会员归因要处理迟到/退款/实体变更。先定义event time、business day、币种、退款日期、维度有效时间与as-of，给live和reconciled结果不同明确标签。实时能看见新记录，不代表历史口径、维表和业务资格自动正确。

### Q2: Medallion与Lambda/Kappa为什么不是互斥选项？

Bronze/Silver/Gold定义质量与用途；Lambda/Kappa定义处理/重算路径。可以在铜银金里同时有batch与stream，或用保留log的单流逻辑。Layer可为逻辑schema、lakehouse/warehouse组合，不是每层强制三份所有PII副本。原始保真/retention要合乎用途与owner规则，不等于永久legal WORM。[B1][B2][B10]

### Q3: Lambda什么时候值得承担双逻辑成本？

历史重算复杂、需要独立财务/监管对账，或stream框架不能表达同样SQL语义时，cold path可能有价值。Hot/cold必须共享metric/维度/排除规则与cutoff，serving边界避免同一订单计两次。不要简单SUM两个结果；late refunds、delete和backfill要有版本化重述，双路径漂移计入运维。[B10]

### Q4: Kappa是否意味着不再做batch/replay？

不。统一stream逻辑减少两套代码，但历史问题/新规则仍需重放。验证log/archive retention覆盖业务窗口、source corrections/维表版本、replay速度与独立输出切换。保留旧结果到replay验收，不能重算中混用新旧口径或自动触发历史业务付款。Single path不等于无限状态或零维护。[B10]

### Q5: Databricks streaming与MV如何影响Gold？

Streaming tables通常只处理input一次，改变query只影响新行，旧行要full refresh；stream-static joins不随维表变化重算。MV在refresh时维持所定义SQL结果，可处理更新/迟到和维表变化，但不保证SQL业务口径正确，也不总incremental/毫秒级。Serverless/classic更新策略不同，choose based on同语义与recompute需求，不只低延迟。[B3][B4]

### Q6: Snowflake写60秒lag就保证每分钟正确吗？

不。最低target lag60秒是validation边界，target是best-effort staleness，不是refresh时钟或应用SLA。刷新完成、pipeline深度、warehouse与queries影响actual lag。DOWNSTREAM没有实际downstream consumer可永不自动refresh且不警告。按coherent pipeline范围与实际水位验收，不拿成功DDL证明看板实时。[B5]

### Q7: BigQuery stream-table能自动修正旧会员归因吗？

不。Preview每事件使用processing time最新可用dimension snapshot，维表变化影响后续events，不回写之前matched rows，最小max_staleness5分钟也不是实时无延迟承诺。Continuous SQL/source/mutation/runtime有范围限制，RLS/CLS不支持，须预先隔离输入/输出和trusted service scope，受保护Gold仍在适用权限路径消费；不能为stream绕过源保护。[B6][B7]

### Q8: Checkpoint与exactly-once能保证业务只执行一次吗？

不能直接等同。Flink checkpoint/snapshots恢复application state，connector/sink、source retention、operator版本与业务ledger另外核验。重播可再次产生建议/事件，不应自动再次采购/付款。设定idempotency、approved版本与幂等consumer，明确哪些结果仅分析、哪些业务动作需原OLTP审批。本研究不改变checkpoint或运行stream。[B8][B9]

### Q9: TCO与验收如何避免“batch免费、stream更快”误判？

固定source量、updates/deletes、late窗口、维表变化、query/重算/历史retention和SLA。计入常驻/按需compute、state、archive、batch/stream重复逻辑、MVfull refresh、source reads、网络、权限与on-call。用同结果/水位/口径比较，不把服务支持或best-effort target当已实测性能；库存与支付依然原系统验证。

## 🧭 架构、决策树与时序

订单/会员进入受治理Bronze，Silver处理质量/迟到/删除与实体版本；Gold维护批准live/reconciled指标。Batch/stream与重放共享语义，业务动作回到原OLTP。

```mermaid
flowchart TD
 A[零售运营与对账] --> B{历史重算与框架能力?}
 B -->|复杂cold对账独立| L[Lambda hot/cold共享语义与cutoff]
 B -->|同stream逻辑可重放| K[Kappa retention/replay/版本验收]
 L --> M[Bronze Silver Gold质量合同]
 K --> M
 M --> C{既有平台?}
 C -->|Fabric| F[Lakehouse/warehouse与治理层]
 C -->|Databricks| D[Streaming/MV重算语义]
 C -->|Snowflake| S[Dynamic Tables actual lag]
 C -->|BigQuery/AWS| W[CQ Preview/Flink范围]
 F --> G[同口径 水位 权限/重算验收]
 D --> G
 S --> G
 W --> G
```

```mermaid
flowchart LR
 O[OLTP/会员] --> B[Bronze原值/retention]
 B --> S[Silver质量/迟到/删除/实体版本]
 S --> H[Hot增量路径]
 B --> C[Cold或统一replay]
 H --> G[Gold共享metric/cutoff]
 C --> G
 D[维表/规则/权限版本] --> S
 D --> G
 G --> A[Live/reconciled BI/问数]
 A --> P[业务建议/原OLTP审批]
 R[Replay结果校验/独立输出切换] --> G
```

```mermaid
sequenceDiagram
 participant S as Source
 participant Q as Silver
 participant G as Gold
 participant R as Replay
 participant B as 业务
 S->>Q: 原值/event time/版本/changes
 Q->>G: 已验证增量与维度状态
 G-->>B: Live/reconciled结果/水位
 R->>G: 同批准逻辑历史重算与cutoff
 G->>G: 验证避免hot/cold重复及口径漂移
 B->>B: 原事务权限/状态/幂等审批
 Note over G,B: Stream/checkpoint不自动授权付款或采购
```

![批流Medallion：质量、重算、Gold与业务执行分离](enterprise-data-ai-20261220/retail-medallion-batch-stream-contract/architecture.zh-CN.svg)

**质量分层、处理路径与事务授权不同；实时聚合、checkpoint或target lag不证明完整Gold或业务成功。**

## 📊 平台与架构选型矩阵

| 平台/架构 | 客户与层/路径 | 重算/质量/权限边界 | 开发运维成本 | TCO与验收门禁 |
| --- | --- | --- | --- | --- |
| Fabric [B1] | OneLake层或Bronze/Silver+Gold warehouse | Quality层/shortcuts不保证源正确或事务授权 | BI复用；各层用途/权限/语义治理 | Capacity/storage/flow/replay/权限/人力 |
| Databricks [B2][B3][B4] | Streaming增量或MV重算 | 旧行/维表/query变化不同；MV不是业务真值保证 | 统一工程，watermark/CDC/full refresh与版本 | Serverless/classic、state/MV/replay/运行 |
| Snowflake [B5] | Dynamic Tables Gold依赖 | Target lag best-effort，DOWNSTREAM缺consumer | 声明SQL少协调；actual lag/cutoff/semantic维护 | Warehouse/refresh/full-incremental/storage/on-call |
| BigQuery [B6][B7] | Continuous stateless/stateful Preview +Gold | Processing-time snapshot非历史重算；CQ无RLS/CLS | 输入/输出隔离、service scope与regular Gold权限 | CONTINUOUS slots/state/snap scans/model/replay |
| AWS [B8][B9] | Flink sources/operators/sinks +湖仓 | Checkpoint不永久archive或业务exactly-once | Managed托管，代码/connector/state/replay自负责 | Kinesis/MSK/Flink/state/storage/sinks/运营 |

按同event-time/维表有效时间/metric/cutoff/replay合同比较。处理时正确的SQL结果、不丢event与完整业务正确性分别验收。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A Lambda与B统一stream/replay路径预算，volume为GB处理/月，双方同Gold/retention/权限合同。不是provider价目或实际毫秒性能；双逻辑与历史重算另计。

`A = 1000 + volume × 8; B = 4000 + volume × 2`

| GB处理/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 1,800 | 4,200 |
| 500 | 5,000 | 5,000 |
| 2,000 | 17,000 | 8,000 |

合成批流路径成本交点: **500** GB processing/month. 纳入state/archive/常驻compute、cold/MVfull refresh、重放与人力；交点不证明Kappa或Lambda一定更优。

PoC目标（非测量）：同订单/会员/维表事件的重复、late/delete、规则变化、hot-cold边界/replay、Gold金额/行数与权限/水位。无真实stream、数据重放或业务执行。


## 🛠️ 售前与生产落地 Checklist

- [ ] 定义event/business time、币种、退款与维度有效时间
- [ ] 区分Medallion质量与Lambda/Kappa处理路径
- [ ] Bronze用途/retention受治理，不默认永久全量PII
- [ ] Silver验证重复/late/delete/unknown与实体版本
- [ ] Hot/cold/replay共用语义与cutoff，避免重复
- [ ] Streaming/MV/CQ维表重算和Preview权限范围明确
- [ ] 监控actual lag/state/source与Gold版本，不当target为SLA
- [ ] 业务幂等/审批独立，TCO含replay/状态/双逻辑/on-call

### 每日能力突破雷达（已核验与未核验分开）

本轮核验：Databricksstreaming一次处理与MV在update时重算不同；Snowflaketarget lag强调best-effort和DOWNSTREAM无consumer不refresh；BigQuerystateful/CQ stream-table仍Preview、processing-time snapshot与RLS/CLS范围清楚；AWS增强snapshot和checkpoint并非永久事件存储。没有将低延迟宣传或质量分层当本日发布/实测。[B3][B4][B5][B6][B7][B9]

### Sources / 来源

- **[B1] [Fabric medallion architecture](https://learn.microsoft.com/en-us/fabric/onelake/onelake-medallion-lakehouse-architecture)** — Bronze/raw, Silver/validated, Gold/curated, layer deployment options and shortcuts; quality architecture is not three mandatory copies or legal WORM.; accessed 2026-12-21.
- **[B2] [Databricks medallion](https://docs.databricks.com/aws/en/lakehouse/medallion)** — Nov 19: recommended logical quality layers, raw/batch-stream inputs, Silver dedup/late data, Gold business semantics.; accessed 2026-12-21.
- **[B3] [Databricks streaming tables](https://docs.databricks.com/aws/en/ldp/concepts/streaming-tables)** — Nov 13: input once, bounded state/watermarks, query/dimension changes don't recompute old rows without refresh, CDC for mutations.; accessed 2026-12-21.
- **[B4] [Databricks materialized views](https://docs.databricks.com/aws/en/ldp/concepts/materialized-views)** — Correct query result at update, not perpetual business truth; serverless incremental versus classic full refresh, not all queries incremental or millisecond update.; accessed 2026-12-21.
- **[B5] [Snowflake target lag](https://docs.snowflake.com/en/user-guide/dynamic-tables/target-lag)** — Best-effort staleness, not interval/SLA; minimum60s, coordinated dependency scope and DOWNSTREAM without consumers won't auto-refresh.; accessed 2026-12-21.
- **[B6] [BigQuery continuous queries](https://docs.cloud.google.com/bigquery/docs/continuous-queries-introduction)** — Stateful operations Preview, source/mutation/SQL/region/runtime limits; row/column security unsupported, not all BigQuery SQL.; accessed 2026-12-21.
- **[B7] [BigQuery stream-table joins](https://docs.cloud.google.com/bigquery/docs/continuous-query-stream-to-table-joins)** — Preview processing-time snapshots, minimum5m staleness, future events affected but prior results not retroactively recomputed.; accessed 2026-12-21.
- **[B8] [AWS Managed Flink](https://docs.aws.amazon.com/managed-flink/latest/java/how-it-works.html)** — Sources/operators/sinks with managed hosting, runtime/configuration/scaling; application semantics/connectors remain owned.; accessed 2026-12-21.
- **[B9] [Managed Flink fault tolerance](https://docs.aws.amazon.com/managed-flink/latest/java/how-fault.html)** — Checkpoints/application versus enhanced snapshots; scoped processing semantics, not full business exactly-once or permanent event archive.; accessed 2026-12-21.
- **[B10] [Lambda/Kappa architectures](https://learn.microsoft.com/en-us/azure/architecture/databases/guide/big-data-architectures)** — Nov 3: Lambda cold/hot logic complexity, Kappa one stream/replay/long-term event storage; customer goals and retention/compute matter.; accessed 2026-12-21.

> 全渠道零售批流架构学习；全部预算合成，没有真实订单/会员数据、stream benchmark或付款/采购。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
