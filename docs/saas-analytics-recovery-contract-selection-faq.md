# SaaS 分析业务恢复 FAQ：可读数据、可运行工作负载、当前权限与客户 SLA 分层

> [English](saas-analytics-recovery-contract-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/saas-analytics-recovery-contract/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/saas-analytics-recovery-contract/cards.zh-CN.html)
> 多租户 BI/DataAgent 业务连续性与合成支持预算；没有真实灾难、backup/replication/failover/restore/客户数据或RPO/RTO/性能实测，不执行云恢复动作。 Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先定义业务RPO/RTO与依赖清单**：data、metadata/code、jobs/model/semantic/BI、identity/network/keys与客户可用入口不同，snapshot存在不是完整恢复。
- **HA、跨regionDR与corruption恢复不同**：AZ冗余不覆盖全部region outage，replication也可能复制错误，需要独立point recovery/审计。[A1–A9]
- **五平台的managed/DIY、readonly与compute-ready不同**：Fabricworkload/homeRegion、DBXgatedscope、SFgroups/refresh、BQreservation、AWSrestore/tuning各核。
- **当前permissions与业务语义要重新验**：恢复旧schema/policy/owner/cache/Geniecontext可能影响读权/metric，恢复进程不自动批准全部新reader。
- **先封存演练证据再谈SLA与全价**：原生/vendor目标不等本研究customerRTO/RPO，未知backup/版本/权限HOLD，只有合成预算算术已执行。

## 🎯 客户与架构师 Q&A

### Q1: SaaS嵌入式BI/Agent灾备，客户真正需要恢复什么？

按业务确定允许丢失窗口RPO与恢复业务流程时间RTO，不只恢复table或URL。列OLTP/source/CDC positions、bronze/silver/gold/metadata/schema、code/jobs/model/features/semantic/BI/Agent配置、currentidentity/roles/network/keys/secretrefs、consumerURL/cache/exports/审计及authority。分别验data可读、queries/refresh/AI可运行、tenant隔离与canonicalmetric、当前sourcefreshness、业务入口可用。HA/regionDR、wrongdata回滚与source逻辑修复不同；restore成功/replicagreen不证明全SaaS SLA。未验证别切到宽角色或旧facts假装已恢复。

### Q2: Fabric的data failover与完整workload恢复有哪些边界？

AZ与regionalDR、OneLake开关/PowerBIreadonly、homeRegion/MultiGeo/pairedRegion以及外部data不同，replication/billing按实际scope。[A1] Workloadguide受homeRegion可用与pairedregion条件影响：新capacity/workspace/items、data/code/references、MLV定义/refreshschedule/历史、BI/semanticrefs等需要恢复，不只是copydata。[A2] Endpoint/AI/source同region限制、CMK/keyvault/OAP/network/currentreader与tenantpolicy另验。文档数据access/read-only不是所有jobs/create/write自动复原，也不是本研究RTO；要有客户演练、审批和可追踪receipt。

### Q3: DatabricksmanagedDR怎样避免从“managed”推断所有元数据/权限/外部data已复制？

ManagedDR推荐用于符合scope的crossregion，DIY用于unsupported/activeactive/crosscloud等需要；corrupteddata可同步到副本，DR不代独立恢复。[A3] 当前managedgated需acceptedaccess，按selected categories复制managedDelta/data/UCmetadata与workspaceassets；secondarycloudstorage仍需客户准备，externaldata通常metadataonly，RLS/masks/ABAC等有PrivatePreview。[A4] StableURL/assetID不代job/run、warehouses/clusters状态、publisheddashboards/Geniepromptmatching与ownership错误处理。恢复后currentroles、sourceconnections、code/policies/labels/metric与customerSLA逐项核，不默认所有users/所有assets。

### Q4: Snowflake与BigQuery的failover如何区分一致data和业务入口？

SF需primary/secondaryfailovergroups/replication/refresh，promotion会切primarywrite/secondaryreadonly；in-progressrefresh可阻挡或partialcancel产生不一致，connections、targets后续resume、scope/edition/身份另核。[A5] BQmanagedDR是datasetreplication+failoverreservation，EnterprisePluswrite/soft-hard、secondaryquotas/assignment/location/initialbackfill/turbo条件不同。[A6] 当前Google仅官方indexed字段，无实际failover或fullbody验证。不把vendorreplication目标等customerRPO/RTO，source/pipelines/BI/Agent/currentrights与tenantapp入口不自动全部恢复。

### Q5: AWSsnapshot、恢复可查询和Flinkstate怎样避免半恢复被当green？

Redshiftserverlessrecoverypoints/snapshots、namespace/cluster/retention与features有特定scope，source/logs/BI/keys/roles仍需客户plan。[A7] Restore可分dataavailable与backgroundtuning，能query不等P95/完整app已达标；当前仅officialindexed字段，无native实验。[A8] FlinkenhancedstateSnapshot与rawsourcehistory不同，mode/同accountregion/keys/retention/权限/恢复路径独立，不从statebackup存在推断crossregiondataRPO。[A9] 为tenant读权/metric/sourcefreshness与运行依赖做完整验收，未知/缺项HOLD，不自动启动资金/库存/工作单副作用。

### Q6: 演练与TCO的最小证据是什么？

同获准业务cases封存起止/角色/sourceversions/backup创建与restore结果、replication/metadata/keys/network/permissions、query/refresh/AI/BI/Agent、canonicalmetric/tenantnegative、lag/缺源、partialfailure/corruption/rollback与consumer验证。RPO/RTO不是配置值，P95/数据质量/隔离/price/SLA需实际记录；本研究未演练。合成A13500+25N/B23500+5N在N500千recovery支持单元各26000，非native备份费/可用性ROI。全价含secondarycompute/data/replication/egress/backupretention、control/identity/监控/演练/人力与双跑，报价unknown不排名。

## 🧭 架构、决策树与时序

BusinessRPO/RTO→data/code/identity依赖备份→supportedrecovery→currentrights/canonicalqueries/workload/consumer验收→approvedcutover；配置/SLA不同。

```mermaid
flowchart TD
 A[SaaSrecovery] --> B[BusinessRPO/RTO/dependencies]
 B --> H{HA足够或需regionDR?}
 H -->|HA| Z[AZ/source依赖方案]
 H -->|DR| R[Managedscope或DIY/replica]
 Z --> D[Data/code/keys/identity/version]
 R --> D
 D --> V{Restore/workload/tenant/consumer已验?}
 V -->|否| F[HOLD;不green推断]
 V -->|是| C[Approvedcutover/SLAevidence]
```

```mermaid
flowchart LR
 S[Primarysources/workloads] --> B[Approvedbackup/replica]
 C[Code/model/policies/keys] --> B
 B --> R[Supportedrecoverytarget]
 I[Currentidentity/network] -.-> R
 R --> Q[Canonicalqueries/BI/Agent]
 Q --> V[Tenant/consumer/SLAvalidation]
 V --> A[Approvedcutover]
 F[Corruption/pointrecovery] -.-> R
```

```mermaid
sequenceDiagram
 participant O as Owner
 participant B as Backupreplica
 participant R as Recovery
 participant C as Consumer
 O->>B: Approvedscope/version
 B->>R: Supportedrestore/data
 R->>C: Runtime/rights/queries
 C-->>O: Canonicalfacts/negative/SLAevidence
 O-->>R: Approvedcutover/HOLD
 Note over O,C: Backupexistsnotbusinessrecovered
```

![SaaS恢复：data、workload、identity与业务入口](enterprise-data-ai-20261226/saas-analytics-recovery-contract/architecture.zh-CN.svg)

**HA/regionDR、backup/snapshot、data可读、workload运行、currentidentity与customerRPO/RTO不同。**

## 📊 平台与架构选型矩阵

| 组合 | 恢复scope | Runtime/身份 | 限制/运维 | PoC门禁 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [A1][A2] | OneLake/PowerBI/workload | Readonly/recreate/dependencies | HomeRegion/paired/外部data | Code/refs/roles/consumer | BCDR/storage/compute |
| Databricks [A3][A4] | Gatedselecteddata/assets | Paused/stopped/PrivatePreview | Externalmeta/storage/owner | Genie/policy/source | Replica/compute/egress |
| Snowflake [A5] | Groups/accounts/connections | Primary/readonly/refresh | Partial/inprogress/targets | Consistency/roles/app | Replica/query/egress |
| Google [A6] | Dataset/reservation | EnterprisePlus/secondaryquota | Backfill/soft-hard/locations | Source/consumer/rights | Slots/replica/egress |
| AWS [A7–A9] | Snapshot/namespace/state | Available/tuning/keys | Retention/region/source | Runtime/roles/P95 | Backup/restore/compute |

不是同RTO/RPO保证或HA等级榜；providerfeatures与fullSaaS customerSLA分别验。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月：N千recovery支持单元；A13500+25N/B23500+5N，500时各26000。非nativeprice/SLA/ROI。

`A = 13500 + volume × 25; B = 23500 + volume × 5`

| 千recovery支持单元N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 16,000 | 24,000 |
| 500 | 26,000 | 26,000 |
| 1,000 | 38,500 | 28,500 |

合成恢复运行支持交点: **500** thousand recovery-support units. 500不证明RPO/RTO、备份完整、nativeprice或可用性。

未做backup/replication/restore/failover/真实客户与nativeRPO/RTO/quality/P95验证；只读合同与synthetic预算。


## 🛠️ 售前与生产落地 Checklist

- [ ] BusinessRPO/RTO/关键流程
- [ ] Source/data/code/model/BI/Agent依赖
- [ ] Identity/keys/network/owner
- [ ] HA/DR/corruption分开
- [ ] Managedgates/items/region/DIY
- [ ] Backup/replica/版本/retention
- [ ] Runtime/query/refresh/policy恢复
- [ ] Tenantnegative/canonical/consumer
- [ ] Partialfailure/rollback/审批receipt
- [ ] 全quote/secondary/演练/双跑

### 每日能力突破雷达（已核验与未核验分开）

FreshFabric11月24homeRegion/workload、DBX12月23gatedmanagedscope/Genie/PrivatePreviewpolicies、SFgroups与BQindexed/AWSsnapshotcontract。[A1–A9] 不把vendor恢复目标当客户实测或当天launch。

### Sources / 来源

- **[A1] [Fabric reliability](https://learn.microsoft.com/en-us/fabric/security/reliability-fabric)** — FreshNovember24AZvsregionalDR/OneLakeopt-in/PowerBIreadonly/homeRegion/MultiGeo/externaldata/billing;notalljobs/wholeSaaS RTO.; accessed 2026-12-27.
- **[A2] [Fabric workload recovery](https://learn.microsoft.com/en-us/fabric/security/experience-specific-guidance)** — FreshNovember24homeRegionconditional/recreatecapacityworkspace/items/data/code/MLV schedules/history/keys/OAP/BI refs;dataaccessnotcompleteworkloadrestore.; accessed 2026-12-27.
- **[A3] [Databricks DR](https://docs.databricks.com/aws/en/admin/disaster-recovery)** — FreshDecember23HA-vDR/managedrecommended/DIYscope/sourceBI/ingest/schedulers/corruptionreplicates/RPO-RTOdefinitions;notvendorappSLA.; accessed 2026-12-27.
- **[A4] [Databricks managed DR](https://docs.databricks.com/aws/en/admin/managed-disaster-recovery)** — FreshDecember23gated/secondarycloudstorage/selectedmanageddata/metadata/externalmetaonly/PrivatePreviewpolicies/stableURL/pausedassets/Geniepromptrefresh/ownererrors;notallassetsautomatic.; accessed 2026-12-27.
- **[A5] [Snowflake failover](https://docs.snowflake.com/en/user-guide/account-replication-failover-failback)** — Freshprimarysecondary/groups/refresh prerequisites/readonlyswitch/inprogressblocks/partialcancelinconsistent/connections/resumetargets;notwholeSaaS readiness.; accessed 2026-12-27.
- **[A6] [BigQuery managed DR](https://docs.cloud.google.com/bigquery/docs/managed-disaster-recovery)** — Officialindexedfreshreplicas/failoverreservations/EnterprisePluswrite/soft-hard/secondaryquotas/assignmentconflicts/backfill/turbo conditions;fullTLSunavailable/nocustomerRPOverified.; accessed 2026-12-27.
- **[A7] [Redshift recovery points](https://docs.aws.amazon.com/redshift/latest/mgmt/serverless-snapshots-recovery-points.html)** — Officialindexedfreshsnapshots/recoverypoints/retention/restoretypes/tablefeatures;notallsource/BI/IAMrecovery.; accessed 2026-12-27.
- **[A8] [Redshift restore](https://docs.aws.amazon.com/redshift/latest/mgmt/serverless-snapshot-restore.html)** — Officialindexedfreshavailablethenbackgroundtuning/namespacevscluster/oneatime;fullbodypending/nativeappperformance unmeasured.; accessed 2026-12-27.
- **[A9] [Managed Flink snapshots](https://docs.aws.amazon.com/managed-flink/latest/java/snapshots-how-it-works.html)** — Freshindependentenhancedstate/mode/regionaccount/keys/retention/notrawhistory/crossregion;recoverstate not sourcecompleteness.; accessed 2026-12-27.

> SaaS Data/平台/BI/AI/identity/BCDR/业务owner共同评审；无实际DR操作、客户数据或SLA认证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
