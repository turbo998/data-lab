# 制造订单积压选型 FAQ：订单流量、日结余额与里程碑快照不能混算

> [English](manufacturing-order-backlog-snapshots-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/manufacturing-order-backlog-snapshots/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/manufacturing-order-backlog-snapshots/cards.zh-CN.html)
> 制造销售订单/供应链积压看板与Data+AI参考，只有合成维护预算；不读真实订单或运行cloudCDC/MV，不排产、释放订单或控制设备，不宣称库存/延迟实测。 Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **业务要看flow还是balance先说清**：新增/取消/交付事件、某日open余额和订单milestone状态是三类事实；periodicbalance不能跨日期SUM。[B1]
- **日结/分钟看板先评估简单batch/增量**：不为“实时”先买双Lambda路径；需要state/replay才核Kappa的retention/keys/更正和来源完整性。
- **Snapshot与CDC不是同样输入**：缺key可能是source删除也可能partialextract；Lakeflow统一SCD1需要authoritative完整snapshot与同排序域，不能强行合并。[B2][B3]
- **DT/MV刷新成功不证明全部base与业务freshness**：Snowflakebest-effortlag、BigQueryfallback、Redshiftnestedrefresh/AutoMV各有scope。[B4–B7]
- **Gold语义与AI按当前scope只读解释**：订单释放、供应承诺、预留与排产在权威ERP/业务服务，不从analytics余额自动下指令。[B8]

## 🎯 客户与架构师 Q&A

### Q1: 客户要“订单积压越来越少”，为什么不能直接SUM每天open数量？

新增/取消/交付是期间flow，某日未完成数量/金额是balance，订单受理/交付/关闭milestone是accumulatingstate。Periodic余额跨日期SUM会重复计算同一未交付订单，不能作为“当前积压”；应明确期末/指定日/批准平均等定义。[B1] Orderline、产品单位、货币、site、拆分/重复/更正与业务日期角色先固定。Transaction、periodic和accumulatinggold分层，比例保存分子/分母；跨不同单位/currency或跨site重复订单也不能盲加。AI解释哪个时间口径，不擅自补成一个综合库存数。

### Q2: Lambda、Kappa或批量架构如何按团队和SLA取舍？

日结或可容忍分钟级refresh、现有ERP提取/SQL团队，先用受控batch/增量快照与简单gold；不是每天都需要流处理。需要低延迟订单变化与可回放state时，Kappa需完整获准event、稳定key/sequence、late/replay/retention和backfill合同；仅currenttablechange不等全部milestone。Lambda保留batch与speed两条逻辑时要核重复、统一定义和最终对账/成本，不自动比Kappa更稳或更贵。业务SLA/峰值/故障恢复按客户获准PoC验证，没有端到端结果不填vendorP95或保证排产。

### Q3: Databricks CDC FROM SNAPSHOT与feed合并能省掉完整性检查吗？

不能。AUTO CDC与FROM SNAPSHOT的source、keys、sequence及SCD1/SCD2/bitemporal目标不同，SQL/Python当前支持矩阵须核。[B2][B3] 统一snapshot+feed的SCD1要求同排序域/键/类型/triggered等约束；新authoritativesnapshot缺key会当删除，而newerCDC可恢复。[B3] Partialfile、分页未齐、sourceACL变了或字段筛选不能冒充完整snapshot；unknown/HOLD而非批量消掉open订单。保留原始snapshotmanifest/highwater与event版本，currentstate和历史milestone分工，完整性/权限不由API名字保证。

### Q4: Snowflake与BigQuery的自动刷新能保证看板总是最新吗？

SnowflakeDT支持SELECT依赖pipeline与atomicrefresh、ADAPTIVE/full/custom等模式，但targetlag是best-effort且最低60秒，不是固定每秒时钟或整链SLA。[B4] BigQueryMVappend/左侧增量与update/delete/右join变更不同，可能回退basequery，staleness/partition/dependency影响cost和结果；本轮fullfetch失败只据officialsearch。[B5] 原始业务eventage、source完整性、silver/gold、semantic/BIcache和当前roles分别验。刷新成功或query快不证明ERP当前全部变化已到，更不允许AI自动释放订单/供应承诺。

### Q5: Redshift MV/AutoMV如何避免“already up to date”误读？

ManualnestedMV要CASCADE或依赖次序处理，刷新当前MV不自动把所有upstream补齐；SQLconstructs导致incremental或fullrefresh。[B6] AutoRefreshinterval是技术调度，AutoMV是workload驱动机会型优化，不保证任意eligiblequery创建MV；basefallback、资源/支持条件不同。[B7] 不能把某个MV日志“up-to-date”当全source/业务截止成功，也不把不支持DISTINCT/window/outerjoin等强改成错误口径来省刷新。保留真实dependency/watermark/版本与fallback成本，缺源/陈旧/unknown明确HOLD。

### Q6: 五平台PoC/TCO怎样覆盖订单业务，不只测吞吐？

获准synthetic/脱敏PoC核orderline/units/currency/多date角色、snapshot与事件flow、late/取消/复开/拆单、partialextract/缺key、CDC重放、MVdependencies/fallback、semanticcache/currentrole/export。固定opening/flow/ending关系与允许source范围，再评估batch/stream/mixed；实际ERP订单/预留/排产authority独立，DataAgent只读。[B8] 全价含ingest/state/history、refresh/fallback/query/BI/AI、SRE/审计/人工与迁移双跑，nativeunits不当等价性能。合成支持A6200+70N/B18200+30N在N300千积压维护单位各27200，只是预算，不是真吞吐、库存或客户收益。

## 🧭 架构、决策树与时序

ERP订单/事件/完整snapshots→bronze版本/manifest→silverkeys/units/flowstate→transaction/periodic/accumulatinggold→当前rights BI/只读AI；订单authority与控制独立。

```mermaid
flowchart TD
 A[制造订单积压需求] --> B[定义flow/balance/milestone/grain]
 B --> F{需要低延迟state/replay?}
 F -->|否| S[批量/增量snapshot+gold]
 F -->|是| K[获准events/keys/retentionKappa]
 S --> C[Source完整性/单位/版本]
 K --> C
 C --> L{需要双batch/speed逻辑?}
 L -->|是| M[Lambda统一口径/最终对账]
 L -->|否| G[单gold路径]
 M --> G
 G --> V[MV/BI/currentrights/PoC]
 V --> R[只读解释;ERPauthority独立]
```

```mermaid
flowchart LR
 E[ApprovedERPevents] --> B[Bronzeversions]
 S[Authoritativesnapshots] --> B
 B --> Q[Silverkeys/sequence/units]
 Q --> T[Transactionflow]
 Q --> P[Periodicbalance]
 Q --> A[Accumulatingmilestones]
 T --> G[Versionedgold/semantics]
 P --> G
 A --> G
 G --> I[ScopedBI/AI]
 X[Partial/unknown/late] --> H[HOLD]
 I --> N[NoautomaticERPactions]
```

```mermaid
sequenceDiagram
 participant E as ERPowner
 participant D as Dataowner
 participant M as MV/semanticowner
 participant B as Businessreviewer
 E-->>D: Approvedevents/snapshotmanifest
 D-->>M: Completegold/versions orHOLD
 M-->>B: Actualdependencies/freshness/rights
 B->>B: Flow/balance/cutoffreview
 Note over E,B: Refreshgreen isn't ERPauthority
```

![订单积压：flow、余额、milestones分层](enterprise-data-ai-20261226/manufacturing-order-backlog-snapshots/architecture.zh-CN.svg)

**业务flow、余额和milestones、source完整性、native刷新、AI解释与ERP动作不同。未知/HOLD保留原始证据。**

## 📊 平台与架构选型矩阵

| 路径 | 输入/加工 | 事实/语义 | 运维边界 | PoC门禁 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [B1][B8] | Batch/增量raw/silver | Transaction/periodic/accumulating | Semantic/cache/目标RLS | Grain/time/units/currentuser | CU/ingest/BI/AI/审计 |
| Databricks [B2][B3] | Feed/SNAPSHOT/SCD | Current/history/gold | Ordering/absentkeys/完整性 | Partial/late/replay/contracts | DBU/state/retention |
| Snowflake [B4] | Raw/DTpipeline | SELECT/gold/semantic | Lag/mode/dependencies | Actualsource/fallback/rights | Refresh/storage/cloudservices |
| Google [B5] | Raw/MV/basefallback | Exactfacts/currentgold | Mutations/joins/staleness | Native/rules/units待PoC | Query/refresh/storage |
| AWS [B6][B7] | Raw/MV/AutoMV | Flow/balancegold | NestedCASCADE/constructs | Dependencies/recompute/rights | Query/state/MV/AI |

不是五平台最快库存/排产或Lambda/Kappa统一成本排名。事实类型、source完整性、刷新/回退、currentrights与业务SLA分别核。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月：N千积压维护单位；A6200+70N/B18200+30N，300时各27200。不代表库存规模/throughput、nativeprice或客户收益。

`A = 6200 + volume × 70; B = 18200 + volume × 30`

| 千积压维护单位N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 75 | 11,450 | 20,450 |
| 300 | 27,200 | 27,200 |
| 600 | 48,200 | 36,200 |

合成积压维护交点: **300** thousand backlog-maintenance units. 300只为维护预算，不是实时SLA、订单资格或nativeprice。

未跑真实ERP/CDC/MV/Agent或读取订单；source完整性、当前库存/积压、业务时效/identity/P95和排产动作均待授权PoC。


## 🛠️ 售前与生产落地 Checklist

- [ ] 定义flow/balance/milestone/grain
- [ ] Units/currency/date角色不可混加
- [ ] Snapshot完整性/分页/ACLscope
- [ ] Feedkey/sequence/late/replay合同
- [ ] Lambda/Kappa/batch按需而非headline
- [ ] 保留partial/unknown/HOLD
- [ ] MVdependencies/mode/fallback核
- [ ] BI/semantic/cache/currentrole负测
- [ ] ERP预留/排产/释放authority独立
- [ ] 全价含state/history/refresh/人工/双跑

### 每日能力突破雷达（已核验与未核验分开）

FreshFacttypes、Lakeflow12月23SQL/PythonSCD1feed+snapshot约束、SnowflakeADAPTIVE/minlag与AWSnested/AutoMV已核。[B1–B7] Googlefullfetch失败不填native性能，无12月26/27launch或backlogbenchmark。

### Sources / 来源

- **[B1] [Fabric fact-table modeling](https://learn.microsoft.com/en-us/fabric/data-warehouse/dimensional-modeling-fact-tables)** — Fresh:transaction/periodic/accumulating facts,semiadditive snapshots/nonadditive ratios/grain/currency;a snapshotbalanceisnotcrossdateflow. Notallbusinessunits automatically additive.; accessed 2026-12-27.
- **[B2] [Databricks CDC and snapshots](https://docs.databricks.com/aws/en/data-engineering/what-is-cdc)** — FreshDecember23:currentSCD1 vsSCD2/bitemporal business/systemhistory;feeds/snapshots differ. Datahistorynotcustomerfullsourcevalidation.; accessed 2026-12-27.
- **[B3] [Lakeflow AUTO CDC](https://docs.databricks.com/aws/en/ldp/cdc)** — FreshDecember23:AUTO CDC/feed vs FROM SNAPSHOT,SQL/Python supported,currentSCD1combinedordering domain/constraints,absentkeys innewauthoritativesnapshot deleted;notpartialextractsafe.; accessed 2026-12-27.
- **[B4] [Snowflake dynamic tables](https://docs.snowflake.com/en/user-guide/dynamic-tables/overview)** — Fresh:SELECTpipeline/dependencies/atomicrefresh,ADAPTIVE/full/customrefresh scope,targetlag best-effortminimum60s;notactualendtoendbacklogSLA.; accessed 2026-12-27.
- **[B5] [BigQuery materialized views](https://docs.cloud.google.com/bigquery/docs/materialized-views-use)** — Freshofficialsearch:append/leftjoin-sidechanges versusbaseupdates/deletes/rightjoinchanges fallback,staleness/partition/dependency scope. Fullfetchtransportfailed,noqueryPoC.; accessed 2026-12-27.
- **[B6] [Redshift MV refresh](https://docs.aws.amazon.com/redshift/latest/dg/materialized-view-refresh.html)** — Fresh:incremental/fullrefresh bySQL,manualnestedCASCADE versusdependencyorder,autorefrinterval/minimum/default300s andunsupportedDISTINCT/windows/outerjoins;notallpipelinefreshness.; accessed 2026-12-27.
- **[B7] [Redshift AutoMV](https://docs.aws.amazon.com/redshift/latest/dg/materialized-view-auto-mv.html)** — Fresh:workload-drivenopportunisticcreation/refresh/rewrite,notguaranteedforanyeligiblequery;separatelimits/basefallback/currentresults. Notproductionmetrics approval.; accessed 2026-12-27.
- **[B8] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Freshread-only selectedsources/currentuser,notERPorderrelease/reservation/workflowcontrol;historicalcontext/outputlimits separate.; accessed 2026-12-27.

> 面向制造销售运营/供应链、DataAI与SRE/identity团队；公开合同/合成预算，无现场控制或真实订单。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
