# 金融投研历史答案选型 FAQ：同一季度的原始披露与重述版，为什么不能只靠Time Travel区分？

> [English](financial-research-reporting-release-history-selection-faq.en.md) · [H5](enterprise-data-ai-20261223/financial-research-reporting-release-history/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261223/financial-research-reporting-release-history/cards.zh-CN.html)
> 合成财报版本与架构预算；不含证券数据、投资建议、会计认证、真实SQL、报告批准、保留或删除操作。 Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先定义“截至何时知道什么”**：业务报告期、财报公开日、组织获准数据产品的发布时刻、表提交时间是不同字段；季度相同不能说明同一披露版本。
- **选A短期物理历史查询**：适合窗口内的重跑/排障，且目标表、文件、schema与权限仍可用。**选B版本化报告发布集**：适合跨季度可复现问答；用release清单固定指标、文档、定义与变换版本，并配置合格保留。
- **合成Q3营收原版1000、重述版1150，不是两次采样噪声**：问“本产品11月1日当时发布什么”应选R0；问“当前获准重述口径”应选R1；不能用R1数字拼R0解释。
- **五平台的历史窗口并不相同**：Fabric Warehouse与SQL endpoint Preview不同，Delta日志30天不等于文件可读30天，Snowflake edition/table type、BigQuery2–7天、Athena Iceberg快照到期分别核。[T1–T8]
- **备份、snapshot和业务披露审批各管一件事**：能恢复表不等于可直接查询，能查旧表不等于旧模型/文档可再现，历史访问仍要有当前有效身份与获准用途。

## 🎯 客户与架构师 Q&A

### Q1: 为什么投研客户会出现同一个Q3问题、两份都看似正确的答案？

合成公司Q3原始报告R0给营收1000，11月1日进入本组织获准报告发布集；11月16日R1重述为1150。两者单位均为合成USD million，差额150只说明本例版本变化，不是市场表现或重述率。历史问题应明确“本数据产品11月1日发布的版本”，最新问题则选当前获准R1。财报公开时间与本组织完成摄取/审核/发布的时间分开；不能把本系统晚到的数据说成全球当时未知。对外披露、会计判断和投资动作不在本文范围。

### Q2: Time Travel返回的旧表，为什么还不足以复现旧答案？

它主要定位数据库/表的物理状态，而不是自动定位获准业务release。一个业务发布可能包含指标表、维表、PDF/页码、解析/chunk版本、计算定义、SQL/变换版本与审批记录；这些可能分批写入。即使各表都能指定相同墙钟时间，也不证明ETL各分支已经组成完整业务发布。为每次发布保存明确manifest，列出合格表版本/物化结果、文档revision、定义与源水位，完成数据质量/引用对账后才更新发布指针。没有完整证据就HOLD，不以最后更新时间最大的一行填补。

### Q3: Fabric Warehouse与Lakehouse SQL endpoint该怎样选？

Warehouse的当前文档给出默认30天、可配1–120天历史窗口，FOR TIMESTAMP AS OF在statement层影响joined warehouse tables，可在同workspace跨warehouse查询。[T1] 这是保留窗口内的物理时点能力，不自动给PDF/外部源加同一业务commit。Lakehouse SQL analytics endpoint的time travel仍标Preview，要求new metadata sync，历史取决于表VACUUM retention，不能照搬Warehouse30天。最新schema、已删除/重建表、仅UTC、Power BI Desktop DirectQuery等限制逐项核；历史查询仍施加当前查询路径的访问控制。长期财报发布集另作保存/恢复演练。

### Q4: Databricks为什么DESCRIBE HISTORY里能看到版本，查询仍可能不行？

当前官方区分日志历史与数据文件：logRetentionDuration默认30天，deletedFileRetentionDuration默认7天，重放旧版本需要二者；VACUUM及自动维护可能清掉历史文件。[T2][T3] 更细的是Runtime18+会阻止超过deletedFileRetentionDuration的time travel；UC managed tables有文档注明的12.2 LTS+范围，不要以“VACUUM还没跑”推断旧查询必定可用。选定runtime/table type、文件和日志保留共同验收；不关闭safety check、不忽略missing files拼出成功外观。表版本号要连同table identity保存，不跨表比较version大小。

### Q5: Snowflake与BigQuery的clone/snapshot是不是无限期免费历史？

不是。Snowflake默认1天；Standard的0/1天、Enterprise+ permanent的0–90天、transient/temporary的0/1天不同。历史查询使用当前schema，Fail-safe不是平常可查询的历史层。[T4] BigQuery time travel可配2–7天、默认7天，fail-safe不能直接查询，恢复还需支持授予临时访问。[T5] 为较长用途可在仍可读时保存合格table snapshot，但它有access/expiry/成本，不包含streaming buffer，也不是所有历史版本、view或外部源的完整备份。[T6] 快照只读不等于管理员永远不能删除，也不自动满足法规不可变保留。

### Q6: AWS Lakehouse如何避免把Iceberg snapshot和S3文件副本混在一起？

本轮选Athena engine3查询Iceberg，用FOR TIMESTAMP AS OF或FOR VERSION AS OF定位有效snapshot，snapshot ID属于具体table，不能当跨表业务release。[T7] S3文件清单、Iceberg metadata与引用的data files需要共同保留；snapshot expiration/VACUUM会影响可查询历史。[T8] 默认5天max snapshot age还与minimum snapshots组合，既不是所有snapshot保证保留5天，也不是到点必删所有旧记录。不要为了省存储直接执行本示例不存在的清理；本轮没有SQL/对象操作，也不把Athena能力推广为所有Redshift/Glue路径。

### Q7: 如何把历史指标与RAG财报解释对齐，又不让旧授权复活？

在问题入口确定企业、报告期、原始/重述口径与获准release，结构化支路按该release取指标，文档支路按同release取允许的PDF/chunk/页码/定义，答案返回release与来源，不混用。缓存按release、定义/查询版本及当前有效授权范围分区；旧conversation ID和当时有权不等于现在仍可读。历史数据用途、法律保留、撤回与删除冲突由合格负责人决定；能看到历史行不等于允许恢复过时角色或绕过当前控制。本文是架构，不实现身份验证、权限回放或财务审批算法。

### Q8: 什么团队适合版本化发布集，成本怎样测算？

只有短期回归/排障且窗口足够的团队可优先物理历史；需跨季度重现董事会材料/研究解释的团队，应将经批准release与保留恢复设计产品化，复用现有平台而不是默认再建一套仓。下面独立合成预算A=3600+600N、B=7200+300N，N为相同scope的报告重建批次/月，在12批次相交；并非某云费率或法定要求。纳入变更数据/引用文件保留、snapshot或物化结果、存储计费模式、schema/定义版本、查询、发布对账、恢复演练及人员。H5只修改预算/显示建议，不创建或批准release，也不测云延迟。

## 🧭 架构、决策树与时序

铜层保留获准原始披露与来源时间，银层保存可追踪修订，金层按企业/期间/定义生成候选发布集；manifest对齐指标与文档，受当前权限保护的查询只消费明确获准release。

```mermaid
flowchart TD
 A[金融历史问答] --> B{要当时已发布还是最新重述?}
 B --> C[明确企业 期间 口径 release与当前用途]
 C --> D{仅短期重跑且物理历史完整可读?}
 D -->|是| E[窗口内物理time travel加定义/文档证据]
 D -->|否或跨季度| F[版本化发布集与合格保留恢复]
 E --> G[同release指标 文档 定义 访问与schema验收]
 F --> G
 G --> H{证据齐全且当前允许?}
 H -->|是| I[带release和页码的研究答案]
 H -->|否| J[HOLD; 不补造或自动披露]
```

```mermaid
flowchart LR
 P[Approved filing sources and revisions] --> B[Bronze source plus public/observed times]
 B --> S[Silver revisions and explicit scope]
 S --> M[Gold metric candidate]
 S --> D[Versioned document evidence]
 M --> R[Qualified reporting release manifest]
 D --> R
 Q[Entity period and original/restated request] --> C[Current authorized query context]
 C --> R
 R --> A[Aligned SQL and RAG answer with release]
 H[Retention schema definitions and restore evidence] --> R
 X[Missing or inconsistent branch] --> Y[Explicit HOLD]
```

```mermaid
sequenceDiagram
 participant U as Research analyst
 participant A as Authorized query service
 participant R as Reporting release registry
 participant S as Structured branch
 participant D as Document branch
 U->>A: Entity period original/restated and product-known cutoff
 A->>R: Resolve explicit permitted release
 R-->>A: Table/result identities document revisions and definitions
 A->>S: Read approved metric release under current identity
 A->>D: Read same-release permitted evidence
 S-->>A: Amount unit scope and release
 D-->>A: Explanation page and document revision
 A-->>U: Aligned research evidence or HOLD
 Note over A,D: No native queries, disclosures or production changes executed
```

![财报历史：业务release在物理版本之上对齐SQL与文档](enterprise-data-ai-20261223/financial-research-reporting-release-history/architecture.zh-CN.svg)

**报告期≠公开日≠组织发布时刻≠表commit；Time Travel≠长期归档/业务批准；同墙钟时间不证明多分支完整，历史查询不复活旧权限。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用画像 | 物理历史边界 | 业务发布设计 | TCO/PoC重点 |
| --- | --- | --- | --- | --- |
| Fabric [T1] | Warehouse/OneLake与Microsoft BI | Warehouse1–120天默认30；endpoint Preview另依VACUUM | 金层release对齐SQL与PDF，当前schema/身份独立核 | 保留/物化/容量/DirectQuery路径与恢复演练 |
| Databricks [T2][T3] | Delta工程与修订链 | 日志30天≠文件7天；runtime/table scope也限制 | table identity+version、定义和文档清单 | 日志/文件/维护/源保留；不绕过安全检查 |
| Snowflake [T4] | 仓内财报与治理 | edition/对象类型决定有效0–90或0/1天 | 批准发布与clone/历史查询分别治理 | storage/compute/edition、当前schema和访问 |
| BigQuery [T5][T6] | BigQuery指标与snapshot生态 | time travel2–7天；snapshot排除streaming buffer | 过窗前保存合格发布，snapshot期限/metadata需核 | logical/physical billing不同；snapshot与恢复 |
| AWS Athena/Iceberg [T7][T8] | S3/Iceberg湖仓 | engine3时间/版本查询；到期snapshot不可重放 | table-specific snapshot集合对齐business release | metadata/datafiles/expiry、查询与S3请求成本 |

这是选定服务的可复现架构矩阵，不是五云历史年限排名；更长技术窗口不直接等于合规或更低TCO。账户实际配置优先于文档默认值。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月；N相同发布范围的报告重建批次。A临时人工编排3600+600N，B版本化发布编排7200+300N。两条都须满足用户所需窗口/可复现性，不把不合格短期路线作为廉价替代。

`A = 3600 + volume × 600; B = 7200 + volume × 300`

| 报告重建批次/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 1 | 4,200 | 7,500 |
| 12 | 10,800 | 10,800 |
| 30 | 21,600 | 16,200 |

合成发布编排预算交点: **12** matched reporting-reconstruction batches/month. 12批次/月仅令预算假设相等，不是财报重述发生率、云价、法定保留期限或自动化准确率。

未运行Time Travel、SQL、snapshot、restore、VACUUM、云计费或RAG。合成预算只测本地算术；PoC另测多分支不完整、窗口过期、schema变更、原始/重述混用、文档晚到与当前权限。


## 🛠️ 售前与生产落地 Checklist

- [ ] 区分报告期、公开日、组织发布/观察时刻和物理commit
- [ ] 问题明确原始披露或最新获准重述口径
- [ ] manifest绑定企业/单位/定义/表identity与文档revision
- [ ] 多分支质量/水位/完整性通过才更新发布指针
- [ ] 分别核文件、日志、snapshot期限与runtime/table type
- [ ] schema和当前有效权限不由旧版本号代替
- [ ] 保留恢复演练覆盖文档/定义与发布清单，不只备份表
- [ ] 缓存按release、定义和当前访问范围隔离
- [ ] 不可重放时明确HOLD，不忽略缺文件或拼新旧口径
- [ ] 会计/披露/投资及法律保留由适当负责人另行批准

### 每日能力突破雷达（已核验与未核验分开）

当班现行能力复核：Databricks12-15历史文档明确Runtime18+按deletedFileRetentionDuration阻止过期time travel，日志30天不能单独作承诺。[T2] Fabric页面当前把SQL endpoint time travel标为Preview/new metadata sync且与Warehouse保留分开。[T1] BigQuery全文核到fail-safe恢复需临时支持权限，不能当查询窗口。[T5] 这些不是访问当天新发布、云PoC或金融客户案例。

### Sources / 来源

- **[T1] [Fabric Warehouse and SQL analytics endpoint time travel](https://learn.microsoft.com/en-us/fabric/data-warehouse/time-travel)** — Current full page read. Warehouse default retention30 days, configurable1–120. SQL analytics endpoint time travel is Preview, requires new metadata sync and depends on table VACUUM retention. Statement-wide UTC hint applies to joined warehouse tables; latest schema/current security remain distinct considerations.; accessed 2026-12-24.
- **[T2] [Databricks table history and time travel](https://docs.databricks.com/aws/en/tables/history)** — Current official page read through retention/restore sections, updated2026-12-15. Log history defaults30 days but deleted-file threshold defaults7; both are needed. Runtime18+ blocks time travel older than deletedFileRetentionDuration; UC managed tables have applicable12.2 LTS+ scope. History is explicitly not long-term archival backup.; accessed 2026-12-24.
- **[T3] [Databricks VACUUM](https://docs.databricks.com/aws/en/sql/language-manual/delta-vacuum)** — Official current Delta VACUUM sections read. Removal can destroy referenced historical files, including automatic optimization paths. No cleanup or retention configuration was executed.; accessed 2026-12-24.
- **[T4] [Snowflake Time Travel](https://docs.snowflake.com/en/user-guide/data-time-travel)** — Official overview, retention and current-schema sections read. Default1 day; Standard0/1, Enterprise+ permanent objects0–90, transient/temporary0/1. Fail-safe is not normal historical query access. Resource type/edition and effective retention matter.; accessed 2026-12-24.
- **[T5] [BigQuery time travel and fail-safe](https://docs.cloud.google.com/bigquery/docs/time-travel)** — Full official HTML independently retrieved over HTTPS after web adapter transport failures. Relevant retention/recovery sections read:2–7 days,7 default; fail-safe cannot be directly queried and recovery needs temporary support-granted access. Storage billing model affects retention savings.; accessed 2026-12-24.
- **[T6] [BigQuery table snapshots](https://docs.cloud.google.com/bigquery/docs/table-snapshots-intro)** — Official current snapshot introduction/limitations read over HTTPS. Read-only data snapshots can outlive time travel but have expiration/access metadata. Streaming-buffer data is excluded; snapshots are not all source history or every external/view resource.; accessed 2026-12-24.
- **[T7] [Athena Iceberg time and version travel](https://docs.aws.amazon.com/athena/latest/ug/querying-iceberg-time-travel-and-version-travel-queries.html)** — Full official page read. Engine3 uses FOR TIMESTAMP AS OF / FOR VERSION AS OF; snapshot ID is table-specific bigint. This comparison selects Athena/Iceberg, not all AWS engines or a Redshift backup.; accessed 2026-12-24.
- **[T8] [Athena VACUUM](https://docs.aws.amazon.com/athena/latest/ug/vacuum-statement.html)** — Full official page read. Engine3 Iceberg maintenance expires snapshots/removes orphan files; expired snapshots cannot be time-traveled. Default max snapshot age5 days and minimum1 snapshot have combined semantics, not an absolute5-day archive guarantee. No destructive statement was executed.; accessed 2026-12-24.

> 企业金融研究架构与合成预算，非投资建议、会计/监管认证或生产披露批准。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
