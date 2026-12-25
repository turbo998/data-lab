# SaaS regional migration FAQ: data is not the whole tenant, and lower monthly cost can add12000 over12 months

> [中文](saas-planned-region-migration-selection-faq.md) · [H5](enterprise-data-ai-20261225/saas-planned-region-migration/workbench.en.html) · [7-Card](enterprise-data-ai-20261225/saas-planned-region-migration/cards.en.html)
> Contract-driven planned Data+AI migration/synthetic budget.No cloud/data/identity moves, residency/legal/zero-downtime/fullRTO certified. Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Separate planned delivery, remote reads, multiregion andDR**: cheaperdoesn't replace approveddata/identity/service scope.
- **Fabric MultiGeo isn't wholetenant movement**: storage/compute andhome metadata differ;nonPBI/largeformat/Agent constraints independent. [M1–M3]
- **Use native regionaltargets**: metastores/accounts/datasets/buckets differ, not one regionparameter movingallData+AI. [M4–M10]
- **Qualify data, rights, semantics andapps**: indexes/chats/logs/caches/backups, CMK/current tenant/fencing need receipts.Keep holds.
- **Synthetic migration**: old18000/new14000, migration24000, two-montholdoverlap;transition60000, payback15 months;12-month228000 versus216000,12000 higher.

## 🎯 Customer and architect Q&A

### Q1: Should regional contracts start with the cheapest platform/replica?

Define approvedobjects/purpose/tenants, compute/storage/transit, metadata/prompts/results/log/cache/export/backups andoperations/exceptions with qualified review.Plannedprimary delivery isn't DR/remotequery.Readonlyreplicas andregionlabels aren't fullapp/legal readiness.If permitted remotereads suffice, qualify existingnativepaths.Ifregionalservice ismandatory, build approvedtargets evenathighercost, with full evidence.

### Q2: Does changing Fabric capacity region move Lakehouse/BI/Agent?

No.MultiGeocompute/storage differs fromhome permissions/credentials/report/scannedmetadata;transit/cache/replicas andolddata retentionup to30 days are separate, not customerlegaldeadlines. [M1] NonPBIitems blockcrossregionworkspace moves andlargeformatmodels needdifferentdeployment.Don't deleteprotected/productionitems forgreen.Buildapprovedregionalitems/data/roles/bindings/gateway/BI.FabricAgent can'tquerysourcecapacity indifferentregion;AIcrossgeo/non-Fabricconsumer boundaries needseparate approval, notautomatic switches. [M2][M3]

### Q3: What must Databricks/Snowflake regionaltargets qualify?

UCmetastores/workspaces are regional, storage/IAM/trust/catalogrights differ;AWSdocs don'tpromise everycloud/Genie/index/modelapp move. [M4] Snowflakeaccounts are regional;readonlyreplication andpromotion/writegroups differ withedition/regiongroup restrictions. [M5][M6] Test current tenant, CMK/network/secrets, roles/semantic/AI/consumer/cache/singlewriter independently.Databasegreen isn't everyuser/token/integration/backup/app.

### Q4: Can BigQuery/S3 simply change location?

BigQuery datasetlocation isn't directly mutable;qualify replication/promotion, DTSdatasetcopy orrecreation withregion/CMEK/Omni/replace limits. [M7][M8] Googlefullpage transportfailed;officialsearch isn't customerPoC.S3generalpurposebucketname/Region can'tchange;newtargets/copypolicies needed.Livecopies newupdated, notexistingobjects;Batch differs.ObjectRTC isn't allmetadata/Glue/AI/appRTO. [M9][M10] No realmoves/protection removal.

### Q5: How prevent wrongtenants/Agents andfalse source-exit claims?

Inventory source/targetversions/completeness/highwaters, businessmetrics, current tenant/deniedrole/citations/schema, CMK/network/gateway/AI/cache/chat/log/export/receipts.Separatecopy/canary, singlewriter/routefence, rollback andexit.Nativecopies/configsnapshots don'tfreeze roles/data/externalcopies.Keep history/holds/locks. [M11] Partial/unknown/residualscope HOLDs.Realnativeandappcutover performance needsapprovedPoCs, not zero-downtime.

### Q6: Why budget overlap when monthly cost falls?

Synthetic old18000, new14000, migration24000, two oldoverlapmonths:transition60000, monthlydelta4000, payback15 months.12-monthold216000, new168000+60000=228000,12000 more.Fixedteachinginputs, not growth/tax/FX/discounting/vendorbenefits. Quote transfers/temporaries/replicas/oldcopies, compute/AI/BI/ingest/network, rebuild/CMK/identity/index/audits/support.Nativebillingunits aren'tequivalentcompute.Contracts first;failedscopeoverrides cheappricing.220maintenancegroups is onlysynthetic.

## 🧭 Architecture, decision tree and sequence

Approvedregional/object/controlplane scope→native targets→data/identity/semantic/index/AI tests→approvedwriter/routecutover→oldcopy/holdexit.NotDR/parameter renaming.

```mermaid
flowchart TD
 A[SaaSregional contract] --> S[Data/metadata/AI/log/copy/identity scope]
 S --> R{Only approvedremote/read?}
 R -->|Yes| Q[Nativequery/replica notfullmove]
 R -->|No| T[Newregionaltargets/features]
 T --> D[Data/CDC/identity/semantic/AI]
 D --> V{Scope/currenttenant/apps passed?}
 V -->|No| H[HOLD;keep protections]
 V -->|Yes| C[Approvedwriter/routes/canary]
 C --> E[Oldcopies/holds/exitreceipts]
 E --> P[Contracts first/fullTCO]
 Q --> P
```

```mermaid
flowchart LR
 S[Approvedsource/version] --> B[Nativecopy/backfill]
 B --> T[Regionalgold]
 T --> A[BI/index/Agent]
 A --> C[Approvedcanary/route]
 I[Currenttenant/CMK/metadata] -.-> T
 I -.-> A
 W[Writerfence/rollback] -.-> C
 O[Oldhistory/cache/chat/export/hold] --> R[Separateexitreceipts]
 C --> R
 R --> N[No automaticmove/erase/certification]
```

```mermaid
sequenceDiagram
 participant U as Customerreviewer
 participant S as Sourceowner
 participant T as Targetowner
 participant A as Appowner
 U->>T: Approvedscope
 S-->>T: Nativecopy/backfill receipts
 T-->>U: Data/currenttenant/metadata tests
 A-->>U: BI/AI/index/consumertests
 U-->>A: Separatewriter/cutover approval
 S-->>U: Oldcopies/holds/exit orHOLD
 Note over U,A: Copygreen isn't wholetenant/residency/RTO
```

![Planned regions: targets,objects,apps andexit differ](enterprise-data-ai-20261225/saas-planned-region-migration/architecture.en.svg)

**Plannedcutover, remotequery andDR differ.Data/controlplane/AI/copies need separateapproved evidence.**

## 📊 Platform and architecture decision matrix

| Target | Native | Data/controlplane | AI/access | PoC/exit | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [M1–M3] | Newitems/nonPBI/largeformat | Storage/home metadata differ | Agentregion/crossgeo/consumer | Bindings/gateway/oldcopies | Doublecapacity/rebuild/AI |
| Databricks [M4] | Regionalworkspace/metastore | Storage/IAM/trust/UC | Genie/model/index/currenttenant | Backfill/canary/history | Transfer/rebuild/identity |
| Snowflake [M5][M6] | Account/group/edition | Data/accountobjects/promotion | Search/roles/integrations | Allowedtargets/writer/exit | Replicas/editions/AI/network |
| BigQuery [M7][M8] | Nativecopy/replica/newtarget | Regions/CMEK/replace | Semantic/AI/log/cache | Fullnative/regions pending | Copy/retention/query/AI |
| AWS [M9][M10] | Newbucket/Live vsBatch | Objects/catalog/IAM/CMK | Query/Agent/cache/identity | Oldobjects/versions/exit | Transfer/versions/rebuild |

Not legal residency, fullappRTO orcheapest rankings. Qualify plannedmoves andDR separately.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month:N hundred-tenantmaintenancegroups.Customcoordination A=8800+110N;integratedsupport B=22000+50N.Not regional/legal/performanceprices.

`A = 8800 + volume × 110; B = 22000 + volume × 50`

| Hundred-tenantmaintenancegroups N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 40 | 13,200 | 24,000 |
| 220 | 33,000 | 33,000 |
| 400 | 52,800 | 42,000 |

Synthetic regional maintenance crossover: **220** hundred-tenant maintenance groups. 220 is arithmetic, not customer/regionlimits, residency orcontractprices.

No realregion/data/identity/AI moves/cutover.Native/completeness/P95/legal/exit needsapproved customerPoC.


### Migration horizon / 迁移期限

Synthetic assumptions: one-time USD 24,000, old monthly USD 18,000, new monthly USD 14,000, old-platform overlap 2 months.

Transition cost USD **60,000**; steady monthly saving USD **4,000**; simple payback from new-platform start: **15 months**. At 12 months: old USD **216,000**, migrated USD **228,000**. No positive savings means no positive payback; discounting, growth, tax and risk excluded.


## 🛠️ Presales and production checklist

- [ ] Freeze regional/purpose/object/AI/metadata scope
- [ ] Separate plannedmigration/remotequery/DR
- [ ] Build nativefeature/edition targets
- [ ] CheckFabric home/nonPBI/model/Agentregions
- [ ] Qualify regionalUC/accounts/datasets/buckets/CMK
- [ ] Test data/CDC/semantics/current tenant/citations
- [ ] Inventory bindings/cache/chat/log/export
- [ ] Approve writer/cutover/rollback separately
- [ ] Oldcopies/holds/receipts, no bypass
- [ ] Quote transfer/rebuild/overlap/fullhorizon

### Daily capability radar (verified vs unverified)

FabricNovember 30 home/nonPBI andDecember 11 Agentregionalconstraints;DatabricksDecember 23regionalUC andS3Live/Batch verified. [M1–M4][M9][M10] Google searchisn't fullpage/PoC.No December 25/26launch/residencybreakthrough.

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

> For globalSaaS/Data+AI/identity/privacy-legal/SRE.Public/synthetic, no real migration/certification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
