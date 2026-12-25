# SaaS cross-region recovery FAQ: replicas are not tenant isolation, questions or application recovery

> [中文](saas-cross-region-data-ai-recovery-selection-faq.md) · [H5](enterprise-data-ai-20261225/saas-cross-region-data-ai-recovery/workbench.en.html) · [7-Card](enterprise-data-ai-20261225/saas-cross-region-data-ai-recovery/cards.en.html)
> SaaS Data+AI reference/synthetic declarations/budgets.Fifteen minutes is a teaching target, not vendor RPO.No cloud recovery, measured RTO or failover;no demo authorizes switching. Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Separate HA, backups, regional DR and business recovery**: enumerate transactions, data, metadata, identity, BI/Agent, models/indexes, routing/fencing.Lag is not application RTO.
- **OneLake copies differ from full Fabric services**: fixed pairs/async files can be inconsistent;Power BI read-only, item APIs/rebuild/home/external data differ. [D1–D3]
- **Databricks managed DR has gated/tier/resource/policy qualification**: stable URLs omit models/endpoints/indexes/secrets;RLS/masks/ABAC Private Preview must not be removed for green RPO. [D4][D5]
- **Snowflake groups, BigQuery Enterprise Plus and AWS backup copies differ**: object/privilege, paired backfill/slots and snapshot restore are different scopes. [D6–D9]
- **Verify secondary current-tenant access/application recovery before approval**: cover missing writes, replay, old writers, BI/Agent/model IDs and failback.Unknown HOLDs;region/standby/drill costs remain.

## 🎯 Customer and architect Q&A

### Q1: What is missing from 'data is copied, so SaaS questions never stop'?

HA addresses some regional-zone failures, backup restores past states, regional DR switches regions, and business recovery includes current tenant identities/policies, metadata/compute, BI/Agent/models/indexes, connectors/routing.Declare component RPO/RTO and replicated/rebuilt scope, old-writer fencing and correct secondary authorization.Small lag proves neither consistency, recovered applications nor zero loss.RTO comes from actual drills, not replication intervals.

### Q2: Does Fabric DR make every table, notebook and Data Agent immediately available?

OneLake capacityDR uses a fixed supported Azure paired region;async file copies can contain newer files while older files are absent, not guaranteed PIT. [D1] ZRS isn't regional DR.Power BI BCDR differs from the OneLake toggle;failover metadata/BI are read-only and Lakehouse/Warehouse items differ from file APIs.KQL/external data have separate scope. [D2] Notebookcode, MLVschedules/history, IDs/reconnections and home-region dependencies need recovery;do not assume models/agents/indexes restored. [D3] Data access and runnable business queries are separate acceptance.

### Q3: Does Databricks managed DR remove tenant-policy and AI recovery concerns?

It is gated.AWS requires Enterprise/Mission Critical/serverless in both workspaces plus storage/network/identities/quotas;stableURL is optional and quota is not capacity. [D4][D5] Managed data differs from external metadata;secrets, models/serving, indexes, publishedBI/pipelines are excluded, with some assets stopped/paused.RLS/masks/ABAC are Private Preview and failures block RPO.Do not remove tenant filters for green;qualify support/approved alternatives or HOLD.External-engine writes may be missed.Test tenant policies and scope.Initial replication can delete existing in-scope secondary assets;no operations here.

### Q4: Does Snowflake cross-cloud replication grant complete failover rights/objects?

Replicationgroups are read-only;failovergroups can promote read/write with PIT consistency for included objects, not every external application. [D6] Database/share differs from Business Critical+account/failover scope.REPLICATE/FAILOVER privileges aren't copied, inboundshares/temporary/other objects have exclusions.Review identities/policy functions, connectors, BI/models/indexes, regiongroups and failback writes.Cross-cloud support doesn't prove legal geography, current isolation or application RTO.

### Q5: How do BigQuery and AWS compare backups with compute/data switching?

Official BigQuery search confirms Enterprise Plus failoverreservation, paired/backfilled datasets/standby compute and hard/soft options.Soft needs both regions;1000attached datasets/reservation is not1000 tenants. [D7] Full Google retrieval failed, no actual policy/region behavior verified.AWS provisioned/serverless copies are backups plus restore, not live-query failover.Each has one destination and separate retention.Provisioned copiedautomated default7 days;serverless recovery1day/snapshot indefinite/custom.KMSgrants/IAM/restores differ. [D8][D9]

### Q6: How can drills/TCO avoid a cheap replica that cannot serve?

Inventory data, metadata, tenant policies, models/indexes, BI/Agent, network/IAM/KMS, fencing/failback;qualify native exclusions/preview/region capacity.Synthetic H5 compares declared15-minute target/lag:lag3 with missing policy/metadata/routing/fencing HOLDs.Unknown lag isn't zero, RTO remains null, no failover authority.Real drills need approval, procedures, tenant positive/negative access and completeness evidence.Corruption replication does not replace backup.Include storage/replication/egress, compute/standby, BI/Agent/models rebuild, identity, drills/failback.The200-product crossover is synthetic support.

## 🧭 Architecture, decision tree and sequence

Separate SaaS replication,policies/identity,AI/application and writer/routing recovery.Verify secondary consistency/current-tenant scope before approved switching.Backups/logical correction/failback differ.

```mermaid
flowchart TD
 A[SaaS regional continuity] --> B[Freeze business RPO/RTO and scope]
 B --> C{In-region HA sufficient?}
 C -->|Yes| H[Qualify zones/data/compute/recovery]
 C -->|No| R[Cross-region replica or backuprestore]
 R --> S[Native edition/gated/region/exclusions]
 S --> P{Consistency tenant metadata AI routing ready?}
 P -->|No| X[HOLD;do not remove RLS]
 P -->|Yes| F[Secondarycapacity and oldwriter fencing]
 F --> A1[Separate approval/drill/switch/failback]
 H --> A1
 A1 --> T[ActualRTO completeness/access and fullTCO]
```

```mermaid
flowchart LR
 B[Business RPO/RTO/tenant scope] --> P[Primary data/metadata/policies]
 P --> S[Native replica/copied backup]
 S --> C[Consistency/current tenant access]
 C --> R[Compute BI Agent model/index recovery]
 R --> F[Writer fencing/routing review]
 F --> A[Approved operational recovery]
 A --> K[Failback/new-write reconciliation]
 I[Identity KMS region quota exclusions] -.-> C
 I -.-> R
 D[Separate backup/logical correction] -.-> P
```

```mermaid
sequenceDiagram
 participant O as SaaS operations
 participant P as Primary region
 participant S as Secondary region
 participant R as Recovery reviewer
 participant U as Tenant reader
 P->>S: Native scope replication or backupcopy
 O->>R: Data/policy/AI/routing/fencing evidence
 R-->>O: HOLD or separately approved procedure
 O->>S: Authorized recovery/routing
 U->>S: Current tenant request
 S-->>U: Verified path or explicit unavailable
 Note over O,U: Lag is not RTO or authority;failback/new writes need review
```

![SaaS recovery: replicas→identity/apps→reviewed switching](enterprise-data-ai-20261225/saas-cross-region-data-ai-recovery/architecture.en.svg)

**HA, backup, replication and business recovery differ.Data/metadata/identity/AI/routing/old writers need evidence/current access.**

## 📊 Platform and architecture decision matrix

| Platform | Replica/recovery | Data/control scope | Tenant/AI boundary | Qualification/drill | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [D1–D3] | OneLakeDR/items rebuild | Fixedpair/asyncfile/home/external scope | Read-onlyBI/model/agent/items differ | PIT/IDs/current tenant/regions | BCDRstorage/ops/rebuild/drills |
| Databricks [D4][D5] | GatedmanagedDR+missing DIY | Manageddata/externalmetadata/assets | RLS/mask/ABACpreview;AI/secrets excluded | Two workspaces/tier/addon/capacity;keepRLS | Replication/serverless/standby/rebuild |
| Snowflake [D6] | Replication versus failovergroups | GroupPITscope;BCaccount/failover | FAILOVER not copied;app/identity review | Edition/region/objects/tenant/failback | Replicas/refresh/compute/license/drills |
| BigQuery [D7] | EnterprisePluspaireddata/slots | Backfilleddata/hardsoft differ | Policy/BI/AI full review pending | 1000datasets not tenantcap | Reservations/replication/standby/apps |
| AWS [D8][D9] | Backupcopy+restore | One destination/mode retention | KMS/IAM/app/tenant rebuild | Provisioned/serverless/routing | Copy/egress/storage/restore/drills |

Not RPO/RTO, legal residency or tenant qualification rankings.Replica and runnable application scopes differ;verify actual recovery.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month:N critical SaaS data products.DIY recovery support A=5000+150N;integrated recovery support B=23000+60N.Excludes full replica/license/compute.Separate sealed declarations.

`A = 5000 + volume × 150; B = 23000 + volume × 60`

| Critical SaaS data products N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 40 | 11,000 | 25,400 |
| 200 | 35,000 | 35,000 |
| 400 | 65,000 | 47,000 |

Synthetic recovery-support crossover: **200** critical SaaS data products. 200 is maintenance arithmetic, not RPO/RTO, legal geography or managed DR qualification.

No cloud failover/restore, tenant policy or measured RTO.Fifteen minutes is synthetic, unknown isn't zero and every H5 case failover_authorized=false.


## 🛠️ Presales and production checklist

- [ ] Separate HA/backup/DR/business RPO-RTO
- [ ] Inventory data/metadata/identity/AI/BI/routing
- [ ] Qualify edition/gated/preview/exclusions
- [ ] Never remove tenant protection for green
- [ ] Review PIT/missingwrites/source completeness
- [ ] Secondaryquota isn't capacity
- [ ] Test tenant positives/negatives/secret lifecycle
- [ ] Approve fencing/switching independently
- [ ] Review failback/new writes/logicalbackup
- [ ] Quote replicas/standby/licenses/rebuild/drills

### Synthetic recovery declarations / 合成灾备声明

Fifteen minutes is a teaching target;declarations do not validate telemetry,native consistency or recovery. RTO is not zero-filled and no case authorizes failover.

| Declared case | State | Declared lag within target | Failover authorized | Measured RTO |
| --- | --- | --- | --- | --- |
| Synthetic target15/lag15; all required declarations true | review-ready | true | false | null |
| Synthetic lag16 exceeds target15 | hold | false | false | null |
| Lag3 but missing consistency/metadata/policy/routing/fencing | hold | true | false | null |
| Unknown replica lag remains HOLD | hold | unknown | false | null |

[Sealed declarations/results](enterprise-data-ai-20261225/saas-cross-region-data-ai-recovery/summary.json)

### Daily capability radar (verified vs unverified)

Databricks December 23 docs reveal gated/privatepreview/AI exclusions;older failovergroups need newGenie asset scope, not universal Agent recovery. [D4] FabricNovember 24 distinguishes OneLake/home/items;BigQueryEnterprise Plus has search-only evidence. [D2][D7] No December 25/26launch or measured RTO breakthrough.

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

> For SaaS, Data/AI, identity, SRE/compliance owners.Public/synthetic reference, not tenant/geography or switching approval. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
