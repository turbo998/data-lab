# Retail data-lifecycle FAQ: why can history and RAG copies remain after Gold stops returning a customer record?

> [中文](retail-data-erasure-derived-copy-lifecycle-selection-faq.md) · [H5](enterprise-data-ai-20261222/retail-data-erasure-derived-copy-lifecycle/workbench.en.html) · [7-Card](enterprise-data-ai-20261222/retail-data-erasure-derived-copy-lifecycle/cards.en.html)
> Synthetic lifecycle planning only; no personal records, identity checks, deletion/VACUUM, retention changes or legal certification. Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Accept online suppression, derived copies, retained history and physical disposition separately**: a successful DELETE or empty query does not certify every copy.
- **Choose A for controlled manual workflows** on a small stable inventory, or B for versioned orchestration when cross-system copies justify ownership. Both obey the same authorization/retention contract.
- **Delta logical deletion may not rewrite files**: deletion vectors, rewrites, expired files, logs and caches have different lifecycles; one VACUUM is not global completion. [P1][P2]
- **One-to-many RAG chunking is a key gate**: current AI Search/Foundry IQ documentation excludes both described soft-delete strategies from one-to-many indexing. Parent absence does not prove child cleanup. [P3]
- **Time Travel, Fail-safe, versions and independent backups/exports differ from live queries**: an ordinary S3 404 can mean a delete marker rather than erased versions. [P4–P7]
- **Never disable protection to manufacture completion**: authorized owners resolve holds/recovery conflicts and explicit exceptions, with minimized evidence rather than automatic legal-compliance claims.

## 🎯 Customer and architect Q&A

### Q1: Why is one completed boolean insufficient?

Qualified processes first establish rights, identity, approved scope/purpose and retention constraints. Track online availability, derived copies, retained history/backups/exceptions and qualified physical-disposition evidence separately. Failures, unknowns and required retention cannot be hidden behind one successful API. Inventory Bronze/Silver/Gold, snapshots/clones, recipients/exports, indexes/caches and backups. This is planning support, not legal interpretation or a real personal-data operation.

### Q2: Does row deletion plus VACUUM erase all Fabric/Databricks data?

No global guarantee. Metadata/deletion vectors can hide values without rewriting current files; qualified rewrites leave older files subject to retention and later eligible cleanup. [P1][P2] Logs, shallow clones, disk caches and LITE/FULL semantics differ; LITE does not remove every unlogged file. Fabric maintenance Preview success is scoped job evidence. Approve reader/recovery/retention contracts first; do not disable safety checks or arbitrarily shorten history to claim instant completion.

### Q3: Why can RAG chunks remain after deleting a parent?

Source change detection is not deletion detection. The current AI Search/Foundry IQ page requires initial-policy planning; adding a later policy/reset does not repair earlier orphaned records, and native blob soft-delete has storage/versioning/timing constraints. [P3] Both described soft-delete strategies explicitly exclude one-to-many indexing. Design qualified parent/revision-to-child keys, authorized disposition and per-item evidence. Do not disable object protection to fit a connector. Temporary retrieval absence is not complete index/cache lifecycle proof.

### Q4: Why are Snowflake/BigQuery retention windows not immediate-erasure promises?

Time Travel intentionally preserves changed/deleted data. Snowflake effective minimum retention, object types and applicable Fail-safe transitions must be qualified; setting Time Travel to zero does not mean immediate physical disposition. [P4] BigQuery also documents additional Fail-safe retention; only official indexed evidence was available, not project configuration or an erasure deadline. [P5] Independent backups/clones/replicas/exports are separate assets. Authorized owners resolve conflicts, rather than deleting protection or audit evidence to turn status green.

### Q5: How do AWS table deletion and an S3 404 differ?

Athena/Iceberg rewrites, snapshot expiration and orphan removal have table-format/retention scope. S3 object versions and protection are separate. [P8] A simple versioned-object delete creates a marker; normal GET/listing can hide current content without erasing earlier versions. [P6] Object Lock retention/holds protect specific versions, unaffected by adding a marker. [P7] Neither DROP, row DELETE nor 404 proves all physical copies gone. Use approved inventory/policies and preserve holds; no protection bypass is provided or performed.

### Q6: How can restored backups avoid reintroducing restricted data?

Before reopening a recovered product, an approved restore workflow must reconcile restored revision/time, subsequent authorized lifecycle/restriction records and derived rebuild scope under owner review. Minimize controlled evidence instead of copying full personal records into deletion audit tables. Recipients/exports need explicit ownership/receipts/unknown states. Models or historical conversations, if in approved scope, need separate assessment: deleting vectors is not proof of removing model influence. No restore, reidentification or model operation was executed.

### Q7: What should TCO measure instead of fastest retention bypass?

For N approved requests/month, synthetic A controlled manual workflow = 1500 + 40N and B versioned orchestration = 6500 + 15N intersect at 200 requests. Match assets, identity/approval, retention/holds, per-copy evidence, restore/reopen and review SLO; neither bypasses provider/legal retention. These are not deletion prices, legal deadlines or physical speeds. Include lineage, connectors/rights, child mappings, downstream receipts, backups/caches, exceptions, minimized evidence, restore drills and owner operations. Authorized synthetic/sandbox PoCs cover metadata-only deletion, orphan chunks, late indexers, markers, holds, unknown recipients and restoration. No deletion rate, all-copy latency or compliance certification was measured.

## 🧭 Architecture, decision tree and sequence

Approved scope/lineage and retention gates precede native lifecycle workflows. Separate online, derived, historical/exception and physical evidence; review restoration before reopening. Empty queries or agent answers cannot close the request.

```mermaid
flowchart TD
 A[Approved customer lifecycle request] --> B[Qualify identity purpose rights and assets]
 B --> C[Inventory sources lakehouse indexes shares exports history]
 C --> D{Retention holds and recovery constraints resolved?}
 D -->|No/conflict| E[Owner decision; explicit pending/retention exception]
 D -->|Yes| F{Small stable inventory with controlled manual evidence?}
 F -->|Yes| G[Qualified manual per-system workflow]
 F -->|No| H[Versioned orchestration and qualified connectors]
 G --> I[Separate online derived historical physical evidence]
 H --> I
 I --> J[Preserve unknown failure and retained states]
 J --> K[Restore/reopen review and scoped owner close]
```

```mermaid
flowchart LR
 R[Approved identity scope and purpose] --> L[Asset/copy lineage inventory]
 L --> P[Retention hold and recovery gate]
 P --> O[Qualified per-system lifecycle orchestration]
 O --> T[Source and lakehouse states]
 O --> I[Search/chunk/cache states]
 O --> B[History backup export recipient states]
 T --> E[Per-copy evidence pending and exceptions]
 I --> E
 B --> E
 E --> V[Owner review and scoped completion]
 V --> S[Restore/reopen and approved restriction gate]
```

```mermaid
sequenceDiagram
 participant O as Authorized owner
 participant L as Lifecycle coordinator
 participant C as In-scope systems
 participant R as Restore gate
 O->>L: Approved identity scope retention and purpose
 L->>L: Inventory copies keys holds and recovery
 L->>C: Qualified authorized per-system workflow
 C-->>L: Scoped evidence or pending/hold/failure
 L-->>O: Online derived historical physical states separately
 O->>L: Approve scoped close or retain exception
 R->>L: Restored revision and approved restrictions
 L-->>R: Owner-reviewed reopen decision
 Note over O,R: No personal records, deletion, retention changes or protection bypass
```

![Customer data lifecycle: online, derived and retained states](enterprise-data-ai-20261222/retail-data-erasure-derived-copy-lifecycle/architecture.en.svg)

**Invisible is not all-copy erasure; logical deletion is not instant physical disposition; parent deletion is not all chunks; retention and holds are not bypassed.**

## 📊 Platform and architecture decision matrix

| Platform | Good fit | Lifecycle mechanism | Required boundary | TCO/PoC focus |
| --- | --- | --- | --- | --- |
| Fabric [P1][P3] | Delta plus qualified derived/retrieval paths | Logical changes/rewrite/retained-file cleanup | Job is not global proof; chunks separate | Lineage/Preview scope/retention/index keys/review |
| Databricks [P2] | Governed Delta with derived products | Metadata-only rewrite and old-file lifecycle | Current/history/log/cache/clone and mode differ | Data/caches/recipients/recovery/evidence/ops |
| Snowflake [P4] | Warehouse and independent copies | Time Travel/applicable Fail-safe/other assets | Effective retention/types; zero is not instant erase | History/clones/exports/exceptions/restore |
| BigQuery [P5] | Tables and GCP downstream assets | Time Travel plus additional Fail-safe | Indexed evidence only; no project physical deadline | Configuration/exports/derived owners/evidence |
| AWS Lakehouse [P6–P8] | Iceberg and S3 versions/protection | Snapshots/orphans separate from versions/holds | Marker 404 is not version erasure; preserve locks | Tables/versions/holds/recipients/restore/owner |

Compare auditable lifecycle responsibility, not fastest protection bypass. Tables, versions, retrieval, recipients and backups require separate evidence.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month; N approved requests under matched assets/retention/holds/evidence/restore/review SLO. A controlled manual workflow, B versioned orchestration. Not deletion prices, legal deadlines or erasure latency.

`A = 1500 + volume × 40; B = 6500 + volume × 15`

| Approved lifecycle requests/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 20 | 2,300 | 6,800 |
| 200 | 9,500 | 9,500 |
| 2,000 | 81,500 | 36,500 |

Synthetic lifecycle implementation crossover: **200** approved lifecycle requests/month. 200 requests is only a budget intersection, not physical erasure or privacy compliance.

No personal data or DELETE/VACUUM/index deletion/restore, retention/lock/rights changes. No all-copy latency, deletion rate, model-influence removal or legal/privacy certification. GCP is official-indexed evidence only.


## 🛠️ Presales and production checklist

- [ ] Approve identity/rights/purpose/assets/owners
- [ ] Inventory sources/lakehouse/chunks/caches/shares/exports/backups
- [ ] Owners resolve retention/holds/recovery; no bypass
- [ ] Separate logical/rewrite/expiry/physical evidence
- [ ] Handle one-to-many child keys and old orphans explicitly
- [ ] Preserve per-copy pending/failure/retention exceptions
- [ ] Review restored revisions/restrictions before reopening
- [ ] Minimize evidence rather than duplicate personal records

### Daily capability radar (verified vs unverified)

Current AI Search/Foundry IQ docs explicitly exclude one-to-many indexing from the two described soft-delete strategies, with first-run/versioning/timing constraints. [P3] Databricks distinguishes metadata-only purge, old retention, modes and cache; Fabric maintenance has Preview scope. None certifies immediate all-copy erasure. [P1][P2]

### Sources / 来源

- **[P1] [Fabric lakehouse Delta table maintenance](https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-table-maintenance)** — Logical changes, deletion-vector merge and retention-qualified removal of unreferenced files differ. Maintenance activity has Preview scope. Short retention can harm readers/history; this study neither changes retention nor disables safety checks.; accessed 2026-12-23.
- **[P2] [Databricks vacuum and metadata-only deletes](https://docs.databricks.com/aws/en/tables/operations/vacuum)** — Metadata-only deletes can leave data in current physical files until qualified rewrite, followed by retention-qualified old-file removal. Logs, shallow clones, disk caches and LITE/FULL modes have separate semantics. No maintenance jobs executed.; accessed 2026-12-23.
- **[P3] [Foundry IQ (Azure AI Search) changed/deleted blob indexing](https://learn.microsoft.com/en-us/azure/search/search-how-to-index-azure-blob-changed-deleted)** — Change detection is not deletion detection. Policy must exist from initial indexing; native soft-delete has storage/versioning/timing constraints. Neither described soft-delete strategy applies to one-to-many indexing; child documents need a separately qualified deletion path. No indexes or source blobs changed.; accessed 2026-12-23.
- **[P4] [Snowflake Time Travel](https://docs.snowflake.com/en/user-guide/data-time-travel)** — Changed/deleted historical data is retained under Time Travel and applicable Fail-safe lifecycle. Disabling Time Travel is not immediate physical erasure; effective minimum retention and object types matter. Independent backups/clones/exports need their own inventory.; accessed 2026-12-23.
- **[P5] [BigQuery time travel and fail-safe retention](https://docs.cloud.google.com/bigquery/docs/time-travel)** — Official indexed documentation describes retained changed/deleted data and an additional fail-safe period. Direct retrieval failed; current project/object-specific retention was not queried. No precise erasure deadline is inferred.; accessed 2026-12-23.
- **[P6] [Amazon S3 delete markers](https://docs.aws.amazon.com/AmazonS3/latest/userguide/DeleteMarker.html)** — A simple versioned-object delete creates a current delete marker; ordinary reads/listing can hide older data without erasing object versions. This study does not issue deletion/listing requests.; accessed 2026-12-23.
- **[P7] [Amazon S3 Object Lock](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html)** — Retention and legal holds protect specific object versions; adding a delete marker does not remove that protected version. Legal/retention conflicts require authorized owner disposition, never bypassing holds or immutable protections.; accessed 2026-12-23.
- **[P8] [Athena Iceberg table maintenance](https://docs.aws.amazon.com/athena/latest/ug/querying-iceberg-data-optimization.html)** — Compaction rewrites files with row-level deletes; vacuum performs retention-qualified snapshot expiration/orphan removal. A table-format lifecycle is distinct from S3 object-version/Object Lock lifecycle. No SQL or retention modifications executed.; accessed 2026-12-23.

> Lifecycle architecture/synthetic budgets; no deletion or physical/legal-compliance certification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
