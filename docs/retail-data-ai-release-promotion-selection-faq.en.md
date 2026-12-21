# Retail Data+AI release FAQ: Git merge, data promotion and app cutover are different states

> [中文](retail-data-ai-release-promotion-selection-faq.md) · [H5](enterprise-data-ai-20261221/retail-data-ai-release-promotion/workbench.en.html) · [7-Card](enterprise-data-ai-20261221/retail-data-ai-release-promotion/cards.en.html)
> Synthetic read-only membership analytics release design; no cloud deployments, CI/workflow creation, member-data access, campaigns or migrations. Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric** Git sync and deployment differ: environment staging needs publish; destination pools/connections require mapping. [P1][P2]
- **Databricks** Dec 16 immutable bundles are Public Preview; Dec 18 new Apps default to zero-downtime, not atomic data upgrades. [P3][P4]
- **Snowflake** mutable dbt live, dependency/compile, writeback and execution artifacts have different boundaries. [P5][P6]
- **GCP/AWS** Dataform compile doesn't validate BigQuery SQL/IAM; Glue IaC isn't an immutable script/data snapshot. [P7][P8][P9]
- **Shared gate**: bind code, builds, configuration, data contracts and rights evidence. Native data-layer tools aren't interchangeable web-app hosts.

## 🎯 Customer and architect Q&A

### Q1: What is promoted from dev to prod?

Version app/build, prompt/model/tool configuration, Gold metrics/schema, index contracts, destination mappings and rights evidence separately. Keep secret values out of Git and production member data out of CI/dev copies. The reference contract defines six gates: compilation, query validation, data assertions, permission scope, app health and rollback compatibility. These aren't six vendor-mandated certifications.

### Q2: Does Fabric Git sync activate the production environment?

No. Supported libraries/Spark settings sync to staging and require publish; deployment pipelines preserve published state. Custom pool IDs don't automatically resolve across workspaces, and pipeline custom-pool support has limits. RTI Direct Ingestion connections need destination rebinding. Successful source control doesn't validate capacity, permissions or connections. [P1][P2]

### Q3: What do the two new Databricks deployment capabilities solve?

Public Preview immutable bundles preserve read-only file snapshots for runs, not all data, secrets or model aliases. Apps build/start before new requests cut over and retain the previous deployment on failure, but process survival without a health check isn't service readiness. New Apps require declared dependencies; runtime local files/memory don't survive redeployment. Neither feature makes app changes and Gold migrations one transaction. [P3][P4]

### Q4: How make Snowflake dbt releases traceable?

The currently documented project object has one mutable live version; workspace edits don't automatically update it. Prebundled dependencies and approved external-access deps/compile are different paths, and execution writeback can change live target/log files. Retain actual code/dependency/config and per-query artifacts; don't treat live as permanent history. Isolate concurrent writeback directories. Redeploying code doesn't undo data changes. [P5][P6]

### Q5: Why aren't Dataform compile and Glue updates sufficient?

Dataform compilation resolves JS/SQLX/dependencies without BigQuery access; it doesn't validate GoogleSQL, schemas or IAM. BigQuery dry runs check relevant static queries/resources/permissions, not data assertions. Glue definitions reference S3 scripts, roles, connections, runtimes and parameters; bind actual artifacts and destinations rather than relying on an unchanged script path or successful resource update. [P7][P8][P9]

### Q6: What does the local reference gate establish?

The [synthetic result](enterprise-data-ai-20261221/retail-data-ai-release-promotion/release-gate.json) has passed compilation but five missing gates, so it holds. release-promotion-gate.cjs checks consistency of caller-supplied revision labels/scopes only. Even complete evidence reaches owner review, not deployment approval or independent authentication of passed checks. It illustrates stale rights, wrong environments and unknown states without cloud verification.

### Q7: How assess cutover, rollback and TCO?

Keep old/new apps compatible with Gold/tool contracts; approve traffic, caches, rights and metric changes separately. Code rollback isn't data recovery. Reproducing results also requires query/as-of/source watermarks, not just data-contract versions. Compare equal gates, environments, concurrency and retention. Manual item coordination versus versioned release crosses 120 gate checks/month synthetically; build/runtime/cloud compute/overlap/recovery bills are separate.

## 🧭 Architecture, decision tree and sequence

A release manifest coordinates lakehouse refresh, data-layer definitions and app cutover without claiming one Git merge freezes data, identities, dependencies and external services.

```mermaid
flowchart TD
 A[Retail analytics release] --> B[Code/build/config/data/rights manifest]
 B --> C{Existing data engineering?}
 C -->|Fabric| F[Git staging/publish/pool bindings]
 C -->|Databricks| D[Immutable Preview/App cutover]
 C -->|Snowflake| S[dbt live/deps/writeback/artifacts]
 C -->|GCP| G[Compile/dry-run/execute]
 C -->|AWS| W[Glue IaC/script/role/runtime]
 F --> V[Six gates for the same candidate]
 D --> V
 S --> V
 G --> V
 W --> V
 V --> R[Owner review/compatible cutover/data recovery]
```

```mermaid
flowchart LR
 T[OLTP] --> B[Bronze/Silver/Gold refresh]
 B --> G[Gold/index contracts]
 C[App/prompt/tool code] --> M[Release manifest/build/dependencies]
 M --> V[Isolated compile/SQL/data/rights gates]
 G --> V
 P[Production identity/connections] --> V
 V --> O[Owner review]
 O --> A[Compatible old/new app cutover]
 G --> A
 A --> E[Evidence/cache/result controls]
 E --> R[Code rollback versus data recovery]
```

```mermaid
sequenceDiagram
 participant M as Manifest
 participant D as Data layer
 participant V as Validation
 participant A as App versions
 participant O as Owner
 M->>D: Definitions and destination mappings
 D-->>V: Actual contracts/configuration
 M->>V: Code/build/dependency/rights bindings
 V->>V: Compile,SQL,data,permissions,health,compatibility
 V-->>O: Complete matched evidence or hold
 O->>A: Approved compatible cutover
 A-->>O: Actual deployment/result evidence
 Note over D,A: App cutover isn't atomic data rollback
```

![Retail questions: bind versions before data promotion and app cutover](enterprise-data-ai-20261221/retail-data-ai-release-promotion/architecture.en.svg)

**Git merge, compilation, environment binding, data validation and app cutover differ; code rollback doesn't roll back business data.**

## 📊 Platform and architecture decision matrix

| Platform/path | Team | Native version boundary | Engineering responsibility | TCO/acceptance |
| --- | --- | --- | --- | --- |
| Fabric [P1][P2] | BI/RTI/Spark | Git staging/publish/deploy differ | Pools/connections/capacity/rights/items | Items/validation/manual rebinding |
| Databricks [P3][P4] | Data+AI/Apps | Immutable Preview versus app cutover | CLI/runtime/deps/health/state/data | Build/compute/overlap/validation |
| Snowflake [P5][P6] | Warehouse dbt | Mutable live/compile/writeback | Dependencies/config/targets/logs/query artifacts | Warehouse/isolated CI/retention |
| GCP [P7] | Dataform/BigQuery | Compile isn't SQL/schema/IAM checks | Commits/overrides/identities/validation | Queries/validation/environment governance |
| AWS [P8][P9] | Glue/IaC | Job definition isn't script/data snapshot | Scripts/roles/connections/runtimes/args | Build/ETL/environments/evidence |

Compare data-layer promotion and companion app-release duties, not dbt, Dataform or Glue as identical web-app hosts.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A manual item coordination versus B versioned release coordination; gate checks/month, matched six-gate/environment/retention scopes. Actual builds, runtimes, compute, overlap and recovery are unquoted extras.

`A = 2000 + volume × 65; B = 8000 + volume × 15`

| Release gate checks/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 30 | 3,950 | 8,450 |
| 120 | 9,800 | 9,800 |
| 600 | 41,000 | 17,000 |

Synthetic release coordination crossover: **120** release gate checks/month. Matched coordination budgets only, not cheapest-cloud, deployment-time, failure-rate or zero-downtime SLA evidence.

Local contract consistency isn't a cloud PoC. Validate destination drift, stale evidence, rights, dependencies, health, data assertions, old/new compatibility and independent data recovery.


## 🛠️ Presales and production checklist

- [ ] Bind code/build/config/data/rights in one manifest
- [ ] No secret values in Git or production data in dev
- [ ] Separate staging/publish/compile/execute/cutover
- [ ] Mutable live/latest aliases aren't immutable history
- [ ] Bind every gate to the actual candidate/environment
- [ ] Keep unknown/missing/failed distinct from passed
- [ ] Validate app health and Gold/tool compatibility
- [ ] Record owner approval, receipts and separate data recovery

### Daily capability radar (verified vs unverified)

Verified recent capabilities: Dec 16 immutable bundles Public Preview; Dec 18 new Apps default to zero-downtime with explicit dependencies. Current dbt mutable-live and Dataform three-stage boundaries remain material. No same-day launch, actual cloud rollout or measured zero downtime claimed. [P3][P4][P5][P7]

### Sources / 来源

- **[P1] [Fabric environments: Git and deployment pipelines](https://learn.microsoft.com/en-us/fabric/data-engineering/environment-git-and-deployment-pipeline)** — Git sync updates staging, then publish; deployment preserves published state. Custom pool references and deployment limitations require explicit destination mapping.; accessed 2026-12-22.
- **[P2] [Fabric Real-Time Intelligence lifecycle support](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/git-deployment-pipelines)** — Supported items, limited cross-workspace support and Direct Ingestion connection rebinding; not every resource/connection is automatically promoted.; accessed 2026-12-22.
- **[P3] [Databricks December capabilities](https://learn.microsoft.com/en-us/azure/databricks/release-notes/product/2026/december)** — Dec16 immutable bundle deployments PublicPreview; Dec18 zero-downtime default for new apps. Those features have different scopes.; accessed 2026-12-22.
- **[P4] [Databricks app zero-downtime deployments](https://learn.microsoft.com/en-us/azure/databricks/dev-tools/databricks-apps/zero-downtime-deployments)** — Build/start/cutover/drain behavior, health-check caveats, explicit new-app dependencies and local-state loss; no atomic downstream data migration guarantee.; accessed 2026-12-22.
- **[P5] [Snowflake dbt project objects](https://docs.snowflake.com/en/user-guide/data-engineering/dbt-projects-on-snowflake-understanding-dbt-project-objects)** — Current documented object has mutable live version; deploy/auto-compile/execution/writeback/per-query artifacts differ. No automatic update from workspace edits.; accessed 2026-12-22.
- **[P6] [Snowflake dbt dependencies](https://docs.snowflake.com/en/user-guide/data-engineering/dbt-projects-on-snowflake-dependencies)** — Prebundle dependencies or use approved external access; auto-compile and execution-time integration/writeback are different lifecycle moments.; accessed 2026-12-22.
- **[P7] [Dataform compilation lifecycle](https://docs.cloud.google.com/dataform/docs/configure-compilation)** — Compile/dry-run/execute are separate. Compilation doesn't access BigQuery or validate SQL, schemas or IAM; release/overrides/commitish determine generated artifacts.; accessed 2026-12-22.
- **[P8] [AWS Glue job declaration](https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/aws-resource-glue-job.html)** — Job configuration includes role, connections, runtime, arguments and execution settings; code and data remain separate artifacts.; accessed 2026-12-22.
- **[P9] [AWS Glue job script location](https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/aws-properties-glue-job-jobcommand.html)** — ScriptLocation identifies an S3 script path. Resource definition alone isn't an immutable script-content or data snapshot.; accessed 2026-12-22.

> Enterprise read-only retail release design, synthetic budgets and local consistency demo; no CI/app deployment, cloud SQL or member-data copying. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
