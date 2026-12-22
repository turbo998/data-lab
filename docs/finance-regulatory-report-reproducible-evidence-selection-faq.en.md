# Financial reporting FAQ: why are historical queries and read-only snapshots not a complete controlled evidence archive?

> [中文](finance-regulatory-report-reproducible-evidence-selection-faq.md) · [H5](enterprise-data-ai-20261222/finance-regulatory-report-reproducible-evidence/workbench.en.html) · [7-Card](enterprise-data-ai-20261222/finance-regulatory-report-reproducible-evidence/cards.en.html)
> Reporting-evidence architecture/synthetic budgets only; no real filings/accounts, legal/accounting advice, retention/locks/exports or cloud tests. Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Preserve the submission package**: actual output, qualified inputs/cutoffs, query/metric/FX/calendar/schema/runtime revisions, audiences and review records, not just timestamps.
- **Time Travel, snapshots, backups and WORM differ**; read-only data is not immutable metadata/retention, and locked storage does not prove correct calculations. [P1–P7]
- **Choose A for qualified native versions/backups plus equally controlled packaging**, or B for independent standardized report products. Both need approved archive controls.
- **Do not deny real native immutability**: Snowflake Backups/retention lock differs from Time Travel/Fail-safe, with explicit scope. [P3–P5]
- **Frozen data does not freeze all semantics/rights**; preserve definitions/dependencies/original approvals and corrections separately.
- **Qualified professionals approve applicable retention/holds/residency**, not this study or a product assessment certifying an entire customer solution.

## 🎯 Customer and architect Q&A

### Q1: Why can reruns differ despite historical data?

Metrics, FX/calendars, schemas, UDF/external references, SQL/DAX, runtimes and rounding/presentation can change. Preserve actual submitted artifacts with review/approval, then the input/definition versions explaining them. Corrections create linked new versions, not overwrite submissions. Today's agent output is not historical Finance approval. This designs evidence, not accounting recognition or regulatory interpretation.

### Q2: Why not use Time Travel as a multi-year archive?

Fabric Warehouse has configured windows while SQL endpoints have item/maintenance conditions; schema and source columns constrain historical reads. [P1] Databricks explicitly warns history is not archival backup, with log visibility distinct from data readability. [P2] Snowflake also has finite edition/object retention and current-schema behavior. [P3] Defaults are not legal periods, and no retention reduction or maintenance bypass is prescribed. Qualify actual preservation/recovery requirements first.

### Q3: Are Fail-safe, Backups and clones one insurance policy?

No. Fail-safe is last-resort provider best-effort recovery, not routine historical access. [P4] Current Backups are discrete immutable snapshots with optional irreversible retention lock, requiring cost/dependency review before applying. [P5] Backups/clones/history have different scopes and external references; backups do not include every account user/role. Do not deny native immutable options, or claim a lock preserves all report semantics/references/approvals. Authorized administrators/professionals design actual controls; nothing was created/deleted here.

### Q4: What do BQ snapshots and S3 Object Lock each prove?

Official BQ excerpts state snapshot data is read-only while metadata/access/expiration can change and restored standard tables can be writable. Direct retrieval failed, so verify complete current source/project limits. [P6] S3 Object Lock protects particular object versions, not every future latest-key reference or report logic. [P7] Bind exact versions/manifests to artifacts, with approved retention/holds/modes/privileges. This provides no bypass/removal methods or standalone customer-compliance certification.

### Q5: What belongs in a reproducible package?

Proposed evidence includes report/package/revision/period/submission-correction relations, actual output versions/integrity inventory, source snapshots/backups/watermarks, queries/parameters, metrics/FX/calendars/schemas/runtimes, scope/units/missingness/reconciliation, approval roles/workflow, audiences, retention/holds and recovery tests. Store necessary metadata, not credentials or excess personal data. Manifests link evidence rather than implement WORM/auth/legal approval. Recovery validates readable values/scope, not file existence alone.

### Q6: How do five platforms avoid exporting every table as CSV?

Fabric qualifies historical/clone sources and adds definitions/outputs/archive controls; Databricks preserves qualified versions/code/environments without history-as-backup; Snowflake separates history/Fail-safe/lockable Backups and excluded references; BQ qualifies snapshots/expiration/access without read-only-as-lock; AWS combines approved exports/snapshots and S3 version/retention controls without assuming query manifests contain every semantic/approval asset. [P1–P8] Minimize by reporting purpose and qualify formats/recovery without weakening controls.

### Q7: How compare TCO and acceptance fairly?

Both paths must include equal approved input preservation, output/definition packaging, access/retention/holds/recovery; Time-Travel-only is ineligible. Synthetic A native versions+package=2000+300N and B standardized independent packaging=11000+75N cross at N=40 matched packages/month, not rates. Include history/backups/versions/queries/locks/dependencies/review/reconciliation/recovery/exit/ops. Test beyond operational windows, schema/metric/FX changes, original-output comparison, denials/expiration/holds/recovery/corrections. No execution means no compliance, restoration-rate or performance claims.

## 🧭 Architecture, decision tree and sequence

Qualified inputs, definitions and actual submitted outputs form reviewable packages. Validate native history/backups and archive/access separately; corrections never overwrite original evidence.

```mermaid
flowchart TD
 A[Financial evidence and reproduction] --> B[Professionals approve scope period region retention holds]
 B --> C[Preserve original outputs inputs definitions approvals]
 C --> D{Native version/backup scope qualifies?}
 D -->|Yes| E[Native preservation plus controlled packaging]
 D -->|Cross-tool/dependency needs| F[Standardized products and qualified archives]
 E --> G[Validate retention locks access references recovery]
 F --> G
 G --> H{Windows values audiences approvals pass?}
 H -->|No| I[Explicit gap; no compliance/reproduction claim]
 H -->|Yes| J[Approve archival/recovery procedures]
 J --> K[Corrections create linked new revisions]
```

```mermaid
flowchart LR
 D[Approved source versions and watermarks] --> C[Versioned calculation and reconciliation]
 M[Metric FX calendar schema runtime definitions] --> C
 C --> O[Actual submitted output versions]
 O --> P[Reviewable report package manifest]
 D --> P
 M --> P
 A[Approval roles and submission/correction evidence] --> P
 P --> R[Qualified native backup and/or controlled archive]
 G[Approved access retention hold and residency controls] --> R
 R --> V[Restore and value/audience verification]
 V --> N[Reviewed reproduction or new correction version]
```

```mermaid
sequenceDiagram
 participant O as Reporting owner
 participant C as Calculation pipeline
 participant A as Qualified archive
 participant R as Reviewer
 O->>C: Approved scope period input/definition revisions
 C->>C: Reconcile values coverage units output
 C-->>R: Actual submission and evidence package
 R-->>A: Approved versions retention/access contract
 A-->>R: Object-specific preservation/recovery evidence
 R->>A: Authorized reproduction request
 A-->>R: Preserved inputs definitions original output
 R->>R: Compare scope/values and version corrections
 Note over O,A: No financial data, exports, locks, holds or retention changes
```

![Financial reporting: historical data to complete evidence](enterprise-data-ai-20261222/finance-regulatory-report-reproducible-evidence/architecture.en.svg)

**History is not archives; read-only is not WORM; locked data is not correct semantics/approval; manifests are not legal or technical controls.**

## 📊 Platform and architecture decision matrix

| Platform path | Customer fit | History/preservation boundary | Evidence/governance | TCO/PoC focus |
| --- | --- | --- | --- | --- |
| Fabric [P1] | Warehouse/SQL financial analytics | Windows/items/schemas differ; history is not a report package | Inputs/semantics/outputs/audiences/archival controls | History/clones/packages/storage/recovery; defaults not legal periods |
| Databricks [P2] | Versioned lakehouse/code engineering | History/log/data retention differ; not archival backup | Versions/times/definitions/runtimes/approved outputs | Data/logs/backups/packages/recovery/exit/ops |
| Snowflake [P3–P5] | SQL products with native Backups | History/Fail-safe/Backups/retention locks differ | Irreversible locks/object/external-reference/account scope | Retention/backups/storage/queries/review; acknowledge native immutability |
| BigQuery [P6] | Snapshots with qualified archival | Read-only data, mutable metadata/access/expiration; not WORM proof | Official excerpts; complete source/access/lifecycle to verify | Snapshots/packages/archives/recovery/semantics; not executed |
| AWS Redshift+S3 [P7][P8] | Controlled exports/object preservation | UNLOAD results/manifests versus Object Lock versions | Exact versions/least privilege/holds/definitions/approvals | Queries/exports/storage/locks/recovery/reconciliation; not certified |

History, immutable backups, object WORM and full reporting evidence are layers to qualify against approved requirements, not brand labels replacing review.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month; N matched packages with fixed size/retention/review/recovery. A native versions plus controlled packages; B independent standardized packages. Both include qualified archives, unlike Time-Travel-only.

`A = 2000 + volume × 300; B = 11000 + volume × 75`

| Eligible matched report packages/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 5,000 | 11,750 |
| 40 | 14,000 | 14,000 |
| 100 | 32,000 | 18,500 |

Synthetic evidence-packaging intersection: **40** matched evidence packages/month. 40 packages is hypothetical, not retention limits, regulatory standards or archive quotes.

No real filings/accounts/history/backup/snapshot/exports/locks/holds/retention/recovery. No legal/accounting advice, certification, restoration rates or performance. BQ snapshots use official indexed excerpts.


## 🛠️ Presales and production checklist

- [ ] Professionals approve scope/period/audience/region/retention/holds
- [ ] Preserve actual submissions, not today's agent answers
- [ ] Version inputs/queries/parameters/metrics/FX/calendars/schemas/runtimes
- [ ] Separate history/snapshots/backups/WORM/approval
- [ ] Qualify objects/references/access/expiration
- [ ] No credentials or unnecessary data in manifests
- [ ] Restore values/coverage/audiences and version corrections
- [ ] Match preservation/packaging/review/recovery/exit TCO

### Daily capability radar (verified vs unverified)

Current Snowflake Backups supports irreversible retention locks, distinct from Fail-safe best effort. [P4][P5] Fabric documents current-schema/item/window conditions and Databricks warns history is not archival backup. [P1][P2] Product controls do not certify customer filings; none were configured/tested here.

### Sources / 来源

- **[P1] [Fabric Warehouse time travel](https://learn.microsoft.com/en-us/fabric/data-warehouse/time-travel)** — Historical reads have retention/schema/permission and item-specific scope. Warehouse configurable retention differs from Lakehouse endpoint file retention; current schema and supported source columns matter. SQL endpoint support has its own Preview/new-sync conditions.; accessed 2026-12-23.
- **[P2] [Databricks table history and time travel](https://docs.databricks.com/aws/en/tables/history)** — Current docs explicitly warn history is not long-term archival backup. Data and log retention differ; source versions/time metadata must survive qualified retention. No maintenance settings were changed.; accessed 2026-12-23.
- **[P3] [Snowflake Time Travel](https://docs.snowflake.com/en/user-guide/data-time-travel)** — Finite retention/edition/object scope, current schema and cloning are distinct from indefinite archival. History does not automatically version all external business definitions or applications.; accessed 2026-12-23.
- **[P4] [Snowflake Fail-safe](https://docs.snowflake.com/en/user-guide/data-failsafe)** — Best-effort provider recovery is not a service for routine historical access after Time Travel. Current docs recommend considering separately controlled Backups.; accessed 2026-12-23.
- **[P5] [Snowflake Backups and retention lock](https://docs.snowflake.com/en/user-guide/backups)** — Native discrete immutable backups and optional irreversible retention lock are real capabilities, not equivalent to Fail-safe. Backups have object/external-reference/account-scope limits; customer reporting/approval evidence remains separate.; accessed 2026-12-23.
- **[P6] [BigQuery table snapshots](https://docs.cloud.google.com/bigquery/docs/table-snapshots-intro)** — Official indexed excerpts confirm read-only snapshot data, mutable metadata/access/expiration and restoration to writable tables. Direct retrieval failed; current project-specific source limitations require full-doc verification. Do not equate read-only with WORM.; accessed 2026-12-23.
- **[P7] [S3 Object Lock](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html)** — WORM retention/holds protect specified object versions. New versions and latest-key references differ from the protected version; modes/retention require approved design. No lock/hold/account or retention operations were performed.; accessed 2026-12-23.
- **[P8] [Redshift result export](https://docs.aws.amazon.com/redshift/latest/dg/r_UNLOAD.html)** — UNLOAD writes query results/files/manifests with qualified source and destination permissions/encryption. Exported data does not by itself package metric logic, approvals or archive retention. No export was run.; accessed 2026-12-23.

> Financial evidence/reproducibility architecture, not regulatory filing, legal/accounting advice or retention-protection testing/bypass. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
