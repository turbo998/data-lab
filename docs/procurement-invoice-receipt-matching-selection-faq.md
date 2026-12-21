# 采购发票三方匹配选型 FAQ：PO、收货与发票要先对齐，CDC恢复不等于补齐业务历史

> [English](procurement-invoice-receipt-matching-selection-faq.en.md) · [H5](enterprise-data-ai-20261221/procurement-invoice-receipt-matching/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261221/procurement-invoice-receipt-matching/cards.zh-CN.html)
> 合成采购架构与预算；未读取供应商发票、修改CDC、执行repair、审批付款或过账。 Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric**：已有Azure SQL/BI且主打当前待匹配清单时可用Mirroring+Gold；Azure SQL源已启用CDC则不能直接并列部署，源权限也不自动复制。[P2]
- **Databricks**：多来源/修订与历史重放复杂时用Lakeflow/工程Gold；新SQL Server repair仍Beta，cursor-only与完整snapshot修复有不同丢失/补齐合同。[P4][P9]
- **Snowflake**：既有仓内AP可选Openflow；必须写清SQL Server CT还是CDC变体。CT拿净变化，CDC保留中间DML，但两者都不是ERP的三方匹配批准。[P5][P6]
- **BigQuery / AWS**：Datastream选merge还是append并验LOB/无key边界；DMS S3按表文件默认不保持跨表transaction order，不能到文件就直接join判定应付款。[P7][P8]
- **共同门禁**：按company/vendor/PO line/receipt line/invoice line与单位、币种、容差版本匹配。价格、数量、费用与已开票累计分别验，AI只解释异常，原ERP仍做最终验证与批准。[P1]

## 🎯 客户与架构师 Q&A

### Q1: 三方匹配是不是把三个单号join起来就够？

不是。两方匹配比较发票与PO价格；三方还要比较发票数量与为该发票选定的product receipt数量。只用PO header或vendor name会把多次收货/分批发票放大成多对多，产生重复金额。Silver保留公司、vendor、PO/receipt/invoice行key与分配关系；Gold输出完整已匹配/差异/未映射清单，不用distinct盖掉问题。[P1]

### Q2: 为什么单价通过而总价仍可能失败？

Net unit price和price totals是不同控制。D365部分开票时总价校验可能在最后一张发票触发，比较要计入之前已过账及当前发票。百分比总价容差比较交易币，金额容差比较会计币；不能把同一个百分比或FX率套全部控制。费用/折扣/税/rounding也不能只看净发票总数。[P1]

### Q3: 一个合成例子怎么说明业务风险？

假设某PO行订100件，已选收货只有80件，发票为100件且单价完全一致。价格匹配不等于数量匹配；应报告20件差异而不是由LLM按PO数量补收货。这是人为设计的反例，不是实际发票处理结果。若收货表尚在同步，应标source freshness待确认，不直接判供应商违规或自动拒付。

### Q4: 怎样公平比较Fabric Mirroring与CDC方案？

先核验原Azure SQL源是否已启用CDC：Fabric当前限制不能与该源CDC并列使用，不能为PoC擅自关闭生产CDC。分别规划隔离源/批准迁移或采用兼容路径，再比较source load、DDL、types、delete与权限。Fabric源RLS/列权限/DDM不复制到OneLake，Gold必须明确重建并验证访问合同。[P2]

### Q5: Lakeflow新repair能把缺失历史都找回吗？

不能这样承诺。当前SQL Server only、Beta且需workspace enablement。REPOSITION_CURSOR移动到latest并跳过中间缺失变更；完整snapshot+reposition可对齐新位置的源当前状态，但不等于恢复每个已消失中间事件。AP须暂停依赖历史的异常规则，记录repair ID、受影响scope、控制数和历史gap，业务owner批准后才重新放行。[P4][P9]

### Q6: Snowflake两个SQL Server connector为什么不能混写？

Change Tracking变体只观察poll之间的净状态，CDC变体看单独DML；源edition/setup/日志retention不同。当前CDC支持合格unique/logical key但忽略TRUNCATE，新列旧记录不回填。新容差列NULL不能当0或历史policy default。采购PoC需指定变体、事件需求与key治理，不拿另一变体的能力作保证。[P5][P6]

### Q7: BigQuery和AWS目标CDC有何关键差异？

Datastream merge/append元数据不同，无PK表append-only；部分LOB补查询场景不能保证每个中间态。BigQuery merge后台成本与Datastream费分开。DMS S3默认按表保存CDC而不保证transaction order，PreserveTransactions/CdcPath另有format/partition约束，S3不支持BatchApply。Gold需要checkpoint、key、事件去重与complete-watermark，而非文件名排序或arrival-time join。[P7][P8]

### Q8: TCO与上线验收怎样落到AP团队能看懂？

固定发票/行数、收货分配复杂度、迟到容忍、差异复核SLA与保留期。共享分析A适合日批异常review；独立事件协调B适合复杂重放/多个ERP。预算包括源DBA/CDC日志、snapshot/repair、Gold SQL、模型引用、异常工单与人审。工作台600千次匹配检查/月交点为合成假设，不能宣称少付多少钱或自动化准确率。

## 🧭 架构、决策树与时序

PO/receipt/invoice事实与policy版本进入Gold；source水位与repair历史先验，SQL计算价量差异，RAG解释批准政策，原ERP审批/过账保留独立授权与回执。

```mermaid
flowchart TD
 A[供应商发票异常review] --> B[Company/line keys/units/currency/policy]
 B --> C{既有源与数据底座?}
 C -->|Fabric| F[先验Azure SQL CDC兼容与源权限]
 C -->|Databricks| D[Lakeflow repair Beta/历史gap]
 C -->|Snowflake| S[明确CT vs CDC变体]
 C -->|BigQuery| G[Merge/append/LOB与key]
 C -->|AWS| W[S3 transaction-order合同]
 F --> V[对齐水位/完整关系/价量费用差异]
 D --> V
 S --> V
 G --> V
 W --> V
 V --> H[AP owner review 原ERP重新验证]
```

```mermaid
flowchart LR
 P[PO lines] --> B[Bronze capture/CDC]
 R[Receipt allocations] --> B
 I[Invoice lines] --> B
 B --> S[Silver keys/units/currency]
 S --> G[Gold match/checkpoint]
 C[Policy/FX/容差版本] --> G
 G --> Q[SQL完整异常/缺口]
 D[批准采购政策] --> A[权限RAG引用]
 Q --> H[AP owner审批]
 A --> H
 H --> E[原ERP当前状态验证]
 E --> L[过账/执行回执或失败]
```

```mermaid
sequenceDiagram
 participant S as Sources
 participant C as Capture
 participant Q as Gold SQL
 participant H as AP review
 participant E as ERP
 S->>C: PO/receipt/invoice与来源版本
 C-->>Q: 水位/repair/gap/完整性标记
 Q-->>H: 按行价量费用差异/unknown
 H->>E: 批准的匹配/调整revision
 E->>E: 当前状态/权限/重复/匹配policy
 E-->>H: 实际过账回执或明确失败
 Note over C,E: Cursor恢复不等于历史完整或付款授权
```

![采购AP：价量匹配、CDC完整性与批准分离](enterprise-data-ai-20261221/procurement-invoice-receipt-matching/architecture.zh-CN.svg)

**CDC在运行、单价匹配或AI解释合理，都不证明收货数量完整，更不等于付款批准。**

## 📊 平台与架构选型矩阵

| 平台/路径 | 适用客户 | 源与历史边界 | 工程运维责任 | TCO/验收 |
| --- | --- | --- | --- | --- |
| Fabric [P2][P3] | Azure SQL/BI当前异常清单 | 源CDC不兼容；权限不传播；CDF另计费 | Source评估/DDL reseed/Gold scope | Capacity/扩展CDF/query/人审 |
| Databricks [P4][P9] | 多ERP/重放工程 | SQL Server repair Beta；cursor-only跳历史 | 日志/repair选择/gap审计/对账 | Gateway/jobs/snapshot/query/复核 |
| Snowflake [P5][P6] | 仓内AP/治理SQL | CT净态 vs CDC事件；TRUNCATE/新列边界 | 变体/key/单节点runtime/源DBA | Openflow/warehouse/日志/控制数 |
| BigQuery [P7] | GCP near-real-time AP | Merge/append/key/LOB中间态 | 元数据/merge staleness/Gold水位 | Datastream+merge/query/人审 |
| AWS [P8] | S3/DMS/SQL编排 | 默认CDC非transaction-order；S3无BatchApply | 事务目录/key/去重/事件完整性 | DMS/S3/SQL/协调/审批 |

不在同一生产源擅自启停CDC做竞品PoC；明确connector变体、源权限与业务一致性假设。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A共享异常SQL与B独立CDC/匹配协调；volume为千次行级匹配检查/月，同scope/复核要求。非厂商定价或实际AP节省。

`A = 1600 + volume × 10; B = 5200 + volume × 4`

| 千次匹配检查/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 2,600 | 5,600 |
| 600 | 7,600 | 7,600 |
| 2,000 | 21,600 | 13,200 |

合成AP路径交点: **600** thousand matching checks/month. 含接入/repair/完整关系/模型/人审，不是财务准确率或自动化成功率。

PoC目标非实测：partial invoice、多receipt分配、单位/币种、删除/DDL、snapshot/repair gap、unknown、源权限和原ERP批准回执。


## 🛠️ 售前与生产落地 Checklist

- [ ] 固定company/vendor/PO/receipt/invoice行与allocation
- [ ] 分开价格/数量/费用/累计开票控制
- [ ] 容差百分比/金额币种和版本明确
- [ ] 评审Azure SQL源CDC与mirroring兼容
- [ ] 写清CT/CDC/merge/append/LOB事件合同
- [ ] Repair后记录gap；snapshot不补造历史
- [ ] 水位未齐/新列NULL不当零或违规结论
- [ ] AP有权review，原ERP复核/过账/回执

### 每日能力突破雷达（已核验与未核验分开）

当班核验12-15 Lakeflow SQL Server target repair Beta新增动作边界：cursor-only跳中间变更，snapshot对齐当前态但不恢复全部历史；Fabric扩展CDF为可选付费，页面总述GA不覆盖专门标注Preview的Snowflake views；Openflow CT/CDC变体不同。不称12-21新发布或本租户启用。[P3][P4][P5][P6][P9]

### Sources / 来源

- **[P1] [Dynamics invoice matching](https://learn.microsoft.com/en-us/dynamics365/finance/accounts-payable/accounts-payable-invoice-matching)** — Two-way price; three-way price plus selected receipt quantity. Price-total percentage vs amount currency and partial-invoice accumulation differ.; accessed 2026-12-21.
- **[P2] [Fabric Azure SQL mirroring limits](https://learn.microsoft.com/en-us/fabric/mirroring/azure-sql-database-limitations)** — Azure SQL source CDC incompatible; RLS/column permissions/masks not propagated; DDL reseeds affected tables and precision/type limitations apply.; accessed 2026-12-21.
- **[P3] [Fabric mirroring extended capabilities](https://learn.microsoft.com/en-us/fabric/mirroring/extended-capabilities)** — CDF optional paid capability; page generally states GA but specifically limits Snowflake views to Preview. Scope-specific status takes precedence.; accessed 2026-12-21.
- **[P4] [Lakeflow SQL Server repair](https://learn.microsoft.com/en-us/azure/databricks/ingestion/lakeflow-connect/repair)** — Beta/workspace enablement; cursor-only action skips missing changes, complete snapshot reconciles current state, not reconstructed historical events.; accessed 2026-12-21.
- **[P5] [Openflow SQL Server CDC](https://docs.snowflake.com/en/user-guide/data-integration/openflow/connectors/sql-server-cdc/about)** — CDC connector records intermediate DML, requires qualifying/logical keys, ignores truncate, no existing-row backfill for new columns.; accessed 2026-12-21.
- **[P6] [Openflow CT versus CDC](https://docs.snowflake.com/en/user-guide/data-integration/openflow/connectors/sql-server-cdc/compare-change-tracking-cdc)** — CT net state vs CDC individual changes, distinct source prerequisites/overhead; single-node runtime and username/password limitations.; accessed 2026-12-21.
- **[P7] [Datastream BigQuery destination](https://docs.cloud.google.com/datastream/docs/destination-bigquery)** — Merge vs append metadata differ; no-PK append-only; LOB supplementation can miss intermediate states. CDC merge costs separate, staleness trade-off.; accessed 2026-12-21.
- **[P8] [AWS DMS S3 target](https://docs.aws.amazon.com/dms/latest/userguide/CHAP_Target.S3.html)** — Default per-table CDC files not transaction ordered; PreserveTransactions/CdcPath have format/partition constraints. BatchApply unsupported for S3; DDL doesn't rewrite old files.; accessed 2026-12-21.
- **[P9] [Azure Databricks December releases](https://learn.microsoft.com/en-us/azure/databricks/release-notes/product/2026/december)** — Dec15 SQL Server target repair Beta announcement; staged rollout, not guaranteed enabled. No actual source changes or connector execution in this study.; accessed 2026-12-21.

> 企业采购与AP架构，全部预算/反例合成；无真实供应商资料、付款/税务/过账或源数据库配置变更。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
