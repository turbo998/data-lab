# SaaS数据产品退出选型 FAQ：共享引用、获准迁出、应用迁移与副本退出不是同一件事

> [English](saas-data-product-exit-sharing-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/saas-data-product-exit-sharing/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/saas-data-product-exit-sharing/cards.zh-CN.html)
> 企业SaaS数据产品交付/平台退出参考和合成迁移预算；不共享、导出或删除真实客户数据，不迁移应用/账户，不解除hold或认证法律/完整清除。 Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先核客户能迁出什么，不先比平台出口便宜**：数据ownership/license/purpose、tenant范围、历史/metadata/语义/AI/备份与允许region明确。
- **Share/shortcut/link给read，不自动给独立copy或全应用portability**：source/consumer权限、schema/SQL/metrics/模型/索引/currentidentity分别核。[X1–X9]
- **Fabric/Databricks/Snowflake/BigQuery/AWS有不同native合同**：delegated vsuser、open vsnativeassets、direct vsfulfillment、egresscontrols、RAM/linkgrants不同。
- **撤销访问与清副本不同**：pointer删除不等target删除，源/consumercache/export/backup/hold保留清单和receipt，不绕保护求exitgreen。[X1][X9][X10]
- **合成迁移月省2000但24月多8000**：一次32000+旧重叠2×12000=56000，简单回本28月；old288000/new296000，不是厂商节省。

## 🎯 客户与架构师 Q&A

### Q1: SaaS企业客户要求退出平台，第一份清单是什么？

按客户合同与合格review确定允许迁出的tenant数据、原始/加工/历史范围、第三方license、currentpurpose、PII、metadata/SQL/指标、模型/embedding/index、logs/chat/export/backup/retention/hold、region和操作责任。只读share不代表可以永久复制或转授第三方；格式开放也不自动迁出受限数据/模型。先用获准最小数据产品与版本清单设计目标，缺ownership/许可/来源/当前身份HOLD；不由Agent擅自决定权利、导出或删账户。

### Q2: Fabric快捷方式怎样影响退出，删除引用会不会误删源？

Shortcut是独立pointer；删除shortcut对象不影响target，删除其中content在有source写权时可能删除source，不能把这两者混用来“清理退出”。Cache、metadata/schema同步、target路径更改和不同engine/region限制需核。[X1] Same-tenant passthrough与delegated、external/cross-tenant、部分SQL/DirectLake itemowner访问不同，OneLake角色与目标当前rights不自动同源用户。[X2] 迁出要分别批准targetcopy、semantic/BI/Agent重接与旧cache/connection清单；不要为测出口移除保护、改target或给不必要写权。

### Q3: Databricks开放协议和Snowflake直接share能否保证无锁定？

OpenSharing native/open/selfmanaged有不同asset/identity/connector矩阵；开放tabular读取不自动带走UCpolicies、metric/模型/volume/Agentapp。OIDC/bearer与eligiblecloudtoken/URL合同也不同，不公开credentialfile。[X3][X4] Snowflakedirectshare是同region只读引用和consumerRBAC，reader/provider费用与listing不同；cross-cloud auto-fulfillment会有secure sharearea的compute/storage/egress/refresh成本，不等零总账单。[X5][X6] 真正退出还需获准独立data、schema/semantics/identity/AI验证与合同，不用“开放/zero-copy”口号替代迁移证据。

### Q4: BigQuery linked datasets与AWS resource links为什么不能当离线迁出包？

BigQuerySharing是publish/subscriber/read-onlylinkeddata；publisher egress限制可禁copy/clone/export/snapshot、destinationwrite/CTAS等，当前角色和column/rowpolicy独立。[X7] 缺copy权应通过获准合同/owner流程，不能找别的API绕过。LakeFormationRAM/invite、LF-TBAC/hybrid、principal/accountgrantunion与resource links不同；link的DESCRIBE不granttarget，创建link也不验证target存在或权限，删除link不删target。[X8][X9] 有alias/链接/能查几行不证明全scope、离线ownership或旧副本清除；目标dataformat/catalog/SQL/identity按真实native路径验收。

### Q5: 如何证明cutover后客户只用新产品，旧平台已安全退出？

用获准source/target对象版本、counts/keys/currency/metrics、当前tenant/role负测、BI/Agent/connector/citation/cache/log/backup清单做双跑/canary。Singlewriter/routecutover/rollback、撤销share/recipient/connection与oldcopyretention各有批准和receipt。撤权阻止以后read不回收已导出或被保留的结果；ObjectLock/hold按真实scope保留，pointergone不证明全erase。[X10] Unknown/partial/残留写HOLD/待处理，不删受保护版本或扩大读取来追green；本文不执行任何迁出或deletion。

### Q6: 完整周期TCO怎样避免把月费差当净收益？

合成old12000/月/new10000/月，迁移32000、旧平台重叠2月：过渡32000+24000=56000，月差2000，简单回本28月。24月old288000，new240000+56000=296000，多8000。固定教学假设，未含增长/税/FX/discounting，不是vendorbenefit。真实价含copy/egress/retainedsources、schema/SQL/metrics/RLS/identity/AI/index重建、BI/人工/审计、转授license与回滚；先过合法scope/currentrights/完整产品门禁。合成维护A7600+70N/B19600+30N的300千单位交点也不证明客户规模或真实价格。

## 🧭 架构、决策树与时序

获准ownership/purpose/tenant对象→native read/reference/独立copy合同→目标data/metadata/semantics/identity/AI验证→受审cutover→旧订阅/caches/exports/hold独立退出receipt。

```mermaid
flowchart TD
 A[客户数据产品退出] --> L[许可/purpose/tenant/对象scope]
 L --> P{只要获准live read?}
 P -->|是| S[Native share/link合同]
 P -->|否| C[独立copy/region/许可批准]
 S --> D[Nativeidentity/metadata/currentrights核]
 C --> D
 D --> V{Data/semantic/AI/consumer已验?}
 V -->|否| H[HOLD;不绕权限]
 V -->|是| R[获准cutover/rollback]
 R --> E[Oldgrants/copies/retention/hold receipts]
 E --> T[完整周期TCO]
```

```mermaid
flowchart LR
 S[Approvedsourceproducts] --> N[Native references/read]
 S --> C[Separatelyauthorizedcopies]
 N --> T[Targetdata/catalog]
 C --> T
 T --> A[SQL/semantic/identity/AI]
 A --> R[Approvedroutes/cutover]
 O[Oldshares/cache/export/backup/hold] --> E[Exitreview/receipts]
 R --> E
 I[Rights/license/purpose] -.-> C
 I -.-> A
 E --> H[Residual/HOLD notautoerase]
```

```mermaid
sequenceDiagram
 participant O as Productowner
 participant S as Sourceplatform
 participant T as Targetowner
 participant R as Exitreviewer
 O-->>S: Approvedread/copy/tenant scope
 S-->>T: Supportednative data/versions
 T-->>R: Keys/metrics/rights/AIchecks
 R-->>T: Separatecutover approval
 S-->>R: Oldgrants/copies/hold receipts
 Note over O,R: Pointerremoval isnotcompleteexit
```

![SaaS退出：引用、迁出、应用与旧副本分开](enterprise-data-ai-20261226/saas-data-product-exit-sharing/architecture.zh-CN.svg)

**数据read、许可copy、开放format、全应用迁移、currentrights与copyexit不同；每段批准与receipt。**

## 📊 平台与架构选型矩阵

| 路径 | 交付方式 | 目标/权限 | 退出局限 | PoC门禁 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [X1][X2] | Shortcut/live/授权copy | Passthrough/delegated不同 | Pointer/target/cache独立 | Engine/currentrights/rebind | Copy/retained/BI/AI |
| Databricks [X3][X4] | Native/open protocols | Assets/OIDC/connector | Data不是UC/AI完整迁移 | Schema/metrics/grants/clients | Egress/rebuild/history |
| Snowflake [X5][X6] | Direct/listing/fulfillment | ConsumerRBAC/regions | Share不含全部appcopy | Licensedcopy/semantic/AI | Compute/storage/egress |
| Google [X7] | Linkedreadonlydataset | IAM/RLS/egresscontrols | Read不grant离线copy | Ownerpermission/targetscope | Query/copy/retention |
| AWS [X8][X9] | LF/RAM/resource links | Linkgrants vs target | Creation≠存在/权限验证 | Actualprincipal/consumer | Copies/catalog/query/AI |

不是五平台零锁定/最低出口费或完整删除认证榜。Native reference、licensedcopy、metadata/AI应用与retention分别验收。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月：N千产品维护单位；A7600+70N/B19600+30N，300时各28600。迁移old/new/双跑另列，不是vendor费或真实收益。

`A = 7600 + volume × 70; B = 19600 + volume × 30`

| 千产品维护单位N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 75 | 12,850 | 21,850 |
| 300 | 28,600 | 28,600 |
| 600 | 49,600 | 37,600 |

合成退出产品维护交点: **300** thousand product-maintenance units. 300只为维护预算，不是tenant上限、许可资格或nativeprice。

未共享/复制/删除客户数据或迁移identity/AI；合法scope/currentrights/全产品可用/oldcopyexit/P95均需获准客户PoC。


### Migration horizon / 迁移期限

合成假设：一次性迁移 USD 32,000，旧平台月费 USD 12,000，新平台月费 USD 10,000，旧平台重叠运行 2 个月。

迁移加双跑成本 USD **56,000**；稳定月度节省 USD **2,000**；从新平台开始运行起的简单回本期：**28 个月**。24 个月内：旧路径 USD **288,000**，迁移路径 USD **296,000**。无正节省时无正回本期；未包含折现、增长、税费和风险。


## 🛠️ 售前与生产落地 Checklist

- [ ] Ownership/license/purpose/tenant范围
- [ ] Live read与独立copy许可分开
- [ ] Source/target对象/版本/region清单
- [ ] Nativeidentity/engine/asset矩阵核
- [ ] Schema/SQL/metric/RLS/AI重建验证
- [ ] Consumer/BI/Agent/cache/citation负测
- [ ] Singlewriter/route/rollback独立批准
- [ ] Oldshares/exports/backups/hold receipts
- [ ] 不绕egress/保护或自动删source
- [ ] 完整周期价含copy/rebuild/retention/双跑

### 每日能力突破雷达（已核验与未核验分开）

FreshOneLakeidentity/cache/pointer、Databricks12月23open/native、Snowflakeauto-fulfillmentcost、BigQuerylinked/egress与LFRAM/targetgrant已核。[X1–X9] 一个Snowflakeguess404已更正；无12月26/27launch或exitbenchmark。

### Sources / 来源

- **[X1] [OneLake shortcuts](https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcuts)** — Fresh:shortcut pointer/targetindependent,deletepointer doesn'tdeletetarget,butcontentdeletecanreachsourcewithrights;cache/schema/engine/region scope. Notallcopyless/exitproof.; accessed 2026-12-27.
- **[X2] [Shortcut security](https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcut-security)** — Fresh:passthrough/delegatedengine/sourceidentity differ,external/crosstenantdelegation,owneridentitysomeSQL/DirectLakepaths,OneLakeroles/workspace/targetlimits. Notsourceenduserrightsautomaticparity.; accessed 2026-12-27.
- **[X3] [Databricks OpenSharing](https://docs.databricks.com/aws/en/opensharing/)** — FreshDecember23:native/open/selfmanagedprotocols andshares/providers/recipients,read-onlyassettypematrix;revokeprovideraccessnotallconsumerretainedcopies.; accessed 2026-12-27.
- **[X4] [Databricks-to-Open](https://docs.databricks.com/aws/en/opensharing/share-data-open)** — FreshDecember23:open tabularprotocol/OIDC orbearer,eligiblecloudtokens vsURLaccess;recipientconnectors—notcompleteUC/model/metric/AIappmigration.; accessed 2026-12-27.
- **[X5] [Snowflake secure sharing](https://docs.snowflake.com/en/user-guide/data-sharing-intro)** — Fresh:read-onlyshares/consumerRBAC,directshareinregion/listings/readerproviderbillingdifferent;no datareplication fordirectshare notallcrossregion fulfillment.; accessed 2026-12-27.
- **[X6] [Snowflake auto-fulfillment costs](https://docs.snowflake.com/en/collaboration/provider-understand-cost-auto-fulfillment)** — Freshcorrected404guess:secure shareareas/compute/storage/egress andrefreshcosts;optimizedegress notzerooverallbill orallappportability.; accessed 2026-12-27.
- **[X7] [BigQuery sharing](https://docs.cloud.google.com/bigquery/docs/analytics-hub-introduction)** — Freshfullfirstfetch+officialsearch:linkedreadonlydatasets/roles,columnrowpolicies,egresscontrolsrestrictcopy/clone/export/snapshot/CTAS/destinationwrites. Laterfullfetchfailed;notlicensedexitpermission.; accessed 2026-12-27.
- **[X8] [Lake Formation cross-account](https://docs.aws.amazon.com/lake-formation/latest/dg/cross-account-permissions.html)** — Fresh:RAM/org/invitations,LF-TBAC/namedgrants/hybrid,recipientprincipal/accountgrantunion,directrecipientcannotre-share;integratedservicelinks andsource rights separate.; accessed 2026-12-27.
- **[X9] [Lake Formation resource links](https://docs.aws.amazon.com/lake-formation/latest/dg/resource-links-about.html)** — Fresh:linkpermissionsdon'tgranttarget,creationdoesn'tvalidateexistence/grants,delete linknotdelete target/cascadedelete;query/region/servicecontracts separate.; accessed 2026-12-27.
- **[X10] [S3 Object Lock](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html)** — Firstpartyversion/retention/hold protection;pointer/revocation/currentreadnotallretainedversionsremoved. No bypass or deletion performed.; accessed 2026-12-27.

> 面向企业SaaS客户数据产品、DataAI/identity/治理与SRE；公开来源/合成迁移预算，无实际迁出/删除或法律认证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
