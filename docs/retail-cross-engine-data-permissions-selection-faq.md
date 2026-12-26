# 集团零售数据权限 FAQ：复制、BI、Agent 与索引必须分别验收当前读权

> [English](retail-cross-engine-data-permissions-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/retail-cross-engine-data-permissions/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/retail-cross-engine-data-permissions/cards.zh-CN.html)
> 多法人/地区经营与采购毛利权限参考；只用合成key授权声明和预算，无员工/客户/经营明细、真实IAM/RLS/ABAC操作或权限认证。 Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **不要把共享湖仓当自动权限透传**：源库/复制、文件/SQL、语义模型、Agent、检索索引和缓存是不同执行入口；每个入口核真实身份和政策。[A1–A11]
- **OneLake 是 grant 模型与授权引擎边界**：地区角色不能否定其他 broad grants，workspace高权限不同；engine获准读物理文件不代表enduser应获Member。[A1–A3]
- **UC ABAC 不自动保护所有派生物**：runtime/views、refresh身份/EXCEPT、sharing、clone与AI Search index有明确边界，不能只看source tag。[A4][A5]
- **Snowflake / BigQuery / Lake Formation 不能套同一个role公式**：policy owner/currentcontext、mask/lookuproles、SELECT/broad grants、外部账户交集都不同。[A6–A11]
- **PoC先做跨地区、敏感列、撤权和错误负测**：未知membership/endpoint能力HOLD，不回退无filter/超级角色；预算和合成union不认证native权限。

## 🎯 客户与架构师 Q&A

### Q1: 集团零售多法人经营报表与毛利问数，权限架构怎样画？

先冻结法人/地区/店铺/渠道的scope，采购成本/毛利等敏感列与用途、legalowner和保留。控制平面负责可信身份/组、资产分类/政策、版本、授权审批与审计；数据平面在实际SQL/文件/BI/Agent/检索入口按当前身份执行。capture/ETL/indexpublisher可能有更宽读权，但不能直接作为普通reader；复制/导出/向量chunk/缓存要独立合同和受审授权，不靠prompt或UI隐藏。RLS限制行、CLS限制列、mask改变显示值，均不自动等写权、删除/加密或业务approval；错误/身份缺失明确HOLD。

### Q2: OneLake 如何做到“集中定义，分布执行”，哪些role会改变边界？

OneLakegrant模型不能否定其他role/permission已经授予的访问，Admin/Member/Contributor不受普通role限制。[A1] RLS/CLS对支持engine过滤，对不支持engine block；SELECT*在Spark可只显示allowedcolumns，SQL/semantic可能error，RLS/CLS分在两个不支持组合role会error，dynamic/multitable规则有限，不能泛化所有SQL能力。授权engine要在限定workspace用Entra身份获Member，能读policy与physicalfiles，自身必须按user effectiveaccess执行。[A2] 这是trustedengine boundary，不是让所有用户Member或声称任意第三方直接安全。AzureSQL镜像源RLS/列权限/mask不自动透传，目标重新设计/验收。[A3]

### Q3: UC ABAC 的哪些派生数据/索引最容易只看source政策？

Governedtags、rowfilters/masks与GRANT/servicepolicy不同，identity/context/metastore/DENY有Beta边界。[A4] Runtime16.4+、views19、metricviews不支持、5层限制、replaceview保tag/policy的Preview开关要核。[A5] MV/streamrefresh用pipelineowner/run-as，可能永久存已mask/filter数据；受审ETL EXCEPT又会见全数据，不能把管理便利当自动safe。Sharingrecipient policy、clones、AI Search index单独核：该页明确sourceABAC不应用index，sync/serve不enforce原row/mask。不能复制含毛利/敏感行到索引后只靠源UCtag；先减少获准字段/分区范围，再设计获准检索控制与当前policy/撤权测试。冲突policies会error，不悄悄选择更宽路径。

### Q4: Snowflake 与 BigQuery 为什么不能照搬OneLake grant规则？

Snowflake rowpolicy用policyowner访问mapping等对象、用querycontext决定可见；即使tableowner也可受policy限制，nestedtable/view按顺序执行。[A6] Rowpolicy不阻止insert或可见row的更新删除，mask依执行context/roles返回plain/partial/full，APPLY/OWNERSHIP是管理权不等business写权或当前明文资格。[A7] BigQueryRLS/CLS与lookup/masking/JSON/角色不同，source政策不等所有派生consumer。[A8] 当前GooglefullTLS未取、仅官方indexed字段核；mask页面的data-policy-level建议与ResourceManager-onlyscope文本要按API/version澄清，不通过宽grant猜答案。[A9] 这不是权限模型性能榜；每个endpoint/currentrole/consumer实际负测。

### Q5: Lake Formation 的 SELECT、broad grants 与账户边界怎样验？

Datafilters用于受集成engine的SELECT，不是所有S3/IAM或写操作。[A10] 其他INSERT/DELETE/ALL等broadpermissions可使rowfilter无效；principal/group部分行grants可能union、allrows可prevail，但externalaccount scope与直接principal filter可能intersection。[A11] column/partition/nested/engine版本/region不同，generalpage nestedcell描述与limitations“不支持nestedcell”冲突要按目标engine验；不声称全部可用。服务角色、bucket/read/目录/LF/SQL角色共同核，不以LFconsolefilter存在当每个直读或Agent入口都隔离。

### Q6: 合成练习、PoC与TCO分别证明什么？

Offline只算声明集合：地区role{a,b}加迁移role{b,c}的union是{a,b,c}，不是交集{b}或4个；expected{a,b}时outside c→reviewrequired。未知第二role/不完整或未成熟声明HOLD，不把unknown当空；这不是五平台nativepolicy engine、身份verified或productiongrant，所有authorityflagsfalse。获准PoC需逐入口/普通-管理-ETL/index身份、跨地区/敏感列/SELECT*/directfile/BI/Agent/cache/撤权/tag/DDL/分享/错误测并封存，未测latency/P95/拒绝率。合成A6400+36N/B19000+8N在N450百资产支持单元各22600，非nativeprice或权限合规；全价含governance/identity/query/BI/AI/索引/审计/迁移。

## 🧭 架构、决策树与时序

Retailgold→源/复制/BI/Agent/索引分别用currentreaderpolicy；trustedidentity/policyversion/审批审计在控制平面，ETL/indexpublisher与业务reader不同。

```mermaid
flowchart TD
 A[多法人零售BI/AI] --> S[冻结scope/敏感列/purpose]
 S --> I[普通reader/ETL/index/管理身份]
 I --> E{实际engine支持policy?}
 E -->|否| H[Block/HOLD;不回退]
 E -->|是| P[Native角色/规则/版本]
 P --> D[Copy/index/cache单独合同]
 D --> T{跨scope/撤权/错误负测通过?}
 T -->|否| H
 T -->|是| R[受审readonly入口]
```

```mermaid
flowchart LR
 S[Retailgold] --> E[Nativequeryengine]
 I[Trustedcurrentidentity] -.-> E
 P[Policies/versions/approvals] -.-> E
 E --> B[BI/Agentallowedfacts]
 S --> X[ApprovedETL/indexpublisher]
 X --> D[Derived/index/cachecontract]
 P -.-> D
 D --> Q[Authorizedretrieval]
 B --> R[Review/audit]
 Q --> R
```

```mermaid
sequenceDiagram
 participant U as User
 participant E as Engine
 participant P as Policyowner
 participant D as Data
 U->>E: Query/currentidentity
 P-->>E: Policy/version/permissions
 E->>D: Supportedcontrolledaccess
 D-->>E: Allowedrows/columns/error
 E-->>U: Scopedfacts/HOLD
 Note over U,D: ETL/indexidentitynotordinaryreader
```

![集团零售：每个数据/AI入口分别验读权](enterprise-data-ai-20261226/retail-cross-engine-data-permissions/architecture.zh-CN.svg)

**Source/query/files、RLS/CLS/mask、authorizedengine、ETL/index/caches、control管理与businessauthority不同。**

## 📊 平台与架构选型矩阵

| 平台 | 政策/执行 | 派生/AI边界 | 身份/版本 | PoC门禁 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [A1–A3] | Grant/filter/block | Engine/复制独立 | Membervsreader | Roles/CLS*/RLS组合 | CU/engine/治理审计 |
| Databricks [A4][A5] | ABAC/tags/runtime | Refresh/index不自动 | EXCEPT/Beta/views | Roles/tag/derived/撤权 | Compute/AI/index/治理 |
| Snowflake [A6][A7] | Row/mask/context | Policyquery≠allconsumer | Policyowner/queryrole | Owner/nested/columns | Query/AI/审计 |
| Google [A8][A9] | RLS/CLS/mask | Lookup/consumer不同 | Data/query/roleversion | Source/columns/scope | Query/AI/治理 |
| AWS [A10][A11] | LF/SELECT/integrated | S3/IAM/AI独立 | Broad/account/engine | Union/intersection/limits | Engine/AI/治理 |

不是权限强弱/延迟榜，五平台nativegrant、过滤、派生和currentrole规则各异；声明union只用于教学。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月：N百资产支持单元；A6400+36N/B19000+8N，450时各22600。不是nativeprice/合规成本保证。

`A = 6400 + volume × 36; B = 19000 + volume × 8`

| 百资产支持单元N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 10,000 | 19,800 |
| 450 | 22,600 | 22,600 |
| 1,000 | 42,400 | 27,000 |

合成治理支持交点: **450** hundred-asset support units. 450不证明权限正确、拒绝率、合规或平台价格。

未跑IAM/RLS/CLS/ABAC/index、真实身份/客户/PII或权限性能PoC；当前安全/撤权/region/报价须另验。


## 🛠️ 售前与生产落地 Checklist

- [ ] 法人地区/purpose/敏感列owner
- [ ] Source/query/file/BI/Agent/index入口
- [ ] Trusteduser/ETL/index/管理身份
- [ ] Policy/version/tag/runtime/engine
- [ ] Broadgrants/combination/context边界
- [ ] Copy/index/cache/分享独立审
- [ ] Crossscope/column/撤权/error负测
- [ ] 未知或unsupported明确HOLD
- [ ] 无超级角色/无filter回退
- [ ] 全价审计/迁移/业务approval

### Synthetic declared grants / 合成授权声明

Static synthetic union：expected a/b，regional a/b + overlap b/c →3unique keys/outside c/review-required。Unknown role→HOLD；native_policy_executed/identity_verified/production_access_authorized都false，不是nativeRLS/ABAC。

| Case | State | Expected scope | Declared union | Outside scope | Production authorized |
| --- | --- | --- | --- | --- | --- |
| A/B plus B/C: outside C | review-required | 2 | 3 | c | false |
| Unknown second role: HOLD | hold | 2 | unknown | unknown | false |
| Known regional scope only | review-ready | 2 | 2 | none | false |
| Incomplete membership declaration | hold | 2 | unknown | unknown | false |

[Sealed declarations/results](enterprise-data-ai-20261226/retail-cross-engine-data-permissions/summary.json)

### 每日能力突破雷达（已核验与未核验分开）

FreshUC12月23 ABACviews/runtime/refresh/index边界、OneLakeauthorizedengine/grant、Snowflakepolicyowner/currentcontext、LFbroad grants。[A1–A11] Googleindexed字段与LFnestedcell差异保留待核，不冒充当天launch/native验收。

### Sources / 来源

- **[A1] [OneLake table/column/row security](https://learn.microsoft.com/en-us/fabric/onelake/security/table-column-row-security)** — Freshgrantmodel/otherrolesnotdeny/workspaceAdminMemberContributor/notallengines/filtervsblock/CLSselectstar/unsupportedcombinedroles/dynamicmultitablelimits.; accessed 2026-12-27.
- **[A2] [OneLake authorized engine](https://learn.microsoft.com/en-us/fabric/onelake/security/onelake-security-integrations-overview)** — Freshcentraldefinitions/distributedenforcement/engineMemberphysicalfiles+metadata/Entra/workspacescoped;trustedengineappliesuserpolicy,notallusersMember.; accessed 2026-12-27.
- **[A3] [SQL Mirroring permission boundary](https://learn.microsoft.com/en-us/fabric/mirroring/azure-sql-database-limitations)** — FreshsourceRLS/objectpermission/masking/sensitivitynotpropagatedtoOneLake;captureprincipalversusqueryidentity separate.; accessed 2026-12-27.
- **[A4] [Unity Catalog ABAC](https://docs.databricks.com/aws/en/data-governance/unity-catalog/abac/)** — FreshDecember23governedtags/rowfilters/masks/grant/servicepolicies,identity/context/metastore/DENYBeta different scopes;notallGA.; accessed 2026-12-27.
- **[A5] [UC ABAC requirements](https://docs.databricks.com/aws/en/data-governance/unity-catalog/abac/requirements)** — Fresh16.4+/views19/metricviewsunsupported/5layers/CREATEORREPLACEpreview/refreshidentity/EXCEPT/AIindexnotapply/recipientpolicyseparate/conflicts error.; accessed 2026-12-27.
- **[A6] [Snowflake row policies](https://docs.snowflake.com/en/user-guide/security-row-intro)** — Freshquerypolicyowner/evenobjectownerfiltered/nestedorder/context/agentactivity/readselectedDMLnotinsert/writeauthorization;notalladmins bypass.; accessed 2026-12-27.
- **[A7] [Snowflake dynamic masking](https://docs.snowflake.com/en/user-guide/security-column-ddm-intro)** — Freshquerycontext/roles/plainpartialfullmask/APPLY-OWNERSHIP/audit/privilegeduserscanrestricted;notphysicalencryption/deletion/automaticindexpolicy.; accessed 2026-12-27.
- **[A8] [BigQuery row security](https://docs.cloud.google.com/bigquery/docs/row-level-security-intro)** — FreshofficialindexedsummaryRLS+CLS/subquerylookup/JSONunsupported/maskingoverlay/finegrainedrole;fullTLSunavailable,notallfeatures validated.; accessed 2026-12-27.
- **[A9] [BigQuery masking](https://docs.cloud.google.com/bigquery/docs/column-data-masking-intro)** — OfficialindexedsummaryMasked/FineGrainedReader/differenthierarchies/SELECTstar;data-policy-levelguidancevsResourceManager-onlyscope text needsAPI/versionconfirmation.; accessed 2026-12-27.
- **[A10] [Lake Formation filtering](https://docs.aws.amazon.com/lake-formation/latest/dg/data-filtering.html)** — Freshintegratedengines/SELECTonly/filtering/nestedclaims;notallS3/IAM consumers.; accessed 2026-12-27.
- **[A11] [Lake Formation filtering limitations](https://docs.aws.amazon.com/lake-formation/latest/dg/data-filtering-notes.html)** — FreshonlySELECT/broadgrants/unionprincipalgroups/allrows/externalaccountintersection/engine-regions/partition/nestedcelllimitationsconflictwithgeneralpage;notuniversalgrantcalculator.; accessed 2026-12-27.

> 集团零售DataGov/identity/BI/AI/ETL/index共同评审；公开合同/合成声明，非漏洞扫描或权限认证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
