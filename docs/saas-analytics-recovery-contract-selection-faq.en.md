# SaaS analytics recovery FAQ: readable data, runnable workloads, current rights and customer SLAs differ

> [中文](saas-analytics-recovery-contract-selection-faq.md) · [H5](enterprise-data-ai-20261226/saas-analytics-recovery-contract/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/saas-analytics-recovery-contract/cards.en.html)
> BI/Data Agent continuity with synthetic support budgets. No disasters, backups, replication, failover, restoration, customers or measured RPO/RTO/performance; no cloud recovery actions. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Define business RPO/RTO and dependencies first.** Data, code/metadata, jobs/models/BI, identities/networks/keys and customer entry points differ.
- **HA, regional DR and corruption recovery are different.** Replication can copy wrong data; point recovery needs separate protection. [A1–A9]
- **Managed scopes and runtime readiness differ.** Home-region/workload, gated categories, groups, reservations and snapshots need qualification.
- **Recheck current rights and business semantics.** Old schemas, policies, owners, caches or context can affect recovered answers.
- **Drill evidence precedes SLA and full-cost claims.** Provider targets and existing snapshots are not customer RPO/RTO proof.

## 🎯 Customer and architect Q&A

### Q1: What must SaaS analytics actually recover?

Define acceptable data loss and business-process recovery time, not only tables or URLs. Inventory OLTP/sources/positions, bronze/silver/gold/schema, code/jobs/models/features/semantics/BI/Agent configuration, identities/roles/networks/keys/references, consumers/caches/exports/audit and authority. Separately validate readable data, runnable queries/refresh/AI, tenant negatives, canonical metrics, source freshness and entry points. HA, regional DR and wrong-data recovery differ. Green restoration is not a complete SLA.

### Q2: What Fabric boundaries matter?

AZ/regional DR, OneLake opt-in, PowerBI readonly behavior, home/paired regions and external data differ. [A1] Workload recovery depends on home-region availability and may require capacities/workspaces/items, data/code/references, schedules/history and BI/semantic links. [A2] Regions, keys, networks, current readers and tenant policies remain separate. Data access is not automatic recovery of every job or write operation, and no customer RTO was measured.

### Q3: What does Databricks managed DR not replicate automatically?

Managed DR fits supported cross-region scope; DIY addresses exclusions, active-active/cross-cloud or custom needs. Replication does not fix corruption. [A3] Managed access is gated, categories are selected, secondary cloud storage still needs preparation, external resources can be metadata-only and row/mask/ABAC controls have private-preview boundaries. [A4] Stable URLs/IDs do not start paused assets, publish dashboards, refresh Genie context or fix ownership errors. Revalidate sources, roles, metrics and consumers.

### Q4: How separate Snowflake/BQ consistent data and application readiness?

Snowflake requires primary/secondary groups and refresh; promotion changes write/readonly states. In-progress/partial refresh, connections, resumed targets, editions and identities matter. [A5] BigQuery datasets and failover reservations have EnterprisePlus, soft/hard, quota/location/assignment/backfill conditions. Google evidence here is indexed only. [A6] Provider replication objectives are not customer RPO/RTO, and pipelines/BI/Agents/rights/entry points are not automatically complete.

### Q5: What AWS half-recovery states matter?

Recovery points/snapshots, namespace/cluster/retention and table features have scope; source logs, BI, keys and roles need a plan. [A7] Data can be queryable before background tuning meets performance needs; indexed evidence is not a native experiment. [A8] Flink state snapshots differ from raw source history, with mode/account/region/keys/retention and permissions. [A9] Validate tenant rights, canonical data, source freshness and runtime dependencies; missing pieces HOLD and do not trigger business effects.

### Q6: What do drills and TCO need to prove?

Seal starts/ends, identities, source/backup versions, restoration outcomes, metadata/keys/networks/policies, queries/refresh/AI/BI, tenant negatives, canonical metrics, lag/failures/corruption/rollback and consumer receipts. RPO/RTO/P95/quality/prices are measured outcomes, not settings; no drills ran here. Synthetic A13500+25N/B23500+5N cross at500 thousand support units and USD26000 each, not native rates or ROI. Include secondary compute/storage/replication/egress/retention, controls, monitoring, people, drills and overlap.

## 🧭 Architecture, decision tree and sequence

Business objectives → dependency backups → supported recovery → current-rights/runtime/canonical-query/consumer validation → approved cutover.

```mermaid
flowchart TD
 A[SaaS recovery] --> B[Business objectives/dependencies]
 B --> H{HA or regional DR?}
 H -->|HA| Z[AZ/source plan]
 H -->|DR| R[Managed scope or DIY]
 Z --> D[Data/code/keys/identity/version]
 R --> D
 D --> V{Runtime/tenant/consumer tests pass?}
 V -->|No| F[HOLD no green assumptions]
 V -->|Yes| C[Approved cutover/SLA evidence]
```

```mermaid
flowchart LR
 S[Primary dependencies] --> B[Backups/replicas]
 C[Code/models/policies/keys] --> B
 B --> R[Recovery target]
 I[Current identity/network] -.-> R
 R --> Q[Queries/BI/Agent]
 Q --> V[Tenant/consumer tests]
 V --> A[Approved cutover]
 F[Corruption/point recovery] -.-> R
```

```mermaid
sequenceDiagram
 participant O as Owner
 participant B as Backup
 participant R as Recovery
 participant C as Consumer
 O->>B: Scope/version
 B->>R: Supported restore
 R->>C: Runtime/rights/queries
 C-->>O: Metrics/negative/SLA evidence
 O-->>R: Cutover/HOLD
 Note over O,C: Backup exists is not business recovered
```

![SaaS recovery: data, runtime, identity and business access](enterprise-data-ai-20261226/saas-analytics-recovery-contract/architecture.en.svg)

**HA/DR, backups, readable data, runnable workloads, current identity and customer objectives differ.**

## 📊 Platform and architecture decision matrix

| Platform | Recovery scope | Runtime/rights | Limits/ops | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [A1][A2] | OneLake/BI/workloads | Readonly/recreate | Home/paired/external | Code/refs/consumers | BCDR/store/compute |
| Databricks [A3][A4] | Gated selected scope | Paused/stopped/Preview | Storage/owners/external | Context/policy/source | Replica/compute/egress |
| Snowflake [A5] | Groups/connections | Primary/readonly | Partial/refresh/targets | Consistency/roles/app | Replica/query/egress |
| Google [A6] | Datasets/reservations | Edition/secondary quota | Backfill/locations | Source/rights/consumer | Slots/replica/egress |
| AWS [A7–A9] | Snapshots/state | Available/tuning/keys | Retention/regions | Runtime/roles/P95 | Backup/restore/compute |

No equivalent RPO/RTO or HA ranking. Provider features and full SaaS customer SLAs need separate evidence.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N thousand recovery-support units. A13500+25N/B23500+5N cross at500/26000 each, not native rates, SLAs or ROI.

`A = 13500 + volume × 25; B = 23500 + volume × 5`

| Thousand recovery-support units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 16,000 | 24,000 |
| 500 | 26,000 | 26,000 |
| 1,000 | 38,500 | 28,500 |

Synthetic recovery-support crossover: **500** thousand recovery-support units. 500 is not RPO/RTO, backup, availability or pricing proof.

No backups, replication, restoration, customers, native RPO/RTO, quality or P95 runs. Public contracts and synthetic budgets only.


## 🛠️ Presales and production checklist

- [ ] Business RPO/RTO/processes
- [ ] Source/data/code/model/BI/Agent
- [ ] Identities/keys/networks/owners
- [ ] HA/DR/corruption separate
- [ ] Gates/items/regions/DIY
- [ ] Backups/versions/retention
- [ ] Runtime/refresh/policies
- [ ] Tenant negatives/metrics/consumers
- [ ] Partial failures/rollback/receipts
- [ ] Full quotes/secondary/drills/overlap

### Daily capability radar (verified vs unverified)

Fresh Fabric home/workload guidance, December23 gated managed categories/Genie/policy scope, Snowflake groups and indexed BQ/AWS contracts. [A1–A9] Provider targets are not drills or new launch claims.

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

> For SaaS Data/platform/BI/AI, identity, BCDR and business owners. No DR actions, customer data or SLA certification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
