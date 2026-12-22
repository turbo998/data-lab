# 制造业 Gold 发布选型 FAQ：各条流水线都绿了，为什么库存经营数据产品仍可能不能发布？

> [English](manufacturing-multisource-gold-release-gates-selection-faq.en.md) · [H5](enterprise-data-ai-20261222/manufacturing-multisource-gold-release-gates/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261222/manufacturing-multisource-gold-release-gates/cards.zh-CN.html)
> 多源经营数据发布架构与合成预算；不运行质量扫描、MLV/Lakeflow/Dataform/Glue、改生产表或批准库存承诺。 Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先定可发布的业务版本**：WMS在库、ERP订单、预留/冻结与物料主数据要按获准范围、时间/版本和受众组合；每表低lag/成功不自动成为共同业务快照。
- **选择周期候选重算**：发布窗口允许、逻辑清晰且可全量核对；**选择依赖增量发布**：需更频繁产品更新、能承担键/删除/重放/状态与发布门禁。相同业务合同通过后再比成本。
- **质量动作不同**：Fabric MLV默认FAIL，Lakeflow默认warn保留坏行；DROP删掉坏行后成功，不证明分母、金额或来源完整。[P1][P3]
- **尊重原生一致性，但别扩大范围**：Snowflake协调dynamic-table cycle有内部snapshot一致性；这不自动修正各外部来源采集时刻/业务口径。[P4]
- **测试存在不代表下游被阻断**：Dataform断言需按依赖显式参与gate；Glue质量分统计规则通过，不是全业务正确率。[P5–P7]
- **发布记录是证据，不是魔法事务**：记录source/version/watermark、质量/完整性、语义/权限与批准结果；用平台实际支持的版本化发布机制，不能靠一个release_id声称跨系统ACID。

## 🎯 客户与架构师 Q&A

### Q1: 为什么多源库存不能只挑每张表最新一版？

WMS库存、ERP订单、预留/冻结和主数据可能分别成功更新，却对应不同业务截止、来源generation或修订。先让业务owner定义在库、可用、在途和承诺等指标，以及允许的共同截止或有界陈旧组合。采集水位、业务有效时间、Gold发布时间和报告期是不同信息；不能按最大timestamp就证明全业务一致。分析Gold只解释获准经营事实，实际可承诺/预留仍由交易权威服务确认。

### Q2: 批重算、持续增量和Lambda/Kappa怎样选择？

若获准发布窗口允许，周期候选重算更容易建立可核参考；持续增量可减少重复处理，但须维护键、更新/删除、迟到修正、回放、状态与版本。Lambda式batch/speed双路需防口径重复实现与拼接重复；Kappa式单路回放则需获准日志/历史保留和可重算合同，不是“用了Kafka就自然统一”。[P8] 不假设batch天然正确或stream天然错误，也不以可重放为由永久保留超出目的的数据。选同一业务/权限/新鲜度范围后，再验证具体平台与成本。

### Q3: FAIL、WARN、DROP分别对库存总额意味着什么？

Fabric MLV默认FAIL，DROP会继续并省略不合格行；Lakeflow默认warn保留坏行，还可选择drop/fail。[P1][P3] 这些是数据处理策略，不是业务批准。DROP后剩余行全满足规则，仍可能少了需要的数量/金额；WARN成功则不等于已阻断坏值。按字段重要性批准隔离、修复、阻断或明确不完整状态，保存原因/行量证据，未知不填0。Lakeflow triggered中的一个flow失败不必然使其他并行flow失败，continuous行为又不同；不要拿单个绿色状态覆盖所有分支。

### Q4: 依赖顺序刷新、snapshot一致性与业务一致性差在哪？

Fabric MLV依赖刷新按lineage组织，update/delete refresh hint有Preview范围，不能把hint中的UNIQUE声明直接当键质量验证。[P2] Snowflake dynamic tables在协调pipeline refresh cycle内提供snapshot一致性，应承认这项原生保证；target_lag则是best-effort陈旧目标而非固定频率或业务SLA。[P4] 即使仓内读了同一时点的输入，那些输入也可能来自不同外部截止。原生事务/刷新范围、来源采集范围、质量规则和Gold发布范围分别记录，不能一概说“平台没有一致性”或“平台已替业务全保证”。

### Q5: Dataform和Glue有质量结果，为什么还需显式发布闸门？

Dataform断言在table创建后运行；要让消费action只在相关断言通过后运行，需要把direct assertions纳入依赖。官方检索内容给出的includeDependentAssertions/dependOnDependencyAssertions默认false，具体依赖覆盖还可优先改写；此页直读失败，生产前应查完整原文和实际compiled DAG。[P5][P6] Glue Catalog与ETL入口能力不同，quality score是已执行规则的通过比例，不是所有行或所有业务约束的正确率。[P7] 质量告警、隔离、阻断和业务批准是不同控制流，必须明确如何接到发布，不凭一张scorecard自动开放Gold。

### Q6: 一个可审核的release manifest应包含什么？

作为建议设计，记录产品/release/语义revision、获准源与extract/schema版本、各源业务/采集水位、键/引用/金额/删除/范围检查、坏行/丢弃/隔离与未知、权限受众、检查run和owner批准。证据只证明它实际检查的范围，manifest本身不实施授权或跨系统事务。候选数据按平台支持的版本/快照/发布机制隔离，gate通过才暴露给consumer；失败时保留明确标水位的上一获准版本或声明不可用，不能把旧版静默叫最新。审计记录按目的/保留保护，不收集不必要敏感明细。

### Q7: TCO与PoC怎样做，才不只比刷新速度？

固定来源体量、业务截止、更新/删除/修订、权限与发布/恢复合同，N合格Gold产品/月；合成A周期候选重算=2800+240N，B依赖增量+gate=8800+90N，在40产品相交，非厂商费率。若重算不满足必需窗口则不合格，不能低价入选。计采集/保留、重算/增量状态、质量扫描、隔离/修复、对账、版本存储、发布/回退、监控与值班。PoC覆盖源晚到/缺失、重复key、空值/删除、不同分支失败、坏行策略、schema/权限变化与上一版本读取；先验证数值/范围/失败语义，再测成本与端到端时效。本轮未执行，不给质量率或刷新P95。

## 🧭 架构、决策树与时序

Bronze来源证据进入Silver质量/完整性校验，候选Gold经独立发布门禁；原生依赖/事务范围与业务release范围明确对应，consumer读取带版本和水位的获准产品。

```mermaid
flowchart TD
 A[制造多源库存Gold] --> B[批准指标/源范围/截止/受众/恢复]
 B --> C{周期重算满足发布窗口?}
 C -->|是| D[候选全量核对与版本化发布]
 C -->|需更频繁/增量| E[依赖增量加键/删除/回放状态]
 D --> F[原生质量与跨源完整性检查]
 E --> F
 F --> G[明确FAIL/WARN/DROP/隔离控制流]
 G --> H{全部必需发布证据合格?}
 H -->|否| I[显式阻断/旧版标水位/不可用]
 H -->|是| J[Owner批准release与consumer可见性]
 J --> K[BI/Data Agent带release和水位回答]
```

```mermaid
flowchart LR
 W[Approved WMS extract] --> B[Bronze scope/schema/version evidence]
 E[Approved ERP extract] --> B
 M[Reservations and master-data extracts] --> B
 B --> S[Silver keys references types deletes and quality]
 S --> C[Isolated candidate Gold release]
 C --> G[Release acceptance gate]
 Q[Native checks plus cross-source reconciliation] --> G
 P[Semantics audience and owner approval] --> G
 G --> R[Qualified versioned Gold consumer]
 G --> F[Explicit block/stale/unavailable state]
 R --> A[BI/Data Agent with watermark]
 A --> T[Separate inventory promise authority]
```

```mermaid
sequenceDiagram
 participant O as Source owners
 participant P as Transformation pipeline
 participant G as Release gate
 participant C as Gold consumer
 O->>P: Approved extracts with scope/revision/watermarks
 P->>P: Native refresh and configured row/quality actions
 P-->>G: Candidate outputs and actual branch/check outcomes
 G->>G: Reconcile required sources keys deletes amounts and audiences
 alt Required evidence missing or failed
 G-->>C: Explicit block or approved older release with watermark
 else Qualified release approved
 G-->>C: Versioned product and evidence scope
 end
 Note over O,C: Proposed architecture only; no cloud pipelines, quality scans or publication executed
```

![多源制造Gold：成功状态到可发布业务版本](enterprise-data-ai-20261222/manufacturing-multisource-gold-release-gates/architecture.zh-CN.svg)

**pipeline绿不是全业务正确；DROP成功不是完整总额；native快照不自动同步外部截止；manifest不是跨系统ACID或授权。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用画像 | 原生质量/刷新合同 | 发布边界与责任 | TCO/PoC重点 |
| --- | --- | --- | --- | --- |
| Fabric MLV [P1][P2] | 湖仓medallion与依赖刷新 | 默认FAIL/可DROP；lineage refresh与Preview hints分开 | 丢弃量/必需字段/keys/外部截止与consumer gate | Spark/刷新/质量/隔离/版本/对账；不把hint当校验 |
| Databricks Lakeflow [P3] | 受管流/批数据产品 | 默认warn、drop/fail；triggered并行和continuous范围不同 | invalid/metrics缺失、跨表验证、flow到release控制 | pipeline/状态/重放/质量/隔离/控制流与值班 |
| Snowflake dynamic tables [P4] | 仓内依赖产品与可控发布 | cycle内snapshot一致性；target lag best-effort | 外部来源截止、原生pipeline边界、实际lag与审批 | warehouse/刷新/历史/发布版本；目标不当SLA |
| BigQuery+Dataform [P5][P6] | SQL DAG与显式质量依赖 | post-table assertions、SQLX unit mocks与依赖flags不同 | 断言需参与compiled graph；最新scorecard非历史release证据 | BQ/断言/编译/版本/发布；依赖页全文仍待核 |
| AWS Glue DQ [P7] | Data Catalog或ETL质量控制 | 入口能力不同；score统计规则通过，不是全行正确率 | 质量结果与隔离/阻断/批准控制流分别配置验证 | ETL/扫描/隔离/修复/存储/监控/事件与值班 |

尊重每个平台实际的原子/依赖范围，同时对业务范围、外部水位和未检查约束保留明确边界，不做原生质量产品排行。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月；N相同体量/周期/变更、权限与恢复的Gold产品。A周期候选重算，B依赖增量+发布gate；均满足同发布合同才可比，实际扫描/计算/状态/回退需报价。

`A = 2800 + volume × 240; B = 8800 + volume × 90`

| 合格同scope Gold产品/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 5,200 | 9,700 |
| 40 | 12,400 | 12,400 |
| 100 | 26,800 | 17,800 |

合成Gold实施预算交点: **40** matched Gold data products/month. 40产品仅为固定假设预算线交点，不是质量产品限制、刷新吞吐或业务正确率。

未运行MLV/Lakeflow/dynamic tables/Dataform/Glue或任何真实源/质量扫描；无实测质量分、丢弃率、完整率、发布时效或生产批准。Dataform依赖细节为官方检索证据。


## 🛠️ 售前与生产落地 Checklist

- [ ] 批准业务指标、源范围/截止、版本和受众
- [ ] 区分native snapshot/依赖范围与外部业务水位
- [ ] 按字段重要性批准FAIL/WARN/DROP/隔离
- [ ] 完整性/坏行/未知不被成功状态或0掩盖
- [ ] 断言和必需源显式参与release控制流
- [ ] 候选/获准/旧版consumer机制按平台能力验证
- [ ] 记录run/源/语义/权限与owner批准证据
- [ ] 同合同验晚到/删除/并行失败/回退与完整TCO

### 每日能力突破雷达（已核验与未核验分开）

当前Fabric MLV文档把默认FAIL、DROP计数和Preview refresh hints分开；Lakeflow当前说明triggered与continuous的fail作用域不同。[P1–P3] Dataform当前文档已列SQLX依赖mock单测及最新scorecard覆盖行为，不能把mock通过当线上release验收；消费gate仍需显式断言依赖。[P5][P6] 本轮未跑云上质量检查。

### Sources / 来源

- **[P1] [Fabric MLV data-quality actions](https://learn.microsoft.com/en-us/fabric/data-engineering/materialized-lake-views/data-quality)** — FAIL is default; DROP continues with invalid rows omitted and count signals. Row/column quality checks do not automatically establish a complete multi-source business release.; accessed 2026-12-23.
- **[P2] [Fabric MLV dependency refresh and hints](https://learn.microsoft.com/en-us/fabric/data-engineering/materialized-lake-views/create-materialized-lake-view)** — Lineage/schedules refresh dependencies in order. Update/delete refresh hints have Preview scope; a declared unique hint is not by itself evidence that business keys were independently validated.; accessed 2026-12-23.
- **[P3] [Lakeflow expectations](https://docs.databricks.com/aws/en/ldp/expectations)** — Default warn retains invalid records; drop/fail differ. Triggered parallel flows and continuous-flow failure have different scopes; fail metrics/unsupported object types need explicit monitoring.; accessed 2026-12-23.
- **[P4] [Snowflake dynamic-table lag and consistency](https://docs.snowflake.com/en/user-guide/dynamic-tables/target-lag)** — Target lag is best-effort staleness, not a fixed interval/SLA. Native snapshot consistency applies within a coordinated pipeline refresh cycle, not an automatic common business cutoff across independently ingested source systems.; accessed 2026-12-23.
- **[P5] [Dataform assertions and unit tests](https://docs.cloud.google.com/dataform/docs/test-data)** — Built-in assertions run after table creation; controlled SQLX unit mocks differ from production checks. Latest Knowledge Catalog scorecards can overwrite prior results, so release-specific evidence needs its own lifecycle.; accessed 2026-12-23.
- **[P6] [Dataform assertion dependencies](https://docs.cloud.google.com/dataform/docs/dependencies)** — Official indexed excerpts explicitly require assertion dependencies to gate consumers. Direct dependency flags default false and specific overrides take precedence. Full page retrieval failed this round; validate the actual compiled graph before production.; accessed 2026-12-23.
- **[P7] [AWS Glue Data Quality](https://docs.aws.amazon.com/glue/latest/dg/glue-data-quality.html)** — Catalog versus ETL entry points have different row-level-result capabilities. The quality score is the percentage of evaluated rules that pass, not a measured percentage of all correct business records or an automatic release certificate.; accessed 2026-12-23.
- **[P8] [Azure batch/stream architecture patterns](https://learn.microsoft.com/en-us/azure/architecture/databases/guide/big-data-architectures)** — Lambda separates batch/speed paths; Kappa uses one replayable processing path. Pattern names do not remove correction/retention/business-publication responsibilities; no low-level algorithm/source implementation is proposed.; accessed 2026-12-23.

> 制造Gold数据产品发布、质量与批流架构研究；不是原生质量基准、库存执行、算法/存储源码研究或生产放行。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
