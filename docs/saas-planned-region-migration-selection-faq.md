# SaaS计划性区域迁移选型 FAQ：搬数据不等搬整个租户，月费降4000也可能12个月多花12000

> [English](saas-planned-region-migration-selection-faq.en.md) · [H5](enterprise-data-ai-20261225/saas-planned-region-migration/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261225/saas-planned-region-migration/cards.zh-CN.html)
> 全球SaaS客户合同驱动的Data+AI区域迁移参考/合成预算，不执行cloud/data/identity迁移，不认证数据驻留、法律资格、零停机或整链RTO。 Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **客户目标先分清**：计划性区域交付、仅remotequery、多区域服务与故障DR不同；成本更低不替代获准数据/身份/服务范围。
- **FabricMultiGeo不是wholetenantmove**：storage/compute与homepermissions/credentials/reportmetadata不同；non-PBIitems不能直接跨区move，大模型/Agent也各核。[M1–M3]
- **Databricks/Snowflake/BigQuery/AWS按原生target重建**：regionalmetastore/account/dataset/bucket不同，不把改一个region参数当全部Data+AI迁移。[M4–M10]
- **复制、权限、语义与应用接线逐项验收**：raw/gold/models/index/Agent/chat/cache/log/export/backup、CMK/currenttenant与writerfence独立；不绕过retention/hold。
- **合成区域迁移**：旧18000/月、新14000、一次24000、旧重叠2月，过渡60000；简单回本15月，12月228000对216000，多12000，不是厂商收益。

## 🎯 客户与架构师 Q&A

### Q1: SaaS客户要求迁到指定区域，是否先选最便宜平台或开regionalreplica？

先确定合同数据类型/purpose、租户/用户、允许运算/存储/传输地点、metadata/prompts/answers/logs/cache/export/backup/运营访问与例外，交合格客户/隐私/法务review。计划性区域主路径与DR/远程查询不同：只读replica不等写主库/应用已迁，regionlabel不等法律资格。若客户只需就近read且允许源保留，先核现有nativequery/replica；若必须新区域服务，设计获准target与迁移，允许更高成本但必须给完整证据。

### Q2: 把Fabricworkspace换到新区域capacity，是否所有Lakehouse/BI/Agent都过去？

不是。MultiGeocompute/storage在所选region，但部分permissions、semanticcredentials、report/dashboard及扫描metadata留home，transit/cache/DR副本另有范围；源数据可在迁移后保留up to30days，这不是客户legaldeadline。[M1] 当前non-PBIFabricitems的workspace不能直接跨regionmove，largeformatsemanticmodels也不能按普通move处理。不要靠删除受保护/生产items求green：设计获准新regionalworkspace、具体item部署/受控data迁移、roles/binding/gateway/BI验收。FabricAgent与sourcecapacity异区不能查询，AIprocessing/storing及non-Fabricconsumer边界另审，不自动打开crossgeo开关。[M2][M3]

### Q3: Databricks与Snowflake的新regionaltarget有哪些独立验收？

DatabricksUC需regionalmetastore，workspace附在该region，managedstorage/IAM/trust与catalog/schema权限分别核；AWS文档不证明所有cloud或Genie/index/modelapp对象自动搬。[M4] Snowflake每account单region、多区需各account；replicationgroupreadonly与failoverpromotion/readwrite不同，accountobjects/failover/search还有edition/regiongroup限制。[M5][M6] 客户singlewriter/currenttenant、roles/CMK/network/secrets、semantic/AIobjects、consumerrouting/oldcache均单测。Database复制green不证明用户、token、外部集成、备份或AI应用完整可用。

### Q4: BigQuery改location、S3改Region能完成迁移吗？

BigQuerydatasetlocation不是直接可改参数，可按支持路径replication/promote、DTSdatasetcopy或recreate；copy的region/CMEK/Omni/append-replace限制不同，不能套一个tablecopy规则给所有migration。[M7][M8] 本轮Googlefullpage有transport失败，仅官方search证据，客户nativePoC待核。S3generalpurposebucketname/Region创建后不可改，newregionalbucket/copypolicy独立。Live复制newupdated，不包括设置前oldobjects，Batch另走；objectRTC不是全数据/metadata/Glue/AI/应用切换RTO。[M9][M10] 不执行真实迁移或解保护。

### Q5: 如何防止新区域ready但tenant/metrics/Agent错，或旧区域残留被误报已退出？

保存获准source/target对象和版本清单、完整性/CDC高水位、normalizedbusinessmetrics、currenttenant/deniedrole负测、model/citation/key/schema、network/CMK/gateway/Agentbinding/cache/chat/log/export与receipts。Copy/backfill/canary、批准singlewriter/routefence、rollback和oldsourceexit分开。原生受支持复制/配置snapshot不冻结currentroles/data或所有外部copies；retention/holds/锁定和法律保留不能为“exitgreen”绕过。[M11] Unknown/partial/残留HOLD，原生异步与客户cutover性能都需真PoC，无zero-downtime承诺。

### Q6: TCO为什么新月费更低仍应留预算，架构师怎样做决定？

合成old18000、新14000、迁移24000、旧重叠2月：过渡24000+36000=60000，月差4000，简单回本15月。12月old216000，new168000+60000=228000，多12000。是固定无增长/税/FX/折现的教学预算，不是厂商比价。真实报价含transfer/temporaries/replicas/retainedsources、compute/AI/BI/ingest/network、rebuild/identity/CMK/index/审计/支持，nativeCU/DBU/credits/slots/RPU不等价。合同区域硬门禁先过，完整scope失败不选便宜路线；220百租户只是合成维护交点。

## 🧭 架构、决策树与时序

获准region/数据与controlplane清单→native新regionaltarget→data/backfill/currentidentity/semantic/index/AI验证→受审singlewriter/routecutover→旧copies/retentionexit。不是DR/参数改名。

```mermaid
flowchart TD
 A[SaaS区域合同需求] --> S[数据metadataAI日志副本/身份scope]
 S --> R{仅获准remote/read?}
 R -->|是| Q[现有nativequery/replica;不叫全迁]
 R -->|否| T[获准newregionaltarget/featurematrix]
 T --> D[Data/CDC/backfill与identity/semantic/AI]
 D --> V{完整性/currenttenant/consumer通过?}
 V -->|否| H[HOLD;不改权限或开跨区求green]
 V -->|是| C[获准singlewriter/route/canary]
 C --> E[Oldcopies/retention/hold退出证据]
 E --> P[合同门禁优先;完整周期TCO]
 Q --> P
```

```mermaid
flowchart LR
 S[Approvedsource/version] --> B[Nativecopy/backfill/CDC]
 B --> T[Regionaltarget/gold]
 T --> A[BI/semantic/index/Agent]
 A --> C[Approvedcanary/route]
 I[Currenttenant/CMK/metadata] -.-> T
 I -.-> A
 W[Singlewriter/fence/rollback] -.-> C
 O[Oldhistory/cache/chat/export/hold] --> R[Separateexitreceipts]
 C --> R
 R --> N[No automaticmove/deletion/residencycertification]
```

```mermaid
sequenceDiagram
 participant U as Customerreviewer
 participant S as Sourceowner
 participant T as Targetowner
 participant A as Appowner
 U->>T: Approvedregional/object scope
 S-->>T: Supportedcopy/backfill receipts
 T-->>U: Currenttenant/data/metadata checks
 A-->>U: BI/Agent/index/consumer/canonicaltests
 U-->>A: Separately approvedsinglewriter/cutover
 S-->>U: Oldcopies/holds/exit orHOLD
 Note over U,A: Copygreen isnot wholetenant/residency/RTO
```

![计划性区域迁移：目标、对象、应用与退出分开](enterprise-data-ai-20261225/saas-planned-region-migration/architecture.zh-CN.svg)

**Planfulregionalcutover、remotequery和DR不是同合同；data/controlplane/AI/copies分别批准与验收。**

## 📊 平台与架构选型矩阵

| 平台target | Native范围 | Data/controlplane | AI/权限 | PoC/退出 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [M1–M3] | Newcapacity/items；nonPBI/largeformat限制 | Storage与homepermissions/metadata不同 | Agent/source同区；crossgeo/consumer另审 | Binding/gateway/caches/oldcopies | 双容量/rebuild/AI/retainedsource |
| Databricks [M4] | Regionalworkspace/metastore | Storage/IAM/trust/UC各核 | Genie/model/index/currenttenant独立 | Backfill/canary/oldhistory | Transfer/重建/identity/治理 |
| Snowflake [M5][M6] | Eachregionaccount/group/edition | Data vsaccountobject/promotion | Search/roles/integrations不同 | Allowedtarget/singlewriter/oldcopy | Replicas/editions/AI/network |
| BigQuery [M7][M8] | Location不是直接改；DTS/replica | Region/CMEK/copyreplace不同 | Semantic/AI/log/cache另核 | Fullnative/region/receipts待PoC | Copy/retention/slots/query/AI |
| AWS [M9][M10] | Newbucket；Live vsBatch | Objects vscatalog/IAM/CMK | Query/Agent/cache/identity另核 | Existingobjects/versions/exit | Transfer/versions/重建/AI |

五平台区域机制不是合法驻留、全应用migration/RTO或最低价格排名。Migration与DR分别按版本/模式核。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：N百租户迁移维护组；定制regional协同A=8800+110N，整合regional支持B=22000+50N。不是cloudregion/法律/性能价格。

`A = 8800 + volume × 110; B = 22000 + volume × 50`

| 百租户维护组N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 40 | 13,200 | 24,000 |
| 220 | 33,000 | 33,000 |
| 400 | 52,800 | 42,000 |

合成区域维护交点: **220** hundred-tenant maintenance groups. 220只是维护算术，不是region客户数上限、驻留资格或真报价阈值。

未执行真实region/data/identity/AI迁移或cutover；native部署/完整性/P95/法律scope/sourceexit均待获准客户PoC。


### Migration horizon / 迁移期限

合成假设：一次性迁移 USD 24,000，旧平台月费 USD 18,000，新平台月费 USD 14,000，旧平台重叠运行 2 个月。

迁移加双跑成本 USD **60,000**；稳定月度节省 USD **4,000**；从新平台开始运行起的简单回本期：**15 个月**。12 个月内：旧路径 USD **216,000**，迁移路径 USD **228,000**。无正节省时无正回本期；未包含折现、增长、税费和风险。


## 🛠️ 售前与生产落地 Checklist

- [ ] 冻结客户region/purpose/object/AI/metadata范围
- [ ] 区分计划迁移/remotequery/DR
- [ ] 按nativefeature/edition建regionaltarget
- [ ] Fabrichome/nonPBI/largeformat/Agent同区核
- [ ] RegionalUC/account/dataset/bucket与CMK核
- [ ] Data/CDC/semantic/currenttenant/citation负测
- [ ] Consumerbinding/cache/chat/log/export逐项核
- [ ] Singlewriter/cutover/rollback独立批准
- [ ] Oldcopy/history/hold/残留receipt；不绕保护
- [ ] 补transfer/rebuild/double-run/fullhorizon价

### 每日能力突破雷达（已核验与未核验分开）

FabricMultiGeo11月30页面保留home metadata/nonPBI跨区限制，DataAgent12月11异区容量不能query；Databricks12月23regionalUC与S3Live/Batch当前核。[M1–M4][M9][M10] Googleofficialsearch不代fullpage/PoC，无12月25/26launch或驻留突破。

### Sources / 来源

- **[M1] [Fabric Multi-Geo](https://learn.microsoft.com/en-us/fabric/admin/service-admin-premium-multi-geo)** — Fetched November30:regionalcompute/storage vs homemetadata,oldsourceup to30days,transit/caches/replicas;non-PBIFabricitems blockcrossregionworkspace moves andlargeformatmodels cannotmove normally. Thisisnotwholetenant/residency certification.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M2] [Fabric Data Agent regional constraints](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Fetched December11:Agent andsource workspacecapacity in differentregions can'texecute;read-only andEnglish,history resetpossible. Region-dependentdata/BI/Agent migration tested separately,notactual migration here.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M3] [Fabric Data Agent AI boundaries](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-tenant-settings)** — Fetched November30:crossgeoAIprocessing/storing requirements outsideEUdataBoundary/US,andnon-Fabricservices maystore/processresponse outsideFabric;notautomaticpermission to enable orcertified customerresidency.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M4] [Regional Unity Catalog metastores](https://docs.databricks.com/aws/en/data-governance/unity-catalog/create-metastore)** — Fetched December23:metastoreeachregion,workspace attachedinregion,managedstorage/rootpermissions/IAM optionalrequirements;AWSscope,no allcloud/Genie/appobjects migration guarantee.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M5] [Snowflake regions](https://docs.snowflake.com/en/user-guide/intro-regions)** — Fetched:eachaccountsingle region,multiregion needsaccount eachdesiredregion;product/edition/cloud/currentfeature restrictions stillapply.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M6] [Snowflake replication/failover scope](https://docs.snowflake.com/en/user-guide/account-replication-intro)** — Fetched:allowedtargetaccounts/sameorg/regiongroups,replicationreadonly vsfailoverpromotion,BC foraccountobjects/failover/searchreplication,notallAIdata/controlplane orcustomerfence automatically.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M7] [BigQuery dataset location](https://docs.cloud.google.com/bigquery/docs/datasets-intro)** — Official search December3:locationnotdirectlymutable,replication/promote/datasetcopy/recreationalternatives. Fullpage transportfailed,no customerdeployment verified.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M8] [BigQuery dataset copy scope](https://docs.cloud.google.com/bigquery/docs/managing-datasets)** — Official search:crossregiondatasetcopy usesDTS;region/CMEK/Omni/copylimitations,updateddestinationreplacement notappend. Fullpage transportunverified,notallmetadata/IAM/AI copied.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M9] [S3 bucket Region](https://docs.aws.amazon.com/AmazonS3/latest/userguide/bucketnamingrules.html)** — Fetched:generalpurposebucketname/Regioncannotchange aftercreation. New regionaltargets/object/migration policies separate;notallAWSresource relocation.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M10] [S3 live vs Batch replication](https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication.html)** — Fetched:liveasyncreplicatesnewupdated,notpreexistingobjects;Batchreplicationforoldones;objectscope/requirements/metadata separate. RTCnewobjectSLA isn'tfullappmigration/RTO.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M11] [Immutable object protections](https://learn.microsoft.com/en-us/azure/storage/blobs/immutable-storage-overview)** — Fetched:lockedretention/hold/version remainsprotected,notcurrentread/residencycertificate;no bypass/protection removal toclaimsourceexit.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> 面向全球SaaS、DataAI、identity/privacy/legal与SRE区域交付评审；publicsource/synthetic，无真实迁移/驻留认证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
