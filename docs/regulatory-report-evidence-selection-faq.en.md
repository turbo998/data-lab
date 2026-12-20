# Regulatory reporting FAQ: lineage is not complete evidence; time travel is not an immutable archive

> [中文](regulatory-report-evidence-selection-faq.md) · [H5](enterprise-data-ai-20261220/regulatory-report-evidence/workbench.en.html) · [7-Card](enterprise-data-ai-20261220/regulatory-report-evidence/cards.en.html)
> Synthetic reporting architecture/budget; no real financial records, submissions or retention-lock changes. Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric** reuses SQL/BI gold metrics and pipelines; workspace lineage helps investigation but does not replace source, query-version and approval archives.[R1][R9]
- **Databricks** suits cross-domain engineering with UC and versioned gold; registration, supported execution and external metadata coverage require acceptance.[R2]
- **Snowflake / BigQuery** suit warehouse SQL metrics; time travel/snapshots aid historical analysis, not immutable approved packages, complete approvals or legal retention.[R3][R5][R10]
- **AWS/multi-cloud archives** use separately reviewed S3 Object Lock, Azure Blob WORM or GCP Bucket Lock. Version/scope/mode/identity/retention differ.[R6][R7][R8]
- **Common rule**: approved deterministic metrics supply amounts; AI drafts cited narratives. Approval, receipts, versions and archival are independent business controls.

## 🎯 Customer and architect Q&A

### Q1: Which reporting number is actually disputed?

Different finance/risk/regulatory definitions matter more than another chat UI. Fix legal entity, currency, period, cutoff, dimensions and restatements. Each amount traces to approved SQL/semantics, source state and adjustments; generated narrative cannot replace reconciliation.

### Q2: What belongs in an evidence package?

Design requirements include source batch/watermark, quality, query/metric version, output/hash, citations, effective identity, approval and submission receipt. Hashes check byte consistency, not authorship/approval/legal compliance. Amendments create linked versions and reasons rather than silently overwriting submitted files.

### Q3: Why is lineage insufficient?

Graphs capture supported dependencies/movement, not every filter, application calculation, document or manual adjustment. Fabric scope/Viewer limits, UC registration/interfaces and Snowflake filtering-only/disjoint/agent-tool gaps remain. Hidden/missing edges do not prove absence; retain run and approval evidence.[R1][R2][R3]

### Q4: What do historical queries/restores/snapshots solve?

Operational analysis/recovery, not permanent approved packages. Fabric in-place restore overwrites the warehouse; Snowflake uses current schema and retention windows; BigQuery snapshot data is read-only but metadata/expiration/access mutable. Preserve files, definitions and approvals, not a mutable name.[R5][R9][R10]

### Q5: Does queryable streaming data guarantee snapshot inclusion?

No blanket claim. BigQuery excludes write-optimized streaming-buffer contents, not every streaming write. Verify durable/snapshot-ready cutoff, late data and reconciliation independently of dashboard refresh. Amend approved versions through reviewed restatement rather than silently changing them.[R5]

### Q6: Are cloud WORM controls equivalent?

No. Azure distinguishes container/version WORM and lock state; S3 protects specified versions, not current keys with newer versions/delete markers; GCP locks are irreversible and editable metadata is outside bucket retention. Bind version/generation/hash and controlled metadata. Authorized archive owners review separately; this study performs no locks, bypasses or deletions.[R6][R7][R8]

### Q7: What can newer external/agent lineage automate?

Dependency discovery/impact analysis improves. UC documents external assets/model services; Snowflake accepts OpenLineage and records selected declared agent-tool edges. Create/version-commit relationships are not per-answer provenance; recreated targets can break external edges and need producer events. Expanded coverage is not audit certification.[R2][R3][R4]

### Q8: How compare more than cheap storage?

Match reporting cadence/fragments/scans/recomputes/document extraction/retention/review/reader requirements. Include original/amended versions, requests/retrieval/egress/signatures/logs/people. Initially incremental snapshots can grow with base changes/reclustering. Compare identical evidence controls before shared/dedicated pipelines.[R5]

## 🧭 Architecture, decision tree and sequence

Silver reconciles financial definitions; gold produces deterministic metrics. Cited narratives and metrics are reviewed, version/receipt-bound and archived separately from operational recovery.

```mermaid
flowchart TD
 A[Reporting/evidence] --> B{Existing team/data?}
 B -->|Microsoft SQL/BI| F[Fabric gold/pipelines]
 B -->|Cross-domain engineering| D[Databricks UC/gold]
 B -->|Warehouse SQL| S[Snowflake / BigQuery]
 B -->|AWS estate| W[AWS lakehouse/SQL]
 F --> C[Definitions source cutoff query versions review]
 D --> C
 S --> C
 W --> C
 C --> P[Files signatures receipts amendment versions]
 P --> L[Separate Blob WORM / S3 Lock / Bucket Lock review]
 A --> R[Recovery is not an approved immutable archive]
```

```mermaid
flowchart LR
 S[Finance/risk sources] --> Q[Silver periods/currency/cutoff]
 Q --> G[Versioned deterministic gold]
 D[Approved documents] --> N[Cited narrative draft]
 G --> P[Package files/hashes/query definitions]
 N --> P
 P --> H[Owner review/separation of duties]
 H --> R[Submission/receipt]
 R --> A[Immutable versions/controlled metadata]
 G --> O[Historical queries/operational recovery]
 C[Identity definitions quality run/approval logs] --> P
 C --> A
```

```mermaid
sequenceDiagram
 participant G as Metrics
 participant P as Package
 participant H as Approval
 participant R as Submission
 participant A as Archive
 G->>P: Approved SQL/semantics cutoff amounts
 P->>P: Bind files/citations/hashes/identity
 P->>H: Reconciliation/draft, not approval
 H->>R: Approved version
 R-->>A: Version/files/receipt/approval evidence
 Note over P,A: Amendments make linked versions; graphs/hashes are not legal certification
```

![Reporting separates metrics, narrative, approval, archive and recovery](enterprise-data-ai-20261220/regulatory-report-evidence/architecture.en.svg)

**Dependency graphs, content hashes and operational recovery provide different evidence; none alone proves complete regulatory compliance.**

## 📊 Platform and architecture decision matrix

| Platform/architecture | Buyer/metric path | Evidence limits | Build/operate cost | TCO/archive responsibility |
| --- | --- | --- | --- | --- |
| Fabric [R1][R9] | Microsoft finance/risk gold + BI | Workspace/external step/Viewer/mashup gaps | Reuse SQL/BI; separate packages/run/approval | Capacity/query/pipeline/archive/review, restore not WORM |
| Databricks [R2] | Cross-domain UC/versioned gold | Registration/interfaces/visibility/external metadata | Engineering reuse; definitions/approval remain | Compute/jobs/catalog/logs/archive/review |
| Snowflake [R3][R4][R10] | SQL metrics/native/external lineage | One-year history/filter-only/agent-version gaps | SQL governance/events/recreated versions | Warehouse/history/events/archive, graph not permanent proof |
| BigQuery [R5] | SQL metrics/historical snapshots | Read-only data, mutable metadata, buffer excluded | Historical read simplified; cutoff/packages separate | Scans/slots/changed snapshot bytes/archive/review |
| AWS/multi-cloud archive [R6][R7][R8] | Lakehouse metrics/separate versioned archive | Lock scope/version/mode/metadata differ | Identity/policies/receipts/retrieval/lifecycle | Storage/retention/requests/retrieval/egress/owner review |

Match entity/period/currency/cutoff/evidence. Operational RPO, freshness and statutory retention are distinct contracts; no legal certification.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A shared versus B dedicated evidence pipeline, thousand fragments/month. Both need identical approval/archive gates; simplified budget, not provider prices or complete retention TCO.

`A = 600 + volume × 5; B = 1800 + volume × 1`

| Thousand evidence fragments/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 1,100 | 1,900 |
| 300 | 2,100 | 2,100 |
| 1,200 | 6,600 | 3,000 |

Synthetic evidence-pipeline crossover: **300** thousand evidence fragments/month. Versions/retention accumulate storage; add retrieval/egress/signatures/review. Crossover proves neither compliance nor performance.

PoC targets, not measurements: matched-cutoff recompute/reconciliation/gaps/late data/amendments/lineage omissions/identity/approval/receipts/version retrieval/recovery. Real locks/deletes need separate authorization; none performed.


## 🛠️ Presales and production checklist

- [ ] Fix entity/currency/period/cutoff/restatement definitions
- [ ] Preserve watermarks/quality/adjustments/SQL/semantic versions
- [ ] AI cites narrative, never invents approved amounts
- [ ] Separate lineage visibility/capture, retain run evidence
- [ ] Verify snapshot inclusion without blanket streaming claims
- [ ] Bind approvals/signatures/receipts/file versions/hashes
- [ ] Review archive scope/mode/metadata/irreversibility separately
- [ ] Separate recovery/archive; budget versions/retention/review

### Daily capability radar (verified vs unverified)

Current verified evolution: UC Dec16 documentation covers model services/external assets; Snowflake external OpenLineage and selected declared agent-tool edges retain recreation/version/visibility limits; S3 documents fixed/variable retention and version scope. Access dates are not launch dates; no same-day release or regulatory certification claimed.[R2][R3][R4][R7]

### Sources / 来源

- **[R1] [Fabric lineage](https://learn.microsoft.com/en-us/fabric/governance/lineage)** — Nov 24 documentation: workspace items and one upstream external step; Viewer hides data sources; manual mashup connections can miss links.; accessed 2026-12-21.
- **[R2] [Unity Catalog lineage](https://docs.databricks.com/aws/en/data-governance/unity-catalog/data-lineage)** — Dec 16 documentation: supported registered tables/query interfaces, external metadata and model services; capture/visibility requirements remain.; accessed 2026-12-21.
- **[R3] [Snowflake data lineage](https://docs.snowflake.com/en/user-guide/ui-snowsight-lineage)** — Object/column history one year; missing filtering-only tables/disjoint queries; Cortex Agents record supported tool edges at create/version commit, not every executed answer.; accessed 2026-12-21.
- **[R4] [Snowflake external lineage](https://docs.snowflake.com/en/user-guide/external-lineage)** — OpenLineage REST events connect external assets; target recreation can break internal-ID edges and requires new producer events.; accessed 2026-12-21.
- **[R5] [BigQuery table snapshots](https://docs.cloud.google.com/bigquery/docs/table-snapshots-intro)** — Read-only data, mutable metadata/expiration/access; write-optimized streaming-buffer contents excluded; changed storage can increase snapshot cost.; accessed 2026-12-21.
- **[R6] [Azure Blob immutable storage](https://learn.microsoft.com/en-us/azure/storage/blobs/immutable-storage-overview)** — Container/version WORM scope; unlocked policy testing versus locked retention; retention/hold/storage controls do not certify this report.; accessed 2026-12-21.
- **[R7] [S3 Object Lock](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html)** — Locks object versions, not a stable current key; new versions/delete markers remain possible; fixed/variable retention and governance/compliance differ.; accessed 2026-12-21.
- **[R8] [Cloud Storage Bucket Lock](https://docs.cloud.google.com/storage/docs/bucket-lock)** — Irreversible policy lock, cannot shorten/remove locked policy; editable metadata is not protected by bucket retention.; accessed 2026-12-21.
- **[R9] [Fabric Warehouse restore in-place](https://learn.microsoft.com/en-us/fabric/data-warehouse/restore-in-place)** — Recovery overwrites current warehouse; restore-point retention/active-capacity requirements are not immutable legal archival.; accessed 2026-12-21.
- **[R10] [Snowflake Time Travel](https://docs.snowflake.com/en/user-guide/data-time-travel)** — Historical queries/clones/restores within configured periods; current schema used in historical table/view queries, not permanent report provenance.; accessed 2026-12-21.

> Financial reporting architecture learning, not legal advice, complete audit evidence, real submissions or retention-policy changes. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
