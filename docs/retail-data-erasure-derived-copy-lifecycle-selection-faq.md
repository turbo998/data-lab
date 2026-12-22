# 零售客户数据删除选型 FAQ：Gold里查不到，为什么历史副本和RAG片段可能还没结束生命周期？

> [English](retail-data-erasure-derived-copy-lifecycle-selection-faq.en.md) · [H5](enterprise-data-ai-20261222/retail-data-erasure-derived-copy-lifecycle/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261222/retail-data-erasure-derived-copy-lifecycle/cards.zh-CN.html)
> 企业数据生命周期规划与合成预算；无真实个人资料、身份查验、删除/VACUUM、保留设置变更或法律合规认证。 Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **不再在线服务、派生副本处理、历史保留到期、物理处置分别验收**：一条DELETE成功或一次查询为空，不能代表所有副本已清除。
- **选A少量稳定数据产品的受控人工流程**：清单/owner与逐项证据完整；选B版本化生命周期编排**：跨湖仓/索引/导出/共享更多，团队能维护血缘与异常审阅。两者都受相同保留/授权合同约束。
- **Delta逻辑删除不一定重写物理文件**：deletion vector、重写、旧文件到期清理、日志和缓存有不同生命周期；不能把一次VACUUM当全域完成。[P1][P2]
- **RAG一对多分块是关键门禁**：当前AI Search/Foundry IQ文档说明所述两类soft-delete策略不适用于one-to-many indexing；父文档消失不证明全部子chunk同步删除。[P3]
- **Time Travel、Fail-safe、版本、clone/backup/exports不是在线查询**：Snowflake/BigQuery和S3各有保留范围；S3普通404可只意味着当前delete marker。[P4–P7]
- **不靠关闭保护制造完成**：法律保留/不可变保护/恢复要求冲突由有权限owner裁定，显式记录待到期或例外；保留最小必要处置证据，不声称本架构自动满足法律。

## 🎯 客户与架构师 Q&A

### Q1: 为什么删除请求不能只有一个completed布尔值？

先由合格流程确认请求权利、批准范围/身份、用途与保留约束，再按对象登记在线不再服务、派生副本已处理、历史/备份到期或例外、平台物理处置证据等不同状态。失败/未知/依法保留不能被一个成功API覆盖。经营Gold不再显示，只能说明该路径当前可见状态；仍要核Bronze/Silver、快照/clone、共享/导出、索引/缓存及业务备份。本文是规划辅助，不代替隐私/法律owner解释，也没有读取个人资料或实际执行删除。

### Q2: Fabric/Databricks删除行后，VACUUM是否保证数据全没了？

不能作全域保证。Delta可通过metadata/deletion vector隐藏值而不重写当前文件；需要合格重写后，旧文件仍受保留期约束，再由合格清理路径处置。[P1][P2] Databricks文档还分别说明日志、shallow clone与disk cache等边界；LITE不会清除所有未被日志引用的文件，不能当任意目录清扫器。Fabric的当前维护活动有Preview范围，portal成功也只是该作业范围收据。保留与并发reader/恢复合同先审批，不禁用retention安全检查或随意缩短历史来追求“马上完成”。

### Q3: 为什么RAG父文档删了，chunk和向量可能仍在？

数据源change detection不是delete detection。当前AI Search/Foundry IQ页要求从首轮indexing就设计删除策略；晚加policy/reset不补偿此前孤儿记录，native blob soft delete还受存储/versioning与处理窗口约束。[P3] 更关键是该页明确两类soft-delete策略都不适用one-to-many indexing。对父→多chunk，必须设计合格的parent/revision→child key映射、授权处置与逐项验证，不能认为某个通用toggle自动解决。不要为迁就连接器关闭对象版本保护；改选满足完整保护合同的合格路径。检索结果暂不显示也不是索引/缓存全生命周期证明。

### Q4: Snowflake与BigQuery为什么不能把保留窗口当立即擦除承诺？

Time Travel正是为保留可恢复的更改/删除数据。Snowflake对象有效最小保留、Time Travel到适用Fail-safe的转换与对象类型分别核；把Time Travel设为0不等于立即物理处置。[P4] BigQuery官方资料也描述Time Travel后额外Fail-safe保留，本轮仅官方索引核对，未查询项目配置或作最迟清除承诺。[P5] 独立backup/clone/replica/export是清单中另外的资产，不能把某张表保留期覆盖到它们。保留冲突须owner批准处置/例外，不能通过删除保护与审计来让报表变绿。

### Q5: AWS Lakehouse的表删除与S3对象404有什么区别？

Athena/Iceberg的rewrite、snapshot expiration与orphan清理解决特定表格式/保留范围；底层S3版本和保护仍是另外合同。[P8] versioned S3简单DELETE会创建delete marker，普通GET可404且普通listing隐藏当前对象，但旧version并未因此清除。[P6] Object Lock按version保留/hold，新marker不消除受保护历史。[P7] 因而不能把表DROP、行DELETE或对象404当全量物理完成。先做获准资产/血缘清单和处置策略，保留所有hold，不提供或执行任何绕过/关闭保护做法。

### Q6: 如何防止旧备份恢复后，被处置的数据又进入问数？

恢复流程也要纳入获准生命周期合同：在重新开放数据产品前，按批准范围核对恢复时间点、之后的处置/限制记录与派生重建规则，由owner复核后再服务。必要证据应最小化、受控保留，不把完整个人资料复制进“删除审计表”。共享方/导出方要有明确责任、回执和未确认状态，不能用本平台成功替代第三方完成。模型训练/历史会话等若在批准范围内则单列评估，不宣称删除几条向量等于已消除模型影响。本文不执行恢复、再识别或模型处理。

### Q7: TCO与PoC该量什么，才不是比谁更快关掉保留？

N获准生命周期请求/月；合成A受控人工=1500+40N，B编排账本=6500+15N，在200请求/月相交。固定同资产范围、身份/批准、保留/hold、逐项证据、恢复再开放与复核SLO；两者都不能绕过平台/法律保留。预算不是删除API报价、法定期限或物理删除速度。计血缘清单、连接器/权限、索引映射、下游回执、备份/缓存、重试/例外、最小化证据、恢复演练与owner值班。获准合成/沙箱PoC覆盖metadata-only delete、one-to-many孤儿、late indexer、version marker、hold、未知下游与恢复回流；本轮无删除成功率、全副本清除时间或合规认证。

## 🧭 架构、决策树与时序

获准请求先固定资产/血缘与保留/hold，再按系统原生生命周期处置；在线、派生、历史保留/例外与物理证据分阶段收据，恢复再开放前复核，不能由Agent答案或空查询自动结案。

```mermaid
flowchart TD
 A[获准客户数据生命周期请求] --> B[确认身份/权限/用途/资产范围]
 B --> C[清点源/湖仓/索引/共享/导出/历史备份]
 C --> D{保留/hold/恢复约束已核?}
 D -->|否或冲突| E[Owner裁定; 显式待审或保留例外]
 D -->|是| F{少量稳定产品且人工证据可控?}
 F -->|是| G[受控人工逐系统处置]
 F -->|否| H[版本化编排账本与合格连接器]
 G --> I[在线/派生/历史与物理证据分阶段]
 H --> I
 I --> J[未知下游/失败/保留未到期不误报完成]
 J --> K[恢复再开放核对与owner结案]
```

```mermaid
flowchart LR
 R[Approved identity scope and purpose] --> L[Asset/copy lineage inventory]
 L --> P[Retention legal-hold and recovery gate]
 P --> O[Qualified per-system lifecycle orchestration]
 O --> T[Source and governed lakehouse states]
 O --> I[Search/chunk/cache derived-copy states]
 O --> B[History backup export and recipient states]
 T --> E[Per-copy evidence and explicit pending/exception]
 I --> E
 B --> E
 E --> V[Owner review and scoped completion]
 V --> S[Restore/reopen gate with approved lifecycle evidence]
```

```mermaid
sequenceDiagram
 participant O as Authorized owner
 participant L as Lifecycle coordinator
 participant C as In-scope systems
 participant R as Restore/reopen gate
 O->>L: Approved identity scope retention and purpose
 L->>L: Inventory copies keys holds and recovery contract
 L->>C: Only qualified authorized per-system workflow
 C-->>L: Scoped state evidence or pending/hold/failure
 L-->>O: Online derived historical and physical states separately
 O->>L: Approve scoped close or retain exception
 R->>L: Qualify restored revision and approved restrictions
 L-->>R: Owner-reviewed reopen decision
 Note over O,R: No personal records, deletion jobs, retention changes or protection bypass
```

![客户数据生命周期：在线、派生和保留分阶段](enterprise-data-ai-20261222/retail-data-erasure-derived-copy-lifecycle/architecture.zh-CN.svg)

**查不到不是全副本清除；逻辑删除不是立即物理处置；父文档删除不是所有chunk完成；法定/不可变保留不能绕过。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用画像 | 生命周期机制 | 不可省的边界 | TCO/PoC重点 |
| --- | --- | --- | --- | --- |
| Fabric [P1][P3] | Delta湖仓加合格检索/派生 | 逻辑变更/合格重写/保留清理 | 维护作业不是全域证明；chunk删除策略独立 | 血缘/Preview scope/保留/索引键/复核 |
| Databricks [P2] | 治理Delta与多派生产品 | metadata-only rewrite与旧文件生命周期 | 当前/历史文件、log/cache/clone与模式不同 | 数据/缓存/下游/恢复/证据与ops |
| Snowflake [P4] | 仓内对象与独立共享/备份 | Time Travel/适用Fail-safe与其他资产 | 有效保留与对象类型；0天不等于立即擦除 | 历史/clone/export/受控例外/恢复 |
| BigQuery [P5] | 表数据与GCP下游资产 | Time Travel及额外Fail-safe保留 | 只核官方索引；不作项目物理期限保证 | 配置/导出/派生/责任/证据另核 |
| AWS Lakehouse [P6–P8] | Iceberg表加S3版本/保护 | 表snapshot/orphan与对象version/hold分开 | marker 404不是旧version清除；不绕过锁 | 表/桶版本/hold/共享/恢复与owner裁定 |

比较可审阅的生命周期范围和责任，不比较谁能最快绕过保留；表、对象版本、检索、共享与备份各自验收。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月；N获准请求，固定相同资产/保留/hold/证据/恢复与复核SLO。A人工控制流程，B版本化编排；不代表删除费率、法定期限或清除时延。

`A = 1500 + volume × 40; B = 6500 + volume × 15`

| 获准生命周期请求/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 20 | 2,300 | 6,800 |
| 200 | 9,500 | 9,500 |
| 2,000 | 81,500 | 36,500 |

合成生命周期实施预算交点: **200** approved lifecycle requests/month. 200请求/月仅为预算线交点，不是物理清除或隐私合规阈值。

未读取个人数据或执行DELETE/VACUUM/index删除/restore，未改保留/锁/权限；无全副本清除时延、删除成功率、模型影响消除或法律/隐私认证。Google限官方索引证据。


## 🛠️ 售前与生产落地 Checklist

- [ ] 获准身份/权利/目的/资产范围与owner明确
- [ ] 源/湖仓/索引/chunk/缓存/共享/导出/备份清单
- [ ] 保留/hold/恢复冲突由owner裁定不绕过
- [ ] 逻辑/重写/历史到期/物理证据分开
- [ ] one-to-many parent/child键与旧孤儿单独处理
- [ ] 逐副本回执/失败/未知/保留例外不能丢
- [ ] 恢复再开放前核获准处置/限制与版本
- [ ] 证据最小化保留，不复制完整个人记录

### 每日能力突破雷达（已核验与未核验分开）

当前AI Search/Foundry IQ官方删除页明确：两种soft-delete策略不适用one-to-many indexing，不能把父删除toggle套到RAG分块；同时有首轮策略、versioning与处理窗口约束。[P3] Databricks当前文档区分metadata-only purge、旧文件保留、LITE/FULL与cache，Fabric维护活动仍有Preview范围，均不等于全副本立即清除。[P1][P2]

### Sources / 来源

- **[P1] [Fabric lakehouse Delta table maintenance](https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-table-maintenance)** — Logical changes, deletion-vector merge and retention-qualified removal of unreferenced files differ. Maintenance activity has Preview scope. Short retention can harm readers/history; this study neither changes retention nor disables safety checks.; accessed 2026-12-23.
- **[P2] [Databricks vacuum and metadata-only deletes](https://docs.databricks.com/aws/en/tables/operations/vacuum)** — Metadata-only deletes can leave data in current physical files until qualified rewrite, followed by retention-qualified old-file removal. Logs, shallow clones, disk caches and LITE/FULL modes have separate semantics. No maintenance jobs executed.; accessed 2026-12-23.
- **[P3] [Foundry IQ (Azure AI Search) changed/deleted blob indexing](https://learn.microsoft.com/en-us/azure/search/search-how-to-index-azure-blob-changed-deleted)** — Change detection is not deletion detection. Policy must exist from initial indexing; native soft-delete has storage/versioning/timing constraints. Neither described soft-delete strategy applies to one-to-many indexing; child documents need a separately qualified deletion path. No indexes or source blobs changed.; accessed 2026-12-23.
- **[P4] [Snowflake Time Travel](https://docs.snowflake.com/en/user-guide/data-time-travel)** — Changed/deleted historical data is retained under Time Travel and applicable Fail-safe lifecycle. Disabling Time Travel is not immediate physical erasure; effective minimum retention and object types matter. Independent backups/clones/exports need their own inventory.; accessed 2026-12-23.
- **[P5] [BigQuery time travel and fail-safe retention](https://docs.cloud.google.com/bigquery/docs/time-travel)** — Official indexed documentation describes retained changed/deleted data and an additional fail-safe period. Direct retrieval failed; current project/object-specific retention was not queried. No precise erasure deadline is inferred.; accessed 2026-12-23.
- **[P6] [Amazon S3 delete markers](https://docs.aws.amazon.com/AmazonS3/latest/userguide/DeleteMarker.html)** — A simple versioned-object delete creates a current delete marker; ordinary reads/listing can hide older data without erasing object versions. This study does not issue deletion/listing requests.; accessed 2026-12-23.
- **[P7] [Amazon S3 Object Lock](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html)** — Retention and legal holds protect specific object versions; adding a delete marker does not remove that protected version. Legal/retention conflicts require authorized owner disposition, never bypassing holds or immutable protections.; accessed 2026-12-23.
- **[P8] [Athena Iceberg table maintenance](https://docs.aws.amazon.com/athena/latest/ug/querying-iceberg-data-optimization.html)** — Compaction rewrites files with row-level deletes; vacuum performs retention-qualified snapshot expiration/orphan removal. A table-format lifecycle is distinct from S3 object-version/Object Lock lifecycle. No SQL or retention modifications executed.; accessed 2026-12-23.

> 生命周期架构/合成预算；不执行删除，不是物理清除或法律合规认证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
