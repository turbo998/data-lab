# 投研财报 RAG 生命周期 FAQ：原文、chunk、权限、缓存与删除收据必须一起管理

> [English](financial-rag-document-lifecycle-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/financial-rag-document-lifecycle/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/financial-rag-document-lifecycle/cards.zh-CN.html)
> 公开财报/受审资料的经营指标与文档问答参考、合成预算；没有实际投研资料上传、索引/模型/删除操作或投资建议，不处理内部课件/敏感数据。 Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先固定文档身份与版本，再做检索**：logical DocID、source/version/hash、chunk/模型/ACL版本不同；opaque生成key不等业务identity或授权。
- **更新、撤权、删除是三个闭环**：content refresh不一定更新permission，资源delete不等vectors/store/cache/备份全删，query无结果也不是删除证明。
- **Azure Parsing与Index Projections不可混**：line删除、parent/chunk更新、deletionpolicy、metadata-only key和ACL有不同合同。[A1–A4]
- **Databricks/Snowflake/Google/AWS都需派生物验收**：DeltaSync/Direct、sourceABAC/index、owner-rights/refresh、indexcoverage、direct/source同步与DELETE/RETAIN各核。[A5–A11]
- **结构化指标与文档证据分层**：gold SQL/DAX负责受审金额/期间，RAG负责说明/出处；currentrights/版本缺失HOLD，不自动作投研或交易决定。

## 🎯 客户与架构师 Q&A

### Q1: 财报与研究文档，发布前最小数据合同是什么？

固定获准来源/用途、logicalDocID、sourceURI/version/hash、业务期间/生效时间、内容/ACLowner、retention与删除authority。Copper保受审原文与manifest，silver做解析/chunk关系/质量，gold保结构化指标的grain/currency/期间与canonicalqueries；RAG说明与数值来源分别审。每个chunk关联parent/source/version/permission，不用文件名/行号/生成key代全局身份。更正需保必要审计但只服务获准当前版本；原文、chunk/vector、index、cache/export/backup和Agent引用各有位置/owner/收据。缺manifest/权限/版本/来源不猜指标，不形成投资或交易动作。

### Q2: Azure文件更新/删除为什么不是一个timestamp或reset就够？

Storagechanged detection基于timestamps，但删除要policy；从首次indexrun配置，后补/reset不保证清掉此前已删的孤儿。[A1] NativeBlobsoftdelete与custommetadata、retention>成功处理间隔、versioning/restoreLastModified、ADLSrename不同，不能承诺schedule=revocation/deletionSLA。One-to-manyparsing line删除不自动删对应indexdoc；content/generatedkey跨blob要唯一，oversized metadata-only会换key且旧records/ACL可残留，相关ACL组合不支持。[A2] IndexProjections是另一个合同：显式child/parent/ACLmapping、shortenedchunks更新删除、parent全删仍依deletionpolicy；generatedkey可变、手动push被后续pipeline覆盖，不用同一规则概括。[A3] 逐parent/version核expectedchildren与成功/失败收据，不以indexergreen/emptyquery当全清理。

### Q3: 内容更新与权限撤销怎样分离，避免旧cache继续回答？

CurrentcallerSearchRBAC与delegateduser permissiontoken不同，indexer/sourcepublisher也是另一身份。[A4] CopiedACL、containerRBAC、SharePointgroups、OneLakelocation与PurviewPreview有不同metadata/freshness/propagation/缓存合同；schedule不是完成deadline，独立成功grant可能仍适用。当前身份/requiredsource权限错误不要重试unfiltered/elevated；custom ingestion自己更新受影响docs/chunks，权限owner与DocID映射可信，不能让sourcecontent自己定义广读ACL。Cache key/retention需绑定tenant/identity或获准scope、source/version/policy，撤权后重新验读权；删除/复原/内容质量与政策生命周期分别测，不认证任何固定撤权SLA。

### Q4: Databricks与Snowflake的自动刷新，为什么仍不能认证当前reader？

Databricks标准endpoint当前支持RowTracking或CDF，MV还涉及externalmetadata；DeltaSync与DirectVectorAccess更新责任不同，fulltext/Beta和targetQPS成本/效果也不同。[A5] SourceABAC不应用AIindex，sync/serve不自动做原row/mask，必须减少获准source/字段、核index/query权限与自建受审retrieval边界，不因UCtag存在就说隔离。[A6] CortexSearchmaterialize sourcequery且owner-rights；USAGE/attributesfilter不等currentqueryuser原表RLS。Refresh/incrementalconstraints、uniqueTEXTkey/duplicate忽略、rebuild/embedding/version/lag分开，空结果/targetlag不代完整coverage或删除。[A7] 同时核结构化gold query的当前roles和文档服务allowedcorpus，不用流畅答案认证来源。

### Q5: Google index与Bedrock direct ingestion/delete怎样避免版本回流？

BQvector index是async管理，coverage/status/索引未用时bruteforce、rename/drop/大小/费用各不同；原表/Query/derivedcopy/缓存与权限另核。[A8] 当前仅officialindexed字段，无实际SQL或fullbody验收，不推断安全/latency。BedrockS3/custom direct与sync不同，S3初始sync、direct改KB不改S3，下一次sync可能覆盖direct更改，不能同时submit两个不同ingestion入口。[A9] DELETE/RETAIN与失败reasons、data/vectorstore、KB/agentreference是不同对象；资源删不自动删store，DELETE_UNSUCCESSFUL要保HOLD。[A10][A11] Sourceauthoritativemanifest先更新，再按获准顺序处理derived，避免旧源把删掉/更正文档重新带回。

### Q6: PoC/TCO怎样把lifecycle与RAG质量分别证明？

获准synthetic/脱敏文件集核DocID/version/hash/ACL来源、跨blob重复key、chunk增减/oversize/keymapping、source删/复原/rename、indexprojection与parsing模式、sync/direct冲突、schema/model变更、requiredsource/currentrights/cache/撤权/backup/store/agentrefs及失败收据。模型/RAG citation正确率、权限拒绝、端到端更新/删除时效/P95需实际封存，本研究未跑。合成A8800+40N/B26800+10N在N600千doc维护单元各32800，非nativeprice/lift/SLA。完整价包含解析/embedding/索引查询/存储/refresh/rebuild/AI/网络/审计/迁移双跑，金融动作独立。

## 🧭 架构、决策树与时序

获准财报manifest→原文/silverchunks+gold指标→受审索引与currentrights→RAG+SQL出处→review；内容/ACL/cache/删除收据与金融authority独立。

```mermaid
flowchart TD
 A[FinancialRAG更新删除] --> M[获准DocID/version/hash/ACLmanifest]
 M --> C{Content/权限/删除哪类变更?}
 C -->|Content| U[Source+chunks+index一致]
 C -->|权限| P[Currentreader/policy/cache核]
 C -->|删除| D[Source/derived/store/refs收据]
 U --> V[模式/coverage/失败/currentrights]
 P --> V
 D --> V
 V --> Q{Requiredsource/version已验?}
 Q -->|否| H[HOLD;不猜空即全删]
 Q -->|是| R[SQL+RAGreview;无金融动作]
```

```mermaid
flowchart LR
 M[Approvedsource manifest] --> S[Rawdocuments]
 S --> C[Versionedchunks]
 S --> G[Canonicalgoldmetrics]
 C --> I[Searchindex]
 P[Currentidentity/policy] -.-> I
 I --> A[RAGevidence]
 G --> Q[ReadonlySQL]
 Q --> A
 A --> R[Reviewedanswer]
 D[Lifecycle/cache/receipts] -.-> I
 D -.-> A
```

```mermaid
sequenceDiagram
 participant O as Owner
 participant S as Source
 participant I as Index
 participant U as User
 O->>S: Approvedversion/policy/change
 S->>I: Controlledsync/receipts
 U->>I: Currentidentity/scopedquery
 I-->>U: Allowedevidence/error/HOLD
 Note over O,U: Refresh/revoke/delete/quality separate
```

![财报 RAG：source、chunk、policy与lifecycle分层](enterprise-data-ai-20261226/financial-rag-document-lifecycle/architecture.zh-CN.svg)

**Source/chunk/gold、contentsync/ACLrevoke、querycurrentroles、cache/derived/storedelete与金融authority各有合同。**

## 📊 平台与架构选型矩阵

| 组合 | 更新/删除 | 读权 | 边界/运维 | PoC门禁 | TCO |
| --- | --- | --- | --- | --- | --- |
| Azure [A1–A4] | Policy/parsing/projection | Caller+delegated/metadata | Key/chunks/restore/cache | Expectedchildren/ACL/receipts | Parse/embed/index/AI |
| Databricks [A5][A6] | DeltaSync/Direct | Index/sourceABAC不同 | RowTracking/CDF/派生 | Versions/queryrights | Endpoint/embed/refresh/AI |
| Snowflake [A7] | Sourcequery/refresh | Owner/allowedcorpus | Uniquekey/lag/rebuild | Corpus/rights/coverage | Query/embed/serving/AI |
| Google [A8] | Asyncbase/index | Query/derived另核 | Coverage/disable/bruteforce | Source/status/roles | Index/query/store/AI |
| AWS [A9–A11] | Sync/direct/DELETE | KB/vector/IAM各核 | S3/RETAIN/store/refs | Failure/version/receipts | Parse/embed/store/AI |

不是同删除/撤权SLA或accuracy榜；五检索组合与gold SQL/业务authority分别验。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月：N千doc维护单元；A8800+40N/B26800+10N，600时各32800。非nativeprice/质量/删除SLA。

`A = 8800 + volume × 40; B = 26800 + volume × 10`

| 千文档维护单元N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 12,800 | 27,800 |
| 600 | 32,800 | 32,800 |
| 1,000 | 48,800 | 36,800 |

合成文档lifecycle支持交点: **600** thousand document-maintenance units. 600不证明RAG/citation、撤权/删除、云latency或原价。

未跑索引/SQL/models/native删除/真实资料；版本、权限、质量、时效、region、报价须获准PoC。


## 🛠️ 售前与生产落地 Checklist

- [ ] Approvedpurpose/Doc/source/version/hash
- [ ] Trustedkey/parent/chunk/ACLowner
- [ ] Gold指标grain/period/currency
- [ ] Parsing/projection/oversize不混
- [ ] Source-sync-direct/version回流
- [ ] Currentrights/cache/revoke负测
- [ ] Delete/restore/store/refs/backup收据
- [ ] Partialfailures/unknownHOLD
- [ ] Quality/latency/citation分别测
- [ ] 全价迁移/无金融actions

### 每日能力突破雷达（已核验与未核验分开）

FreshAzure11月19/26 lifecycle与12月11query权限，DBX12月23RowTracking/Direct/index边界，Cortexownerrefresh和Bedrocksource/delete合同。[A1–A11] Googleindexed未full验；不冒充当天launch/native删除bench。

### Sources / 来源

- **[A1] [Azure changed/deleted blobs](https://learn.microsoft.com/en-us/azure/search/search-how-to-index-azure-blob-changed-deleted)** — FreshNovember19changedtimestamps/deletionpolicyfromfirstindexrun/blobversioning/native-vs-custom/retention/restoreLastModified/one-to-manyexception;notautomaticerase.; accessed 2026-12-27.
- **[A2] [Azure one-to-many parsing](https://learn.microsoft.com/en-us/azure/search/search-how-to-index-azure-blob-one-to-many)** — FreshNovember26generated-vs-contentkeys/acrossblobuniqueness/oversizedmetadata-onlyACLunsupported/keychangesoldrecords/line-delete-notremove;notindexprojectioncontract.; accessed 2026-12-27.
- **[A3] [Azure index projections](https://learn.microsoft.com/en-us/azure/search/search-how-to-define-index-projections)** — FreshGA2026-10-01child/parent mappings/permissioninheritance/shortenedchunksdelete/parentdeletionpolicy/generatedkeychanges/manualedits overwritten/noqueryjoins;notallparsingmodes.; accessed 2026-12-27.
- **[A4] [Azure query-time access](https://learn.microsoft.com/en-us/azure/search/search-query-access-control-rbac-enforcement)** — FreshDecember11caller-vs-delegateduser/GAselectedflows/PurviewPreview/OneLakeothermodel/permissionfreshnessnotrevocationSLA/independentgrants/nounfilteredretry.; accessed 2026-12-27.
- **[A5] [Databricks AI Search lifecycle](https://docs.databricks.com/aws/en/ai-search/create-ai-search)** — FreshDecember23formerVectorSearch/standardRowTrackingorCDF/sourceMVsmetadata/DeltaSyncvsDirect/betaFullText/chargedtargetQPSbest effort;notallindexesauto-update.; accessed 2026-12-27.
- **[A6] [UC ABAC derived data](https://docs.databricks.com/aws/en/data-governance/unity-catalog/abac/requirements)** — FreshDecember23sourceABACnotapplyAIindexes/syncall/noqueryrowmask/publishers/refreshidentity/sharing different;needderivedpermissioncontract.; accessed 2026-12-27.
- **[A7] [Cortex Search lifecycle](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-search/cortex-search-overview)** — Freshowner-rights/querymaterialization/refresh/incrementalconstraints/TEXTkeysuniqueduplicatesignored/compactionnotreembedall/lagnotdeadline;notcurrentqueryuserRLS.; accessed 2026-12-27.
- **[A8] [BigQuery vector indexes](https://docs.cloud.google.com/bigquery/docs/vector-index)** — Officialindexedfreshasynccoverage/bruteforceunindexed/small/largebase/indexdrop/rename/status/charges;fullpageunverified,noactualvisibility/latencytested.; accessed 2026-12-27.
- **[A9] [Bedrock direct ingestion](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-direct-ingestion.html)** — FreshS3/custom/initialsync/directvsSource/S3notupdated-nextsyncoverwrite/no concurrentjobs;notallmanagedKBsameAPI.; accessed 2026-12-27.
- **[A10] [Delete Bedrock data source](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-ds-delete.html)** — FreshDELETEvsRETAIN/vectorstore remains/DELETE_UNSUCCESSFUL failureReasons;resourcegreennotallphysicaldataerase.; accessed 2026-12-27.
- **[A11] [Delete Bedrock knowledge base](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-delete.html)** — Freshdefaultdeletionpolicy/sourcevectors-vsstore/agentdisassociation/separateresourcecleanup;notallrefs/storageautomaticallygone.; accessed 2026-12-27.

> 金融Data/RAG/资料owner/identity/平台团队；公开合同/合成预算，无内部PPTX/敏感资料上传或投资建议。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Azure official icons](https://learn.microsoft.com/en-us/azure/architecture/icons/). No internal slides, raw customer data, or credentials are included.
