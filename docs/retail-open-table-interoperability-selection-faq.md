# 集团零售多引擎湖仓 FAQ：开放表格式不等 catalog、写权、完整 schema 与平台迁移

> [English](retail-open-table-interoperability-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/retail-open-table-interoperability/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/retail-open-table-interoperability/cards.zh-CN.html)
> 同一组订单/库存经营数据的多引擎 BI/AI 与合成支持预算；无真实表、catalog/权限/格式升级/数据迁移或云性能操作，不展开存储引擎源码。 Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先固定权威catalog与允许reader/writer**：同Parquet/Iceberg/Delta不自动等currentmetadata、同snapshot/字段/权限或任意并发写。
- **Fabricmetadata virtualization是方向性合同**：失败可保lastsuccess，成功可drop不支持字段/分区，latest不代allhistory；必须核conversion日志与业务schema。[A1]
- **UC/Horizonmanaged/foreign、REST与FGA不同**：native/legacy、tabletype、client/版本、temporarycredentials和受控policy路径都要确认。[A2–A7]
- **BQ/S3 Tables也不是“支持Iceberg就都能读写”**：operations/metadata freshness、table bucket/namespace/IAM、engine/V3单向升级有边界。[A8–A11]
- **格式开放只减少部分迁移锁定**：SQL/DAX/语义、jobs/models/BI、identity/governance、history/DR与商业许可另做plan和完整TCO。

## 🎯 客户与架构师 Q&A

### Q1: 零售集团希望Spark做特征、SQL做BI，为何先定catalog而不是文件格式？

先冻结订单/SKU/location/单位/期间/版本与sourceowner、字段/质量/permissions、允许engine/reader/writer。Catalog给currentmetadata与tablelifecycle，是控制平面一部分；data-plane engine按实际协议/身份读取或受审写入。开放格式不能代业务口径或nativeSQL/DAX semantics，也不保证同query跨scans读同snapshot。选择单一权威catalog、受支持clients/写路径与明确maintenance/historyowner，避免两个catalog或rawfilewriter各自更新。NativeBI/AI/Agent/model/caches与derivedproducts单独验，不因为文件可读就宣布完整平台可移植。

### Q2: Fabric转换成功为何仍可能读旧版本或丢字段？

OneLake方向不同：Delta→Iceberg输出V2metadata、IcebergV2/部分V3→Delta，Parquet与latestmetadata有条件；失败可能保lastsuccess，成功也可能dropunsupportedcolumns/partition，日志需审。[A1] Types/rename/partitionevolution/deletes、source更新频率、metadata/pathconsistent与whole-foldernaivecopy不同；只是可virtualize不能认证金额/时间/状态完整。源/目标schema与canonicalbusinessqueries要逐列/值/版本比对，转换fail/drop不能用旧converted当当前facts或missingcolumn当0。History、source权限、SQL/Spark/BI各reader与currentuser还需独立合同；不复制大数据不等0运维/0egress。

### Q3: UC Iceberg REST、foreign读与cross-engine ABAC怎样选？

ManagedIceberg与ForeignReadonly、DeltaIcebergreads、legacyreadonlyendpoint与新REST read/write、foreignrefresh、runtime/serverless/clients/支持features不同。[A2][A3] 普通temporarycredentials依principal/cloud/client/tablecapabilities，相关row/mask受限；不要为了兼容给普通reader EXCEPT或rawstorage宽权。[A4] FGA有专门serverlesssanitized路径、catalogcommits/特定client/config与成本；externalwrites需exempttrustedprincipal，普通reader不同，并发planning多snapshot需测试。[A5] Managed/foreign/Delta与policy/header/client状态不能从“Iceberg”一词推断；不支持就HOLD，catalog/tags/metadata权限不等data访问或完整SQL平台。

### Q4: Snowflake Horizon与外部catalog是不是所有foreign都只读、所有跨平台都已通？

当前Snowflakemanaged/externalcatalog、REST/Glue/DeltaDirect/ParquetPreview各有read/write与lifecycle合同；部分externallymanaged支持writes，不能沿旧经验一律readonly。[A6] Storage是Snowflakemanaged还是customerexternalvolume，Fail-safe/backup责任、catalog/refresh/history/regionegress和费用不同。HorizonIRC externalreads/writes与既有roles/auth/policies依client/配置，矩阵里Fabric/UC状态与另一方向UCforeign/Horizon不同，不能当全部nativebidirectional已验。[A7] 同协议不代兼容所有schema/deletes/versions、当前权限/region/network或0API/egressprice；实际支持与合同确认后才选。

### Q5: BigQuery与S3 Tables升级/开放访问怎么避免生态锁定变成新的断点？

BQmanagedIceberg的operations/types、appendload、copies/clones/snapshots、authorizedviews与RLS/CLS、mutation并发、metadataexport/streaminglag不同，BQ可见不代表externalreader同时间同schema。[A8] 当前仅officialEnglishindexed字段，fullTLS未取，不认证所有methods。S3tablebucket/s3tablesnamespace与普通bucket不同，Gluecatalog/GlueIRC/directtableIRC与clientcatalog、IAM/engine分别核。[A9][A10] V3新features与engine支持/region要先查，标准升级不可降回V2，文档明确Athena不能读V3；不能说S3支持即所有AWSreader支持。[A11] 升级前保受审兼容矩阵/恢复路径与客户当前业务SLA，不只跑一个selectgreen。

### Q6: 多平台PoC/TCO和完整迁移计划要交什么？

同获准goldtables核catalog/currentversion、read/write/client/runtime/region、schema/precision/time/NULL/rename、delete/snapshot/history、metadatafreshness/drop日志、concurrentqueries/writes、policy/FGA/ordinary-vs-exempt身份、network/credentialexpiry、maintenance/DR、BI/SQL/DAX/Agent/jobs/models/许可与出口。没有nativeformat/SQL/迁移/权限/性能实测。合成A12400+35N/B32200+5N在N660千interop支持单元各35500，非nativeprice、SQL正确率或节省。全价包括catalog/API/metadata、query/maintenance/storage/network、governance/AI/BI、人力、迁移与old-overlap；可读格式只是其中一项。

## 🧭 架构、决策树与时序

Retailgold→权威catalog/currentmetadata→受支持engine/identity/readerwriter→schema/业务query验证→BI/AI；开放format、FGA、history与平台迁移独立。

```mermaid
flowchart TD
 A[Retailmultiengine] --> C[权威catalog/业务schema]
 C --> R[Reader/writer/client/region矩阵]
 R --> F{Format/features可完整读取?}
 F -->|否| H[HOLD;不猜缺列0]
 F -->|是| P[Metadatafreshness/drop/history/FGA]
 P --> V{同业务query/权限/并发已验?}
 V -->|否| H
 V -->|是| M[BI/AI/jobs/许可迁移与全价]
```

```mermaid
flowchart LR
 S[Approvedretailgold] --> C[Authoritativecatalog]
 C --> E[Supportedengineprotocols]
 P[Currentidentity/FGA] -.-> E
 V[Schema/version/history] -.-> E
 E --> Q[Canonicalqueries]
 Q --> B[BI/AI/Agent]
 M[Maintenance/DR/region] -.-> C
 B --> R[Reviewedmigrationcontracts]
```

```mermaid
sequenceDiagram
 participant U as Reader
 participant C as Catalog
 participant E as Engine
 participant B as Business
 U->>C: Identity/table/versionrequest
 C-->>E: Supportedmetadata/permissions
 E->>B: Schema/facts/currentversion
 B-->>U: Validatedanswer/HOLD
 Note over U,B: Formatreadisnotfullplatformmigration
```

![多引擎湖仓：format、catalog与reader/writer分层](enterprise-data-ai-20261226/retail-open-table-interoperability/architecture.zh-CN.svg)

**Fileformat、catalog权威、currentmetadata、clientread/write、FGA/schema/业务semantics与完整迁移不同。**

## 📊 平台与架构选型矩阵

| 平台 | Catalog/format | Read/write | 边界/运维 | PoC门禁 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [A1] | 方向性virtualmetadata | Engine/格式条件 | Drop/lastsuccess/path | Schema/version/currentrights | CU/metadata/query/网络 |
| Databricks [A2–A5] | Managed/foreign/REST | Table/client/FGA不同 | Runtime/refresh/EXCEPT | Concurrent/roles/features | Serverless/API/query |
| Snowflake [A6][A7] | Managed/external/Horizon | Configuredbidirectional | Storage/FailSafe/egress | Client/schema/policy | Query/storage/API/网络 |
| Google [A8] | BQ/BigLakemanaged | Operations/metadata不同 | Types/lag/clone/RLS | Externalversion/methods | BQ/store/meta/AI |
| AWS [A9–A11] | S3Tables/Glue/IRC | Engine/V3/IAM不同 | Maintenance/upgrade/region | Readercompatibility/DR | Store/maintenance/query |

不是同format支持等级/SQL/权限/性能榜。Openformat、catalog、operations与平台迁移是不同维度。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月：N千interop支持单元；A12400+35N/B32200+5N，660时各35500。非nativeprice/ROI/SQL/迁移benchmark。

`A = 12400 + volume × 35; B = 32200 + volume × 5`

| 千interop支持单元N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 15,900 | 32,700 |
| 660 | 35,500 | 35,500 |
| 1,500 | 64,900 | 39,700 |

合成多引擎支持交点: **660** thousand interoperability-support units. 660不证明engine兼容、价格、迁移节省或生产SLA。

未跑catalog/format/SQL/迁移/权限或真实业务表；schema/版本/region/DR/全价/许可待PoC。


## 🛠️ 售前与生产落地 Checklist

- [ ] Retailgold业务schema/owner
- [ ] 权威catalog/currentversion
- [ ] Engine/client/runtime/region矩阵
- [ ] Read/write/ordinary/exempt分离
- [ ] Type/precision/time/NULL/rename
- [ ] Metadata/drop/lastsuccess/freshness
- [ ] Deletes/history/并发版本
- [ ] FGA/credentials/network负测
- [ ] Maintenance/DR/升级回退计划
- [ ] BI/AI/jobs/许可/全价迁移

### 每日能力突破雷达（已核验与未核验分开）

FreshOneLake12月16metadata方向/drop、UC12月23REST/managedforeign与11月20cross-engineFGA、Horizon/externallymanagedwrites、S3V3engine边界。[A1–A11] Googleindexed未full验；不冒充当天launch/开放格式成本或性能bench。

### Sources / 来源

- **[A1] [OneLake Iceberg virtualization](https://learn.microsoft.com/en-us/fabric/onelake/onelake-iceberg-tables)** — FreshDecember16direction/V2output/V3partial/latest/failedlastsuccess/featuredrop/types/rename/partition/deletes/paths/latency;notallformatfeatureorhistoryequivalent.; accessed 2026-12-27.
- **[A2] [Databricks Iceberg](https://docs.databricks.com/aws/en/iceberg/)** — FreshDecember23managed/foreignreadonly/runtime16.4/serverless/V1–3/features/lifecycle/externalclients/registerBeta/MVPreview;notallclients/operationsGA.; accessed 2026-12-27.
- **[A3] [UC Iceberg REST](https://docs.databricks.com/aws/en/external-access/iceberg)** — FreshDecember23legacyreadonlyvsnew/tabletypeReadWrite/foreignrefresh/auth/EXTERNALschema/noDeltaIcebergwrites/client-sensitiveFGA;notuniformrawstorageaccess.; accessed 2026-12-27.
- **[A4] [UC credential vending](https://docs.databricks.com/aws/en/external-access/credential-vending)** — FreshNovember6scopedtempcreds/principal/capabilities/clients/rowmaskexcluded/tablepathvolume;FGAusesseparatecontrolledpath.; accessed 2026-12-27.
- **[A5] [Cross-engine ABAC](https://docs.databricks.com/aws/en/external-access/cross-engine-abac)** — FreshNovember20serverlesssanitized/mgmtcatalogcommits/specificclients/externalReadvsEXCEPTwrites/costs/unsupportedtypes/concurrentsnapshots;notallclientautomaticpolicy.; accessed 2026-12-27.
- **[A6] [Snowflake Iceberg](https://docs.snowflake.com/en/user-guide/tables-iceberg)** — Freshmanaged/externalcatalog/RESTGluewrites/DeltaDirect/storageowned/FailSafe/externalrecovery/regionegress/features/lifecycle;notallforeignreadonlyorallcopiedformats.; accessed 2026-12-27.
- **[A7] [Horizon external engines](https://docs.snowflake.com/en/user-guide/tables-iceberg-access-using-external-query-engine-snowflake-horizon)** — FreshIRCreadwrite/existingroles/policies/auth/clientlists/private/storage/billingstartnote;Fabricindevelopment/UCnotannouncedinthismatrixnotallbidirectionalproven.; accessed 2026-12-27.
- **[A8] [BigQuery managed Iceberg](https://docs.cloud.google.com/bigquery/docs/biglake-iceberg-tables-in-bigquery)** — FreshofficialEnglishindexedmetadata lag/operations/types/authorizedviews/RLSCLS/concurrentDML/appendload/copycloneslimits;fullTLSfailed/nocompleteAPIcertification.; accessed 2026-12-27.
- **[A9] [S3 Tables](https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-tables.html)** — Freshtablebucket/s3tablesnamespace/IAM/Glue/direct/maintenance/V3;generalpurposeS3notsamepermissionsorenginecompatibility.; accessed 2026-12-27.
- **[A10] [S3 Tables access](https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-tables-access.html)** — FreshGlueintegration/GlueIRCvstableIRC/clientcatalog/engine/IAM/resource access;notallclientsidenticalorallcatalogpoliciesinherit.; accessed 2026-12-27.
- **[A11] [S3 Tables V3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/working-with-apache-iceberg-v3.html)** — FreshV3features/onewayupgrade/enginechecks/AthenanotreadV3/regionstype limits/historybackfill;notallAWSservicesallV3.; accessed 2026-12-27.

> 零售DataArchitecture/平台/BI/ML/identity/FinOps；公开合同/合成预算，无底层引擎源码、真实表或format升级。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
