# SaaS semantic releases FAQ: schema compatibility, business meaning and Agent defaults are separate deployments

> [中文](saas-semantic-schema-release-selection-faq.md) · [H5](enterprise-data-ai-20261225/saas-semantic-schema-release/workbench.en.html) · [7-Card](enterprise-data-ai-20261225/saas-semantic-schema-release/cards.en.html)
> Subscription/retention versioning reference and synthetic support. No production schema/Agent changes, deployment or rollback;no zero-downtime/native accuracy guarantees. Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Additive nullable fields still need consumer/completeness tests**: NULL isn't zero and readers, streams, caches/access don't become compatible from DDL success.
- **Breaking paid/active/period/refund definitions need explicit metric/gold versions**: retain old contracts/history, not silently replacing meaning under one column.
- **Fabric copies metadata, not data/full access**: refresh, gateway/owners, assignments/credentials and stage-position binding differ. [V1][V2]
- **Databricks history/readers and Snowflake LIVE/defaults differ**: schema changes can stop streams/leave old rows;initial V1-only unversioned requests can use LIVE. Config snapshots don't freeze data/RLS. [V3–V6]
- **Five data/semantics/Agent/cache/access/rollback scopes differ**: native updates don't migrate every customer. Qualify canary/contracts before promotion, not green as zero downtime. [V7–V9]

## 🎯 Customer and architect Q&A

### Q1: Why not change one SQL expression when paid users becomes period-end active subscriptions?

Meaning, period and denominator change, not only format. Approve old/new definitions/refunds/cancellations/renewals/cutoffs, version metrics/gold/semantics/Agents and retain existing consumer contracts. Reusing a column silently mixes dashboards, caches, reports/chats. Compare canonical queries on fixed approved cohorts/periods and plan migration/disputes. Models don't approve the definition;no real customer data run here.

### Q2: Why can new columns/automatic evolution affect streams and historical metrics?

Databricks schema changes conflict with writers and terminate reader streams;old rows receiveNULL, not correctly backfilled values. [V3] Streaming query/static-dimension changes don't recompute prior rows. [V4] Qualify nullable/types/renames, mappings, reader compatibility/checkpoints/retention;use per-write scope, not global autoMerge for all changes. Review backfills/corrections and single writers. Metadata drops do not prove physical erasure.

### Q3: Why can successful Fabric deployment leave production access/data different?

Metadata copies require initial refresh/gateway mapping;deploying users become cloned-model owners/new-workspace admins. [V1] Existing targets can retain IDs/URLs/permissions, but data, assignments, schedules/credentials aren't copied. Never equate development and production authorization. Cross-pipeline autobinding uses positions/equal stage count, not names;parameter rules affect binding. Agent configurations/templates arePreview and PrepAI imports switch settings without verified answers or automatic later sync. [V2] Accept each layer separately.

### Q4: Do named Snowflake Agent versions freeze answers and all unversioned traffic?

They freeze configurations, not source data/schema/current roles/metrics/citations. [V5][V6] Initial CREATE/CREATE OR REPLACE with only VERSION$1 and LIVE sends unversioned requests to LIVE, even if DEFAULT resolves VERSION$1. Later commits send unversioned traffic to DEFAULT, typically latest committed; aliases can change. Pin versions/approved aliases and avoid resetting production with CREATE OR REPLACE. Config rollback doesn't undo persistent migrations, exports, schema/access changes.

### Q5: Why don't BigQuery/AWS schema operations upgrade every consumer?

BigQuery search confirms addition/mode/nested/inlineschema constraints, not historical completeness or every app;no Google deployment tested. [V7] Athena applies schema-on-read without rewriting files;formats/name-ordinal/partition settings differ. [V8] Glue5.1/6.1 features differ;6.1 MV replacement performs full refresh retaining name/grants, but system-managed MV schema evolution is unsupported. [V9] Inventory producers, gold/MV, BI/Agent, caches/exports and current identities rather than one-feature migration.

### Q6: What is a controlled release/rollback and full TCO?

Classify compatible versus semantic-breaking changes, pin data/source/schema/metric/Agent/model/connections/policies, and test per tenant/cohort/canonical query, NULL/history/templates/access/caches/exports. Retain old contracts/single active writer, shadow/canary then approved promotion. Rollback includes persistent backfill/checkpoint/data and emitted results, not alias only. Include dual runs, backfill, restarts/full refresh, query/BI/AI, storage/cache, identity/audits/support/customer migration. The200-consumer crossover is synthetic;no zero-downtime/native model proof.

## 🧭 Architecture, decision tree and sequence

Separate SaaS producer/schema/semantics. Old/new gold,BI/Agents/caches have explicit contracts/current identities. Shadow/canary approval precedes promotion;single-writer/data rollback isn't config-alias magic.

```mermaid
flowchart TD
 A[SaaS metrics upgrade] --> B[Old/new contracts/current tenants]
 B --> C{Compatible schema only?}
 C -->|Yes| S[Producer/consumer NULL/type/streams]
 C -->|No| V[Explicit gold/semantic/Agent versions]
 S --> H[History backfill checkpoints caches exports]
 V --> H
 H --> P[Pin consumer/Agent versions/current roles]
 P --> R{Canonicalquery/tenant/canary evidence ready?}
 R -->|No| X[HOLD;no zero or silent overwrite]
 R -->|Yes| G[Approved promotion/singlewriter]
 G --> D[Separate data/config/result rollback]
```

```mermaid
flowchart LR
 B[Approved definitions] --> D[Producer/schema contracts]
 D --> O[Oldgold/consumer]
 D --> N[Newgold/backfill]
 O --> C[BI Agent caches]
 N --> C
 C --> T[Canonical/current tenant tests]
 T --> R[Approved canary/promote]
 R --> A[Explicit production version]
 P[Identity policies periods history checkpoints] -.-> D
 P -.-> T
 A --> K[Data/config rollback/corrections]
```

```mermaid
sequenceDiagram
 participant B as Metric owner
 participant D as Data pipeline
 participant A as Consumer
 participant T as Tester
 participant R as Reviewer
 B->>D: Approved definitions/versions
 D-->>A: Old/new contracts
 A-->>T: Version/query/cache/role evidence
 T-->>R: History/NULL/tenant comparison
 R-->>A: Promote orHOLD
 Note over B,R: Config aliases don't freeze sources orundo persistent changes
```

![SaaS metrics: data/schema→semantics/Agents→reviewed release](enterprise-data-ai-20261225/saas-semantic-schema-release/architecture.en.svg)

**Schemas, semantics, history, Agent defaults, current access and rollback differ. No production changes or zero downtime promised.**

## 📊 Platform and architecture decision matrix

| Platform | Schemas/data | Semantics/consumers | Identity/version | Release/rollback | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [V1][V2] | Metadata notdata/refresh/gateway | PBI/Agent/PrepAI differ | Target assignments/owners independent | Stageposition/canary/data rollback | Dualruns/refresh/query/AI |
| Databricks [V3][V4] | Writerconflicts/readers stop/NULL | Oldrows/static joins notrerun | Per-write/version/currentUC | Backfill/checkpoints/singlewriter | Restart/recompute/storage/AI |
| Snowflake [V5][V6] | Sources notfrozen byAgent | Semantics/LIVE/named/default | InitialunversionedLIVE/currentroles | Pin/alias/data rollback separate | Refresh/query/Agent/audits |
| BigQuery [V7] | Addition/modes bounded;PoCpending | Gold/MV/BI/Agent separate | Consumer/currentroles/version | Canonical/canary/backfill | Query/backfill/storage/AI |
| AWS [V8][V9] | Readschema notrewrite/versions | MVrefresh/systemmanaged limits | Name/grants aren'tcurrenttenantproof | Format/partition/consumers | Refresh/storage/query/AI |

Not zero-downtime/schema-coverage/Agent accuracy rankings. ALM helps but semantics/access/history/consumers need verification.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month:N migrating consumers.Custom support A=5200+80N;integrated contracts/canary B=17200+20N.Not deployment/rollback/model prices.

`A = 5200 + volume × 80; B = 17200 + volume × 20`

| Migrating consumers N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 40 | 8,400 | 18,000 |
| 200 | 21,200 | 21,200 |
| 400 | 37,200 | 25,200 |

Synthetic version-support crossover: **200** SaaS consumers. 200 is maintenance arithmetic, not zero downtime, compatibility, accuracy or real prices.

No production schemas/access/deployment/backfill/rollback or nativeSLA/Agent tested.Unknown/HOLD retained.


## 🛠️ Presales and production checklist

- [ ] Approve old/new meaning/grain/periods
- [ ] Classify compatible/breaking
- [ ] Qualify producers/readers/NULL/types/streams
- [ ] Plan history/backfill/checkpoints/corrections
- [ ] Bind gold/BI/Agent/cache/export versions
- [ ] Test tenant/owners/assignments separately
- [ ] Pin default/aliases;don't resetprod
- [ ] Canonical/tenant/canary evidence
- [ ] Separate singlewriter/promotion/rollback approval
- [ ] Quote dualrun/restarts/refresh/AI/migration

### Daily capability radar (verified vs unverified)

Databricks December 23 qualifies stream termination/new-columnNULL, not automatic zero downtime. [V3] Snowflake initialV1/LIVE/default andFabric binding/metadata contracts verified. [V1][V5] Glue6.1 capabilities version-qualified;no December 25/26launch ormeasured release breakthrough. [V9]

### Sources / 来源

- **[V1] [Fabric deployment process](https://learn.microsoft.com/en-us/fabric/cicd/deployment-pipelines/understand-the-deployment-process)** — Fetched:metadata notdata,initialrefresh/gatewaymapping/ownership;existingtargetID/URL/permissions retained,roleassignments/credentials/schedules notcopied. Autobindingcrosspipeline usesstageindex/samecount notdisplaynames;newUI/plansPreview.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V2] [Fabric Agent semantic configurations](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-semantic-model-sources)** — Fetched:templates/configsPreview versusDAXGA;PrepAIimports switchactiveconfig/verifiedanswers excluded/lateredits notautosynced. Source schema selection isn'tpermissions.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V3] [Databricks schema evolution](https://docs.databricks.com/aws/en/tables/update-schema)** — Fetched December23:schemachanges conflictwriters/terminatestreamreaders;newcolumns existingrowsNULL;per-write evolution preferred,rename/type/drop have specificrequirements. Metadata dropdoesn'tphysicallyerasefiles.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V4] [Databricks streaming history](https://docs.databricks.com/aws/en/ldp/concepts/streaming-tables)** — Fetched December23:queryupdates don'treprocess oldrows,staticjoins don'trecompute dimensions;fullrefresh/source/history implications mustreview. Not zero-downtime semanticmigration.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V5] [Cortex Agent versioning](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents-versioning)** — Fetched:LIVE mutable/named versions immutable/default aliases;initial VERSION$1-only unversioned traffic served LIVE;CREATE OR REPLACE resets initial state. Agent config snapshot isn't underlying data/schema/access snapshot.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V6] [Snowflake semantic views](https://docs.snowflake.com/en/user-guide/views-semantic/overview)** — Fetched:logicalfacts/metrics/dimensions/relationships;Cortexreadsdefinitions/physicaldata,semanticview ismetadata. Businessrules/permissions/versionedconsumers separate.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V7] [BigQuery schema updates](https://docs.cloud.google.com/bigquery/docs/managing-table-schemas)** — Current officialsearch:nullable/repeatedaddition andinline schemamode/record restrictions,not arbitraryhistory rewriting. FullGoogleretrieval unavailable;actualdeploy/consumerbehavior nottested.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V8] [Athena schema-on-read](https://docs.aws.amazon.com/athena/latest/ug/handling-schema-updates-chapter.html)** — Fetched:schemasappliedonread notrewritingdata;format/name-versus-ordinal andpartitionproperties differ. Tablealter success isn't metric/consumer compatibility.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V9] [Glue materialized views](https://docs.aws.amazon.com/glue/latest/dg/materialized-views.html)** — Fetched:5.1+base,6.1specificincremental/replace/LFfeatures;replace definitionfullrefresh/name/grantsretained,systemmanaged schemaevolution unsupported. Not universalSQL/Agent migration.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> For SaaS product/metrics, Data+AI, identity/SRE/customer owners.Public/synthetic study, no deployments/rollback/business certification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
