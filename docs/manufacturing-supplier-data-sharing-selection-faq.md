# 制造供应链数据共享 FAQ：原地分享、跨云复制、接收方治理与采购 authority 分开

> [English](manufacturing-supplier-data-sharing-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/manufacturing-supplier-data-sharing/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/manufacturing-supplier-data-sharing/cards.zh-CN.html)
> 供应商库存/交付经营数据产品与合成支持预算；没有真实供应商、成本明细、跨租户/账户share或采购/库存动作，不认证商业保密/实时ATP。 Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先最小化可分享的供应商数据产品**：SKU/location/as_of/单位、订货/交货/库存口径、字段保密/用途/consumer/retention和sourceowner固定；sharedread不等采购/ATP授权。
- **同平台原地分享优先少复制，但不能泛化到跨region/cloud**：Fabricexternalshortcut、Snowflakesameregiondirect、BQlinked与OpenSharing/LF不同。[A1–A10]
- **Providerpolicy不自动成为consumerpolicy**：Fabricreceivingtenant、UCrecipient、Snowflakeimportedroles、BQdatasetIAM、LFtarget/engine需单独验。[A1–A10]
- **跨云履约与缓存/导出产生新治理与费用**：auto-fulfillment复制、网络/compute/存储/许可和已获准derivedcopies不能靠revocation自动清除。
- **Pointer/accept/sharegreen不证明权限或业务freshness**：source缺失/过期/单位口径不明HOLD，先验实际consumer路径再填完整TCO。

## 🎯 客户与架构师 Q&A

### Q1: 供应商库存、交付和采购协同，share前先冻结什么？

定义data product给谁/为何用、supplier/SKU/location/key、数量单位、as_of/sourcecomplete/迟到更正、库存与在途/交付状态、版本/字段分类和商业保密。Gold先做批准的最小scope/列集合，避免直接外发含其他供应商采购价/毛利的宽raw。控制平面管理provider/recipient/reader/ETL身份、合同/权限/retention/审计/撤销；数据平面执行受审share或copy、consumerquery/BI/Agent。当前可读不等当前可承诺库存/采购权，缺source/age/单位不当0。Readshare、历史回看、导出/缓存/AI再利用和采购authority是不同合同。

### Q2: Fabricexternaldata share是否“给一个联系人，就只给此人”？

原地OneLake跨Fabrictenant只读share，接收位置是lakehouse，provider/consumer需开启设置，创建者需Read+Reshare，专用Fabric认证不等EntraB2Bsemanticmodel分享。[A1] 文档明确分享机制可对受邀者homeTenant范围提供读权，provider不能控制consumer细化谁可读；source限制仍可能阻止访问，但providerlabels/DLP等不自动flow。Consumer需自己的权限/治理，访问数据可跨geo，sharedfolder里shortcut不保证resolve。必须先批准最小data product与recipient组织边界，再测consumer实际路径/导出，而非sharepersonname或noETL就认证保密/合规/时效。

### Q3: OneLake与OpenSharing为什么不能用一个“零拷贝+RLS透传”标签？

Shortcut是pointer，delete不删target、targetrename/delete可break；Tables/Files/schema/engine与identity不同，部分delegated/semantic路径会用owner而非caller，Eventhouse数据库shortcut有sameTenantRegion限制。[A2] OpenSharingD2D与Open/customer-managed在身份、客户端、views/volumes/models/notebooks/skills、UC治理/审计和recipient范围不同；同metastore不必为了共享再建OpenSharing。[A3] UCABAC分享要求ownerEXCEPT、sourcepolicy不治理recipient，consumer自身applypolicy/derived/index另核。[A4] Share支持读data/AIassets，不等应用服务/身份/模型执行/许可可全部迁移；已获准导出copy的生命周期要合同与收据，revokingpointer不自动回收所有副本。

### Q4: Snowflake与BigQuery的原地分享在哪个边界不再是“没复制”？

SnowflakedirectsameRegion metadata/importedreadonlyDB可不复制共享data，consumer需querycompute与自身roles；readeraccount归provider，不能当所有客户自付/免费。[A5] Cross-cloudauto-fulfillment对其他region建立replica/SSA并refresh，fullaccount/非trial与费用/隔离region不同，不泛化direct实时/SLA。[A6] BQlinkedreadonlydataset可无初始复制，但supportedassets/edition/region/VPCperimeter、dataset-levelIAM、egresscontrols与downstreammaterialization不同。[A7] 当前Google只核officialindexed字段，fullTLS未取，不认证所有导出路径/费用/时效。先按实际provider-consumerregion与数据利用合同分原地、复制、缓存、导出四种。

### Q5: AWS RAM/LF resource link为何创建成功也不能当consumer可读？

CrossaccountLF会用RAM，组织内与外部邀请、LFtags/namedresources、hybrid/版本、direct与accountgrants不同，consumerquery需自己的IAM/目录/engine。[A8] ResourceLink只是catalogpointer：create不检查target是否存在/有权，linkDESCRIBE/DROP不授targetSELECT，删除link不删target，engine支持/region和onehop有限。[A9] LFfilter只在受支持SELECT/engine下有效，broadgrants、principal/groupunion、externalaccountintersection、types/region/partition要核。[A10] 因此“shareaccepted/有link”不足以说明供应商库存可读、fresh或隔离；native权限与业务as_of/完整性分别验。

### Q6: PoC/TCO怎样比较，哪些成功不可当业务批准？

同获准supplierproducts核tenant/account/region、reader/provider/ETL/consumer、sourcekeys/单位/as_of/完整/字段scope、accept/targetexistence/permission、nativeRLS/CLS/source-vs-consumer、derivedexports/cache/AI、撤权/失败/滞后/schema/合同。业务quality/freshness/ATP、nativequeryP95、share/data-transfercosts与采购authority未实测。合成A9200+44N/B23600+8N在N400千共享维护单元各26800，非nativeprice、zero-copy收益或数据合规。完整周期含provider/consumerquery/复制网络/SSA存储/connector/BI/AI/审计/许可/迁移双跑；价格unknown不排名。

## 🧭 架构、决策树与时序

获准suppliergold→provider最小scope→share/replicatecontract→consumeridentity/policy→currentas_ofBI/Agent→review；copy/治理/采购authority独立。

```mermaid
flowchart TD
 A[Supplierdata product] --> M[Scope/单位/as_of/用途]
 M --> P{同平台原地路径满足?}
 P -->|是| S[Native readonlyshare/link]
 P -->|否| C[受审replication/export]
 S --> R[Provider与consumerpolicy/identity]
 C --> R
 R --> V[Region/target/derived/freshness/费用]
 V --> Q{实际consumer与业务门禁已验?}
 Q -->|否| H[HOLD;不猜库存0]
 Q -->|是| B[BI/Agent;采购authority独立]
```

```mermaid
flowchart LR
 G[Approvedsuppliergold] --> P[Minimizedproduct/provider]
 P --> S[Shareorreplica]
 S --> C[Consumerreaders/policy]
 I[Trustedidentity/contracts/region] -.-> C
 C --> Q[BI/Agentcurrentfacts]
 A[Units/as_of/completeness] -.-> Q
 Q --> R[Reviewedcollaboration]
 D[Exports/cache/retention] -.-> C
 R --> N[Noprocurementwrites]
```

```mermaid
sequenceDiagram
 participant P as Provider
 participant C as Consumer
 participant Q as Queryengine
 participant B as Business
 P->>C: Approvedshare/scope
 C->>Q: Currentidentity/targetquery
 Q-->>C: Allowedfacts/as_of/error
 C->>B: Reviewedinventoryevidence
 Note over P,B: Accept/link/copy/authority differ
```

![供应链共享：provider、consumer与copy边界](enterprise-data-ai-20261226/manufacturing-supplier-data-sharing/architecture.zh-CN.svg)

**Providergold/最小产品、sharepointer/跨regioncopy、consumerpolicy/derivedexports、businessfreshness与authority不同。**

## 📊 平台与架构选型矩阵

| 组合 | 分享/复制 | Consumer治理 | 限制/运维 | PoC门禁 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [A1][A2] | Externalinplace/shortcut | ConsumerTenantpolicy | Lakehouse/geo/ownerpath | Scope/target/reader | CU/query/BI/网络 |
| Databricks [A3][A4] | D2D/Open/sharedassets | RecipientABAC另核 | Protocol/client/owner | Asset/rights/derived | Provider/query/网络/AI |
| Snowflake [A5][A6] | Direct/SSA复制 | ImportedDBroles | Region/reader/fullaccount | Refresh/retention/cost | Query/SSA/egress |
| Google [A7] | Linked/derivedcopy | DatasetIAM/egress | Resources/edition/region | Source/consumer/scope | Query/store/BI/AI |
| AWS [A8–A10] | RAM/link/target | IAM/LF/engine | Version/union/filter | Targetrights/as_of | Query/S3/network/治理 |

不是同zero-copy/权限/latency榜；nativeshare与跨cloudcopy/consumergovernance/商务许可不同。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月：N千共享维护单元；A9200+44N/B23600+8N，400时各26800。非nativeprice/ROI/合规。

`A = 9200 + volume × 44; B = 23600 + volume × 8`

| 千共享维护单元N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 13,600 | 24,400 |
| 400 | 26,800 | 26,800 |
| 1,000 | 53,200 | 31,600 |

合成供应商共享支持交点: **400** thousand sharing-maintenance units. 400不证明原地数据、querySLA、商业保密/采购资格或价格。

没有实际share/复制/consumerSQL/供应商数据；scope/权限/region/时效/费用/许可须PoC与审批。


## 🛠️ 售前与生产落地 Checklist

- [ ] Supplier/SKU/单位/as_of/sourceowner
- [ ] Approvedscope/字段/商业purpose
- [ ] Provider/recipient/reader/ETL分离
- [ ] Inplace/copy/export/cache区分
- [ ] Nativeprotocol/items/clients/region
- [ ] Provider/consumerpolicy分别验
- [ ] Targetexistence/permissions/失败
- [ ] Freshness/quality/ATP/authority
- [ ] Derivedretention/revoke收据
- [ ] 完整quote/许可/迁移双跑

### 每日能力突破雷达（已核验与未核验分开）

FreshFabric11月24 externalsharing、DBX12月23 OpenSharing/ABAC、SnowflakeDirect/auto-fulfillment、LF/RAM/link合同。[A1–A10] Googleindexed未full验；不冒充当天launch/零copy成本或SLA认证。

### Sources / 来源

- **[A1] [Fabric external data sharing](https://learn.microsoft.com/en-us/fabric/governance/external-data-sharing-overview)** — FreshNovember24crossTenant/inplace/read-only/consumerlakehouse/dedicatedauth/notB2Bsemanticmodel/readreshare/providergovernancenotflow/consumerbroadscope/geo/nestedshortcutlimits.; accessed 2026-12-27.
- **[A2] [OneLake shortcuts](https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcuts)** — Freshpointervstarget/FilesvsTables/schema/engineidentity/delegatedowner/Eventhouse sameTenantRegion/dependencies;notallshortcutszerocopy/currentuser.; accessed 2026-12-27.
- **[A3] [OpenSharing overview](https://docs.databricks.com/aws/en/opensharing/)** — FreshDecember23D2DvsOpen/customer-managed/readonlyshares/assettypes/recipients/identity/tokenOIDC/metastores;notfullappmigration/nativeallclients.; accessed 2026-12-27.
- **[A4] [UC sharing and ABAC](https://docs.databricks.com/aws/en/data-governance/unity-catalog/abac/requirements)** — FreshshareownerEXCEPT/sourcepolicynotrecipient/recipient ownpolicy/refresh/index/clone scopes;notautomaticproviderrowmasksallconsumers.; accessed 2026-12-27.
- **[A5] [Secure Data Sharing](https://docs.snowflake.com/en/user-guide/data-sharing-intro)** — Freshreadonlymetadata/importedDB/directsameRegion/objects/consumercompute/readeraccountprovider/corpusdifferent;notallcrossregionnocopy.; accessed 2026-12-27.
- **[A6] [Auto-fulfillment](https://docs.snowflake.com/en/collaboration/provider-listings-auto-fulfillment)** — Freshcrosscloudregionreplication/secureareas/refresh/costs/fullaccount/nottrial/SSA/privatepublic/protectedregions;notdirectshareSLAorzerocopy.; accessed 2026-12-27.
- **[A7] [BigQuery sharing](https://docs.cloud.google.com/bigquery/docs/analytics-hub-introduction)** — Officialindexedfreshlinkedreadonlydataset/noinitialreplica/supportedresources/dataset-levelIAM/egress/edition/region/perimeters;fullTLSunavailable/nocost-SLAverified.; accessed 2026-12-27.
- **[A8] [Lake Formation cross-account](https://docs.aws.amazon.com/lake-formation/latest/dg/cross-account-permissions.html)** — FreshRAM/invitation/org/LFtags-named/hybrid/crossaccountversions/directandaccountgrants/engine resource links;notallIAMusers/targetgrants.; accessed 2026-12-27.
- **[A9] [LF resource links](https://docs.aws.amazon.com/lake-formation/latest/dg/resource-links-about.html)** — Freshlinkpermissionsnot target/noexistence check/separateIAMLF/create/drop/engine/crossregion/onehop;pointergreen notauthorizeddata.; accessed 2026-12-27.
- **[A10] [LF filter boundaries](https://docs.aws.amazon.com/lake-formation/latest/dg/data-filtering-notes.html)** — FreshSELECT/broadgrants/principalgroupunion/externalintersection/engine/region/partition/types;notuniversalconsumerpolicy.; accessed 2026-12-27.

> 制造供应链/Data产品/平台/identity/商务owner评审；公开合同/合成预算，无供应商价格/客户share动作。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
