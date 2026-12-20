# Data+AI recovery FAQ: readable tables are not a recovered application; replication can copy corruption

> [中文](multi-cloud-data-ai-recovery-contract-selection-faq.md) · [H5](enterprise-data-ai-20261220/multi-cloud-data-ai-recovery-contract/workbench.en.html) · [7-Card](enterprise-data-ai-20261220/multi-cloud-data-ai-recovery-contract/cards.en.html)
> Synthetic SaaS analytics/RAG recovery/budget; no real failover, outage, restoration or regional deployment. Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric** protects OneLake/BI with experience-specific recovery, not all external data/apps. Paired/home-region/manual steps and warehouse restore scopes differ.[M1][M2][M3]
- **Databricks** recommends managed DR within AWS/Azure scope, but access is gated, AI/streaming/external-data coverage differs and policy replication has Private Preview limits.[M4][M5]
- **Snowflake** separates edition/object replication/failover and Client Redirect; these do not automatically recover external applications/dependencies.[M6][M7]
- **BigQuery / AWS** require scoped Enterprise Plus hard/soft DR or appropriate backup/pilot/warm strategies. Service targets/storage copies are not full business recovery.[M8][M9][M10]
- **Common rule**: version OLTP/gold/docs/index/embedding/identity/jobs/routes, test permissions/state before traffic and never bypass governance to make recovery look successful.

## 🎯 Customer and architect Q&A

### Q1: Which customer function must recover?

B2B SaaS transactions, sales metrics, document explanations and support answers have different tolerances. Define read-only/writable/paused functions. RPO tolerates lost state; RTO targets business restoration. One table backup/model endpoint does not prove full availability.

### Q2: How avoid recovering data without control planes?

Inventory OLTP/gold watermarks/SQL-semantics/docs-index-embedding/identity-row-column policies/key references/jobs/triggers/connections/DNS. Validate data and control planes separately. Copies may be stale/corrupt; independent point-in-time recovery/restatement/replay remains necessary.[M4][M10]

### Q3: Does Fabric's DR switch restore all experiences?

No. OneLake scope excludes external data and depends on supported paired/home regions. Read-only Power BI isn't refresh/publish. Data/code/configuration/connections vary by experience. Automatic warehouse points require active/unpaused capacity;8h warehouse RPO isn't cross-region application recovery.[M1][M2][M3]

### Q4: Is managed Databricks DR preparation-free?

No. Gated accounts need two workspaces/metastores/prepared storage/network. External tables/volumes are metadata-only; AI/Serving/index/streaming/published dashboards have exclusions. Policy/ABAC Private Preview failures can hold RPO; don't remove production protection to advance it. Secondary compute limits affect DIY supplements.[M4][M5]

### Q5: Why separate Snowflake edition and client routing?

Database/share replication doesn't imply failover licensing. Failover/account objects generally need Business Critical+, with object/policy matrices. Point-in-time consistency is group-scoped. Client Redirect needs connection objects/clients/private DNS; a working connection doesn't validate permissions/jobs/RAG.[M6][M7]

### Q6: Can BigQuery5m/15m become the application SLA?

Not directly. Service RTO is5m after initiation;15m RPO target needs bandwidth/no-user-error prerequisites, not initial backfill. Enterprise Plus baseline standby differs from autoscale availability. Hard failover can lose data/ACLs; soft requires both regions. Schedules/regional job history/policy tags/bindings need separate handling.[M8][M9]

### Q7: Why can a restored hybrid index still fail?

It needs source/schema/embedding-vectorizer-model/network/identity. Foundry IQ (Azure AI Search) is single-region; customers synchronize/reroute/rebuild. Vectorizer failure can fail the entire hybrid query, not automatically keyword-only. Semantic partial/query-rewrite fallback differ. Preapprove visible degradation rather than silently returning stale/unauthorized/uncited answers.[M11]

### Q8: Does standby always double compute cost?

Use actual service rules. BigQuery Enterprise Plus baseline standby isn't an extra equal compute bill, but secondary storage/turbo replication and stale reads cost. Fabric BCDR storage/operations are separate. Price scoped replication/quota/warm resources/rebuild/drills/replay/failback/policy/model validation/people.[M1][M5][M8][M10]

## 🧭 Architecture, decision tree and sequence

Inventory OLTP, gold and RAG versions, recover identity/policies/routes independently, validate limited functions before traffic, and retain secondary writes/approvals for failback.

```mermaid
flowchart TD
 A[Customer analytics/RAG continuity] --> B{Existing estate?}
 B -->|Fabric| F[Experience/OneLake/external recovery]
 B -->|Databricks| D[Gated managed/exclusions]
 B -->|Snowflake| S[Edition/groups/Client Redirect]
 B -->|BigQuery| G[Enterprise Plus/hard-soft]
 B -->|AWS| W[Backup/pilot/warm/active]
 F --> C[Component RPO/RTO/versions/policy/routes]
 D --> C
 S --> C
 G --> C
 W --> C
 C --> R[Identity/state/SQL/RAG/model acceptance]
 R --> H[Approved reopening/failback]
```

```mermaid
flowchart LR
 O[OLTP] --> L[Bronze/silver/gold]
 D[Approved documents] --> I[Index/embedding]
 L --> P[Protection/replication/version]
 I --> P
 C[Code/identity/policies/jobs/routes] --> S[Prepared secondary/recovery]
 P --> S
 S --> V[Read-only/policy/semantic/model tests]
 V --> A[Approved traffic]
 A --> F[Writes/replay/failback]
 B[Independent historical/original-system recovery] --> P
 Q[Component RPO/RTO/locations] --> V
```

```mermaid
sequenceDiagram
 participant O as Owner
 participant S as Secondary
 participant V as Acceptance
 participant A as Application
 participant F as Failback
 O->>S: Approved versions/state/code/policies/routes
 S->>V: Data/identity/SQL/RAG dependencies
 V-->>O: Recoverable scope/gaps, not all success
 O->>A: Approved read-only/limited functions or pause
 A-->>F: Secondary writes/replay/approvals
 F->>V: Revalidate consistency/permissions
 Note over S,A: Service RTO isn't an application promise
```

![Recovery separates data state, control plane and business reopening](enterprise-data-ai-20261220/multi-cloud-data-ai-recovery-contract/architecture.en.svg)

**Replication, readable state and business recovery differ; corruption and policy/model/job gaps cannot be hidden by a successful query.**

## 📊 Platform and architecture decision matrix

| Platform/architecture | Buyer/recovery path | Scope/RPO-RTO limits | Build/operate cost | TCO/selection gate |
| --- | --- | --- | --- | --- |
| Fabric [M1][M2][M3] | OneLake/BI/experience recovery | Paired/home/external scopes;8h points not app DR | Code/models/connections/data separate; dual warehouse optional | BCDR storage/operations/standby/drills/failback |
| Databricks [M4][M5] | Gated managed plus uncovered DIY | Managed assets, AI/streaming exclusions/policy Private Preview | Two workspaces/metastores/storage/network/secondary limits | Access quote/replication/resources/index-model/people |
| Snowflake [M6][M7] | Replication/failover/Client Redirect | Edition/object/group consistency/client/DNS | Validate objects/roles/tasks/connections, external app separate | Business Critical+/replication/compute/failback |
| BigQuery [M8][M9] | Enterprise Plus managed | 5m service/15m conditional target; hard data/ACL risk | Backfill/pairs/quota/policy/schedules/locations | Baseline standby included; storage/turbo/stale reads extra |
| AWS [M10] | Backup/pilot/warm/active | Service data/control planes/IaC/source contracts | Own source/config/network/routes/backups/replay | Standby/replication/drills/restoration/people |

Different service RPO/RTOs are not equivalent application SLAs. Region failure, corruption, missing policy/credentials and model failure differ.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A backup/restore versus B warm path, GB critical state/month, not actual replication meters. Each must meet its approved recovery scope; price doesn't satisfy stricter RTO.

`A = 1000 + volume × 6; B = 6000 + volume × 2`

| GB critical state/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 500 | 4,000 | 7,000 |
| 1,250 | 8,500 | 8,500 |
| 5,000 | 31,000 | 16,000 |

Synthetic recovery-path crossover: **1,250** GB critical state/month. Add replication/storage/standby/index-model/drills/pause/failback, not measured recovery speed.

PoC targets, not measurements: approved isolated corruption/region tests, replica state/ACL/policies/key references/SQL/models/index/jobs/routes/failback. No real failover/outage/deletion/deployment.


## 🛠️ Presales and production checklist

- [ ] Define component RPO/RTO and paused/read-only functions
- [ ] Version state and independent corruption-recovery backups
- [ ] Prepare secondary compute/quota/network/code ahead
- [ ] Verify gated/edition/object/Private Preview exclusions
- [ ] Recover policies/key references without bypass
- [ ] Validate SQL/index/embedding/model/citations together
- [ ] Recreate schedules/connections/routes/hard-soft/location rules
- [ ] Own secondary writes/replay/failback/drills/costs

### Daily capability radar (verified vs unverified)

Verified managed evolution: Databricks Dec8 gated DR/stable URLs/assets still exclude AI Search/Serving/streaming with policy Private Preview; BigQuery5m/15m targets are scoped; Foundry IQ Dec16 reliability is single-region with vectorizer failure limits. No same-day GA or measured restoration claimed.[M5][M8][M11]

### Sources / 来源

- **[M1] [Fabric reliability](https://learn.microsoft.com/en-us/fabric/security/reliability-fabric)** — Nov 24: OneLake DR switch scope, paired/home-region prerequisites, read-only Power BI, separate BCDR storage/operations and manual recovery.; accessed 2026-12-21.
- **[M2] [Fabric experience recovery](https://learn.microsoft.com/en-us/fabric/security/experience-specific-guidance)** — Item-specific recovery for data, notebooks/models, apps, mirroring, pipelines and connections; app deployment does not restore app data.; accessed 2026-12-21.
- **[M3] [Fabric Warehouse restore points](https://learn.microsoft.com/en-us/fabric/data-warehouse/restore-in-place)** — Active/unpaused automatic8h points and warehouse RPO; in-place overwrite is not cross-region application RTO or immutable archive.; accessed 2026-12-21.
- **[M4] [Databricks DR strategy](https://docs.databricks.com/aws/en/admin/disaster-recovery)** — Dec 3: recommends managed DR for AWS/Azure within scope, DIY for cross-cloud/active-active/uncovered assets; corruption can replicate.; accessed 2026-12-21.
- **[M5] [Databricks managed DR](https://docs.databricks.com/aws/en/admin/managed-disaster-recovery)** — Dec 8: account-team gated, two workspaces/metastores/prepared storage, optional stable URL; external data metadata-only, multiple AI/streaming assets excluded; policy replication Private Preview.; accessed 2026-12-21.
- **[M6] [Snowflake replication/failover](https://docs.snowflake.com/en/user-guide/account-replication-intro)** — Database/share replication all editions; failover/account-object and Cortex Search replication Business Critical+; consistent groups and object caveats differ.; accessed 2026-12-21.
- **[M7] [Snowflake Client Redirect](https://docs.snowflake.com/en/user-guide/client-redirect)** — Connection object/stable URL and primary promotion; supported clients/private DNS need preparation, not automatic full application recovery.; accessed 2026-12-21.
- **[M8] [BigQuery managed DR](https://docs.cloud.google.com/bigquery/docs/managed-disaster-recovery)** — Enterprise Plus/paired locations; service RTO5m after initiation, RPO target15m with prerequisites; hard failover data/ACL risk, schedules/job history and autoscale caveats.; accessed 2026-12-21.
- **[M9] [BigQuery dataset replication](https://docs.cloud.google.com/bigquery/docs/data-replication)** — Multi-region location isn't cross-region redundancy; streaming/upserts best-effort, policy tags/bindings and CMEK/colocation require separate recovery.; accessed 2026-12-21.
- **[M10] [AWS DR options](https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html)** — Backup/restore, pilot light, warm standby, active-active with data/control-plane and IaC/backup responsibilities; diagram targets not reproduced.; accessed 2026-12-21.
- **[M11] [Foundry IQ / Azure AI Search reliability](https://learn.microsoft.com/en-us/azure/reliability/reliability-foundry-iq)** — Dec 16: single region, custom multiregion/index synchronization, source needed for rebuild; vectorizer failure can fail hybrid query; semantic partial behavior distinct.; accessed 2026-12-21.

> SaaS analytics/RAG continuity architecture; synthetic budgets, no real failovers or data operations. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
