# 零售Gold跨五云多引擎选型 FAQ：能读同一份表不等于任意引擎都能写，开放格式也不迁移权限与口径

> [English](retail-gold-multi-engine-table-interoperability-selection-faq.en.md) · [H5](enterprise-data-ai-20261221/retail-gold-multi-engine-table-interoperability/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261221/retail-gold-multi-engine-table-interoperability/cards.zh-CN.html)
> 合成跨引擎架构与预算；未创建表/shortcut/catalog、升级格式、读写云数据或执行清理/删除。 Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric**：OneLake可做Delta/Iceberg metadata virtualization，native Iceberg有catalog写路径；Delta虚拟Iceberg metadata与shortcut不因此支持该Iceberg commit，不能把读取兼容当双向写权限。[I1][I2]
- **Databricks**：Delta+UniForm适合权威Delta写、多Iceberg reader，metadata异步生成且版本不一一对应；要看converted source version和实际writer兼容。Native Iceberg是另一条表类型路径，不把UniForm范围推广到全平台。[I3]
- **Snowflake**：当前可向受支持外部catalog管理的Iceberg表写并提交远端catalog，不应仍笼统写“外部表只读”；但管理方式、catalog/credentials和事务边界需按具体路径验。[I4]
- **GCP / AWS**：BigQuery-managed与Lakehouse runtime catalog是不同路径，后者多引擎read/write仍有Preview/opt-in；S3 Tables虽支持IcebergV3，reader/writer功能、IAM与maintenance仍另验。[I5][I6][I7]
- **共同门禁**：一个商品/销售Gold的权威owner、writer、catalog、snapshot与语义/权限合同先明确。共享数据文件只减少某些复制，不消除metadata刷新、查询费用、跨region访问和独立恢复责任。

## 🎯 客户与架构师 Q&A

### Q1: 客户为什么想让几种平台共用销售Gold？

同一批准的商品/订单指标要服务BI、供应商汇总与AI问数，希望减少重复搬运和供应商锁定。但先决定谁拥有业务口径、谁提交写入、谁管理schema/删除与恢复；多reader不自动要求多writer。开放格式解决一部分存储/metadata互通，不自动搬走RLS、metric定义、view逻辑、job与商业授权。

### Q2: Fabric native Iceberg与Delta虚拟Iceberg为什么要分开？

OneLake metadata虚拟化可让另一格式reader读相同数据，但native Iceberg table、Delta source投影和shortcut是不同对象。当前catalog API支持native Iceberg写入commit，不支持对Delta的虚拟Iceberg metadata或shortcut走同一路径commit。应该用支持的writer/catalog管理一致性，不手动修改metadata文件来“让它能写”。还要核验转换时间/错误/丢失feature，不从metadata目录存在就推断最新完整。[I1][I2]

### Q3: UniForm不重写数据文件，为什么外部读者仍可能旧？

Delta commit后Iceberg metadata异步生成，可能合并多个commit；Delta版本ID与Iceberg版本ID/时间不保证相等。外部读取固定metadata JSON路径还可能需要refresh，旧版本依赖的文件会受清理影响。按converted_delta_version/timestamp映射来源，并设计reader freshness/失败状态；启用兼容feature也可能提高writer要求，旧connector要专门验证，不默认无改造接入。[I3]

### Q4: Snowflake与GCP是否已经支持所有catalog的任意事务？

不能泛化。Snowflake当前支持对指定external REST/Glue catalog下的Iceberg表写，不是把catalog-linked database当标准Snowflake DB所有功能。GCP则需区分BigQuery-managed Iceberg与Lakehouse runtime catalog；后者read/write interoperability、自动管理与部分BQ写路径标Preview，不能借另一表类型的交易能力作承诺。同一格式不保证跨catalog/跨engine多表原子性。[I4][I5][I6]

### Q5: S3 Tables的自动maintenance与新格式为什么也要进业务验收？

Table bucket、s3tables IAM与一般S3对象路径不是同一资源合同，IcebergV3新增feature也要求每个consumer支持。自动compaction、snapshot和unreferenced-file清理会影响旧snapshot reader与退出/归档策略；数据行还能读不证明row-lineage等全部元数据无损迁移。只测SELECT样例无法验证update/delete/schema/权限/恢复。[I1][I7]

### Q6: 退出或删除时能否统一用“drop”清理？

不能。不同产品的drop table、unlink/shortcut删除、catalog unregister与物理文件purge可能完全不同，甚至同平台不同对象也不同。先在获准合成环境定义预期：哪些catalog记录/数据文件/历史/索引/权限被保留或删除、谁有权恢复；不要拿通用脚本直接改生产。迁出还要转移语义、ACL、jobs、版本与审计，不把文件可读称为完整退出。[I2][I6]

### Q7: 什么时候共享一份文件，什么时候明确复制隔离？

统一owner/catalog与可接受reader新鲜度时，评估单writer+多reader共用；若region、独立权限、故障域或恢复合同不同，可评估显式复制/隔离。网络/metadata/查询/维护和双边治理都进TCO，别只比storage字节。合成A共用Gold与B独立隔离协调在400千次跨引擎检查/月相交，但功能/风险合同不等价，交点不是vendor效率或零拷贝必省钱证明。

## 🧭 架构、决策树与时序

批准Gold有明确owner/catalog/writer，多引擎读取绑定源snapshot与语义/权限；native写入、metadata投影和显式复制分开选型与恢复。

```mermaid
flowchart TD
 A[零售Gold跨平台消费] --> B[Owner/writer/catalog/snapshot/权限口径]
 B --> C{统一治理与reader合同可接受?}
 C -->|是| R[单writer/多reader共用PoC]
 C -->|需独立隔离| X[显式复制/独立恢复PoC]
 R --> F[Fabric native与虚拟/shortcut分开]
 R --> D[Delta UniForm映射/异步状态]
 R --> S[Snow external catalog写配置]
 R --> G[GCP表类型/Preview路径]
 R --> W[S3Tables格式/IAM/maintenance]
 F --> V[同snapshot/语义/ACL/update-delete验收]
 D --> V
 S --> V
 G --> V
 W --> V
 X --> V
 V --> H[批准成本/退出/恢复合同]
```

```mermaid
flowchart LR
 B[Approved business semantics/ACL] --> G[Authoritative Gold table]
 W[Supported writer] --> C[Authoritative catalog/commit]
 C --> G
 G --> M[Read metadata/projections/source snapshot]
 M --> F[Fabric reader]
 M --> D[Databricks reader]
 M --> S[Snowflake reader]
 M --> Q[BigQuery reader]
 M --> A[AWS analytics reader]
 L[Freshness/types/deletes/access/maintenance] --> M
 X[Optional explicit replica/exit package] --> H[Independent owners/recovery]
```

```mermaid
sequenceDiagram
 participant W as Writer
 participant C as Catalog
 participant M as Metadata path
 participant R as Reader
 participant H as Owner
 W->>C: Supported source commit
 C-->>M: Source version/snapshot
 M->>M: Convert/sync or explicit error/staleness
 R->>M: Authorized feature-compatible read
 M-->>R: Bound source snapshot/converted status
 H->>H: Reconcile metrics/ACL/deletes/recovery
 Note over W,R: Read compatibility is not arbitrary write permission
```

![跨引擎Gold：权威写入、metadata、读者与退出合同分离](enterprise-data-ai-20261221/retail-gold-multi-engine-table-interoperability/architecture.zh-CN.svg)

**格式兼容、metadata存在或一条SELECT成功都不证明双向写、实时一致、权限继承或完整退出能力。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用客户 | 读/写/metadata边界 | 工程治理责任 | TCO/退出 |
| --- | --- | --- | --- | --- |
| Fabric [I1][I2] | OneLake/BI多reader | Native commits非Delta虚拟/shortcut commit | 对象类型/转换状态/权限/特性 | Query/metadata/网络/恢复 |
| Databricks [I3] | 权威Delta多reader | UniForm异步read projection；native类型另验 | Source版本映射/writer/refresh/cleanup | Compute/转换/reader/迁出语义 |
| Snowflake [I4] | 外部Iceberg catalog工程 | 可写受支持catalog，非所有标准DB功能 | Catalog/credentials/事务/managed模式 | Warehouse/storage/跨云/治理 |
| GCP [I5][I6] | BigQuery/Lakehouse生态 | Managed表类型不同；interop写有Preview | 表/region/version/写路径/metadata | Query/catalog/storage/迁移 |
| AWS [I7] | S3Tables/多engine | Table bucket/V3不等于所有reader功能 | s3tables/LF/版本/maintenance/旧snapshot | Storage/维护/query/egress/退出 |

不按Delta或Iceberg二选一口号排名；每个writer/catalog/reader组合需同业务合同验收。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A共用Gold/单writer多reader与B独立副本协调，volume为千次跨引擎合同检查/月；匹配获准结果scope但隔离/恢复能力另列，非vendor价。

`A = 2400 + volume × 24; B = 8400 + volume × 9`

| 千次跨引擎检查/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 3,600 | 8,850 |
| 400 | 12,000 | 12,000 |
| 1,200 | 31,200 | 19,200 |

合成互操作路径交点: **400** thousand multi-engine checks/month. 含metadata/转换/网络/治理/恢复，不证明无拷贝一定更便宜或更一致。

PoC目标非真实读写：同snapshot/指标、update/delete/schema/空值/时间单位、source映射、权限撤回、stale reader、maintenance与对象drop/退出语义。


## 🛠️ 售前与生产落地 Checklist

- [ ] 先固定业务owner/Gold grain/semantics与ACL
- [ ] 明确权威writer/catalog和允许commit路径
- [ ] 区分native表/虚拟metadata/shortcut/副本
- [ ] Reader绑定源snapshot/转换状态，不比表面版本号
- [ ] 核验data feature/types/update-delete/版本兼容
- [ ] 治理与文件权限、query身份各路径单独测
- [ ] Maintenance/旧snapshot/归档/恢复协调
- [ ] 退出打包语义/ACL/jobs/审计，不统一执行drop清理

### 每日能力突破雷达（已核验与未核验分开）

当班核验近期路径：OneLake当前支持native Iceberg catalog写但不支持Delta虚拟metadata/shortcut同路commit；Snowflake当前external Iceberg可写，不能沿用全只读印象；GCP Lakehouse runtime多引擎interop仍Preview；AWS S3Tables当前有V3而consumer兼容另验。未声称本日launch或真实互操作测试。[I1][I2][I4][I6][I7]

### Sources / 来源

- **[I1] [OneLake table virtualization](https://learn.microsoft.com/en-us/fabric/onelake/onelake-iceberg-tables)** — Delta/Iceberg metadata projections; conversion status/feature loss/placement conditions. Page contains evolving placement guidance, so validate actual path rather than repeat a blanket rule.; accessed 2026-12-22.
- **[I2] [OneLake Iceberg catalog APIs](https://learn.microsoft.com/en-us/fabric/onelake/table-apis/iceberg-table-apis-overview)** — Native Iceberg commits differ from virtual Delta→Iceberg read metadata and shortcuts, which aren't writable through that commit path. Use supported clients/security paths.; accessed 2026-12-22.
- **[I3] [Databricks Delta Iceberg reads](https://docs.databricks.com/aws/en/delta/iceberg-reads)** — UniForm asynchronously generates read metadata; converted Delta version/timestamp, not equal Iceberg version IDs. Reader refresh/cleanup/writer compatibility requirements.; accessed 2026-12-22.
- **[I4] [Snowflake external Iceberg writes](https://docs.snowflake.com/en/user-guide/tables-iceberg-externally-managed-writes)** — Writes can commit through supported external REST/Glue catalogs; exact table/catalog/credential configuration required. Don't describe all external Iceberg tables as read-only.; accessed 2026-12-22.
- **[I5] [BigQuery-managed Iceberg tables](https://docs.cloud.google.com/bigquery/docs/biglake-iceberg-tables-in-bigquery)** — Distinct BigQuery-managed path with transactional and export/read-metadata limitations. Not interchangeable with Lakehouse runtime catalog Preview interoperability.; accessed 2026-12-22.
- **[I6] [Lakehouse runtime catalog Iceberg](https://docs.cloud.google.com/lakehouse/docs/manage-tables)** — Read/write interoperability and automatic management opt-in Preview; BigQuery DDL/DML paths have their own Preview status. Catalog removal doesn't necessarily purge files.; accessed 2026-12-22.
- **[I7] [Amazon S3 Tables](https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-tables.html)** — Table buckets/IcebergV3/automatic maintenance and distinct s3tables IAM. Supporting V3 in storage doesn't establish every external reader/writer feature.; accessed 2026-12-22.

> 企业零售Gold共用与退出架构；全部预算/流程合成，没有生产表、云存储、协议升级、跨云数据读写或删除/清理。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
