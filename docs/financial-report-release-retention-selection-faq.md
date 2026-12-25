# 金融监管/经营报表选型 FAQ：历史查询、恢复备份与已批准报表归档不是一回事

> [English](financial-report-release-retention-selection-faq.en.md) · [H5](enterprise-data-ai-20261225/financial-report-release-retention/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261225/financial-report-release-retention/cards.zh-CN.html)
> 金融经营/报送参考架构与合成维护预算；不使用真实客户数据、不执行报送/恢复，不认证监管合规。12个月复核是示例客户需求，不是法规。 Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **短期查错用原生历史查询，长期复核另建release归档**：数据版本、SQL/指标/汇率/模型版本、业务截止时间、审批和受众都要保存，单有timestamp不保证复现已发布答案。
- **同一UTC快照不等于所有业务来源已关账**：Fabric statement-wide timestamp覆盖joined warehouse tables，但源watermark、ETL完整性、口径和schema仍须冻结。[R1]
- **不能把默认history天数当数据可回溯或法规保留期**：Databricks默认log30/data7；SnowflakeStandard与Enterprise永久/临时对象不同；BigQueryquery窗口与snapshot/fail-safe不同。[R2][R3][R5][R6]
- **恢复点不是报告release，clone也不是WORM**：Redshiftnamespace recovery24小时/自动间隔不是关账承诺；Snowflakeclone授权与引用有自己的合同。[R4][R7]
- **问数/RAG只消费获准release并保留当前访问控制**：更正产生新版本、关联旧版，不自动覆盖历史报送；归档write/delete防护与read权限/法律审批分开。[R8]

## 🎯 客户与架构师 Q&A

### Q1: 去年报表今天重跑不同，买更长Time Travel就能解决吗？

先判断变化来自数据、SQL/schema、指标口径、汇率/期间、权限还是模型。历史查询解决某个保留窗口内的数据状态，不自动保存当时的全部应用/口径/审批环境。建议为每次获准release保存期间/截止时间、逐源版本与完整性声明、SQL和schema/指标/模型版本、结果与校验值、审批/接收范围及更正链。例示客户要求12个月复核时，原生短窗查错与受审归档分工，不把12个月写成监管法律要求。

### Q2: Fabric同一FOR TIMESTAMP AS OF能否保证关账报表一致？

它作用于整个SELECT及joined warehouse tables，在同一workspace跨warehouse查询历史状态；结果只读，时间是UTC。[R1] 这不证明每个源已到业务截止点、CDC/ETL没有迟到或指标已获批。当前schema仍生效，新增后才有的columns不能用于更早时点，drop/recreate会移除历史；CLS/RLS/DDM仍限制查询。Warehouse默认30日、可配置1–120；SQLendpoint按table retention/newmetadata sync且页面有preview资格，不套用Warehouse30日。PowerBI DirectQuery/Explore支持也不同。[R1]

### Q3: Databricks显示30天history，为什么一周前的数据还可能读不到？

Log/history与数据文件是两个阈值：默认log30日、deleted-file7日，必须都保留才可查询旧版本。[R2] 当前DBR18.0与UC managed DBR12.2+还有retention-window执行限制，不能靠文件偶然未清理承诺更长查询。业务release要逐表固定version与口径、核来源截至/完整性，不从per-table history单独推导跨业务原子关账。官方明确不要把history当长期归档备份；扩长保留会增加存储并影响运维。

### Q4: Snowflake90天、clone与Fail-safe能否替代不可改的报表存证？

90日仅Enterprise及以上的permanent对象上限，Standard和transient/temporary仍是0/1日；history查询使用当前table/view schema。[R3] Clone不是必然只读或WORM：container本身不自动复制sourcecontainer grants，child/COPYGRANTS与引用合同不同，后续可变化。[R4] Fail-safe与常规历史查询不等同。把获准结果、SQL/口径/schema和审计留成独立release，并核当前受众、export与更正链；不从“zero-copy clone+90天”推定完整法律存证。

### Q5: BigQuery与Redshift如何分清查询历史、snapshot和恢复？

BigQuery官方搜索验证default7/config2–7日querywindow，额外7日fail-safe是紧急恢复，长于常规窗口的非紧急保留用table snapshots。Snapshot内容只读，但expiration/metadata/accesspolicy可变化，restore创建可写标准表，不包括此前所有history版本。[R5][R6] 本班完整Google页面访问失败，未做恢复实测。Redshift工作组/namespace备份不同于express；自动recovery每30分钟或5GB/node，较大数据最小15分钟，保留24小时且不能自定recovery schedule。它不是精确关账时间或长期报表记录；manual snapshot/restore另核。[R7]

### Q6: 归档与Data Agent/RAG怎么落地，TCO评审看什么？

把已批准release作为问数/文档引用的边界：期间、版本、来源、受众和当前read权限明确，旧版解释与最新版问答不可混用；AI不自动报送或批准更正。AzureWORM只防write/delete，不替代read权限和完整应用合规；locked/unlocked、container/version、legalhold与审计保留合同不同，version级policy变化不被该policylog记录。[R8] TCO含活跃+历史数据、SQL/模型/文档结果归档、读回/replay计算、检索、网络、审批审计、恢复演练与迁移。A/B成本交点200仅合成维护预算。

## 🧭 架构、决策树与时序

业务关账合同先定义期间/截止时间与逐源版本/完整性。金层SQL及规则/模型版本产出受审release；历史查询负责短期诊断，归档负责长期获准记录，恢复是独立运维路径。

```mermaid
flowchart TD
 A[金融经营/报送复核] --> B[冻结期间 截止 来源与口径]
 B --> C{短期查错还是长期获准记录?}
 C -->|短期| T[核原生history保留 schema 权限]
 C -->|长期| V[逐源数据/SQL/schema/model版本与结果归档]
 T --> G[完整性与语义/审批合同]
 V --> G
 G --> R{获准release已确定?}
 R -->|否| H[HOLD; 不报送]
 R -->|是| S[保存当前受众 更正链 审计与保留]
 S --> Q[BI/Agent/RAG引用确切release]
 Q --> X[恢复为独立受审运维流程]
```

```mermaid
flowchart LR
 B[Business period cutoff source completeness] --> D[Versioned medallion/gold data]
 D --> T[SQL schema metric FX/model versions]
 T --> R[Reviewed reporting release]
 R --> A[Approved archive and audit evidence]
 R --> Q[BI/scoped questions and document citations]
 Q --> I[Current caller access and release ID]
 A --> C[New correction release with old-version link]
 H[Bounded native historical queries] -.-> D
 S[Separate backup/restoration approval] -.-> D
 P[Retention lock region purpose] -.-> A
```

```mermaid
sequenceDiagram
 participant B as Reporting owner
 participant D as Data pipeline
 participant R as Release reviewer
 participant A as Archive service
 participant Q as BI or agent reader
 B->>D: Period cutoff source/metric/schema versions
 D-->>R: Result plus versions and completeness scope
 R-->>A: Approved release or HOLD
 Q->>A: Authorized exact release request
 A-->>Q: Current-access result and provenance
 B->>R: Proposed correction linked to prior release
 Note over B,Q: Historical query or backup alone does not approve filing or overwrite a released record
```

![金融报表：关账版本→受审release→问数/归档](enterprise-data-ai-20261225/financial-report-release-retention/architecture.zh-CN.svg)

**数据时点、业务完整性、应用/语义版本、审批/受众和保留生命周期独立；更正生成新release，不自动覆盖旧记录或报送。**

## 📊 平台与架构选型矩阵

| 平台 | 业务/历史路径 | 保留与schema | 权限/版本 | 长期记录/恢复 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [R1][R8] | Warehouse UTC statement history | Warehouse30/config1–120；endpoint不同 | CurrentCLS/RLS/DDM/schema；逐源完整性 | 受审release/WORM另建；restore另路 | 历史存储/SQL/replay/归档审计 |
| Databricks [R2] | Per-table versions/history | Log30/data7；runtime/window核 | UC/SQL/schema/model/逐表version | History非长期archival；release另建 | 保留文件/compute/归档/治理 |
| Snowflake [R3][R4] | TimeTravel/clone | Standard1；Enterprise permanent≤90；当前schema | Clonecontainer/child grants不同 | Clone非WORM；Fail-safe另核 | 历史数据/clone分歧/读取/审计 |
| BigQuery [R5][R6] | TimeTravel+read-only snapshots | Default7/config2–7；snapshotexpiry | Metadata/policy可变；逐表/口径合并 | Fail-safe紧急恢复；release合同另建 | 物理/逻辑storage/读取/归档 |
| AWS [R7] | Namespace snapshot/recoverypoint | Recovery24h；自动间隔非RPO承诺 | Workgroup/namespace范围；express不适用 | Manual snapshot/restore非报送release | RMS/snapshot/restore/归档审计 |

不是五平台法规资格或恢复SLA排名。相同history天数也不保存同样对象、schema、政策、结果或审批。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：N活跃报表/业务口径组；分散历史维护A=3000+100N，统一release归档维护B=15000+40N。仅假设维护预算，不是云价/法规保留费。

`A = 3000 + volume × 100; B = 15000 + volume × 40`

| 活跃报表/口径组N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 40 | 7,000 | 16,600 |
| 200 | 23,000 | 23,000 |
| 400 | 43,000 | 31,000 |

合成维护预算交点: **200** active reporting groups. 200只是给定预算算术；不是法规保留、history窗口或实际采购阈值。

未运行真实关账、恢复、WORM或报送；未认证数据可复现、监管合规、保留期限或模型解释。


## 🛠️ 售前与生产落地 Checklist

- [ ] 期间/截止时间/UTC与日历冻结
- [ ] 逐源version/watermark/完整性记录
- [ ] SQL/schema/指标/汇率/model版本固定
- [ ] Retention按item/type/edition/runtime核
- [ ] 当前read/RLS/mask与archive受众验收
- [ ] Release结果/审批/更正链保留
- [ ] Snapshot/clone/recovery与release不混用
- [ ] Locked/unlocked/legalhold/region独立审批
- [ ] 审计与版本policylog缺口补齐
- [ ] 核归档/回读/replay/检索/恢复完整报价

### 每日能力突破雷达（已核验与未核验分开）

本班核到Databricks table-history页面12月23日更新：data/log双保留与runtime window规则明确。[R2] 当前FabricWarehouse30日及SQLendpoint合同、Snowflakeedition/objecttype、BigQuery快照/紧急恢复均分开。[R1][R3][R5] 未核到12月25/26新发布，不包装成监管认证突破。

### Sources / 来源

- **[R1] [Fabric Warehouse historical queries](https://learn.microsoft.com/en-us/fabric/data-warehouse/time-travel)** — Fetched: UTC statement-wide timestamp for joined warehouse tables; current schema, read-only, current CLS/RLS/DDM restrictions. Warehouse default 30 calendar days/configurable1–120; SQL endpoint uses table retention/new metadata sync and page preview qualification. DirectQuery support differs.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R2] [Databricks table history](https://docs.databricks.com/aws/en/tables/history)** — Fetched, updated December23: history/log default30 days but data default7 days; both files/logs retained; DBR18.0 and UC managed tables DBR12.2+ enforce deleted-file retention window. History not long-term archival.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R3] [Snowflake Time Travel](https://docs.snowflake.com/en/user-guide/data-time-travel)** — Fetched: Standard0/1day;Enterprise+permanent0–90,transient/temporary0/1;historical queries use current table/view schema. Fail-safe is not ordinary retained query history; object/type and clone exclusions differ.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R4] [Snowflake clone considerations](https://docs.snowflake.com/en/user-guide/object-clone)** — Fetched: container itself doesn't inherit source container grants;child-grant/COPY GRANTS behavior differs by scope. Clone can have changing data/references;not a universal immutable reporting record.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R5] [BigQuery time travel and fail-safe](https://docs.cloud.google.com/bigquery/docs/time-travel)** — Official current search excerpts: default7 days, configurable2–7;additional7-day fail-safe emergency recovery;longer non-emergency retention uses snapshots. Physical/logical storage models differ. Direct Google documentation transport failed;no live recovery tested.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R6] [BigQuery table snapshots](https://docs.cloud.google.com/bigquery/docs/table-snapshots-intro)** — Official search excerpts: read-only table contents at a point,expiration/metadata/access policy mutable;restoring creates writable standard table. Snapshot doesn't include prior time-travel versions. Full live access not tested.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R7] [Redshift Serverless snapshots and recovery points](https://docs.aws.amazon.com/redshift/latest/mgmt/serverless-snapshots-recovery-points.md)** — Fetched exact official markdown:namespace backups;auto recovery points30minutes or5GB/node whichever first,large datasets minimum15minutes;retained24hours. Manual snapshots/restoration distinct,express excluded;not a guaranteed business-close snapshot or long-term record.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R8] [Azure immutable Blob Storage](https://learn.microsoft.com/en-us/azure/storage/blobs/immutable-storage-overview)** — Fetched:container/version WORM scope,time-based/legal hold differ;unlocked policy can change/delete,locked cannot shorten/delete. Management/data logs need persistent customer storage;version-level policy changes not audited by policy log. Storage assessment doesn't certify whole customer reporting workflow.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> 面向金融业务、数据治理、Data/AI、SRE与法务负责人；公开参考与合成预算，不给出报送、保留或恢复批准。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
