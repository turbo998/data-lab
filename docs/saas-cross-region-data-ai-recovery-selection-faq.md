# 多租户SaaS灾备选型 FAQ：跨区数据副本不等于租户隔离、问数与应用恢复

> [English](saas-cross-region-data-ai-recovery-selection-faq.en.md) · [H5](enterprise-data-ai-20261225/saas-cross-region-data-ai-recovery/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261225/saas-cross-region-data-ai-recovery/cards.zh-CN.html)
> SaaS Data+AI跨区恢复参考与合成声明/预算；15分钟仅教学目标，不是平台RPO。未做云恢复、测RTO或执行failover，所有演示都不授权切换。 Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先分HA、备份、区域DR与业务恢复**：交易、数据、metadata、identity、BI/Agent、model/index、routing与writer fencing逐项建scope；复制lag不是完整应用RTO。
- **Fabric OneLake副本与完整Fabric服务不同**：固定regionpair、异步filelevel可能不一致，PowerBI read-only与Lakehouse/API/item重建不同；home region与外部数据另核。[D1–D3]
- **Databricks managed DR有gated/Tier/资源与政策资格**：stableURL不复制全部model/serving/index/secrets；RLS/mask/ABAC为PrivatePreview，不能撤掉租户保护求green RPO。[D4][D5]
- **Snowflake组、BigQuery EnterprisePlus和AWS备份复制不是同一路**：failover权限/对象、pairedbackfill/slots、snapshotrestore分别评审，不把跨云可复制当相同可用性承诺。[D6–D9]
- **先验证secondary current-tenant access与应用恢复，再批准切换**：处理未复制写入、迟到/重放、旧writer、模型/BI/Agent ID与failback；未知保持HOLD，成本不免地域/standby/演练。

## 🎯 客户与架构师 Q&A

### Q1: SaaS老板说“数据已跨区复制，客户问数就不会停”，缺了什么？

HA保护区域内部分故障，backup支持恢复某个历史状态，regionalDR支持切到另一region，业务恢复还包括当前tenant身份/政策、metadata/compute、BI/Agent/model/index、input/output连接与routing。把每个组件的RPO/RTO和已复制/待重建scope写清，核primarywriter是否停止、secondary能否授权正确租户。低lag不等于数据一致、应用已恢复或零数据丢失；RTO从实际演练得出，不能从复制周期换算。

### Q2: Fabric DR是否保证所有OneLake表、Notebook和Data Agent立即可用？

OneLake开启capacityDR后复制到固定Azure配对且支持Fabric的region，file-level异步复制可能缺旧文件而已有新文件，非保证PIT一致。[D1] ZRS不是区域DR。PowerBI BCDR与OneLake开关不同，failover后metadata/BI只读，Lakehouse/Warehouse item不能按正常UI打开但可用OneLake APIs；KQL/外部数据不在同开关scope。[D2] Notebookcode、MLVschedule/history、IDs/reconnect与home-region依赖另有重建要求，不能推定DataAgent/model/index全恢复。[D3] 数据可访问与完整业务可查询是两个验收。

### Q3: Databricks managed DR是不是只勾选就不用关心tenant RLS和AI资源？

它当前gated，AWS路径要求两workspaceEnterprise、MissionCritical、serverless及secondarystorage/network/identity/quotas；stableURL可选，quota不保证容量。[D4][D5] Managedtabledata与externalmetadata不同；secrets、MLmodels/servingendpoints、AIsearchindexes、publishedBI、pipelines等不复制，部分jobs/warehouses/cluster状态暂停/停止。RLS/mask/ABAC为PrivatePreview，相关失败会阻塞RPO；不能移除租户过滤来追green，需获准支持或明确替代/HOLD。外部enginewrites可能不被检测。所有恢复scope与实际tenant策略须验证，初始secondary已有in-scopeassets还有被删除风险，不在本研究执行。

### Q4: Snowflake跨cloud复制是否默认就有完整failover权和全部对象？

Replicationgroup提供只读副本，failovergroup才可promote成read/write，并对其范围对象提供PIT一致性；不是对全部外部应用的一致性。[D6] Database/share复制与accountobject/failovergroup edition要求不同，后者需BusinessCritical+。REPLICATE/FAILOVER权限不复制；inboundshares、temporaryobjects及其他对象有限制。客户需核roles/users/政策函数、连接、BI/model/index与regiongroups，以及failback新写入。跨云复制能力不等于任意地域合法、所有tenant隔离已通过或整条应用RTO有保证。

### Q5: BigQuery和AWS怎样比较备份复制与可切换compute/data？

BigQuery官方搜索验证EnterprisePlus failoverreservation、paired且已backfill的datasets、standbycompute与hard/soft选项；soft需要两region都可用，一reservation最多1000attacheddatasets，不等于1000租户cap。[D7] 本班完整Google文档访问失败，不声称实际权限/region/enforcement已核。AWSprovisioned与serverlesscopy都是备份再restore，不是livequeryfailover；各只有一个destination，source/destinationretention不同。Provisionedcopiedautomated默认7日，Serverlessrecovery1日、snapshot默认无限期/自定义，KMSgrants/IAM和restore须另核。[D8][D9]

### Q6: 如何用演练与TCO避免选了“有副本却无法服务”的便宜方案？

列主/备data、metadata、tenantpolicies、models/index、BI/Agent配置、network/IAM/KMS、writerfencing与failback，核nativeunsupported/PrivatePreview和regioncapacity。合成H5只比较15min目标与lag声明：lag3但metadata/policy/routing/fencing不齐仍HOLD，unknownlag不补0，RTO始终null，不授权failover。真实演练要有授权、恢复步骤、租户正/负访问和数据完整性证据；复制腐坏不解决逻辑错误，backup另路。TCO含secondarystorage/replication/egress、compute/standby/quotas、BI/Agent/model重建、identity、演练与failback；A/B200交点只是维护假设。

## 🧭 架构、决策树与时序

多租户SaaS把数据复制、政策/身份、应用/AI资源与writer/routing恢复分开。备用副本先核scope/一致性和当前tenant访问，经独立批准切换；备份/逻辑纠错与failback另路。

```mermaid
flowchart TD
 A[多租户SaaS区域连续性] --> B[冻结业务RPO/RTO与组件scope]
 B --> C{仅区域内HA够用?}
 C -->|是| H[核zone/data/compute与恢复]
 C -->|否| R[核跨区replica或backuprestore]
 R --> S[Native edition/gated/region/unsupportedscope]
 S --> P{数据一致与tenant/metadata/AI/routing齐?}
 P -->|否| X[HOLD;不撤RLS求green]
 P -->|是| F[核secondarycapacity与旧writerfencing]
 F --> A1[独立批准 演练 切换与failback]
 H --> A1
 A1 --> T[实际RTO/完整性/权限证据与完整TCO]
```

```mermaid
flowchart LR
 B[Business RPO/RTO and tenant scope] --> P[Primary data/metadata/policies]
 P --> S[Native replica or copied backup]
 S --> C[Consistency and current tenant access]
 C --> R[Compute BI Agent model/index recovery]
 R --> F[Writer fencing and routing review]
 F --> A[Separately approved operational recovery]
 A --> K[Failback and new-write reconciliation]
 I[Identity KMS region quota unsupported scope] -.-> C
 I -.-> R
 D[Independent backup/logical-correction process] -.-> P
```

```mermaid
sequenceDiagram
 participant O as SaaS operations owner
 participant P as Primary region
 participant S as Secondary region
 participant R as Recovery reviewer
 participant U as Tenant reader
 P->>S: Native in-scope replication or backup copy
 O->>R: Data/metadata/policy/AI/routing/fencing evidence
 R-->>O: HOLD or separately approved recovery procedure
 O->>S: Authorized recovery/routing under procedure
 U->>S: Current tenant-scoped request
 S-->>U: Verified recovered path or explicit unavailable
 Note over O,U: Lag alone is not RTO or failover authority;failback/new writes need review
```

![SaaS区域恢复：副本→身份/应用→受审切换](enterprise-data-ai-20261225/saas-cross-region-data-ai-recovery/architecture.zh-CN.svg)

**HA、备份、regionreplication与业务恢复不同；数据/metadata/identity/AI/routing/旧writer各有证据与当前权限。**

## 📊 平台与架构选型矩阵

| 平台 | 副本/恢复机制 | 数据与控制scope | Tenant/AI边界 | 资格/演练 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [D1–D3] | OneLake DR与item重建 | Fixedpair/asyncfile；home/外部数据不同 | BIreadonly与model/agent/item恢复另核 | PIT/ID/当前tenant/region支持 | BCDRstorage/ops/重建/演练 |
| Databricks [D4][D5] | GatedmanagedDR+DIY缺项 | Manageddata/externalmetadata/assets不同 | RLS/mask/ABACpreview；model/index/secret缺项 | 两workspace/Tier/addon/capacity；不撤RLS | Replication/serverless/standby/重建/治理 |
| Snowflake [D6] | Replicationgroup vs failovergroup | GroupPIT对象scope；BCaccount/failover | FAILOVER权不复制；app/identity另核 | Edition/regiongroup/对象/tenant/failback | Replica/refresh/compute/license/演练 |
| BigQuery [D7] | EnterprisePluspaireddata/compute | Backfilledattacheddata；hard/soft不同 | Policy/BI/AI完整验收待核 | 1000datasets/reservation非tenantcap | Reservation/replication/standby/app治理 |
| AWS [D8][D9] | Snapshot/recoverypointcopy+restore | One destination；retention按模式不同 | KMS/IAM/app/tenant重建 | Provisioned/serverlessrestore与routing | Copy/egress/storage/restore/演练 |

不是五平台RPO/RTO、法律residency或tenant隔离资格榜。复制范围和可运行应用范围不同，真实恢复必须实际验证。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：N关键SaaS数据产品；自管恢复支持A=5000+150N，整合恢复支持B=23000+60N。仅维护假设，不含完整副本/许可/compute费；另有sealed合成声明。

`A = 5000 + volume × 150; B = 23000 + volume × 60`

| 关键SaaS数据产品N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 40 | 11,000 | 25,400 |
| 200 | 35,000 | 35,000 |
| 400 | 65,000 | 47,000 |

合成恢复维护交点: **200** critical SaaS data products. 200只是维护算术；不是RPO/RTO、法律地域或managedDR资格阈值。

未执行云failover/restore、验证tenant策略或测RTO；15min是合成目标，未知不补0，所有H5情形failover_authorized=false。


## 🛠️ 售前与生产落地 Checklist

- [ ] 分HA/backup/regionDR与业务RPO/RTO
- [ ] data/metadata/identity/AI/BI/routing列scope
- [ ] 确认edition/gated/preview/unsupported对象
- [ ] 不移除RLS/mask/ABAC求green
- [ ] 核PIT/未复制写入与source完整性
- [ ] Secondaryregion/quotas不是capacity保证
- [ ] Currenttenant正负访问/secret生命周期验收
- [ ] Oldwriterfencing与切换独立批准
- [ ] Failback新写入/逻辑backup独立
- [ ] 补replica/standby/license/rebuild/演练报价

### Synthetic recovery declarations / 合成灾备声明

15分钟仅教学目标；输入声明不验证telemetry、native一致性或实际恢复。RTO不补零，所有情形不授权failover。

| Declared case | State | Declared lag within target | Failover authorized | Measured RTO |
| --- | --- | --- | --- | --- |
| Synthetic target15/lag15; all required declarations true | review-ready | true | false | null |
| Synthetic lag16 exceeds target15 | hold | false | false | null |
| Lag3 but missing consistency/metadata/policy/routing/fencing | hold | true | false | null |
| Unknown replica lag remains HOLD | hold | unknown | false | null |

[Sealed declarations/results](enterprise-data-ai-20261225/saas-cross-region-data-ai-recovery/summary.json)

### 每日能力突破雷达（已核验与未核验分开）

本班核到Databricks12月23 managedDR页面的gated/PrivatePreview/AI资源缺项；Genie新asset类型与旧failovergroup需追加scope，不能当全Agent恢复。[D4] Fabric11月24指南强调OneLake/data与home/item恢复；BigQuery现行EnterprisePlus仅搜索核。[D2][D7] 无12月25/26launch或本研究RTO突破。

### Sources / 来源

- **[D1] [OneLake disaster recovery](https://learn.microsoft.com/en-us/fabric/onelake/onelake-disaster-recovery)** — Fetched:capacity DR replicates to fixed Azure paired supported region,asynchronous file-level copies may lack point-in-time consistency and lose data;ZRS/LRS are not regional application DR.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[D2] [Reliability in Fabric](https://learn.microsoft.com/en-us/fabric/security/reliability-fabric)** — Fetched canonical redirect:OneLake toggle differs from PowerBI BCDR,outside-OneLake data/KQL separate;home-region dependencies,read-only metadata/BI and item API limits after failover,extra BCDR billing.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[D3] [Fabric experience-specific recovery](https://learn.microsoft.com/en-us/fabric/security/experience-specific-guidance)** — Fetched:customer item rebuild/reconnect steps;home-region recovery prerequisite,notebook code/MLV schedules/history/IDs need separate recovery. Not full automatic application restart.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[D4] [Databricks managed DR](https://docs.databricks.com/aws/en/admin/managed-disaster-recovery)** — Fetched,updatedDecember23:gated access,optional stable URL;managed data versus external metadata,stopped/paused assets,unsupportedmodels/endpoints/indexes/secrets/publishedBI/pipelines;RLS/masks/ABAC Private Preview and failures block RPO. External-engine writes can be missed.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[D5] [Databricks managed DR setup](https://docs.databricks.com/aws/en/admin/managed-disaster-recovery/set-up-managed-dr)** — Fetched:AWS Enterprise and MissionCritical on both workspaces,serverless/gated access;same-cloud two workspaces/metastores,secondary storage/network/identity/quotas required;quota isn't capacity. Initial in-scope secondary assets can be deleted by replication;no operations run here.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[D6] [Snowflake replication and failover](https://docs.snowflake.com/en/user-guide/account-replication-intro)** — Fetched:replication/read-only versus failover-group promotion;group point-in-time object consistency,edition matrixBusinessCritical for account objects/failover;REPLICATE/FAILOVER privileges not replicated;inboundshares/temporaryobjects and other exclusions.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[D7] [BigQuery managed DR](https://docs.cloud.google.com/bigquery/docs/managed-disaster-recovery)** — Current official search verified:EnterprisePlus reservation,backfilled paired datasets/compute,hard/soft failover,soft needs both regions;max1000 attached datasets per failover reservation. Direct fetch failed;full policy/region/run behavior not tested.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[D8] [Redshift provisioned cross-region snapshot copy](https://docs.aws.amazon.com/redshift/latest/mgmt/cross-region-snapshot-copy.html)** — Fetched:one destination,restore creates cluster,automated copied snapshot default7days separate from source;transfer starts on enable;destination KMS grant needed for customer-key copies.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[D9] [Redshift Serverless backup copy](https://docs.aws.amazon.com/redshift/latest/mgmt/serverless-backup-copy.md)** — Fetched:namespace snapshots/recoverypoints copied to one destination;recoverypoint retention1day,snapshot defaultindefinite/custom1–3653days;KMS/IAM andrestore separate. Not active query failover.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> 面向SaaS业务、Data/AI、identity、SRE与合规负责人；公开参考/合成声明，不给出tenant访问、地域资格或切换批准。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
