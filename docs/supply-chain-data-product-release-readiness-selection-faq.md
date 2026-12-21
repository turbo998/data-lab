# 供应链数据产品发布选型 FAQ：Pipeline绿灯不等于库存日报可用，质量、完整性与新鲜度分开验收

> [English](supply-chain-data-product-release-readiness-selection-faq.en.md) · [H5](enterprise-data-ai-20261221/supply-chain-data-product-release-readiness/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261221/supply-chain-data-product-release-readiness/cards.zh-CN.html)
> 合成库存日报架构与预算；无真实库存、质量扫描、pipeline运行、采购/调拨执行或云端性能测量。 Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric**：MLV适合Medallion依赖链，但row FAIL/DROP与column validate FAIL/WARN/analyze是不同控制；profiling有数值不表示已通过发布gate。[G1]
- **Databricks**：Lakeflow expectations可warn/drop/fail，默认warn保留坏行；必须理解flow模式与metrics缺失原因，不能把缺指标当零失败。[G2]
- **Snowflake**：DMF可测数据特征，FRESHNESS无column时看最后DML、有column时看max timestamp；不是自动上游业务水位或日报准时承诺。[G3]
- **BigQuery / AWS**：Dataform下游不自动等待上游assertions通过，Glue DQ也默认不因规则失败就fail job；依赖/动作必须显式配置与复验。[G4][G5]
- **共同门禁**：库存、预留、在途和商品单位表属于不同输入，任一缺失都不能补零发布可售量。最终release manifest应同时记录来源覆盖、水位/heartbeat、rule版本、quarantine及owner批准。

## 🎯 客户与架构师 Q&A

### Q1: 为什么库存日报管线全绿，业务仍可能错？

源仓库漏了一张表、某单位列被drop、规则只warn、指标没采到或Gold仍是旧水位，都可能让技术任务完成而业务不可用。日报需明确company/warehouse/item/unit/as-of与完整来源清单，分别解释on-hand、reserved、in-transit与approved availability，不能把未到的warehouse当零库存，更不能直接触发真实采购/调拨。

### Q2: 端到端发布gate应该放在哪里？

Bronze保留source IDs/版本/捕获位置与heartbeat；Silver校验grain、key、unit与quarantine；Gold计算批准业务指标。独立readiness gate核验required inputs、规则执行/结果、drop/warn影响、源/业务时点和owner批准，才将新release ID暴露给BI/问数。失败可明确展示上一批准版和stale状态，但不把旧版静默标成新鲜成功。

### Q3: Fabric默认FAIL，为什么仍不能只看refresh结果？

Row constraint默认FAIL，DROP会移除违规行并记数量；column-level validate可FAIL阻断依赖或WARN继续，analyze只记录profiling不会fail。不同层级/运行时与UDF在CREATE/LINEAGE refresh支持也不相同。规则必须覆盖业务key/粒度与所有required inputs，丢行需要对账和复核，不能因为剩余数据都合规就称库存全集完整。[G1]

### Q4: Databricks warn/drop/fail与metrics有什么容易误解？

Warn默认把invalid rows写目标，drop删除坏行，fail阻止该更新。Triggered单flow失败不自动让平行flow全部失败；continuous依赖停止语义又不同。Fail可能没有tracking metrics，unsupported flow、未定义expectation、无更新或配置问题也可能没有指标，有时metrics在RUNNING microbatch而非COMPLETED记录。NULL/缺metrics不是0%失败，应结合状态/日志/控制数。[G2]

### Q5: 怎样定义freshness才能识别源停更而不是误报空业务？

区分job完成时间、最后写入时间、最新business event时间和source heartbeat/commit watermark。Snowflake FRESHNESS是否传timestamp列，含义就不同；定时任务延迟还使用scheduled time。当天无变更不一定异常，只有source heartbeat与预期scope能说明来源健康。不能用max ingest timestamp替代所有仓库已到齐，也不把NULL/NTZ类型报错当权限不足或零延迟。[G3]

### Q6: GCP和AWS为什么要单独测试阻断依赖？

Dataform B依赖A表，不代表B等待A的assertions通过；要显式将assertions设为dependency，或配置direct assertion选项并核验优先级。Glue质量失败默认可让job继续，需要选择fail action与输出/结果保留。业务发布的跨job/跨表原子性仍需readiness gate与integration test，不从一个checkbox推断所有已写target都会回滚。[G4][G5]

### Q7: 怎么做PoC和TCO不把质量规则写成厂商分数？

构造缺仓库、合法零变更、重复key、unit缺失、warn/drop/fail、metrics缺失、迟到与重跑例子，验证发布状态、完整计数与stale提示；用业务owner批准的数据控制数而非未标注评分。本轮只验证静态资产/代码与预算，不扫描云数据。合成A共享质量/BI与B独立多产品发布协调在300百万质量检查记录/月相交，固定同规则数/数据scope/复核要求。

## 🧭 架构、决策树与时序

Bronze/Silver/Gold处理之外，release gate把required inputs、heartbeat/水位、质量执行状态与owner批准绑定到不可混淆的发布版本。

```mermaid
flowchart TD
 A[供应链运营日报] --> B[Company warehouse item unit as-of合同]
 B --> C{既有pipeline底座?}
 C -->|Fabric| F[MLV row/column DQ动作分开]
 C -->|Databricks| D[Expectations/flow/metrics状态]
 C -->|Snowflake| S[DMF语义/时间类型/调度]
 C -->|BigQuery| G[Dataform assertion dependencies]
 C -->|AWS| W[Glue DQ显式fail action]
 F --> V[Required sources/水位/规则/quarantine]
 D --> V
 S --> V
 G --> V
 W --> V
 V --> H[Owner批准release/明确stale版本]
```

```mermaid
flowchart LR
 E[库存/预留/在途/主数据] --> B[Bronze scope manifest/heartbeat]
 B --> S[Silver grain/key/unit DQ]
 S --> Q[Quarantine/丢行与告警对账]
 S --> G[Gold批准指标]
 G --> R[Independent release readiness]
 B --> R
 Q --> R
 P[Rule versions/执行状态/owner批准] --> R
 R --> A[BI/Data Agent release ID]
 R --> F[明确blocked/stale状态]
 L[审计/重算/上一批准版] --> R
```

```mermaid
sequenceDiagram
 participant E as Sources
 participant P as Pipeline
 participant R as Readiness
 participant H as Owner
 participant B as BI
 E->>P: Required scope/版本/heartbeat
 P-->>R: Run state/rule results/drop/unknown/watermarks
 R->>R: 覆盖/新鲜度/规则状态/控制数核验
 R-->>H: 候选release或明确缺口
 H-->>R: 批准或拒绝该版本
 R->>B: Approved release ID与as-of
 Note over P,B: Green run不自动发布缺仓库或旧水位
```

![供应链日报：任务、质量、水位与业务发布分离](enterprise-data-ai-20261221/supply-chain-data-product-release-readiness/architecture.zh-CN.svg)

**任务成功、被drop后的合规数据或缺失quality metrics都不证明库存完整；发布状态必须同时解释来源覆盖与新鲜度。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用客户 | 默认/度量边界 | 工程运维责任 | TCO/验收 |
| --- | --- | --- | --- | --- |
| Fabric [G1] | Medallion/BI团队 | Row FAIL/DROP；column FAIL/WARN/analyze不同 | Rule覆盖/丢行对账/依赖与refresh | Spark/质量/Gold/发布review |
| Databricks [G2][G6] | 复杂flow/事件可观测 | 默认warn保留；fail/缺metrics非零失败 | Triggered/continuous/metrics状态/controls | Jobs/SQL/events/发布协调 |
| Snowflake [G3] | 仓内质量监测 | DMF lastDML vs maxevent；NTZ不同 | 业务heartbeat/调度/指标与gate分开 | Metric执行/query/存储/人审 |
| BigQuery [G4] | Dataform SQL团队 | 表dependency非assertion dependency | 显式assertions/优先级/发布manifest | Query/断言/重算/运营 |
| AWS [G5] | Glue ETL团队 | DQ失败默认不fail job | 动作/输出/下游gate/结果审计 | Glue/metrics/S3/复核 |

质量规则动作、观测指标与业务release三层比较；不把默认配置或pipeline绿色当跨平台同等生产质量。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A共享质量/BI与B独立多产品发布协调，volume为百万质量检查记录/月，同scope/规则数/复核/保留。非vendor价目或真实质量改善。

`A = 1200 + volume × 12; B = 4200 + volume × 2`

| 百万质量检查记录/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 20 | 1,440 | 4,240 |
| 300 | 4,800 | 4,800 |
| 1,000 | 13,200 | 6,200 |

合成发布质量路径交点: **300** million quality-check records/month. 含规则执行/隔离重算/水位监测/review；不是缺陷率、inventory准确率或处理性能。

PoC目标非云DQ结果：缺scope、合法空变更、wrong unit/duplicate、warn/drop/fail/无metrics、迟到/重跑、stale版本与依赖阻断。


## 🛠️ 售前与生产落地 Checklist

- [ ] 固定warehouse/item/unit/as-of及required source清单
- [ ] Heartbeat/commit/event/load/job时间分开
- [ ] 保留规则版本/是否执行/支持对象/运行状态
- [ ] Warn/drop不掩盖业务全集与丢行影响
- [ ] 缺metrics/无更新/失败不默认零缺陷
- [ ] Dataform assertions/Glue fail动作显式验收
- [ ] Release gate对账scope/质量/水位/owner批准
- [ ] BI答案附release/as-of，上一版明确stale不冒充成功

### 每日能力突破雷达（已核验与未核验分开）

当班核验近期能力：12月Databricks release把system.lakeflow.pipeline_events列GA，汇集region内进度/质量/错误并保留删除pipeline记录，但不替代业务发布批准；Fabric MLV同时有row与column DQ不同动作；Dataform/Glue默认不会自动形成想当然的阻断链。未声称12-22新launch或云端质量效果。[G1][G2][G4][G5][G6]

### Sources / 来源

- **[G1] [Fabric MLV data quality](https://learn.microsoft.com/en-us/fabric/data-engineering/materialized-lake-views/data-quality)** — Row FAIL default versus DROP; column validate FAIL/WARN and analyze metrics-only differ. Runtime/UDF refresh support must be checked separately.; accessed 2026-12-22.
- **[G2] [Lakeflow expectations](https://docs.databricks.com/aws/en/ldp/expectations)** — Default warn retains invalid rows; drop removes; fail differs by triggered/continuous flows. Absent metrics can mean unsupported/no updates/failure, not zero defects.; accessed 2026-12-22.
- **[G3] [Snowflake FRESHNESS DMF](https://docs.snowflake.com/en/sql-reference/functions/dmf_freshness)** — Specified timestamp maximum versus last table DML, scheduled run time semantics; NTZ unsupported and cast inside projected query rejected.; accessed 2026-12-22.
- **[G4] [Dataform dependencies](https://docs.cloud.google.com/dataform/docs/dependencies)** — Upstream table dependency doesn't automatically depend on its assertions; explicit assertion dependencies/options required; per-dependency setting takes precedence.; accessed 2026-12-22.
- **[G5] [AWS Glue quality actions](https://docs.aws.amazon.com/glue/latest/dg/data-quality-rule-builder.html)** — Quality failures don't fail job by default; opt-in fail action, original-data versus metric outputs and result location matter.; accessed 2026-12-22.
- **[G6] [Databricks December releases](https://learn.microsoft.com/en-us/azure/databricks/release-notes/product/2026/december)** — December release notes list system.lakeflow.pipeline_events GA for regional lifecycle/progress/quality/errors, including deleted-pipeline history; not a business publication approval.; accessed 2026-12-22.

> 企业供应链数据产品质量与发布架构；预算/流程合成，没有真实库存、DQ扫描、采购/调拨或云平台运行。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
