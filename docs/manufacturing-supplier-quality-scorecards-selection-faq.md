# 制造供应商评分选型 FAQ：数据规则通过率、已决质检合格率与采购决定不同

> [English](manufacturing-supplier-quality-scorecards-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/manufacturing-supplier-quality-scorecards/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/manufacturing-supplier-quality-scorecards/cards.zh-CN.html)
> 采购/入库质检业务看板与Data+AI参考，只有合成归一化结果和支持预算；不运行真实检验或数据质量扫描，不封禁供应商、不写PO、不测云性能。 Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先固定供应商、订单行、批次与检验粒度**：质量、交付、价格和待办分别呈现，不能用目录规则评分代供应商产品质量。
- **已决合格率和处理完成率是不同分母**：合成10条声明6pass/2fail/2pending，已决合格6/8=75%，完成8/10=80%；pending不是failed，unknown不是pending。
- **Fabric现有团队可用gold+SQL校验，但PK不是自动去重**：Warehouse/endpoint PK/FK/UNIQUE是NOT ENFORCED，源映射与银层质量另做。[D1]
- **Databricks warn/drop/fail、Snowflake DMF、Google DataScan和Glue有不同作用对象**：删除坏数据不自动提高业务质量，保留分母与quarantine/evidence。[D2–D6]
- **AI只读解释当前允许的scorecard**：采购配额、扣款、停供、验收放行由获准ERP/QMS与负责人决定；数据green不等业务批准。[D7]

## 🎯 客户与架构师 Q&A

### Q1: 供应商说你们评分不公平，架构师先冻结什么合同？

固定supplier/site/product/POline/receipt/inspection键、批次或件数粒度、业务期间/时区、复检/撤销/更正和cutoff。Delivery、质量、价格/费用、完成率分别定义，不把三类分子拼一个任意“AI质量分”。ERP/WMS/QMS权威原记录进铜层，银层检查键/单位/状态/版本，金层保留原始分母、已决分母和pending/unknown；采购政策与阈值由业务owner批准。目录或pipeline的规则通过率只描述那套数据规则，不能证明实际货物合格率。

### Q2: 同一10次检验为什么可以同时75%合格与80%完成？

这是明确标注的合成合同：6pass、2fail已决，2pending未决。已决合格率6/(6+2)=75%，完成率(6+2)/10=80%；不把pending当失败得60%，也不删pending后称100%完成。只有normalized输入声明，不能从中证明现场检验、抽样代表性或supplieridentity。全部pending无已决分母、empty/unknown/不完整/未成熟HOLD；明确已决全fail则合格率可为0。实际企业还需定义复检取首/末版本、行/件/批次权重，不能由AI补默认。

### Q3: Fabric的主外键与Databricks expectations能自动担保正确scorecard吗？

不能。Fabric Warehouse/SQLendpoint的PK/UNIQUE需NONCLUSTERED NOT ENFORCED，FK也NOT ENFORCED，声明不等数据自动去重/关联校验。[D1] Databricks warn默认保留违规数据，drop在写target前丢行，fail停止相关update并有具体flow范围/metrics差异；cross-table subquery不在普通expectation表达式里。[D2] 先在银层准备可验证join/标准状态与quarantine，保存输入/剔除/更正counts。为追green丢掉失败检验会缩小业务分母，不能给供应商评分提分；目标角色/AI输出scope另测。

### Q4: Snowflake与Google质量服务能否自动判供应商质量下降？

Snowflake DMF先测某个数据属性，expectation才定义pass/fail；volumefreshness异常不等采购质量恶化。默认hourly DMFs、serverless/日志成本、支持tablekinds/reader/share/trial限制需核。[D3] GoogleKnowledgeCatalog DataScan按支持table规则运行，rowlevel阈值、aggregate一次table结果和fraction-of-rules评分不同；customSQL可做跨表关联，采样/过滤/增量会改变扫描范围。[D4] 它们可监控银层完整性与freshness，但QMS质量结果、PO关联、已决分母和当前supplieraccess仍由业务gold定义；scan成功不证明全部来源齐或货物合格。

### Q5: Glue规则得分/OR条件为什么容易与业务订单判定混淆？

GlueDQ score是通过的规则比例，Catalog与ETL有不同source、failedrow和增量能力，不是pass检验数比例。[D5] DQDL composite默认先评每个column/table规则再合并；需要行级OR时显式ROW模式，ratio/threshold型规则又有约束。[D6] Overview与specificreference对DynamicRules支持有不一致，不假装全部入口都支持；按实际API/version与customerPoC确认，必要时HOLD。规则推荐/anomaly并非供应商故障预测，不能自动修改PO、扣款或停供；保留原始不合格记录与审批链。

### Q6: TCO/PoC如何做，AI问数能替代什么？

构造获准synthetic/脱敏案例验证重复键、复检更正、pending/unknown、空群体、错误join、drop分母、source晚到/scanfilter/currentrole/cache/export；canonicalSQL与metric版本同一合同。FabricAgent是只读structured/currentuser，解释获准gold，不控制QMS/ERP采购。[D7] 真实成本含ingest/compute/storage、scan频率/过滤/日志、BI/AI、人工复核/审计/迁移双跑；nativeunits不能直接比算力。合成A6400+80N/B18400+30N在N240千scorecard维护单位各25600。不是厂商报价、检验吞吐、采购折扣或真实供应商表现。

## 🧭 架构、决策树与时序

ERP/WMS/QMS权威→raw原键/版本→silver数据校验与quarantine→gold质量/交付/完成分母→当前scope BI/只读Agent→采购/QMS人审；技术DQ与业务结果分开。

```mermaid
flowchart TD
 A[供应商质量看板] --> B[冻结supplier/PO/检验粒度与截止]
 B --> D[Silver数据规则/currentrights]
 D --> N{业务来源完整/成熟?}
 N -->|否| H[HOLD;不缩分母]
 N -->|是| G[Gold已决pass/fail与pending]
 G --> P{有已决分母?}
 P -->|否| U[未知合格率;保留pending]
 P -->|是| Q[已决合格+完成率分别报告]
 Q --> A1[只读Agent/currentscope]
 A1 --> R[获准QMS/采购人审]
```

```mermaid
flowchart LR
 E[ERP采购订单] --> R[Raw keys/versions]
 W[WMS收货] --> R
 Q[QMS结果/复检] --> R
 R --> S[Silver关联/DQ/quarantine]
 S --> G[Gold已决/未决/未知分母]
 G --> A[Currentrights BI/Agent]
 A --> P[人审采购case]
 C[DQ规则/扫描scope] -.-> S
 I[身份/政策/审计] -.-> A
 P --> N[No automatic supplier actions]
```

```mermaid
sequenceDiagram
 participant O as Source owners
 participant D as Data quality
 participant G as Gold metrics
 participant R as Procurement reviewer
 O-->>D: Approved keys/versions/results
 D-->>G: Valid/quarantine counts andscope
 G-->>R: Finalized/pending/unknown orHOLD
 R->>R: Currentrights/businesspolicy
 Note over O,R: Technicalrule score isnot supplier product quality
```

![供应商scorecard：数据质量与产品结果分层](enterprise-data-ai-20261226/manufacturing-supplier-quality-scorecards/architecture.zh-CN.svg)

**业务检验结果、数据校验、gold分母、AI解释与采购authority独立；保留缺项与更正，不以score替代批准。**

## 📊 平台与架构选型矩阵

| 路径 | 质量机制 | gold/分母 | 运维边界 | PoC门禁 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [D1][D7] | SQL checks/NOT ENFORCED | 独立数据核/semantic | Source/target权限独立 | Duplicate/join/currentuser | CU/BI/AI/检查/人工 |
| Databricks [D2] | Warn/drop/fail | Quarantine/输入分母 | Flow范围/failmetrics | 复检/掉行/规则join | DBU/pipeline/state/日志 |
| Snowflake [D3] | DMF+expectation | Measurement不等合格 | Schedule/serverless/tablekind | Actualscan/currentrole | DMF/Logging/AI/BI |
| Google [D4] | DataScan/ruletemplates | Row/aggregate/rulescore不同 | 支持tables/过滤/增量 | Scanscope/denominators | Scan/query/存储/人工 |
| AWS [D5][D6] | Catalog/ETL/DQDL | 规则比例不等检验比例 | ROW/column/Dynamic差异 | Entry/version/failedrows | DPU/scan/log/BI/AI |

不是五平台DQ成熟度或供应商产品质量排名。采样/过滤/规则/drop作用对象及权限合同不同，业务指标不能从产品headline推。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月：N千scorecard维护单位；A=6400+80N/B=18400+30N，在240各25600。不是scan/API报价、采购收益或检验规模上限。

`A = 6400 + volume × 80; B = 18400 + volume × 30`

| 千scorecard维护单位N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 10,400 | 19,900 |
| 240 | 25,600 | 25,600 |
| 500 | 46,400 | 33,400 |

合成scorecard维护交点: **240** thousand scorecard-maintenance units. 240是预算算术，不是合格threshold、vendorperformance或采购资格。

没有实际QMS检验、nativeDQscan、supplierPII或ERP写回；sourcecomplete/现场结果/真实指标及P95待获准客户PoC。


## 🛠️ 售前与生产落地 Checklist

- [ ] 冻结supplier/PO/receipt/inspection粒度
- [ ] 复检/撤销/期间/cutoff版本
- [ ] Pass/fail/pending/unknown分母独立
- [ ] DQrulescore不代业务合格率
- [ ] 保留warn/drop/quarantine输入证据
- [ ] Scan过滤/采样/增量scope核
- [ ] Currentrole/tenant/cache/export负测
- [ ] Dynamic规则specific/overview冲突记录
- [ ] 业务扣款/停供/放行由authority批准
- [ ] 补scan频率/log/BI/AI/人工/双跑

### Synthetic inspection cohort / 合成质检群体

合成10个normalized检验ID：6pass/2fail/2pending。已决合格75%，完成80%；未知不能当pending，未决不能当failed。只核声明，不验证现场/来源/供应商或批准采购动作。

| Case | State | Declared | Finalized | Finalized pass fraction | Completion fraction |
| --- | --- | --- | --- | --- | --- |
| Six passed, two failed, two pending inspections | review-ready-with-pending | 10 | 8 | 0.75 | 0.8 |
| Unknown result is not pending or failed | hold | 2 | 1 | unknown | unknown |
| All pending has no finalized pass denominator | hold | 1 | 0 | unknown | unknown |
| Incomplete input HOLDs despite known results | hold | 1 | 1 | unknown | unknown |

[Sealed declarations/results](enterprise-data-ai-20261226/manufacturing-supplier-quality-scorecards/summary.json)

### 每日能力突破雷达（已核验与未核验分开）

重新核验FabricNOT ENFORCED、Lakeflow12月23warn/drop/fail与SnowflakeDMF；Googlefullfetch转KnowledgeCatalog并支持列明外部table类型；Glueoverview/specificDynamic差异保留待PoC。[D1–D6] 无12月26/27launch或质量bench。

### Sources / 来源

- **[D1] [Fabric table constraints](https://learn.microsoft.com/en-us/fabric/data-warehouse/table-constraints)** — Fresh fetch: Warehouse/SQLendpoint PK/UNIQUE nonclustered NOT ENFORCED,FK NOT ENFORCED,ALTER constraints notinlineCREATE. Not automatic source dedupe or supplier-quality certification.; accessed 2026-12-27.
- **[D2] [Lakeflow expectations](https://docs.databricks.com/aws/en/ldp/expectations)** — Fresh December23: warn keepsinvalid,drop removes beforetarget,fail stops/rollsback relevantupdate;failmetrics notrecorded;triggeredparallelflows/continuousdependencies differ. SQLconstraints exclude cross-table subqueries/externalcalls.; accessed 2026-12-27.
- **[D3] [Snowflake data quality checks](https://docs.snowflake.com/en/user-guide/data-quality-intro)** — Fresh:DMFmeasurement vs expectation/outcome,serverless schedule/default hourly,anomalyvolumefreshness notsupplierfault;tablekind/reader/share/trial restrictions and separate logging costs.; accessed 2026-12-27.
- **[D4] [Knowledge Catalog auto data quality](https://docs.cloud.google.com/knowledge-catalog/docs/auto-data-quality-overview)** — Freshfullfetch succeeded:formerlyDataplex,per-tableDataScan,rowlevel threshold vs aggregate,customcross-table SQL,dimensions/templates/scopes;supports listedBigQuery/Iceberg/SAPDelta/Hive—notuniversal connectors.; accessed 2026-12-27.
- **[D5] [AWS Glue Data Quality](https://docs.aws.amazon.com/glue/latest/dg/glue-data-quality.html)** — Fresh:catalogvsETL entrymatrix,rulepassedscore notproductpassrate,failed-recordidentification differs,nested/listlimitations. Overviewdynamicrulesmatrix conflicts with narrowerDQDLnote;actualentryqualification required.; accessed 2026-12-27.
- **[D6] [DQDL specific semantics](https://docs.aws.amazon.com/glue/latest/dg/dqdl.html)** — Fresh:case-sensitive rules,defaultcompositecolumn/table thencombine vs explicitROW,evaluationratio/threshold limitations;specificnoteDynamicRulesonlyETL. Do not silently resolveoverviewconflict as allentrysupport.; accessed 2026-12-27.
- **[D7] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Fresh requesting-user/read-only structured sources/Purview,not supplierdisqualification/POwrite/inspectioncontrol;region/language/output separate.; accessed 2026-12-27.

> 面向制造采购、供应商运营、QMS/DataAI/治理团队；公开合同/合成群体，不运行现场检测或商业处置。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
