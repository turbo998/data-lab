# Financial-report RAG lifecycle FAQ: manage documents, chunks, rights, caches and deletion receipts together

> [中文](financial-rag-document-lifecycle-selection-faq.md) · [H5](enterprise-data-ai-20261226/financial-rag-document-lifecycle/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/financial-rag-document-lifecycle/cards.en.html)
> Public-report and approved-document analytics with synthetic support budgets. No real documents, index/model/deletion operations, internal decks, sensitive data or investment recommendations. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fix document identity and versions first.** Logical DocID, source/hash, chunk/model/ACL versions and generated index keys have different roles.
- **Updates, revocation and deletion are separate loops.** Refresh does not necessarily update permissions; resource deletion is not complete store/cache/backup erasure.
- **Azure parsing and index projections differ.** Line deletion, parent/child updates, policies, metadata-only keys and ACLs have distinct contracts. [A1–A4]
- **Every derived retrieval service needs acceptance.** Delta Sync/Direct, ABAC/index, owner-rights refresh, index coverage and direct/source/delete behavior differ. [A5–A11]
- **Separate structured facts and document evidence.** Gold SQL/DAX owns approved values; RAG explains sources. Missing versions or rights HOLD; no financial actions.

## 🎯 Customer and architect Q&A

### Q1: What document contract is needed before publication?

Approve sources, purposes, logical DocID, URI/version/hash, business periods, content/permission owners, retention and deletion authority. Raw manifests, versioned chunks and canonical gold metrics have different grain. Associate every chunk with its parent, source, version and trusted permissions. Generated keys are not business identity. Inventory originals, vectors, indexes, caches, exports, backups and Agent references with owners and receipts. Missing identity, rights or source versions HOLD; evidence is not investment authority.

### Q2: Why are Azure timestamps and reset insufficient?

Change tracking is not deletion detection. Configure deletion policy from the first run; adding it later and resetting does not guarantee cleanup of earlier orphans. Native/custom soft deletion, retention, versioning, restoration timestamps and renames differ. [A1] One-to-many parsing does not automatically remove entries when a line disappears; cross-blob keys and oversized metadata-only transitions can leave old content or grants. [A2] Index projections have separate parent/child mappings and lifecycle rules; parent deletion still needs detection, generated keys can change and manual edits can be overwritten. [A3] Verify expected children and receipts, not just a green indexer or empty query.

### Q3: How separate content changes and permission revocation?

Search-operation authorization, delegated document-user identity and ingestion identity are distinct. Copied ACLs, container RBAC, SharePoint groups, OneLake locations and preview labels have different freshness and propagation models. [A4] A schedule is not a completion or revocation SLA; independent grants can still apply. Never retry authorization errors unfiltered or elevated. Custom ingestion owns permission updates. Cache scope must account for identity, source/version and policy, with current-rights checks after revocation. Test content, restoration, permissions and erasure separately.

### Q4: Why don't Databricks and Snowflake refresh prove current reader rights?

Standard AI Search currently accepts row tracking or CDF; materialized sources have metadata requirements. Delta Sync and Direct Vector Access have different update responsibilities. [A5] Source ABAC does not automatically enforce row/mask policies in AI indexes; derived access needs its own approved contract. [A6] Cortex Search materializes a source query and uses owner's rights. Service USAGE or an attribute filter is not the querying user's source-table RLS. Refresh constraints, unique keys, ignored duplicates, rebuilding, embeddings and lag must be qualified separately. [A7] Canonical SQL and allowed document corpora both need current-rights tests.

### Q5: How prevent Google/AWS version reappearance?

BigQuery indexes have asynchronous coverage and fallback/status behavior; original queries, copies and caches still need their own controls. Evidence here is indexed only. [A8] Bedrock S3/custom direct ingestion differs from source sync. Direct S3 changes do not update S3 and can be overwritten by the next sync; do not run competing ingestion paths together. [A9] DELETE/RETAIN, failure reasons, vector data, stores, KB resources and Agent references are separate objects. [A10][A11] Update the authoritative source manifest and verify derived receipts so stale sources cannot reintroduce retired content.

### Q6: What do PoC and TCO need to prove?

Approved cases cover IDs, versions, hashes, trusted ACLs, duplicate keys, chunk growth/shrinkage, oversized content, source deletion/restoration/rename, parsing/projection modes, direct/sync conflicts, schema/model changes, current rights, caches, backups, stores, references and failures. Retrieval/citation quality, refusals and update/deletion P95 require sealed runs; none were executed. Synthetic A8800+40N/B26800+10N cross at600 thousand support units and USD32800 each, not native rates or SLAs. Include parsing, embedding, refresh, serving, storage, AI, audit and overlap.

## 🧭 Architecture, decision tree and sequence

Approved manifests → source documents/chunks plus canonical gold → controlled indexes/current rights → SQL/RAG evidence → review. Content, ACLs, caches, deletion and finance authority differ.

```mermaid
flowchart TD
 A[Financial RAG lifecycle] --> M[Approved IDs/versions/hash/ACL]
 M --> C{Change type?}
 C -->|Content| U[Source/chunk/index versions]
 C -->|Rights| P[Reader/policy/cache]
 C -->|Deletion| D[Source/derived/store receipts]
 U --> V[Modes/coverage/failures/rights]
 P --> V
 D --> V
 V --> Q{Required sources/versions verified?}
 Q -->|No| H[HOLD no erasure guesses]
 Q -->|Yes| R[SQL RAG review/no actions]
```

```mermaid
flowchart LR
 M[Approved manifest] --> S[Documents]
 S --> C[Versioned chunks]
 S --> G[Canonical gold]
 C --> I[Search index]
 P[Current identity/policy] -.-> I
 I --> A[RAG evidence]
 G --> Q[Readonly SQL]
 Q --> A
 A --> R[Reviewed answer]
 D[Lifecycle/cache/receipts] -.-> I
 D -.-> A
```

```mermaid
sequenceDiagram
 participant O as Owner
 participant S as Source
 participant I as Index
 participant U as User
 O->>S: Approved version/change
 S->>I: Controlled sync/receipts
 U->>I: Current identity/query
 I-->>U: Evidence/error/HOLD
 Note over O,U: Refresh/revoke/delete/quality differ
```

![Financial RAG: sources, chunks, policies and lifecycle](enterprise-data-ai-20261226/financial-rag-document-lifecycle/architecture.en.svg)

**Sources/chunks/gold, content/ACLs, query rights, caches/stores/references and finance authority have distinct contracts.**

## 📊 Platform and architecture decision matrix

| Composition | Update/delete | Rights | Limits/ops | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Azure [A1–A4] | Policy/parsing/projection | Caller/delegated user | Keys/chunks/cache | Children/ACL/receipts | Parse/embed/index/AI |
| Databricks [A5][A6] | Sync/Direct | Index versus ABAC | Tracking/CDF/derived | Versions/rights | Endpoint/refresh/AI |
| Snowflake [A7] | Query/refresh | Owner/corpus | Keys/lag/rebuild | Corpus/coverage | Query/embed/serve |
| Google [A8] | Async base/index | Query/derived | Coverage/fallback | Status/roles | Index/query/store |
| AWS [A9–A11] | Sync/direct/DELETE | KB/vector/IAM | S3/RETAIN/refs | Failure/receipts | Parse/embed/store |

Not equivalent deletion, revocation or accuracy rankings. Gold SQL and business authority need separate acceptance.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N thousand document-maintenance units. A8800+40N/B26800+10N cross at600/32800 each, not native rates, quality or deletion SLAs.

`A = 8800 + volume × 40; B = 26800 + volume × 10`

| Thousand document-maintenance units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 12,800 | 27,800 |
| 600 | 32,800 | 32,800 |
| 1,000 | 48,800 | 36,800 |

Synthetic document-lifecycle crossover: **600** thousand document-maintenance units. 600 is not quality, revocation, deletion, latency or pricing proof.

No native index/SQL/model/deletion or real documents. Versions, rights, quality, timing, regions and quotes require approved PoCs.


## 🛠️ Presales and production checklist

- [ ] Approved sources/IDs/versions/hashes
- [ ] Trusted parent/chunk/ACL owners
- [ ] Canonical gold periods/currency
- [ ] Parsing/projection/oversize modes
- [ ] Source/direct/sync/version flow
- [ ] Current rights/cache/revocation
- [ ] Deletion/store/refs/backup receipts
- [ ] Failures/unknown HOLD
- [ ] Quality/timing/citations separate
- [ ] Full quotes/no finance actions

### Daily capability radar (verified vs unverified)

Fresh November/December Azure lifecycle/access and December23 Databricks tracking/index boundaries, plus Cortex and Bedrock contracts. [A1–A11] Google indexed evidence remains qualified; no day-launch or native deletion benchmark.

### Sources / 来源

- **[A1] [Azure changed/deleted blobs](https://learn.microsoft.com/en-us/azure/search/search-how-to-index-azure-blob-changed-deleted)** — FreshNovember19changedtimestamps/deletionpolicyfromfirstindexrun/blobversioning/native-vs-custom/retention/restoreLastModified/one-to-manyexception;notautomaticerase.; accessed 2026-12-27.
- **[A2] [Azure one-to-many parsing](https://learn.microsoft.com/en-us/azure/search/search-how-to-index-azure-blob-one-to-many)** — FreshNovember26generated-vs-contentkeys/acrossblobuniqueness/oversizedmetadata-onlyACLunsupported/keychangesoldrecords/line-delete-notremove;notindexprojectioncontract.; accessed 2026-12-27.
- **[A3] [Azure index projections](https://learn.microsoft.com/en-us/azure/search/search-how-to-define-index-projections)** — FreshGA2026-10-01child/parent mappings/permissioninheritance/shortenedchunksdelete/parentdeletionpolicy/generatedkeychanges/manualedits overwritten/noqueryjoins;notallparsingmodes.; accessed 2026-12-27.
- **[A4] [Azure query-time access](https://learn.microsoft.com/en-us/azure/search/search-query-access-control-rbac-enforcement)** — FreshDecember11caller-vs-delegateduser/GAselectedflows/PurviewPreview/OneLakeothermodel/permissionfreshnessnotrevocationSLA/independentgrants/nounfilteredretry.; accessed 2026-12-27.
- **[A5] [Databricks AI Search lifecycle](https://docs.databricks.com/aws/en/ai-search/create-ai-search)** — FreshDecember23formerVectorSearch/standardRowTrackingorCDF/sourceMVsmetadata/DeltaSyncvsDirect/betaFullText/chargedtargetQPSbest effort;notallindexesauto-update.; accessed 2026-12-27.
- **[A6] [UC ABAC derived data](https://docs.databricks.com/aws/en/data-governance/unity-catalog/abac/requirements)** — FreshDecember23sourceABACnotapplyAIindexes/syncall/noqueryrowmask/publishers/refreshidentity/sharing different;needderivedpermissioncontract.; accessed 2026-12-27.
- **[A7] [Cortex Search lifecycle](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-search/cortex-search-overview)** — Freshowner-rights/querymaterialization/refresh/incrementalconstraints/TEXTkeysuniqueduplicatesignored/compactionnotreembedall/lagnotdeadline;notcurrentqueryuserRLS.; accessed 2026-12-27.
- **[A8] [BigQuery vector indexes](https://docs.cloud.google.com/bigquery/docs/vector-index)** — Officialindexedfreshasynccoverage/bruteforceunindexed/small/largebase/indexdrop/rename/status/charges;fullpageunverified,noactualvisibility/latencytested.; accessed 2026-12-27.
- **[A9] [Bedrock direct ingestion](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-direct-ingestion.html)** — FreshS3/custom/initialsync/directvsSource/S3notupdated-nextsyncoverwrite/no concurrentjobs;notallmanagedKBsameAPI.; accessed 2026-12-27.
- **[A10] [Delete Bedrock data source](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-ds-delete.html)** — FreshDELETEvsRETAIN/vectorstore remains/DELETE_UNSUCCESSFUL failureReasons;resourcegreennotallphysicaldataerase.; accessed 2026-12-27.
- **[A11] [Delete Bedrock knowledge base](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-delete.html)** — Freshdefaultdeletionpolicy/sourcevectors-vsstore/agentdisassociation/separateresourcecleanup;notallrefs/storageautomaticallygone.; accessed 2026-12-27.

> For financial Data/RAG, document owners, identity and platform teams. Public contracts/synthetic budgets; no sensitive documents or advice. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Azure official icons](https://learn.microsoft.com/en-us/azure/architecture/icons/). No internal slides, raw customer data, or credentials are included.
