# 零售会员退出选型 FAQ：用途撤回、当前撤权、逻辑删除与副本清除不是同一个动作

> [English](retail-member-revocation-lifecycle-selection-faq.en.md) · [H5](enterprise-data-ai-20261225/retail-member-revocation-lifecycle/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261225/retail-member-revocation-lifecycle/cards.zh-CN.html)
> 零售会员Data+AI生命周期参考与合成运维预算；不处理真实PII或执行删除/撤权，不给法律期限、全副本清除或匿名化认证。 Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先把会员用途/触达许可与当前read/feature资格分开**：退出某用途不自动定义所有交易记录的删除范围，当前推荐/问数不能只等TTL后台清理。
- **Raw/银金/向量/cache/chat/export/backup分别建生命周期**：逻辑row或column删除不证明所有历史/索引/受保护副本已清除，保留证据和未完成状态。
- **NativeCDC/TTL/Searchdelete不是同一合同**：Cosmosmirror不支持TTLsoftdelete；Searchdelete需要初次policy与特定key/index策略，one-to-many另核。[R1][R2]
- **History/Fail-safe/锁定保护须按source/type/policy审**：Databricksfiles/log、Snowflake/BigQueryretention、Azure/S3WORM不是当前营销资格或自动法律结论。[R3–R8]
- **先受审purpose/revoke与数据范围，再执行获准流程**：不为求“deleted green”绕过RLS/hold/锁定，不让DataAgent自动删库、改订单或发营销名单。

## 🎯 客户与架构师 Q&A

### Q1: 会员退出营销或请求删除，是否立即删掉所有订单/画像/日志？

先确定请求身份、purpose/权益范围、当前触达/分析访问与需要保留的商业/审计记录，交合格privacy/legal review，不把退出一个用途等同全部历史删除。当前推荐/营销eligibility应按最新获准用途/身份核，不能仅等待TTL或indexer。Raw事件、silver/gold、features/vector、chat/cache/export、备份/锁定记录逐一登记owner/source/version/purpose与状态。本文不处理真实请求，不给法律期限，也不认证全副本清除。

### Q2: 为什么TTL到期、SQL DELETE或dropcolumn都不是同样的清除证据？

TTL后台处理、currentread拒绝、逻辑表记录变化、历史保留与physicalcopy清除作用对象不同。Databricks历史data/log分别保留，metadata删除column不删底层files。[R3][R4] SnowflakeFail-safe与TimeTravel不同，BigQuerydeleted/replaceddata也有保留/恢复窗口，不能把结果不见了等同不可恢复。[R5][R6] Customerprivacy目的与retention/hold需审，证据记录具体对象/操作/version/读验证和残留范围，不让模型从一个“success”推所有数据彻底清除。

### Q3: Cosmos DB画像同步进Fabric，sourceTTL会自动把OneLake也删干净吗？

当前官方CosmosMirroring明确sourceexplicitdelete反映在OneLake，TTLsoftdelete不支持，不能把expire当目标deleteevent。[R1] SourceAPI/backup/writehub/auth/region还有约束，不把镜像连接green当删除路径覆盖。设计获准sourcechange/tombstone与目标gold/features/索引清理合同，核稳定member/key与upsert/delete、reseed/恢复/retention；所有真实变更都需批准与receipt。当前访问/触达限制先按policy核，不能为了清副本擅自改sourcebackup或安全配置。

### Q4: Foundry IQ/Search索引为什么会保留orphan，chunkedRAG如何核？

AzureStorageindexer自动changedetection不等自动delete。Nativeblobsoftdelete或custommetadata需要从初次run配置，后加policy/reset不能补此前所有misseddeletes；稳定keys/path与retention>indexerinterval是条件，nativeblobversioning限制也要核。[R2] 一对多索引场景该策略不适用，要按document/key/index删除合同另核，不能假定parent一删全部child/vector/cache都会消失。记录parent/child/citation/key映射与scope，重建/恢复/revocation测试独立；不在本研究操作真实index或解保护。

### Q5: Azure/S3WORM和各平台history如何与会员生命周期相处？

Azurelockedtimepolicy不能缩短/删除，legalhold与container/version有独立scope；S3ObjectLock保护具体version，新版本或delete marker可能在已锁版本上面。[R7][R8] 这些保护write/delete，不自动给read许可或决定purpose合法。Snowflake7daybest-effortFail-safe、BigQuerytimeTravel/failSafe、Databrickshistory均有对象/模式限制，不是通用法律保留期。[R3–R6] 合格review决定允许保留/访问/清除/异议，未完成残留明确HOLD/待处理，不绕过锁定来追“全删”。

### Q6: 五平台PoC/TCO要验证什么，DataAgent能做什么？

核currentmember/role/purpose变化，nativeTTL/explicitdelete、silver/gold、features/向量、chunk/index、cache/chat/export、history/backup/hold与恢复后再出现路径；测试unknown、过期但未物理删、source停机/reseed、key/path变更、partial与receipt。CurrentdataRLS与保存回答/导出不同。[R9] NIST用于purpose/minimization/lifecycle工程，不代法律/匿名化认证。[R10] DataAgent只解释获准状态/证据，不自动执行erase或决定保留合法性。成本含nativechanges/indexrebuild/retention/query/AI、治理审计/复核与退出支持；A/B200千请求是合成维护假设。

## 🧭 架构、决策树与时序

获准会员purpose/当前访问与sourcechanges分层，raw/silver/gold/features/index/chat/cache/export/backup独立清单与receipt。触达/读许可不等physicalerase，retention/hold经独立审查。

```mermaid
flowchart TD
 A[零售会员退出/生命周期请求] --> B[Verified身份 purpose 当前访问与scope]
 B --> R[Current触达/read/featurepolicy核]
 R --> S[Raw gold feature index chat cache export清单]
 S --> D[Sourceexplicitchange/TTL/delete策略与key映射]
 D --> H{History/backup/hold保护需review?}
 H -->|是| L[Legal/privacyreview;不绕过保护]
 H -->|否| C[获准逐对象生命周期流程]
 L --> C
 C --> E[Receipt/currentread/derived残留/恢复验证]
 E --> P{范围证据完整?}
 P -->|否| X[HOLD/待处理;不猜全删]
 P -->|是| G[获准状态报告;不自动erase]
```

```mermaid
flowchart LR
 U[Verified member/purpose request] --> P[Current access/activation gates]
 P --> S[Approved source changes]
 S --> G[Silver/gold/features]
 G --> I[Search/vector/chat/cache/export]
 I --> R[Object/key/version receipts]
 H[History/backup/WORM/holds] --> L[Qualified review]
 L --> R
 R --> A[Approved lifecycle status/remaining scope]
 C[Purpose minimization currentidentity] -.-> P
 C -.-> I
 A --> N[No automatic erasure orbusiness commands]
```

```mermaid
sequenceDiagram
 participant U as Member request reviewer
 participant P as Currentpolicy service
 participant S as Source owner
 participant D as Derivedstore owner
 participant L as Privacy/legal reviewer
 U->>P: Verifiedscope/purpose
 P-->>U: Currentaccess/activation status
 U->>L: Retention/hold/scope review
 L-->>S: Separately approved source procedure
 S-->>D: Explicitchange/key/version evidence
 D-->>U: Derivedreceipts/residual orHOLD
 Note over U,L: TTL orlogical absence doesn't certify every copy erased
```

![会员退出：用途/撤权→派生对象→受审生命周期](enterprise-data-ai-20261225/retail-member-revocation-lifecycle/architecture.zh-CN.svg)

**Purpose撤回/currentread、source逻辑变化、派生索引/cache与physicalprotectedcopies不同；scope/合法性/执行各有批准。**

## 📊 平台与架构选型矩阵

| 平台路径 | Native变化 | Derivedscope | History/保护 | PoC/权限 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric/Azure [R1][R2][R7] | Cosmosexplicitdelete≠TTL；Searchpolicy | Gold/features/indexchildren/cache/chat | History/WORM/hold不同 | Key/path/one-to-many/currentpolicy | Changes/rebuild/retention/query/审计 |
| Databricks [R3][R4] | Logical/schema变化≠physicalfiles | Feature/index/cache/exports独立 | Data/loghistory；purge另审 | Source/UC/role/restore/reappearance | History/recompute/index/治理 |
| Snowflake [R5] | Table变化不抹全部history | Search/Agent/chat/cache独立 | TimeTravel/Fail-safe/type/backup | Currentrole/heldscope/receipt | Retention/recovery/search/审计 |
| BigQuery [R6] | Delete/replacement保留历史 | Agent/log/cache/copiedresults | TimeTravel/FailSafe/copies | Fullnative/region/receipt待PoC | Storage/retention/query/治理 |
| AWS [R8] | S3version/markers/lock不同 | Features/Agent/cache/exports独立 | Versionretention/holds | CurrentIAM/source/retainedversion | Copies/history/index/治理 |

不是五平台最快删除、法律资格或匿名化排名。逻辑状态/访问、physicalcopies与合法保留范围必须分别验证。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：N千生命周期请求；分散派生维护A=6400+80N，整合receipt/lifecycle支持B=18400+20N。只是假设支持，非删除/法律/模型费用。

`A = 6400 + volume × 80; B = 18400 + volume × 20`

| 千生命周期请求N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 40 | 9,600 | 19,200 |
| 200 | 22,400 | 22,400 |
| 400 | 38,400 | 26,400 |

合成生命周期维护交点: **200** thousand lifecycle requests. 200只是维护算术；不是法律期限、全副本清除、privacy或真实价格阈值。

未处理真实PII、执行revoke/delete/indexrebuild或验证完整erasure/法律scope；currentnative特性来自公开文档，全部PoC待客户授权。


## 🛠️ 售前与生产落地 Checklist

- [ ] Verified身份/purpose/请求scope明确
- [ ] Currentread/触达/features资格核
- [ ] Raw/silver/gold/index/chat/cache/export清单
- [ ] NativeTTL/explicitdelete/key/reseed差异记录
- [ ] Search初次policy/one-to-many/retention核
- [ ] History/backup/version/hold不可混为全删
- [ ] 不解除保护/绕过锁定求green
- [ ] 逐对象receipt/残留/恢复再出现验证
- [ ] Legal/privacyreview与状态报告独立
- [ ] 补changes/rebuild/retention/query/AI/审计支持价

### 每日能力突破雷达（已核验与未核验分开）

本班CosmosMirroring12月21limits明确explicitdelete与TTLsoftdelete不同；Searchcurrent初次deletepolicy与one-to-many限制已核。[R1][R2] SnowflakeFail-safe/平台retention与Azure/S3locks不同。[R5–R8] 无12月25/26launch或本研究erasure/privacy突破。

### Sources / 来源

- **[R1] [Cosmos DB Mirroring delete limits](https://learn.microsoft.com/en-us/fabric/mirroring/azure-cosmos-db-limitations)** — Fetched December21:source explicitdeletes reflected inOneLake,butTTLsoftdeletes unsupported;sourceAPI/backup/auth/region/writehub restrictions. No actualdeletion latency tested.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R2] [Search changed/deleted blobs](https://learn.microsoft.com/en-us/azure/search/search-how-to-index-azure-blob-changed-deleted)** — Fetched:changedetection !=deletiondetection,policy frominitialrun,nativeblobsoftdelete/versioning restrictions,retention beyondindexerinterval;one-to-many needsdirectindex deletion. No realindexes/documents deleted.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R3] [Databricks history retention](https://docs.databricks.com/aws/en/tables/history)** — Fetched December23:data/log history retained separately,notlong-termarchive orimmediatephysical erasure. Source/schema/consumer recovery paths separate.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R4] [Databricks metadata drops](https://docs.databricks.com/aws/en/tables/update-schema)** — Fetched December23:metadata columnremoval doesn'tdelete underlyingdatafiles;purge/storage/retention separate. No destructivecommands executed orrecommended aspolicybypass.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R5] [Snowflake Fail-safe](https://docs.snowflake.com/en/user-guide/data-failsafe)** — Fetched:separate best-effortSnowflake recovery7days afterTimeTravel,notnormalhistory API;table/architecture limits andbilling differ. Notimmediateerase orcustomerlegal deadline.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R6] [BigQuery retention](https://docs.cloud.google.com/bigquery/docs/time-travel)** — Official currentsearch:changed/deleted/replaceddata retainTimeTravel/default7days plus7dayemergencyFail-safe;windowchanges/copies affectrecovery. FullGooglepage untested,noerasure guarantee.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R7] [Azure immutable storage](https://learn.microsoft.com/en-us/azure/storage/blobs/immutable-storage-overview)** — Fetched:time-based/hold/container/version policies protectwrite/delete,lockedcannotshorten/delete;notreadcontrol orentireapplicationcertification. No protectionbypass.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R8] [S3 Object Lock](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html)** — Fetched:version-levelretention/legalholds/WORM;newversions/delete markers cancoexist withprotectedversions. Retention/protection isn'tsourceconsent orcurrentread;no bypassoperation.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R9] [SaaS thread/cache boundaries](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Fetched:currentuser/sourceaccess andhistory/audit separate;shareAgent doesn'tgrantdata,currentqueryread doesn'teraseoldexports orcopies.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R10] [Privacy engineering reference](https://doi.org/10.6028/NIST.IR.8062)** — NISTIR8062 planningobjectives,purpose/data minimization/lifecycle review;notlegaladvice,anonymity orcustomer deletion certification.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> 面向零售会员、Data/AI、identity、privacy/legal与SRE负责人；公开参考/合成预算，不执行真实请求或认证清除。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
