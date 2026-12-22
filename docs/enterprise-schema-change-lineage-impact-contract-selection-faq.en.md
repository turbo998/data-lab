# Enterprise schema-change FAQ: why is a blank lineage graph not permission to drop a column or redefine a KPI?

> [中文](enterprise-schema-change-lineage-impact-contract-selection-faq.md) · [H5](enterprise-data-ai-20261222/enterprise-schema-change-lineage-impact-contract/workbench.en.html) · [7-Card](enterprise-data-ai-20261222/enterprise-schema-change-lineage-impact-contract/cards.en.html)
> Synthetic impact-review architecture only; no production catalog scans, grants, schema changes, deletions or releases. Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Lineage is captured relationships, not a complete business inventory**: capture paths, time, identity, external assets and graph scope shape visibility.
- **Choose A for native lineage plus controlled review** on stable small scope; choose B for dependency contracts/orchestration when BI/Agent/API/export relationships justify ownership. Neither treats missing edges as approval.
- **Fabric workspace lineage is not all downstream scope**: one external upstream level and separate cross-workspace impact analysis have visibility/connector limits. [P1]
- **UC edges are not committed business success**: transaction lineage may persist after rollback; rename/checkpoint/UDF and history-source boundaries matter. [P2]
- **OpenLineage consumers do not discover every producer**: configured GCP/AWS capture and external mappings require owners. [P4][P5]
- **Schema changes need business contracts**: grain/types/units/nulls/rights/BI/agent/external references require regression and approval beyond node counts.

## 🎯 Customer and architect Q&A

### Q1: What can an empty graph mean?

No registered dependency, unsupported/unconfigured capture, an unexecuted path, time-window differences, masked visibility, missing external registration, changed identifiers or unexpanded graph. Record capture/time/rights/scope/asset revision and known external inventory, preserving unknowns. Fabric workspace and Snowflake visibility/expansion boundaries matter. [P1][P3] Use approved metadata rights/owner collaboration rather than automatically granting full source-data access to fill the graph.

### Q2: Which Fabric and UC scopes differ?

Fabric shows workspace items and one-level external upstream; cross-workspace downstream needs separate impact analysis. Viewer/source visibility and manual Mashup capture have limitations. [P1] UC aggregates supported paths across a metastore; external metadata registration and some automatic Power BI connections differ. [P2] Current UC docs distinguish Catalog Explorer historical retention from rolling system tables, so old blanket one-year claims are insufficient. Qualify UI filters, APIs/system tables and earliest captured dates separately.

### Q3: Why is an edge not proof a data task succeeded?

Edges may mean materialized movement, object reference or runtime reads/writes. Snowflake explicitly distinguishes movement from nonmaterialized dependencies. [P3] Databricks emits transaction lineage as reads/writes occur and retains events after rollback. [P2] An edge therefore does not prove committed Gold, quality, freshness, source rights, purpose or model validity. Independently inspect qualified job/release/quality evidence; missing evidence remains HOLD.

### Q4: Why maintain producers and asset identity after enabling OpenLineage?

Google's official indexed docs identify ProcessOpenLineageRunEvent as a consumer of supported events, not a scanner producing every external relationship. [P4] DataZone can automatically capture qualified Glue/Redshift/configured Spark paths while APIs/producers supplement external activity. [P5] Namespace/name/sourceIdentifier and asset revision mismatches can split or misconnect nodes. Arrival/history is not a complete inventory. Metadata may contain sensitive SQL/names and needs access/minimization governance too.

### Q5: How can a drop, rename or type/unit change be reviewed?

Fix change type, old/new schema/semantic revisions, capture/visibility scope, owners and known consumer contracts. UC documents that lineage is not preserved on renames; qualify explicit migration mapping and regression. [P2] Inventory SQL/views, pipelines, semantic models, BI, agent configuration/examples, APIs/exports and external consumers, not assume every prompt/offline artifact is runtime lineage. Test grain/nulls/units/time/rights/compatibility/rollback with approved fixtures and owner release/retirement windows. No schema changes were executed.

### Q6: Can one dependency catalog replace platform rights and tests?

No. It can preserve sourced/versioned/timestamped native/external/declared relationships and unknown coverage, not become automatically authoritative. Metadata visibility grants no source reads; tags/masking displays do not approve changes or enforce every downstream policy. Keep native asset/rights authority and actual regression evidence. Owners handle invisible/external mappings; do not copy secret SQL or private names into public archives. Distinguish unobserved, unconfirmed, stale and retired relationships.

### Q7: How should TCO avoid comparing node counts?

For N approved reviews/month, synthetic A native graph plus manual review = 1500 + 110N and B dependency contracts/orchestration = 6500 + 10N intersect at 50 reviews. Match assets/consumers/visibility/capture freshness/owner receipts/business-rights regression/rollback SLO. Missing external coverage cannot win merely on cost. Include capture/query, producers/identity mapping, history, sensitive metadata protection, external owners, fixtures, changes/rollback and on-call. Authorized synthetic/sandbox PoCs cover masked nodes, workspaces, renames, rollback edges, unexecuted consumers, external identity and stale edges. No live coverage, release rate or P95 was measured.

## 🧭 Architecture, decision tree and sequence

Native runtime/object relationships and external declarations retain their own source/scope/revision. Qualified mappings and owners form candidate impacts before independent business/identity/consumer regression and release approval.

```mermaid
flowchart TD
 A[Enterprise schema/KPI change] --> B[Approved assets and old/new revisions]
 B --> C[Qualify capture time rights and graph scope]
 C --> D[External relationships and owner contracts]
 D --> E{Coverage identity and ownership confirmed?}
 E -->|No| F[Explicit unknown/HOLD; preserve rights]
 E -->|Yes| G{Stable scope and controlled manual review?}
 G -->|Yes| H[Native graph plus qualified review]
 G -->|No| I[Dependency contracts and maintained producers]
 H --> J[Business identity consumer and rollback regression]
 I --> J
 J --> K[Owner-approved scoped release and retirement]
```

```mermaid
flowchart LR
 N[Native runtime lineage and object dependencies] --> M[Qualified asset/revision mapping]
 E[External producers and owner declarations] --> M
 M --> C[Capture time rights scope unknowns]
 R[Approved old/new schema and semantics] --> I[Candidate consumer impacts]
 C --> I
 I --> T[Business identity compatibility rollback tests]
 T --> O[Owner-approved release gate]
 O --> V[Observed consumer revisions and outcomes]
 V --> H[Versioned minimized impact evidence]
```

```mermaid
sequenceDiagram
 participant O as Change owner
 participant C as Lineage/catalog
 participant E as External owners
 participant T as Validation
 O->>C: Approved assets and old/new revisions
 C-->>O: Captured relations and scope/time/visibility limits
 O->>E: Qualified consumer confirmation
 E-->>O: Confirmed dependency or unknown
 O->>T: Impacts plus business/rights/rollback contract
 T-->>O: Qualified evidence or HOLD
 O->>O: Approve scoped release through existing process
 Note over O,T: No live scans, grants, schema changes or deployments
```

![Schema change: captured lineage to approved impact review](enterprise-data-ai-20261222/enterprise-schema-change-lineage-impact-contract/architecture.en.svg)

**No edge is not no dependency; an edge is not committed success; metadata visibility is not data-read authority; catalogs do not replace rights/tests.**

## 📊 Platform and architecture decision matrix

| Platform | Good fit | Relationship sources | Required boundary | TCO/PoC focus |
| --- | --- | --- | --- | --- |
| Fabric [P1] | Workspace and cross-workspace review | Local graph/one external upstream; impact separate | Viewer/connectors/workspace capture differ | Scope/external owners/regression/rights |
| Databricks [P2] | UC runtime and external assets | Supported queries/models/external paths | Rename/history/API scope; rollback edges; impact Beta | Producers/identity/history/consumers/outcomes |
| Snowflake [P3] | Database movement/dependencies | Native and qualified external visible graph | References not movement; rights/grouping/expansion | Supported objects/visibility/tags/separate tests |
| GCP [P4] | Knowledge Catalog with producers | OpenLineage consumer and configured sources | Consumer does not generate every relationship | Events/namespaces/arrival/history/external scope |
| AWS DataZone [P5] | Glue/Redshift/external products | Supported automatic paths plus APIs | Identifiers/history/producer-consumer visibility | Configuration/mapping/owners/events/regression |

Compare explainable capture, coverage and responsibility, not node counts/arrows/catalog switches as complete business dependencies.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month; N approved reviews under matched assets/consumers/coverage/identity/owners/regression/rollback. A native graph/manual review, B dependency contracts/orchestration. Not vendor prices or measured coverage.

`A = 1500 + volume × 110; B = 6500 + volume × 10`

| Approved change reviews/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 2,600 | 6,600 |
| 50 | 7,000 | 7,000 |
| 200 | 23,500 | 8,500 |

Synthetic impact-review implementation crossover: **50** approved change reviews/month. 50 reviews is only a budget intersection, not coverage, discovery speed or a platform limit.

No production catalog/SQL scans, grants, schema changes, deletions or deployments. No live dependency coverage, complete lineage, release success or P95. Google evidence is official-indexed only.


## 🛠️ Presales and production checklist

- [ ] Define old/new revisions and change type
- [ ] Record capture/time/rights/graph boundaries
- [ ] Separate native/external/manual provenance
- [ ] Owners qualify namespaces/identity/rename mappings
- [ ] Inventory BI/agent/API/export consumers beyond SQL
- [ ] Neither edges nor absence prove business state
- [ ] Test business/rights/compatibility/rollback independently
- [ ] Minimize metadata; preserve unknown HOLD and owner approval

### Daily capability radar (verified vs unverified)

Current UC lineage includes qualified model-service/provider/external paths while impact analysis has Beta scope. Explorer/system history and rollback-event semantics remain distinct. [P2] Fabric visibility/workspace limits and Google's consumer/producer split show why broader graphs still have coverage boundaries. [P1][P4]

### Sources / 来源

- **[P1] [Lineage in Microsoft Fabric](https://learn.microsoft.com/en-us/fabric/governance/lineage)** — Workspace lineage shows local items and one-level external upstream. Other-workspace downstream requires impact analysis. Viewer cannot see data sources; manual Mashup paths have coverage limitations. Absence in the current graph is not proof of no business dependency.; accessed 2026-12-23.
- **[P2] [Lineage in Databricks Unity Catalog](https://docs.databricks.com/aws/en/data-governance/unity-catalog/data-lineage)** — Supported runtime lineage, registered/external assets and some Power BI connections have distinct capture paths. Current docs distinguish Catalog Explorer historical retention from rolling system tables, and list rename/checkpoint/UDF/path/temp limitations. Transaction lineage can persist after rollback; it is not committed-business-success evidence. Impact analysis has Beta scope.; accessed 2026-12-23.
- **[P3] [Snowflake Data Lineage](https://docs.snowflake.com/en/user-guide/ui-snowsight-lineage)** — Tracks both materialized data movement and nonmaterialized object dependencies; permissions, supported objects and graph expansion/grouping govern visibility. Tag/masking views help review but do not automatically approve a schema change or certify full application dependencies.; accessed 2026-12-23.
- **[P4] [Google Knowledge Catalog OpenLineage integration](https://docs.cloud.google.com/knowledge-catalog/docs/open-lineage)** — Official indexed docs distinguish the Data Lineage API as an OpenLineage consumer from configured producers. Supported RunEvent versions are not support for every event type or a promise to discover all external processes. Direct retrieval failed; current project configuration was not inspected.; accessed 2026-12-23.
- **[P5] [Amazon DataZone data lineage](https://docs.aws.amazon.com/datazone/latest/userguide/datazone-data-lineage.html)** — Supported Glue/Redshift/configured Spark paths can capture automatically; external activities can be supplied through OpenLineage-compatible APIs. Namespace/name/sourceIdentifier mapping, history and producer/consumer visibility matter. It does not imply every S3/app/prompt dependency is automatically discovered.; accessed 2026-12-23.

> Impact-review architecture/synthetic budgets; no live scans, expanded rights or releases. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
