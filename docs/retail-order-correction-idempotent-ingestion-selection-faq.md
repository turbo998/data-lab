# 零售订单补数选型 FAQ：重跑任务为什么会重复、漏更正，甚至让已取消订单重新出现？

> [English](retail-order-correction-idempotent-ingestion-selection-faq.en.md) · [H5](enterprise-data-ai-20261223/retail-order-correction-idempotent-ingestion/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261223/retail-order-correction-idempotent-ingestion/cards.zh-CN.html)
> 订单补数架构与本地合成完整版本投影；无真实交易、云写入、checkpoint重置、目标清空或财务过账。 Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **投递去重、批次提交和订单当前状态是三层**：同event重复、同业务键新更正、同批次重试不能用一个ID解决。
- **选A合格托管增量/merge**：源变更与目标键/版本/删除合同均满足；选B显式重放账本加业务投影**：跨sink/补数复杂且团队能维护状态/对账。缺少删除/版本语义的便宜方案先不合格。
- **Reset通常重置读取进度，不自动清目标**：Fabric Copy job和Glue bookmarks均须另核目标写法；Lakeflow ForEachBatch full refresh也不替任意sink清理。[P1][P2][P8]
- **合成7次投递不是7笔当前订单**：原始upsert金额盲加550；按可信完整版本保留2笔当前订单120+80=200，取消记录保留tombstone，旧版本重放不复活。
- **原始审计和当前Gold别混**：Bronze保留合格原始历史并非错误；需要幂等的是获准业务投影，不是擅自删掉全部重复/更正证据。
- **不确定要显式待审**：同event不同内容、同最高版本冲突、版本来源不可信或金额未知都不能任选最新到达/最大金额，不能静默补零。

## 🎯 客户与架构师 Q&A

### Q1: 把订单号设成dedup key，为什么会把正确更正也吞掉？

同订单可有合法新版本，把所有同订单记录去重会丢120对100的更正；反之只按event_id去重又挡不住另一event携带旧版本。明确source/store/order等真正业务键、唯一事件ID、每键可信单调revision、完整快照还是patch、删除/tombstone和历史范围。本轮例子明确是单币种USD的完整订单状态版本，不处理patch、金额流水或跨源版本比较。若真实源没有可信排序，先补获准合同，不用本地接收时间或金额MAX假装找到了正确新版本。

### Q2: Fabric或Glue reset后重新读全量，为何不能默认会覆盖旧数据？

Fabric官方明确Reset清watermark/checkpoint而不改目标；append可能重叠，merge/upsert/overwrite还取决于目标能力/键/映射。[P1] watermark路径也无法天然捕获源delete，后续NULL watermark行不会满足比较；有CDC和匹配write语义才是另一路合同。Glue rewind/reset也不清target，只追踪适用source state；pause与更新bookmark不同。[P8] 补数前应先定影子目标/版本化重建或合格幂等投影与回滚对账，而不是在生产上照抄truncate、关闭检查或清checkpoint。本轮均未执行。

### Q3: Databricks txnAppId/txnVersion可否保证所有sink永不重复？

这对标识可在适用Delta写入范围识别重试；Lakeflow ForEachBatch full refresh会从0重启batch_id，需要新的app ID以免新批被当旧批跳过；任意外部target并不自动重建。[P2] 官方多sink例子也说明Delta保护不自动延伸到JSON。原生Delta streaming sink有自身提交保证，但不替上游业务重复、新checkpoint周期或全部外部sink提供一个共同业务事务。[P3] 若确实要跨目标原子发布，应另选并验证合格事务/发布协议，不笼统否认平台其他事务能力，也不把串行foreach写成功当已全部原子可见。

### Q4: Snowflake COPY去重与MERGE为什么仍需业务前置规则？

COPY识别的是特定table的file load状态，不是订单revision；load metadata有64天到期/旧文件条件，FORCE可重载而重复。[P4] MERGE若同一目标匹配多个冲突source会按配置报错或不确定，未匹配重复source还可各插一行。[P5] 先按可信业务键/版本形成唯一候选，并保留冲突队列与原始证据，再做适用merge。不能用任意MAX(amount)或关闭nondeterministic检查来“修好”语义。当前DML error logging若启用，还需核逐行结果，不能拿query completed替代全部应用。

### Q5: BigQuery的exactly-once或insertId能直接推出订单不重复吗？

官方索引核到application-created stream配合offset可做该stream内exactly-once write；default stream/其他API合同不同。insertId说明明确best-effort，不能依赖它证明没有重复；相同ID不同内容也不是稳定业务更正选择。[P6][P7] 即使某次传输只写一次，同订单的新旧版本/不同event/新stream补数仍要业务投影合同。本轮Google全文直取失败，未测client恢复/offset持久化或任何project配置，不给平台exactly-once端到端背书。

### Q6: 本地7条记录如何得到200，而不是550？

订单one：v1金额100、相同e1再投一次、v2金额120、之后另一个e6又带v1；订单two金额80；订单three金额50后v2取消。盲加所有upsert金额是550。模块先核event ID内容冲突，再按(store,order)保留可信最高完整revision，取消仍作为tombstone，得one金额120与two金额80合计200（两笔当前订单，另有一条取消状态）。重复投递计1。倒序输入结果一致，只证明这些显式假设下的局部函数；不发现未到达数据、不推导CDC transaction、税费/退款分录或财务收入。同最高revision冲突或金额未知时complete total为null，已知部分单列，不能冒称全量。

### Q7: TCO与PoC怎样比较才不偷换exactly-once单位？

固定源变更/补数范围、可信键和version、删除/未知、历史保留、目标可见性/保护/恢复和业务对账SLO。合成A托管增量=1400+650N、B显式重放投影=4400+150N，N百万同合同完整状态变更/月，在600万/月相交，不是vendor写入费率或吞吐拐点。先满足业务合同再比价。计源读取/CDC、raw保留、去重状态/merge、补数影子与切换、多sink回执、失败/冲突/人工核验与值班。获准synthetic/sandbox PoC覆盖duplicate、new app/checkpoint周期、旧revision晚到、tombstone重放、同版本冲突、未知金额、多sink部分失败与对账；本轮无云吞吐、RPO/P95、重放成功率或业务收入实测。

## 🧭 架构、决策树与时序

获准原始变更保留来源/事件与业务revision，读取进度和目标提交分别留证；先验业务候选/冲突再构建版本化当前投影，保留tombstone和未知，逐sink对账后才发布获准Gold。

```mermaid
flowchart TD
 A[零售订单补数与更正] --> B[固定键/完整版本/可信顺序/删除合同]
 B --> C[记录源游标与目标状态/重放epoch]
 C --> D{托管路径满足全部业务/目标语义?}
 D -->|是| E[合格managed增量与merge]
 D -->|否| F[显式重放账本/投影或其他合格路径]
 E --> G[核event ID与每键最高revision冲突]
 F --> G
 G --> H{未知/冲突/目标回执已解?}
 H -->|否| I[显式待审; 完整总额null]
 H -->|是| J[保留tombstone并发布当前投影]
 J --> K[按sink核对与获准切换/恢复]
 N[不清生产目标或关闭检查] -.-> K
```

```mermaid
flowchart LR
 S[Approved complete source revisions] --> B[Bronze immutable permitted raw history]
 B --> E[Event identity and conflict validation]
 E --> V[Per-key authoritative revision and tombstone gate]
 V --> P[Versioned current-order projection]
 P --> G[Approved Gold current-state products]
 P --> X[Independent qualified external sinks]
 G --> R[Per-sink receipts and business reconciliation]
 X --> R
 C[Source cursor checkpoint and replay epoch] --> E
 U[Unknown/conflict evidence queue] --> V
 R --> A[Owner-approved publish or explicit HOLD]
```

```mermaid
sequenceDiagram
 participant O as Data owner
 participant S as Approved source
 participant P as Replay projection
 participant T as Qualified sinks
 O->>P: Approved keys revisions deletion and replay scope
 S-->>P: Whole-state records plus source evidence
 P->>P: Validate IDs and revision conflicts; retain tombstones
 P->>T: Only qualified versioned projection writes
 T-->>P: Scoped per-sink outcomes or partial failure
 P-->>O: Reconciled current state or explicit unknown/HOLD
 Note over O,T: Synthetic local example only; no source reset, target clearing or cloud writes
```

![订单补数：原始投递到可信当前状态](enterprise-data-ai-20261223/retail-order-correction-idempotent-ingestion/architecture.zh-CN.svg)

**投递一次不是业务唯一；重置进度不是清目标；文件去重不是订单更正；tombstone/冲突/未知不能静默丢弃。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用画像 | 读取/写入去重范围 | 仍需业务合同 | PoC/TCO重点 |
| --- | --- | --- | --- | --- |
| Fabric [P1] | 合格Copy job source/destination | watermark/CDC及配置目标write | Reset非清目标；NULL/delete与keys分开 | source范围/merge key/补数epoch/对账 |
| Databricks [P2][P3] | Delta流与定制多sink | 原生sink、ForEachBatch、txn pair分开 | full refresh周期/外部sink/完整revision | app/checkpoint/目标回执/冲突/恢复 |
| Snowflake [P4][P5] | 文件入仓加current-state merge | table file-load metadata与MERGE不同 | 文件/到期/FORCE非业务键；source冲突须解 | 文件身份/候选唯一/逐行错误/对账 |
| BigQuery [P6][P7] | 合格stream/offset及业务投影 | offset stream内；insertId为best-effort | 新stream/上游重复/更正不是传输保证 | client恢复/业务版本/边界；全文未直取 |
| AWS Glue [P8] | 合格bookmark source与湖仓目标 | source进度/state/rewind与target分离 | reset/pause不清目标或定义业务新版本 | source path/context/影子目标/回执/ops |

比较同一可恢复业务投影，不把event、file、batch、stream offset、订单键和多sink提交混成一个exactly-once单位。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月；N百万同合同完整状态变更，固定键/版本/删除/未知/保护/对账/恢复。A合格托管增量，B显式重放投影；非写入报价或云性能。

`A = 1400 + volume × 650; B = 4400 + volume × 150`

| 百万完整状态变更/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 0.5 | 1,725 | 4,475 |
| 6 | 5,300 | 5,300 |
| 30 | 20,900 | 8,900 |

合成补数实施预算交点: **6** million matched whole-state revisions/month. 6百万/月仅为预算交点；不合格删除/版本/目标语义路线不参与比较。

本地7次投递合成当前投影200 USD；无CDC解析、真实订单、云SQL/写入、checkpoint reset、target清空或财务确认。Google仅官方索引，无exactly-once端到端测试。


## 🛠️ 售前与生产落地 Checklist

- [ ] 事件ID、业务复合键与source revision分别定义
- [ ] 明确完整状态/patch、删除和可信顺序来源
- [ ] raw审计与当前Gold投影分层
- [ ] 源读取进度/epoch与目标提交分开
- [ ] 每键候选唯一且冲突/未知显式待审
- [ ] tombstone防旧版本重放复活
- [ ] 多sink部分失败/回执与发布恢复经过PoC
- [ ] TCO同scope比较，不清生产/关闭检查掩盖问题

### 每日能力突破雷达（已核验与未核验分开）

已独立核到真正12月23日新发布：Zerobus Ingest persistent streams为Beta，支持其限定stream/offset范围的exactly-once与失败resume；发布分阶段，客户workspace未验。[P9][P10] 应用须先持久化stream ID及offset→source映射，按resume watermark重放；相同内容用新offset仍可重复，durable还先于目标可见。它不替代订单业务版本、tombstone、多sink事务或财务对账，也不把所有REST/SDK都升级为同能力。Fabric Reset、ForEachBatch周期和Snowflake MERGE边界仍各自有效。[P1–P5] 未启用Beta或测试云效果。

### Sources / 来源

- **[P1] [Fabric Copy job incremental state and reset](https://learn.microsoft.com/en-us/fabric/data-factory/incremental-copy-job)** — Reset clears incremental state, not target data. Append may duplicate on replay; configured overwrite/merge/upsert depends on destination/keys. Watermark rows need changed comparable values; null watermarks in later loads and physical deletes have distinct scope from CDC. No jobs reset.; accessed 2026-12-24.
- **[P2] [Databricks Lakeflow ForEachBatch](https://docs.databricks.com/aws/en/ldp/for-each-batch)** — Pipeline full refresh resets batch IDs/checkpoints, not arbitrary sink data. Delta txnAppId/txnVersion identify retried writes in their applicable scope; reset cycles need a new app ID. Example Delta writes do not protect the separate JSON sink. Not Auto CDC semantics or a universal cross-target transaction.; accessed 2026-12-24.
- **[P3] [Databricks Delta streaming source and sink](https://docs.databricks.com/aws/en/structured-streaming/delta-lake)** — Native sink guarantees and input-change handling differ from arbitrary foreachBatch. skipChangeCommits skips changes, not update/delete propagation; falling behind retention must not be hidden with ignoreMissingFiles. No streaming job or cleanup executed.; accessed 2026-12-24.
- **[P4] [Snowflake file load metadata](https://docs.snowflake.com/en/user-guide/data-load-considerations-load)** — Per-table file load metadata has expiry and file-status rules. FORCE ignores load metadata and can duplicate data. File identity/deduplication is not business-key/current-revision selection.; accessed 2026-12-24.
- **[P5] [Snowflake MERGE duplicate join behavior](https://docs.snowflake.com/en/sql-reference/sql/merge)** — Multiple source matches can make updates/deletes nondeterministic; unmatched duplicate source rows can each insert. Deterministic business precedence must be defined before merge. Current error-logging scope can also separate overall statement completion from per-row application.; accessed 2026-12-24.
- **[P6] [BigQuery Write API stream offsets](https://docs.cloud.google.com/bigquery/docs/write-api-best-practices)** — Official indexed docs state application-created stream offsets can provide exactly-once writes within that stream. Direct retrieval failed. This does not certify upstream event uniqueness, new-stream replay or latest business revision.; accessed 2026-12-24.
- **[P7] [BigQuery insertId best-effort deduplication](https://docs.cloud.google.com/bigquery/docs/write-api-rest)** — Official indexed docs explicitly describe best-effort insertId deduplication, not a guarantee of no duplicates, and require identical content for identical IDs. Direct page retrieval failed; no write calls or product tests.; accessed 2026-12-24.
- **[P8] [AWS Glue job bookmarks](https://docs.aws.amazon.com/glue/latest/dg/monitor-continuations.html)** — Source state and supported source semantics matter. Rewind/reset does not clean targets; pause does not advance bookmarks. Changes to source path/transformation context can invalidate assumptions. No bookmarks reset or targets deleted.; accessed 2026-12-24.
- **[P9] [Databricks December 23 persistent-stream release](https://docs.databricks.com/aws/en/release-notes/product/2026/december)** — The release page dates Zerobus Ingest persistent streams Beta to December 23, 2026 and warns releases are staged. This does not certify deployment in a customer's workspace or business-level deduplication.; accessed 2026-12-24.
- **[P10] [Zerobus persistent-stream semantics](https://docs.databricks.com/aws/en/ingestion/zerobus-persistent-streams)** — Beta tracks stream ID/offset, not content. Durable stream ID and offset-to-source mapping are client responsibilities; replay after the resume watermark. New offsets can duplicate the same record; durability precedes table visibility. SDK/API/format limitations differ from REST or arbitrary sinks. No preview enabled or API invoked.; accessed 2026-12-24.

> 补数架构/合成当前投影；非财务收入、CDC验证或云性能benchmark。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
