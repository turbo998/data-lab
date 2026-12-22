# Financial Data+AI recovery FAQ: why can data replicas survive while reports, permissions and agents remain unavailable?

> [中文](finance-data-ai-regional-recovery-boundary-selection-faq.md) · [H5](enterprise-data-ai-20261222/finance-data-ai-regional-recovery-boundary/workbench.en.html) · [7-Card](enterprise-data-ai-20261222/finance-data-ai-regional-recovery-boundary/cards.en.html)
> Architecture/synthetic budgets only; no replication, regional deployment, routing/grant changes, failover or measured RPO/RTO. Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Define business recovery first**: approved regions, audiences, watermarks and usable reports/agents, not merely readable replicas.
- **HA, regional DR and corruption recovery differ**; multi-AZ is not cross-region and replication can copy mistakes. [P1][P3][P9]
- **Choose A for capable governed standby teams**, or B for qualified managed DR scope; neither implies automatic whole-application recovery.
- **Fabric recovery is item-specific**, separating OneLake, Power BI, code/jobs/semantics/external dependencies and home-region constraints. [P1][P2]
- **Databricks is neither DIY-only nor unlimited managed**: access is gated; Genie assets differ from histories/indexes/models, with Private Preview policy constraints. [P3][P4]
- **Five platforms have different replication/promotion contracts**; never promise universal zero loss.

## 🎯 Customer and architect Q&A

### Q1: Where should financial business recovery be accepted?

Owners approve tolerated loss windows (RPO), restoration time (RTO), critical metrics, watermarks, audience/residency and read/write boundaries. Connect recovery points to source/Gold/document revisions, not just storage-copy time. An open dashboard with stale numbers, missing agent tools, wrong audiences or unavailable identity is not a recovered business service. Unknown targets/results remain unknown; this study does not approve regulatory tolerances.

### Q2: Why not substitute multi-AZ, replicas and backups?

Multi-AZ handles within-region failures; regional DR needs qualified secondary data/control planes. Corruption/mistakes need usable versions/backups, not two copies of the error. [P1][P3][P9] Separate region outages, dependency/network failures, corruption and unavailable indexes. Scope RPO/RTO to the full application; an engine's AZ zero-RPO statement is not regional financial zero loss, and a multi-region label alone is not DR.

### Q3: Why restore Fabric code, configurations and references after enabling DR?

OneLake settings have capacity/pair/data scope and do not automatically cover external storage; Power BI and other items behave differently. [P1] Per-experience guidance restores lakehouses/notebooks/jobs/functions, code/configuration/schedules/references/dependencies separately and assumes the tenant home region is operational. [P2] Preserve qualified source/configuration assets and track exact item/ID/connection recovery. API-readable data is not proof every SQL/agent/model/schedule runs. Use exact item guidance, not one agent type's limitation generalized to all.

### Q4: What can current Databricks managed DR replace?

Qualified AWS/Azure scenarios are recommended to use managed DR, but access is gated. Selectable UC metadata/managed data and workspace categories differ; external tables replicate metadata only and customer storage/network preparation remains. [P3][P4] Jobs pause and compute stops; Genie assets replicate, not histories; AI Search indexes, models/serving and some pipelines are excluded. Row/mask/ABAC replication has Private Preview/combination limits that can stall recovery points. Never remove protections to make status green; choose approved alternatives or reject that path.

### Q5: Does Snowflake table replication mean search cannot, or everything can, recover?

Neither blanket claim holds. Replication and promotable failover groups differ, with selected-object consistency and edition/feature requirements. [P5] Cortex Search can replicate with parent databases, but replication-group serving/queryability/billing differs from suspended failover-group services before promotion. [P6] Some indexes need not be rebuilt, yet external models, routing, identities, consumers and ingestion still require explicit scope. Qualify objects/edition/cycles/activation/denials/business watermarks and rehearse.

### Q6: Which BQ/AWS configurations have different recovery contracts?

BQ multi-region is not cross-region replication; ordinary replicas differ from managed DR. The full page is now reviewed: Enterprise Plus/backfill/paired reservations and hard/soft failover differ. Hard promotion can lose unreplicated data/ACLs; soft needs both regions and caught-up replication. Baseline capacity differs from availability-dependent autoscaling, and scheduled queries must be recreated for the new location. [P7][P8] Redshift Multi-AZ is provisioned RG/RA3 AZ availability; cross-region snapshot copies restore a new cluster. [P9][P10] S3/Glue/external schemas/networks/BI/agents/models need separate plans, not one warehouse feature generalized to AWS Lakehouse.

### Q7: What belongs in recovery TCO and rehearsals?

After matching critical products/residency/protection/RPO-RTO/dependencies, synthetic A custom=3000+200N and B qualified managed=9000+100N cross at N=60 products/month, not quotes. Include dual-region storage/replication/standby/recovery capacity/network/indexes/models/access/key references/code/configuration/schedules/rehearsals/on-call/failback. A native serving/standby billing benefit is not free end-to-end recovery. Approved drills test readiness, recovery points, allows/denials, data/document age, complete queries, pause/resume and reconciliation. No drills means no measured RPO/RTO. Never switch to unapproved regions, disable controls or let analytical agents execute funds movements.

## 🧭 Architecture, decision tree and sequence

Recover data, identity/control, execution/semantics, search/models and routing as explicit dependencies. Reopen financial services only after approved scope, watermarks and protection pass.

```mermaid
flowchart TD
 A[Financial reports and agent recovery] --> B[Approve scope RPO RTO residency rights]
 B --> C[Inventory data code policies jobs indexes models routing]
 C --> D{Native eligibility and scope match?}
 D -->|Yes| E[Native replication plus excluded dependencies]
 D -->|No| F[Qualified custom standby or reject path]
 E --> G[Approved isolated rehearsal and recovery-point checks]
 F --> G
 G --> H{Values denials watermarks completeness pass?}
 H -->|No| I[Explicit limited/unavailable service; retain protections]
 H -->|Yes| J[Owner approves read/write business boundary]
 J --> K[Monitor and reconcile failback]
```

```mermaid
flowchart LR
 B[Approved business recovery contract] --> P[Primary data and application]
 P --> D[Qualified secondary data replication point]
 P --> C[Code configuration identity policy recovery]
 P --> A[Index model and agent dependency recovery]
 D --> V[Secondary acceptance gate]
 C --> V
 A --> V
 R[Approved region network and capacity readiness] --> V
 V --> S[Bounded report and agent service]
 V --> N[Explicit stale/unknown/unavailable state]
 S --> F[Controlled failback and reconciliation]
 O[Separate transaction/funds authority] --> S
```

```mermaid
sequenceDiagram
 participant O as Business owner
 participant D as DR coordinator
 participant R as Recovery components
 participant V as Acceptance gate
 O->>D: Approved scope residency RPO RTO protection
 D->>R: Authorized replication/promotion/rebuild plan
 R-->>V: Points identities policies jobs indexes models routes
 V->>V: Check values denials watermarks completeness readiness
 alt Required evidence fails
 V-->>O: Explicit limited/unavailable service
 else Approved recovery evidence passes
 V-->>O: Reviewable reopen decision
 end
 O->>D: Approved failback/reconciliation plan
 Note over O,R: Design only; no regional resources, failover, grants or financial operations
```

![Regional recovery: replicas to usable financial services](enterprise-data-ai-20261222/finance-data-ai-regional-recovery-boundary/architecture.en.svg)

**AZ resilience is not regional DR; replicas are not apps; native points are not business freshness; never weaken protection/residency.**

## 📊 Platform and architecture decision matrix

| Platform path | Customer fit | HA/DR/object boundary | Responsibility/governance | TCO/rehearsal |
| --- | --- | --- | --- | --- |
| Fabric [P1][P2] | Fabric/Power BI financial analytics | OneLake/Power BI behavior versus item execution recovery | Home/paired regions/external data/code/IDs/schedules/dependencies | BCDR storage/operations/rebuilds/indexes/on-call; not whole-app automatic |
| Databricks [P3][P4] | Qualified AWS/Azure managed or approved DIY | Gated selected UC/assets; models/indexes outside scope | External metadata-only; row/mask/ABAC Private Preview limits | Replication/standby/exclusions/drills; never remove policies for status |
| Snowflake [P5][P6] | Matching editions/objects/region groups | Replication versus promotable failover; Cortex replication exists | Group consistency/activation/external identities/apps/sources | Replication/storage/compute/serving/transfers/failback separately |
| BigQuery [P7][P8] | Qualified managed-DR critical SQL products | Multi-region≠replication; ordinary replicas≠managed outage recovery | Enterprise Plus/backfill/hard-soft/ACLs/schedules/baseline scope | Storage/replication/capacity/apps; full guidance read, RPO/RTO unmeasured |
| AWS Redshift/Lakehouse [P9][P10] | Critical warehouses and external lake dependencies | Within-region Multi-AZ versus cross-region snapshot restore | Region/point/external schemas/S3/Glue/BI/agents separately | Dual-region/copies/recovery/dependencies/ops; no generalized AZ zero-RPO |

Match business/governance scope before qualified paths; distinguish native SLA/targets/settings from this study's absent measurements.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month; N critical products at matched approved regions/protection/RPO-RTO/dependencies. A custom standby, B qualified managed DR, not brands. Replication/compute/drills/ops need actual quotes.

`A = 3000 + volume × 200; B = 9000 + volume × 100`

| Eligible critical data products/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 5,000 | 10,000 |
| 60 | 15,000 | 15,000 |
| 200 | 43,000 | 29,000 |

Synthetic recovery-implementation intersection: **60** matched critical data products/month. 60 products is hypothetical, not a native limit, recovery time or regulatory tolerance.

No standby/replication/routing/recovery/access/loss/timing tests. No measured RPO/RTO, SLA verification or financial compliance approval. Full BQ managed guidance was reviewed after connectivity recovered, not rehearsed.


## 🛠️ Presales and production checklist

- [ ] Owners approve scope/RPO/RTO/residency/read-write boundaries
- [ ] Separate AZ/regional/corruption/failback scenarios
- [ ] Inventory data/policies/code/jobs/semantics/index/model/agent dependencies
- [ ] Qualify eligibility/edition/objects/Private Preview scope
- [ ] Reject mismatches without disabling RLS/masks/identity
- [ ] Validate source/Gold/document points, complete queries and allows/denials
- [ ] Rehearse capacity/connections/pause/resume/reconciliation/reopen
- [ ] Include replication/compute/transfers/recovery/drills/on-call

### Daily capability radar (verified vs unverified)

Databricks managed DR is gated and includes Genie assets but excludes histories/AI Search/models; policy replication has Private Preview scope. [P4] Cortex Search replication exists with different activation/billing for replication/failover groups. [P6] Fabric retains item/home-region recovery dependencies. [P1][P2] None was reproduced in a drill here.

### Sources / 来源

- **[P1] [Fabric reliability and regional recovery](https://learn.microsoft.com/en-us/fabric/security/reliability-fabric)** — AZ resilience, OneLake cross-region opt-in, Power BI behavior, home-region dependencies and manual restoration differ. OneLake DR does not cover external storage or automatically restore all item execution. Vendor recovery descriptions are not measured here.; accessed 2026-12-23.
- **[P2] [Fabric experience-specific recovery](https://learn.microsoft.com/en-us/fabric/security/experience-specific-guidance)** — Per-item code/configuration/schedules/references and external dependencies need recovery. The documented recovery plan assumes the tenant home region remains operational; use exact item guidance, not a blanket all-agents guarantee.; accessed 2026-12-23.
- **[P3] [Databricks disaster-recovery strategy](https://docs.databricks.com/aws/en/admin/disaster-recovery)** — Current guidance recommends managed DR for qualified AWS/Azure scope and DIY for exclusions/cross-cloud/active-active requirements. HA, regional DR and corruption recovery differ.; accessed 2026-12-23.
- **[P4] [Databricks managed DR current scope](https://docs.databricks.com/aws/en/admin/managed-disaster-recovery)** — Access is gated. UC managed data/workspace assets are selectable categories; external tables replicate metadata only. Genie Agents are listed but not conversation history; AI Search indexes, model endpoints and other assets are excluded. Row/mask/ABAC replication has Private Preview constraints.; accessed 2026-12-23.
- **[P5] [Snowflake replication and failover groups](https://docs.snowflake.com/en/user-guide/account-replication-intro)** — Replication versus promotable failover groups, selected-object consistency, edition/region groups and account objects have explicit contracts. Database replication does not prove every external application dependency is recovered.; accessed 2026-12-23.
- **[P6] [Cortex Search replication behavior](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-search/cortex-search-replication)** — Search services can replicate with parent databases. Replication-group serving and failover-group suspension until promotion differ; serving charges and replication charges are separate.; accessed 2026-12-23.
- **[P7] [BigQuery managed disaster recovery](https://docs.cloud.google.com/bigquery/docs/managed-disaster-recovery)** — Full official page reviewed after connectivity recovered: Enterprise Plus/backfill/paired reservations, hard versus soft promotion, potentially unreplicated ACLs, baseline versus autoscaling capacity and scheduled-query recreation are distinct. No failover was performed.; accessed 2026-12-23.
- **[P8] [BigQuery ordinary cross-region dataset replication](https://docs.cloud.google.com/bigquery/docs/data-replication)** — Official indexed excerpts distinguish multi-region location from cross-region redundancy and ordinary replication from managed total-region-outage failover. Not independently exercised.; accessed 2026-12-23.
- **[P9] [Redshift Multi-AZ deployment](https://docs.aws.amazon.com/redshift/latest/mgmt/managing-cluster-multi-az.html)** — Provisioned RG/RA3 Multi-AZ protects against AZ failure within a region. Its documented RPO/SLA scope must not be generalized to a full-region outage or the entire AWS analytical application.; accessed 2026-12-23.
- **[P10] [Redshift cross-region snapshot copies](https://docs.aws.amazon.com/redshift/latest/mgmt/cross-region-snapshot-copy.html)** — Official documentation excerpts describe asynchronous copies and restoring a new cluster in the destination region. This is not the same operation as Multi-AZ endpoint failover.; accessed 2026-12-23.

> Financial analytical/agent recovery boundaries and budgets, not a DR drill, deployment, protection change, funds action, model benchmark or certification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
