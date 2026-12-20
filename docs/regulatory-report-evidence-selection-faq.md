# 金融监管报送选型 FAQ：血缘图不是完整证据，时间旅行不是长期不可变档案

> [English](regulatory-report-evidence-selection-faq.en.md) · [H5](enterprise-data-ai-20261220/regulatory-report-evidence/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261220/regulatory-report-evidence/cards.zh-CN.html)
> 合成报送架构与预算；未处理真实金融记录、提交监管报告或配置任何保留锁。 Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric**：已有SQL/Power BI报送金层时复用指标与流水线；workspace lineage便于排查，但不能代替原始数据、查询版本与审批档案。[R1][R9]
- **Databricks**：跨域数据/工程团队用Unity Catalog血缘与版本化Gold；注册、执行接口和外部metadata覆盖要验收，图可见不等于所有证据齐全。[R2]
- **Snowflake / BigQuery**：仓内指标适合SQL团队；Time Travel或snapshot支持历史分析/恢复，却不自动提供不可变报送包、完整审批和法定保留。[R3][R5][R10]
- **AWS及多云归档**：S3 Object Lock、Azure Blob WORM、GCP Bucket Lock是独立档案控制；对象版本、锁状态、权限、保留政策与成本必须分开评审。[R6][R7][R8]
- **共同门禁**：金额由批准的确定性口径计算，LLM只起草有引用的叙述。报送审批、签名/收据、版本与归档不能交给聊天模型自动决定。

## 🎯 客户与架构师 Q&A

### Q1: 客户真正担心的是哪个数字说不清？

报送失败常不是没有聊天入口，而是同一指标在财务、风险与监管口径之间不一致。先固定法人、币种、会计期间、截止时间、维度与重述规则。每个报送值要能回到批准的SQL/语义版本、数据快照和调整记录；叙述可以由AI辅助，但不能让生成式答案替代金额核对。

### Q2: 一个报送证据包最少包含什么？

设计清单包括源批次/水位、数据质量结果、指标/查询版本、输出文件及内容哈希、文档引用、有效执行身份、审批记录和提交回执。哈希能检查字节一致性，不能单独证明作者、批准者或法规符合性。修订版生成新版本，并关联旧版与重述理由，而不是静默覆盖已经报送的文件。

### Q3: 血缘图为什么不能当完整审计档案？

图说明受支持的依赖与数据移动，不保证捕获所有过滤、应用计算、文档处理与人工调整。Fabric范围和Viewer可见性有限；UC需注册对象/支持执行路径；Snowflake过滤-only表、分离查询及部分agent工具关系存在缺口。不可见/无边不能推断没有依赖，需额外运行与审批证据。[R1][R2][R3]

### Q4: Time Travel、restore与snapshot各自解决什么？

它们帮助历史查询或运营恢复，不等于长期不可变已批准报送包。Fabric restore-in-place会覆盖当前warehouse；Snowflake历史查询使用当前schema且有保留窗口；BigQuery snapshot数据只读但metadata、到期时间和访问政策可改。保留报告文件、计算定义与审批链，别只保存一个可变名称。[R5][R9][R10]

### Q5: 流式数据已经可查询，快照就一定包含吗？

不能泛化。BigQuery snapshot排除write-optimized streaming buffer内容，不代表所有流式写入都被排除。报送cutoff须验证持久化/可快照状态、迟到数据与对账，而非只看仪表板刷新。新到或修订记录进入下一版，经审核重述，不能默默改变已批准版本。[R5]

### Q6: Azure、AWS、GCP的不可变归档边界相同吗？

不同。Azure区分container/version WORM与锁状态；S3保护指定object version，但current key可能出现新版本或delete marker；GCP Bucket Lock不能减少/移除锁定政策，而且可编辑metadata不受该保留保护。使用明确version/generation、内容哈希与受控元数据档案。锁定可能不可逆，应由获授权档案负责人在独立环境评审，本研究不执行锁定、绕过或删除。[R6][R7][R8]

### Q7: 最新agent/external lineage能省掉哪些人工工作？

可改善依赖定位与变更影响分析。UC当前文档扩展到外部资产和模型服务；Snowflake接收OpenLineage外部事件并记录部分Cortex Agent声明的工具关系。但agent create/version commit图不是每次回答的证据链，重新创建target可能断开外部边，生产方必须重新发事件。不要把能力扩展解释为自动审计认证。[R2][R3][R4]

### Q8: 怎么比较成本而不是只比较便宜的存储？

固定报送频率、证据片段数、扫描/重算次数、文档抽取、保留年限、复核与监管读取需求。计入原始/修订版本、归档请求/取回、跨云流量、签名/日志及人工。Snapshot初始增量小不代表长期免费，底表变化和重聚类可增加占用。先比较共同证据门禁，再比较共享与独立流水线。[R5]

## 🧭 架构、决策树与时序

Silver对齐财务/风险口径，Gold生成确定性指标；引用叙述与指标一同经人审，绑定版本/回执后进入独立档案控制，运营恢复仍走平台原路径。

```mermaid
flowchart TD
 A[监管报送与证据] --> B{既有数据与团队?}
 B -->|Microsoft SQL/BI| F[Fabric Gold与流水线]
 B -->|跨域数据工程| D[Databricks UC/Gold]
 B -->|SQL仓库| S[Snowflake / BigQuery]
 B -->|AWS数据底座| W[AWS湖仓/SQL计算]
 F --> C[统一口径 源水位 查询版本 人审]
 D --> C
 S --> C
 W --> C
 C --> P[绑定报送文件 签名/回执 与修订版本]
 P --> L[独立Blob WORM / S3 Lock / Bucket Lock评审]
 A --> R[恢复点不是已批准不可变档案]
```

```mermaid
flowchart LR
 S[财务交易/风险数据] --> Q[Silver对账 期间/币种/水位]
 Q --> G[Gold确定性指标/版本]
 D[批准文档] --> N[引用叙述草稿]
 G --> P[证据包 文件/哈希/查询定义]
 N --> P
 P --> H[批准人/职责分离]
 H --> R[监管提交与回执]
 R --> A[不可变版本档案/受控元数据]
 G --> O[平台历史查询/运营恢复]
 C[身份 口径 质量 执行/审批日志] --> P
 C --> A
```

```mermaid
sequenceDiagram
 participant G as 指标计算
 participant P as 证据包
 participant H as 审批
 participant R as 报送系统
 participant A as 独立档案
 G->>P: 批准查询/语义版本 源水位 指标
 P->>P: 绑定文件/引用/哈希与身份证据
 P->>H: 口径对账与草稿（非自动批准）
 H->>R: 已批准版本
 R-->>A: 版本 文件 提交回执 审批证据
 Note over P,A: 修订创建新版；图/哈希不独立证明法律符合性
```

![监管报送：指标、叙述、审批、档案与运营恢复分离](enterprise-data-ai-20261220/regulatory-report-evidence/architecture.zh-CN.svg)

**依赖图、文件哈希和运营恢复分别提供不同证据；任何单一功能都不自动证明完整报送合规。**

## 📊 平台与架构选型矩阵

| 平台/架构 | 客户与指标路径 | 证据覆盖边界 | 开发运维成本 | TCO与档案职责 |
| --- | --- | --- | --- | --- |
| Fabric [R1][R9] | Microsoft财务/风险Gold与BI | Workspace/外部一步/Viewer与mashup缺口 | 复用SQL/BI；报告/审批/运行证据另存 | Capacity/query/pipeline/档案/人审；恢复非WORM |
| Databricks [R2] | 多域工程/UC + 版本化Gold | 注册/接口/权限/外部metadata需验证 | 数据工程强；业务口径与审批自建 | Compute/jobs/catalog/logs/档案/复核 |
| Snowflake [R3][R4][R10] | 仓内指标 + native/external lineage | 一年血缘/过滤-only/agent version等缺口 | SQL治理复用；事件/版本重建维护 | Warehouse/time-travel/事件/归档；图非永久证明 |
| BigQuery [R5] | SQL指标与historical snapshot | 数据只读，metadata可变；buffer排除 | 简化历史读；cutoff/包/审批另管 | Scan/slots/changed snapshot bytes/档案/人审 |
| AWS/多云档案 [R6][R7][R8] | 湖仓指标 + 独立版本化归档 | Lock scope/version/mode与可编辑metadata不同 | 权限/锁政策/回执/取回与长期运维 | Storage/retention/requests/retrieval/egress/owner review |

按相同法人/期间/币种/源cutoff与证据清单比较。运营RPO、查询新鲜度与法定保留是三种独立合同；本研究不作法律认证。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A=共享报送流水线，B=独立证据流水线；volume为千份证据片段/月，双方都须满足同一审批/归档门禁。简化预算不是云价目或完整法定保留TCO。

`A = 600 + volume × 5; B = 1800 + volume × 1`

| 千份证据片段/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 1,100 | 1,900 |
| 300 | 2,100 | 2,100 |
| 1,200 | 6,600 | 3,000 |

合成报送流水线预算交点: **300** thousand evidence fragments/month. 长期存储随版本/保留期积累，需另加取回/流量/签名与复核；交点不证明法规符合性或性能。

PoC目标（非测量）：同cutoff指标重算与对账、缺失/迟到/修订、血缘缺口、身份/审批/回执、档案version读取与可恢复性；任何真实锁定或删除需独立授权，本研究不执行。


## 🛠️ 售前与生产落地 Checklist

- [ ] 固定法人/币种/期间/cutoff与指标/重述口径
- [ ] 保留源水位/质量/调整、SQL与语义版本
- [ ] AI叙述引用明确，不生成或修改批准金额
- [ ] 区分血缘可见性与捕获缺口，保留运行证据
- [ ] 检查snapshot可纳入数据，流式buffer不泛化
- [ ] 审批/签名/回执与文件version/hash绑定
- [ ] 档案锁scope/mode/metadata和不可逆性独立评审
- [ ] 恢复与不可变档案分离；TCO计入全部版本/保留/复核

### 每日能力突破雷达（已核验与未核验分开）

本轮核验当前演进：UC 12-16文档覆盖模型服务/外部资产，Snowflake支持external OpenLineage与部分Cortex Agent声明关系，同时存在重建/版本/权限缺口；S3当前文档区分fixed/variable retention与version scope。没有把文档读取日当产品发布日期，也未声称本日新发布或法规认证。[R2][R3][R4][R7]

### Sources / 来源

- **[R1] [Fabric lineage](https://learn.microsoft.com/en-us/fabric/governance/lineage)** — Nov 24 documentation: workspace items and one upstream external step; Viewer hides data sources; manual mashup connections can miss links.; accessed 2026-12-21.
- **[R2] [Unity Catalog lineage](https://docs.databricks.com/aws/en/data-governance/unity-catalog/data-lineage)** — Dec 16 documentation: supported registered tables/query interfaces, external metadata and model services; capture/visibility requirements remain.; accessed 2026-12-21.
- **[R3] [Snowflake data lineage](https://docs.snowflake.com/en/user-guide/ui-snowsight-lineage)** — Object/column history one year; missing filtering-only tables/disjoint queries; Cortex Agents record supported tool edges at create/version commit, not every executed answer.; accessed 2026-12-21.
- **[R4] [Snowflake external lineage](https://docs.snowflake.com/en/user-guide/external-lineage)** — OpenLineage REST events connect external assets; target recreation can break internal-ID edges and requires new producer events.; accessed 2026-12-21.
- **[R5] [BigQuery table snapshots](https://docs.cloud.google.com/bigquery/docs/table-snapshots-intro)** — Read-only data, mutable metadata/expiration/access; write-optimized streaming-buffer contents excluded; changed storage can increase snapshot cost.; accessed 2026-12-21.
- **[R6] [Azure Blob immutable storage](https://learn.microsoft.com/en-us/azure/storage/blobs/immutable-storage-overview)** — Container/version WORM scope; unlocked policy testing versus locked retention; retention/hold/storage controls do not certify this report.; accessed 2026-12-21.
- **[R7] [S3 Object Lock](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html)** — Locks object versions, not a stable current key; new versions/delete markers remain possible; fixed/variable retention and governance/compliance differ.; accessed 2026-12-21.
- **[R8] [Cloud Storage Bucket Lock](https://docs.cloud.google.com/storage/docs/bucket-lock)** — Irreversible policy lock, cannot shorten/remove locked policy; editable metadata is not protected by bucket retention.; accessed 2026-12-21.
- **[R9] [Fabric Warehouse restore in-place](https://learn.microsoft.com/en-us/fabric/data-warehouse/restore-in-place)** — Recovery overwrites current warehouse; restore-point retention/active-capacity requirements are not immutable legal archival.; accessed 2026-12-21.
- **[R10] [Snowflake Time Travel](https://docs.snowflake.com/en/user-guide/data-time-travel)** — Historical queries/clones/restores within configured periods; current schema used in historical table/view queries, not permanent report provenance.; accessed 2026-12-21.

> 金融监管报送架构学习；不是法律建议、完整审计证明、真实报送或保留政策变更。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
