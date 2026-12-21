# SaaS offboarding FAQ: block access, then reconcile sources, indexes, caches and retention separately

> [中文](saas-tenant-offboarding-data-lifecycle-selection-faq.md) · [H5](enterprise-data-ai-20261221/saas-tenant-offboarding-data-lifecycle/workbench.en.html) · [7-Card](enterprise-data-ai-20261221/saas-tenant-offboarding-data-lifecycle/cards.en.html)
> Synthetic lifecycle review; no revocation, deletion, VACUUM, cloud APIs, rebuilding or real customer tests. Not legal advice or compliance certification. Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric plus retrieval**: Lakehouse Delta changes/maintenance and independent Azure AI Search indexes differ; first-run policies and one-to-many chunks need care. [D1][D2]
- **Databricks** source deletes, historical files, downstream tables and index sync differ. Auto-TTL is asynchronous; ignoring changes doesn't propagate deletion. [D3][D4][D5]
- **Snowflake** source, Cortex refresh and Time Travel/Fail-safe states differ. [D6][D7]
- **BigQuery** disappearance from current queries isn't expiry of historical retention. [D8]
- **AWS** deleting S3-backed KB documents doesn't delete sources; KB resources, policies and vector stores have different lifecycles. [D9][D10]
- **Shared gate**: inventory tenant assets and record blocked, logically removed, index-verified, retention-pending/exception and purge evidence separately.

## 🎯 Customer and architect Q&A

### Q1: What happens first, and what cannot be promised immediately?

Block user/service/share/cache delivery under the approved revocation SLO, then process sources, medallion copies, indexes, exports, logs, backups and third parties under owner-approved policies. Honor contractual/legal/immutable holds, isolate exceptions and minimize audit records. Access denial isn't immediate physical erasure; incomplete inventories/retention evidence cannot support an all-system instant-delete promise.

### Q2: How prevent orphan retrieval documents?

Maintain source-document-to-chunk/index keys and actual receipts; an empty TopK query doesn't prove complete removal. Current Azure AI Search native Blob soft delete includes ADLS Gen2 Blob containers, not Azure Files, with versioning/first-run/observation-window constraints. One-to-many indexing has separate deletion requirements. Fabric Lakehouse maintenance doesn't automatically clear an independent search service. [D1][D2]

### Q3: Why isn't Databricks auto-TTL an exact offboarding deadline?

Runtime/predictive-optimization requirements and asynchronous DELETE/PURGE/VACUUM require actual completion evidence. Historical/deletion-vector files and upstream/silver/gold copies need separate treatment. skipChangeCommits ignores rather than propagates source deletions. AI Search Delta Sync and Direct Access also have different paths. Source maintenance isn't every consumer's acknowledgement; don't disable retention safeguards to meet a deadline. [D3][D4][D5]

### Q4: Does retained Snowflake/BigQuery history imply tenant query access?

No. Current access and protected retention are different controls. Covered Snowflake objects can retain history through Time Travel/Fail-safe; BigQuery also has time-travel/nonconfigurable fail-safe. Review historical access, clones/snapshots/backups and expiry plans rather than equating physical retention with tenant access or source DELETE with physical completion. Cortex Search requires separate refresh/content evidence. [D6][D7][D8]

### Q5: Why can Bedrock sync reintroduce deleted documents?

Direct deletion from an S3-backed KB doesn't remove S3 source objects, so syncing can reintroduce them. Coordinate approved source lifecycles. Delete/Retain policies concern embedding-data handling during resource deletion, not automatic vector-store removal or agent disassociation. Never delete a shared store for one tenant; honor isolation/owner processes. No deletion is performed here. [D9][D10]

### Q6: What constitutes an auditable receipt?

Record approved request/tenant scopes, assets and child keys, operation/observation times, downstream/index states and retention/hold exceptions. Unknown, missing, failed and pending aren't completed zeros; sampled queries aren't complete inventories. Restore/reload/DR flows must reapply offboarding suppression before serving. Distributed snapshots/third-party copies need their own owners and evidence.

### Q7: How compare platforms and total costs?

Match tenant/assets/copies, source-to-index mappings, retention/holds, revocation SLOs, retries, review and restore suppression. Manual per-service reconciliation versus asset-manifest coordination crosses 300 scope checks/month synthetically, not measured erasure time or success. Include retained storage, rebuild/re-embedding, scans, audits and third-party work; cheaper recovery settings needn't meet business/legal requirements.

## 🧭 Architecture, decision tree and sequence

Access denial is a separate control plane. Data owners reconcile each source/index/copy/cache/output/backup lifecycle, preserving pending exceptions rather than calling them purged.

```mermaid
flowchart TD
 A[Approved offboarding] --> B[Asset scope/retention/holds]
 B --> C[Block delivery under approved SLO]
 C --> D{Asset?}
 D -->|Sources/Gold| T[Logical/downstream/safe maintenance]
 D -->|Retrieval| I[Document/chunk keys/sync receipts]
 D -->|Caches/exports| E[Invalidation/audiences/third parties]
 D -->|History/backups| H[Retention/hold/expiry plan]
 T --> V[Per-asset verified/pending/failed/unknown]
 I --> V
 E --> V
 H --> V
 V --> R[Owner signoff/restore suppression]
```

```mermaid
flowchart LR
 Q[Approved request] --> M[Tenant asset manifest]
 M --> A[Access/delivery deny gate]
 M --> S[Authoritative/upstream stores]
 S --> G[Medallion copies]
 S --> K[Documents/chunks/indexes]
 G --> C[Caches/snapshots]
 K --> C
 M --> E[Exports/third parties/logs]
 M --> B[History/backups/holds]
 S --> R[Per-asset evidence]
 G --> R
 K --> R
 C --> R
 E --> R
 B --> R
 R --> O[Signoff/pending exceptions]
 R --> D[Restore suppression]
```

```mermaid
sequenceDiagram
 participant O as Owner
 participant M as Manifest
 participant A as Access gate
 participant D as Data/index owners
 participant R as Receipts
 O->>M: Approved tenant/scope/exceptions
 M->>A: Approved-SLO delivery denial
 M->>D: Source/index/copy plans
 D-->>R: Verified operations/downstream evidence
 D-->>R: Pending retention/holds/failures/unknowns
 R-->>O: Scoped completion and exceptions
 Note over A,R: Access denial isn't a physical-purge certificate
```

![Tenant offboarding: access denial plus per-asset lifecycle receipts](enterprise-data-ai-20261221/saas-tenant-offboarding-data-lifecycle/architecture.en.svg)

**Revocation, logical removal, retrieval absence, retention expiry and physical erasure differ; one empty query isn't global deletion proof.**

## 📊 Platform and architecture decision matrix

| Platform/path | Buyer | Deletion/retention boundary | Engineering/governance | TCO/evidence |
| --- | --- | --- | --- | --- |
| Fabric + Search [D1][D2] | Lakehouse/independent RAG | Delta/source/index lifecycles differ | First-run policies/keys/chunks/retention | Maintenance/rebuild/retained storage |
| Databricks [D3][D4][D5] | Medallion/AI Search | Async TTL/downstream/index types | Runtime/optimization/propagation/receipts | Maintenance/sync/embedding/audit |
| Snowflake [D6][D7] | Warehouse/Cortex | Source/refresh/history/Fail-safe | Index contents/history rights/backups | Warehouse/search/history storage |
| BigQuery [D8] | BQ lifecycle teams | Current data versus history/fail-safe | Objects/access/retention/snapshots/billing | Changes/scans/history/governance |
| AWS [D9][D10] | S3-backed Bedrock KB | Documents/sources/KB/policies/stores | Reingestion/isolation/associations/receipts | Sync/index/storage/retention/third parties |

Compare equal inventories and provable completion, not one DELETE or empty TopK as deletion efficiency.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A per-service reconciliation versus B tenant-manifest coordination, scope checks/month with matched copies/chunks/holds/SLO/recovery. Not real deletion rates or deadlines.

`A = 5000 + volume × 40; B = 14000 + volume × 10`

| Offboarding scope checks/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 7,000 | 14,500 |
| 300 | 17,000 | 17,000 |
| 1,200 | 53,000 | 26,000 |

Synthetic coordination crossover: **300** offboarding scope checks/month. Coordination only; doesn't shorten service retention, change legal holds or certify physical erasure.

Authorized isolated PoC: known tenant/child keys, revocation, source/index/downstream receipts, pending retention, failures/unknowns and reintroduction after sync/restore. No real deletion here.


## 🛠️ Presales and production checklist

- [ ] Approve asset/copy/output scope and retention
- [ ] Define access-denial SLO, not instant purge
- [ ] Configure deletion policies early and track chunks
- [ ] Retain separate source/index/downstream/maintenance receipts
- [ ] Never turn unknown/missing/pending/failure into done
- [ ] Isolate/document immutable/legal-hold exceptions
- [ ] Prevent reintroduction through sync and DR
- [ ] Respect tenant scope in shared vector stores

### Daily capability radar (verified vs unverified)

Recently verified: Dec 16 auto-TTL guide states asynchronous/retention buffers; current Foundry IQ/Azure Search native Blob deletion includes ADLS Gen2, unlike older broad exclusions, but one-to-many requires separate handling. Fabric pipeline Maintenance remains Preview. No same-day launch, measured erase SLA or compliance certification. [D1][D2][D4]

### Sources / 来源

- **[D1] [Foundry IQ/Azure AI Search changed and deleted blobs](https://learn.microsoft.com/en-us/azure/search/search-how-to-index-azure-blob-changed-deleted)** — Current native soft-delete scope includes ADLSGen2 Blob containers, not Azure Files; versioning/first-run/retention-window constraints. One-to-many indexing needs explicit index deletions.; accessed 2026-12-22.
- **[D2] [Fabric Delta maintenance](https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-table-maintenance)** — Lakehouse Delta maintenance/retention differs from logical deletion and independent retrieval indexes; pipeline Maintenance activity is Preview. Honor retention safety controls.; accessed 2026-12-22.
- **[D3] [Databricks deletion across medallion layers](https://learn.microsoft.com/en-us/azure/databricks/ldp/gdpr)** — DELETE versus physical maintenance and upstream/downstream copies; skipChangeCommits ignores source deletes rather than propagating them.; accessed 2026-12-22.
- **[D4] [Databricks auto-TTL lifecycle](https://learn.microsoft.com/en-us/azure/databricks/tables/operations/auto-ttl)** — Dec16 guide: asynchronous DELETE/PURGE/VACUUM, predictive optimization/runtime requirements, timing not exact; verify actual completion.; accessed 2026-12-22.
- **[D5] [Databricks AI Search index types](https://learn.microsoft.com/en-us/azure/databricks/dev-tools/cli/reference/vector-search-indexes-commands)** — Direct Access record deletion differs from Delta Sync synchronization; source index type and downstream receipt matter.; accessed 2026-12-22.
- **[D6] [Cortex Search refresh lifecycle](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-search/cortex-search-overview)** — Index materialization/refresh is separate from changing base data; verify search state/content, not a configured TARGET_LAG as deletion proof.; accessed 2026-12-22.
- **[D7] [Snowflake Fail-safe](https://docs.snowflake.com/en/user-guide/data-failsafe)** — Recovery retention differs from live query access; covered objects can remain in nonconfigurable Fail-safe after Time Travel. Not a deletion certificate.; accessed 2026-12-22.
- **[D8] [BigQuery retention](https://docs.cloud.google.com/bigquery/docs/time-travel)** — Time-travel and nonconfigurable fail-safe retain changed/deleted data; object type/settings, permissions and billing must be distinguished.; accessed 2026-12-22.
- **[D9] [Bedrock direct document deletion](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-direct-ingestion-delete.html)** — Deleting S3-backed knowledge-base documents doesn't delete S3 source objects; later sync can reintroduce them.; accessed 2026-12-22.
- **[D10] [Bedrock knowledge-base resource deletion](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-delete.html)** — DELETE/RETAIN data-source policy and KB/vector-store/agent association lifecycles differ; deleting the KB doesn't delete the vector-store resource.; accessed 2026-12-22.

> Enterprise lifecycle planning, not legal advice. Privacy/legal/data owners decide duties. Public sources, synthetic budgets and local static checks only; no revocation, deletion or purging. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
