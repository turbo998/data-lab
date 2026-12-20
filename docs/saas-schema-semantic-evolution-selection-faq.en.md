# SaaS schema evolution FAQ: format compatibility is not metric, permission or retrieval compatibility

> [中文](saas-schema-semantic-evolution-selection-faq.md) · [H5](enterprise-data-ai-20261220/saas-schema-semantic-evolution/workbench.en.html) · [7-Card](enterprise-data-ai-20261220/saas-schema-semantic-evolution/cards.en.html)
> Synthetic SaaS upgrades/budget; no real schema changes, pipeline stops, customer replay or deployments. Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric** versions gold/BI contracts, but PostgreSQL mirror DDL needs restart/reseed and source rights don't propagate. A column addition is not the entire upgrade.[E1][E10]
- **Databricks** evolves schemas with write/stream constraints; view replacement can clear tags/direct policies and clients support different features.[E2][E3][E4]
- **Snowflake** file/Snowpipe evolution differs from Openflow CDC; renames can be soft drop/add, old rows null and incompatible precision/types stop replication.[E5][E6]
- **BigQuery / AWS** separate schema/index/metadata and registry mode/checkpoint scopes. Format compatibility doesn't preserve gold metrics or every historical consumer.[E7][E8][E9]
- **Common rule**: version schema/semantics/access/index/clients, preserve unknowns, approve dual-version cutover and retain new writes for rollback.

## 🎯 Customer and architect Q&A

### Q1: Which customer behavior must stay stable?

Tenants upgrade at different times. New fields can create nulls/duplicate joins or change sales/tax meaning. Define producer/public/semantic/consumer versions. Readable additions can change calculations/filters/exports; DDL success is not customer acceptance.

### Q2: Structural or semantic change?

Added fields/nullability/type range are structure; tax/net sales/business-day/order-shipping dates/missing meaning are semantics. Specify preserved old results versus new explicit metrics. Keep originals/quality, never zero unknowns or expand old-customer access automatically.

### Q3: Why budget mirror replay?

Current PostgreSQL mirror DDL requires stop/restart; starting reseeds all tables. Source rights don't transfer and unsupported/overflow values can be absent/null. Reconcile mirror/gold/BI/templates/access separately. Authorize downtime/backlog changes; none performed.[E1][E10]

### Q4: Enable evolution globally?

Databricks prefers per-write evolution over session autoMerge. Schema changes conflict with writes/terminate reading streams; mapping/widening/client support differ. View replacement may clear governed tags/direct policies. Validate data/policies/clients together, not temporary broader permissions.[E2][E3][E4]

### Q5: Why two columns after Snowflake rename?

Openflow treats rename as drop/add, retains old soft-deleted columns and doesn't backfill older rows into new columns. Null current fields don't erase historical values. File/COPY/Snowpipe parameters/privileges/architectures differ; ordinary INSERT doesn't evolve and missing evolution records don't prove no change.[E5][E6]

### Q6: How migrate BigQuery and AI indexes?

Added modes/metadata visibility differ; tables.get confirms schema, not semantics. AI Preview restricts indexed-column/table operations, requiring lifecycle/rebuild/model/access/recovery planning. Migrate consumers deliberately; free DDL doesn't make upgrades free.[E7][E8]

### Q7: Does BACKWARD mean every old client is safe?

No. Modes/checkpoints define comparison ranges; deserialize compatibility doesn't preserve units/joins/metrics/policies or all historical versions. Free registry excludes stream/replay/storage/testing/operations costs.[E9]

### Q8: How cut over/roll back?

Isolated source/silver/gold/policy/index/template/client tests precede explicitv1/v2 routing/deprecation. Approve tenant cutovers with state/rows/amounts/cohort/access checks. Unknowns stay out. Rollback handles mappings/code/policies/new writes, not only removing columns. This is a design, not execution.

### Q9: How compare TCO?

Match customer versions/changed bytes/backfill/reseed/index/client work/downtime/lag/rollback. Include dual storage/compute/source reads/cache/index/policy tests/reconciliation/people. Cheap DDL or one mode doesn't prove lowest TCO; unsupported old clients retain safe paths.[E1][E2][E4][E8][E9]

## 🧭 Architecture, decision tree and sequence

Version producer schemas, silver quality and gold semantics separately. Include policies/indexes/clients, approve dual routing/replay, validate state/results/access and preserve new-write evidence for rollback.

```mermaid
flowchart TD
 A[Tenant data upgrades] --> B{Existing estate?}
 B -->|Fabric| F[Mirror/reseed/gold/templates]
 B -->|Databricks| D[Per-write/streams/policy preservation]
 B -->|Snowflake| S[File versus Openflow]
 B -->|BigQuery| G[Schema/index/metadata]
 B -->|AWS| W[Registry mode/checkpoint/pipeline]
 F --> C[Schema semantics policy index clients]
 D --> C
 S --> C
 G --> C
 W --> C
 C --> T[Safe dual versions/replay/result-access tests]
 T --> H[Approved tenant cutover/rollback]
```

```mermaid
flowchart LR
 P[Producer schema] --> S[Silver originals/quality/version]
 S --> G[Goldv1/v2 semantics]
 G --> C[Consumer contracts/routing]
 A[Policy/identity] --> C
 I[Index/model/template versions] --> C
 C --> V[State/amount/cohort/access checks]
 V --> H[Approved cutover]
 H --> R[Rollback/new-write handling]
 B[Replay/backfill/source plan] --> S
 D[Audit/client support] --> V
 D --> R
```

```mermaid
sequenceDiagram
 participant P as Producer
 participant S as Silver/gold
 participant V as Acceptance
 participant C as Client versions
 participant R as Rollback
 P->>S: Approved structure/semantics/replay
 S->>V: v1/v2 state/results/policy/index
 V-->>C: Allowed versions/verified limits
 C->>C: Approved tenant cutover
 C-->>R: New writes/results/access evidence
 R->>V: Restore mappings/code/policy/replay
 Note over S,C: DDL/registry success isn't semantic compatibility
```

![SaaS upgrades separate schema, semantics, policies and consumers](enterprise-data-ai-20261220/saas-schema-semantic-evolution/architecture.en.svg)

**Format compatibility, DDL success and correct upgrades differ; defaults/rollback deletions cannot hide access, unknowns, historical consumers or new writes.**

## 📊 Platform and architecture decision matrix

| Platform/architecture | Buyer/evolution path | Upgrade/access limits | Build/operate cost | TCO/rollback gate |
| --- | --- | --- | --- | --- |
| Fabric [E1][E10] | Mirror/silver/gold/BI versions | PG restart/reseed, rights not inherited, templates separate | Source/replay/metrics/agent coordination | Source/dual versions/compute/pause/review |
| Databricks [E2][E3][E4] | Per-write/mapping | Write conflicts/stream stops/view-policy/client support | Coordinated schema/policy/consumer code | Replay/index/versions/runtime/client tests |
| Snowflake [E5][E6] | COPY/Snowpipe/Openflow | Soft drop/add/null/backfill/precision/tracking differ | Connector/files/semantics maintained separately | Source/warehouse/runtime/reseed/fields/reconcile |
| BigQuery [E7][E8] | DDL/semantics/AI index | Modes/metadata lag/index-schema-backup limits | Schema/query/index/recovery/consumer migration | Query/storage/model/rebuild/versions/people |
| AWS [E9] | Registry/pipeline/gold | Mode/checkpoint format, not semantics/policies | Producer/consumer/history/access coordination | Free registry, paid stream/replay/storage/testing/operations |

Match client versions/semantic/access contracts. Nullable fields/soft history/metadata delays aren't business zeros.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A compatible transition versus B isolated dual versions, GB validation/replay/month, identical consumer/access contracts. Not provider rates or measured downtime.

`A = 1000 + volume × 7; B = 3500 + volume × 2`

| GB validation/replay per month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 1,700 | 3,700 |
| 500 | 4,500 | 4,500 |
| 2,000 | 15,000 | 7,500 |

Synthetic evolution-path crossover: **500** GB validation/replay per month. Add source reads/dual versions/index/backlog/reconciliation/rollback, not compatibility/results proof.

PoC targets, not measurements: matched tenant versions/add-rename-types/null/streams/CDC/policies/index/templates/amounts/rows/backfill/cutover/rollback. No real DDL/stops/deletion/deployment.


## 🛠️ Presales and production checklist

- [ ] Version producer/public/semantics/consumers first
- [ ] Own null/default/unit meanings
- [ ] Verify mirror/CDC DDL/reseed/source access
- [ ] Per-write/stream/client support matrix
- [ ] Preserve/retest view tags/policies
- [ ] Migrate index/model/templates with schema
- [ ] Approve safe tenant dual routing/cutover
- [ ] Handle new writes/rollback, budget dual/replay/review

### Daily capability radar (verified vs unverified)

Verified: Dec15 Databricks schema/write-stream constraints, view preservation Preview/client differences; Fabric PG restart/reseed; Openflow soft rename versus file evolution; BigQuery AI Preview schema/backup limits. Compatibility/DDL success isn't measured zero-downtime, no same-day launch claimed.[E1][E2][E3][E4][E5][E6][E8]

### Sources / 来源

- **[E1] [Fabric PostgreSQL mirror limits](https://learn.microsoft.com/en-us/fabric/mirroring/azure-database-postgresql-limitations)** — Nov 5: existing-table DDL unsupported without stop/restart, restart reseeds tables, source rights not propagated, unsupported/overflow types can be absent/null.; accessed 2026-12-21.
- **[E2] [Databricks schema evolution](https://docs.databricks.com/aws/en/tables/update-schema)** — Dec 15: concurrent-write conflicts/stream-reader termination, per-write evolution preferred, column mapping/type changes and new-column nulls.; accessed 2026-12-21.
- **[E3] [Databricks policy preservation](https://docs.databricks.com/aws/en/data-governance/unity-catalog/abac/requirements)** — CREATE OR REPLACE VIEW can clear governed tags/direct policies unless preservation Preview enabled; policy/runtime/source scopes distinct.; accessed 2026-12-21.
- **[E4] [OpenSharing reader features](https://docs.databricks.com/aws/en/opensharing)** — Provider/recipient client versions and feature support differ; type widening/column mapping not universal consumer compatibility.; accessed 2026-12-21.
- **[E5] [Snowflake file schema evolution](https://docs.snowflake.com/en/user-guide/data-load-schema-evolution)** — COPY/Snowpipe and specific streaming architectures; automatic additions/NOT NULL removal, privileges and tracking limits; ordinary INSERT doesn't auto-evolve.; accessed 2026-12-21.
- **[E6] [Openflow PostgreSQL changes](https://docs.snowflake.com/en/user-guide/data-integration/openflow/connectors/postgres/about)** — Rename is drop/add with soft-deleted historical column, new columns not backfilled; incompatible types/precision stop table replication.; accessed 2026-12-21.
- **[E7] [BigQuery schema updates](https://docs.cloud.google.com/bigquery/docs/managing-table-schemas)** — Added fields nullable/repeated rather than required, schema information can lag, tables.get current; replacing resources/DDL differ.; accessed 2026-12-21.
- **[E8] [BigQuery AI index lifecycle](https://docs.cloud.google.com/bigquery/docs/ai-index-overview)** — Preview with indexed-column rename/drop/type and table-copy/snapshot/clone constraints; dropping/recreating indexes has separate cost/lifecycle.; accessed 2026-12-21.
- **[E9] [AWS Glue Schema Registry](https://docs.aws.amazon.com/glue/latest/dg/schema-registry.html)** — Compatibility modes/checkpoints/data-format contracts and versions; free registry doesn't make streaming/data operations free or semantics invariant.; accessed 2026-12-21.
- **[E10] [Fabric semantic model sources](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-semantic-model-sources)** — Measures/examples/import configurations need retesting after renames/schema changes; source selection isn't authorization or live configuration merge.; accessed 2026-12-21.

> SaaS data-version architecture; synthetic costs/design only, no customer schema/access/runtime changes. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
