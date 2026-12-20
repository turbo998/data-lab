# 制造批次追溯 Data+AI 选型 FAQ：业务流转事实不是数据血缘，SOP 引用不授权处置库存

> [English](manufacturing-lot-traceability-actions-selection-faq.en.md) · [H5](enterprise-data-ai-20261220/manufacturing-lot-traceability-actions/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261220/manufacturing-lot-traceability-actions/cards.zh-CN.html)
> 合成制造追溯架构与预算；无真实批次/客户订单、质量判定、库存封锁或召回执行。 Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric**：已有Gold/BI可用SQL与Ontology Preview解释批次/订单关系；Data Agent只读摘要、pipeline lineage与实际inventory trace不同，完整结果必须单独验证。[T5][T6][T13]
- **Databricks**：工程团队维护transaction/lot edge与受治理Gold，Genie可信SQL帮助问数；关系元数据不证明实际投料/出货链全部捕获，结果需domain对账。[T7]
- **Snowflake**：Semantic views表达entity/relationship/metrics，SQL计算受影响订单，Search/SOP解释规则；semantic metadata不是业务流转或处置授权证明。[T8]
- **BigQuery / AWS**：BigQuery Graph为逻辑图层且已GA，适合分析复杂关系；Bedrockstructured query与SOP检索须分scope，不能用top-k相关片段代替完整追溯。[T9][T10][T11][T12]
- **共同门禁**：ERP/MES原交易、tracking dimensions、legal entity、有效时间与数量是证据。新Traceability Add-in仍Preview；处置由有权质量owner与原系统批准，不由AI相似度/血缘图自动决定。[T1][T2][T3][T4]

## 🎯 客户与架构师 Q&A

### Q1: 客户真正想知道哪批货与哪些订单受影响？

先确定item、batch/serial/vendor batch、legal entity、时间和状态，再追actual采购/投料/生产/转移/出货交易。工程BOM计划不等于as-built消耗，批号相同也不代表所有数量来自同一投入。分别回答on-hand、已出货、待出货和生产中，保留缺失关系和数据cutoff，不从SOP或相似文本猜完整名单。

### Q2: 数据血缘、business graph和RAG各自有什么用？

数据血缘说明表/任务/模型依赖，business graph表达lot/order实际关系，RAG找批准SOP与解释。它们互补但不能互证：图上有边不证明量/时间真实，没边不证明未受影响，文档相关不证明订单关系。SQL/GQL使用有依据交易，SOP只解释处置政策，最后仍需质量与业务owner验证。

### Q3: Dynamics旧item trace可以直接当全部跨公司链吗？

不能。它依赖item与tracking dimension、inventory transactions，单legal entity，不自动cross-company，BOM层级和部分交易类型有边界。Trace details是当时snapshot，不自动随新数据更新，也不是某batch全部transaction list。需为各公司/范围重新查并合规合并，区分trace path、pending lists与transaction inquiry。[T1]

### Q4: 新的Traceability Add-in是否自动补齐全部事实？

不应假定。当前产品为Preview，可登记as-built BOM、活动与chain-of-custody，注册/集成质量决定覆盖。不能把旧trace与新add-in当同功能/成熟度，或拿缺失registration当无影响。按来源/版本、重复/退料/转移/split-merge和用户权限验收，本研究不接入真实系统。[T2]

### Q5: 怎样避免join放大或漏掉受影响数量？

保持交易key、数量/单位、lot/serial、company和有效时间，分开原quantity、已处理quantity和当前status。多对多关系要有边来源与业务规则，不能用distinct掩盖重复，也不能只看汇总COUNT。对账source订单/库存数量与路径，列unmapped/unknown；聊天摘要有限，完整分页/导出由受治理查询提供，不将top rows当完整影响集合。[T1][T13]

### Q6: BigQuery Graph与Semantic/Ontology有什么边界？

BigQuery Graph逻辑层映射现有table/view的node/edge并遵守base security，GA不意味着数据完整或每个edition/operational SLA相同。Fabric Ontology Preview提供context而不是execution endpoint，Snowflakesemantic views是metadata定义，Genieknowledge也不验证生产事实。先建立authoritative transaction/edge，再选SQL/GQL/问数接口。[T5][T7][T8][T9][T10]

### Q7: 库存被block的数量就是抽检数量吗？

不能这样理解。D365manual/quality-order/自动quality-process/status blocking不同，sampling与blocked quantity关系随流程变化；组合状态还可能影响transaction解释。NonconformanceNew只是request，Approved/Refused与质量处置另有授权。建议绑定item/lot/quantity/unit/状态/SOP版本与批准角色，执行前查原ERP当前状态，不由Gold或LLM自动封锁/解除库存。[T3][T4]

### Q8: 五平台怎么比较效果与成本？

同company/item/lot/period/交易集合与权限，测试完整受影响orders、缺关系、split/merge、退料/退货、迟到数据、数值/状态和SOP引用。成本含CDC/Gold/SQL-GQL/图层/检索/model、full results、对账与人审。GenSQL、GraphGA、消息accepted都不证明trace全覆盖或处置成功；target是业务可核验性，不是漂亮图或一次低token价。

## 🧭 架构、决策树与时序

交易与tracking dimensions进入Silver/Gold业务关系，SQL/GQL计算完整影响集合；SOP检索提供版本化解释。批准动作回到ERP，数据lineage只辅助来源/依赖检查。

```mermaid
flowchart TD
 A[制造批次/订单追溯] --> B[定义company lot/serial 交易/单位/cutoff]
 B --> C{既有数据底座?}
 C -->|Fabric| F[Gold SQL/Ontology context Preview]
 C -->|Databricks| D[Transaction/edge Gold +Genie]
 C -->|Snowflake| S[Semantic views/SQL +SOP]
 C -->|BigQuery| G[Logical Graph/SQL base security]
 C -->|AWS| W[Governed SQL/GenerateQuery +RAG]
 F --> V[完整结果/缺口/数量/权限验收]
 D --> V
 S --> V
 G --> V
 W --> V
 V --> H[质量owner批准 原ERP当前状态执行]
```

```mermaid
flowchart LR
 E[ERP/MES交易/批序号] --> S[Silver质量/company/unit/time]
 S --> G[Gold实际关系/数量]
 G --> Q[SQL/GQL完整影响orders]
 D[批准SOP] --> R[权限RAG/版本引用]
 Q --> V[对账/unknown/完整结果证据]
 R --> V
 V --> H[Quality/业务批准]
 H --> A[原ERP处置/当前状态]
 A --> L[Ledger/回执/审计]
 C[数据lineage/来源/权限] --> S
 C --> V
```

```mermaid
sequenceDiagram
 participant E as 原交易
 participant Q as SQL/GQL
 participant R as SOP检索
 participant H as 批准
 participant A as ERP
 E->>Q: Company/lot/serial/单位/time与edge来源
 Q-->>H: 完整影响/数量/缺口/cutoff
 R-->>H: 已批准SOP版本与引用
 H->>A: 有权批准的action/quantity/revision
 A->>A: 当前状态/权限/幂等验证
 A-->>H: 真实执行回执或明确失败
 Note over Q,A: Lineage/top-k/摘要不自动授权处置
```

![制造追溯：交易关系、SOP、完整结果与ERP处置分离](enterprise-data-ai-20261220/manufacturing-lot-traceability-actions/architecture.zh-CN.svg)

**数据血缘、business关系与SOP引用不是同一证据；摘要或缺失边不证明完整影响范围，也不授权库存处置。**

## 📊 平台与架构选型矩阵

| 平台/架构 | 客户与追溯入口 | 完整性/权限/动作边界 | 开发运维成本 | TCO与验收门禁 |
| --- | --- | --- | --- | --- |
| Fabric [T5][T6][T13] | Gold SQL/BI +Ontology Preview/SOP | Context/lineage/chat摘要非完整trace，源权限独立 | 现有BI复用；交易/edge/完整查询与ERPgate管理 | CDC/query/RAG/模型/分页导出/人审 |
| Databricks [T7] | Gold transaction/edge +Genie | Trusted SQL不证明source全捕获/权限与处置 | 工程强；关系质量、版本/trace与动作API负责 | Jobs/query/index/model/完整结果/对账 |
| Snowflake [T8] | Semantic views/SQL +SOP search | Logical metadata非actual关系，search scope独立 | 仓内语义复用；edge/数量/身份/业务审批 | Warehouse/graph逻辑/search/model/运营 |
| BigQuery [T9][T10] | Graph/SQL分析实际关系 | GA/base security/edition不证明business coverage | 少额外图搬运；源edge/Gold完整性与operational gate | Scans/slots/graph/query/模型/完整结果 |
| AWS [T11][T12] | Governed engine/GenerateQuery +SOP RAG | SQL/refs不证明完整集合或文档授权 | 托管编排，交易关系/权限/质量/动作ledger仍负责 | Engine/model/retrieval/pipeline/人审/ERPAPI |

按同交易与company/lot/serial范围验证，不把系统功能支持、data-lineage图或RAG相关性当全面生产追溯认证。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A共享SQL/SOP与B独立关系协调预算，volume为千次追溯检查/月，双方同数据/权限/动作合同。不是provider价目或实际召回/质量效果。

`A = 1200 + volume × 8; B = 4200 + volume × 2`

| 千次追溯检查/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 2,000 | 4,400 |
| 500 | 5,200 | 5,200 |
| 2,000 | 17,200 | 8,200 |

合成追溯路径成本交点: **500** thousand trace checks/month. 纳入CDC/graph/query、full results、SOP/model、对账与批准；交点不证明全覆盖或库存处置成功。

PoC目标（非测量）：同company/批序号的split/merge、补录/退料/迟到、路径/transaction列表区别、完整orders/数量、权限/SOP/审批/current ERP。无真实质量判定/封锁/召回。


## 🛠️ 售前与生产落地 Checklist

- [ ] 固定company/item/lot/serial/单位/time与交易来源
- [ ] 区分工程BOM计划与actual/as-built关系
- [ ] 旧trace范围/snapshot与新add-in Preview分开
- [ ] 保持edge provenance与unknown，不用distinct/零掩盖
- [ ] SQL/GQL完整结果对账，chat/top-k不是完整集合
- [ ] SOP权限/版本/引用不自动授权inventory action
- [ ] Sampling/blocked量与原ERP状态分别核验
- [ ] 业务owner批准revisions/幂等/回执，TCO含全流程

### 每日能力突破雷达（已核验与未核验分开）

本轮核验：D365legacy item tracing与Traceability Add-in Preview覆盖/成熟度不同；BigQueryGraph官方2026-09-01 GA且逻辑层遵守base security，不等于事实完整；FabricOntology context仍Preview，Genie/Semantic views须以actual交易为依据。未复述vendor客户性能，未声称本日发布、真实质量/召回效果。[T1][T2][T5][T7][T8][T9][T10]

### Sources / 来源

- **[T1] [Dynamics 365 item tracing](https://learn.microsoft.com/en-us/dynamics365/supply-chain/inventory/trace-items-raw-materials-inventory-production-sales)** — Nov25: inventory transactions/tracking dimensions, single legal entity, limited BOM levels, snapshot/transaction-list differences.; accessed 2026-12-21.
- **[T2] [Traceability add-in](https://learn.microsoft.com/en-us/dynamics365/supply-chain/traceability/traceability-overview)** — Preview, as-built BOM/event registration and chain of custody; not a default production-ready replacement for legacy tracing.; accessed 2026-12-21.
- **[T3] [Quality/nonconformance management](https://learn.microsoft.com/en-us/dynamics365/supply-chain/inventory/quality-management-processes)** — Quality orders/nonconformances/correction tasks, New/Approved/Refused states; no vendor personal examples or test parameters copied.; accessed 2026-12-21.
- **[T4] [Inventory blocking](https://learn.microsoft.com/en-us/dynamics365/supply-chain/inventory/inventory-blocking)** — Blocking methods/quality orders/sampling quantities and status combinations differ; not simply sum every blocking row.; accessed 2026-12-21.
- **[T5] [Fabric Ontology context](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-ontology-sources)** — Preview semantics/mappings versus underlying SQL/KQL/DAX execution under caller rights; not business transaction validation.; accessed 2026-12-21.
- **[T6] [Fabric lineage](https://learn.microsoft.com/en-us/fabric/governance/lineage)** — Workspace dependencies/external step, not a complete lot/serial business chain or cross-company trace.; accessed 2026-12-21.
- **[T7] [Genie Agents concepts](https://docs.databricks.com/aws/en/genie-agents/concepts)** — Curated knowledge/trusted assets and SQL source definitions; generated answers need domain/result validation.; accessed 2026-12-21.
- **[T8] [Snowflake semantic views](https://docs.snowflake.com/en/user-guide/views-semantic/overview)** — Logical entities/relationships/metrics over data, semantic metadata not proof all operational transactions are captured.; accessed 2026-12-21.
- **[T9] [BigQuery Graph](https://docs.cloud.google.com/bigquery/docs/graph-overview)** — Logical node/edge layer over tables/views, base row/column/masking controls, edition/analytical scope distinct from operational graph use.; accessed 2026-12-21.
- **[T10] [BigQuery Graph GA announcement](https://cloud.google.com/blog/products/data-analytics/bigquery-graph-connecting-data-and-ai-at-scale)** — Official Sep1,2026 GA announcement; vendor customer performance/quotes not reproduced or archived.; accessed 2026-12-21.
- **[T11] [Bedrock structured data](https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base-build-structured.html)** — GenerateQuery versus retrieval/execution, governed engine/permissions needed for complete business queries.; accessed 2026-12-21.
- **[T12] [Retrieval references](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-retrieve.html)** — Retrieved SOP references not automatically protected by guardrails; relevance doesn't validate complete affected orders.; accessed 2026-12-21.
- **[T13] [Fabric data-agent output limits](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Read-only analytics/chat summarization and row/column caps; chat results not a complete operational trace export.; accessed 2026-12-21.

> 制造供应链商业追溯架构；全部数据/预算合成，没有真实批次、客户订单、检测实验或库存/召回操作。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
