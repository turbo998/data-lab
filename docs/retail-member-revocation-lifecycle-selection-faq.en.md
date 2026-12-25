# Retail member lifecycle FAQ: purpose withdrawal, revocation, logical deletion and copy removal differ

> [中文](retail-member-revocation-lifecycle-selection-faq.md) · [H5](enterprise-data-ai-20261225/retail-member-revocation-lifecycle/workbench.en.html) · [7-Card](enterprise-data-ai-20261225/retail-member-revocation-lifecycle/cards.en.html)
> Data+AI lifecycle reference/synthetic support.No real PII, revocation or deletion, no legal deadlines, complete erasure or anonymity certified. Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Separate purpose/activation and current data eligibility**: one-purpose withdrawal doesn't define every transaction's deletion;don't wait only for background TTL.
- **Inventory raw/gold/features/index/cache/chat/exports/backups independently**: logical rows/columns don't prove every retained/protected copy removed.
- **Native CDC/TTL/Search deletion differ**: Cosmos mirrors omitTTL soft-deletes;Search needs initial policy/keys andone-to-many review. [R1][R2]
- **Review history/Fail-safe/locks by object/policy**: files/logs, platform windows, WORM are not current marketing permission or legal conclusions. [R3–R8]
- **Approve purpose/access/scope before procedures**: keep RLS/holds/locks;Agents don't erase databases or decide legal retention.

## 🎯 Customer and architect Q&A

### Q1: Should opt-out/delete requests remove every order/profile/log immediately?

Verify identity, purpose/rights/current access andcommercial/audit retention scope with qualified review.One-purpose withdrawal isn't universal historical deletion.Current recommendation/activation uses approved present policy, not background TTL alone.Inventory raw/silver/gold/features/vectors/chat/cache/export/backups/holds withowners/versions/receipts.No real requests or legal deadlines/complete-erasure certification here.

### Q2: Why aren't TTL, SQL DELETE andcolumn drops equivalent evidence?

TTL, current denial, logical rows, retained history andphysical copies affect different objects.Databricks data/log thresholds differ andmetadata drops don't remove files. [R3][R4] Snowflake/BigQuery recovery retains versions, so absent results aren't unrecoverability. [R5][R6] Review purpose/holds/retention andrecord object/version/read checks/residual scope;one success isn't all-copy erasure.

### Q3: Does Cosmos source TTL clear its Fabric profile mirror?

Current docs distinguish reflected explicit deletes from unsupportedTTL soft-deletes. [R1] API/backup/write-region/auth scope matters. Define approved tombstone/source/target/key/feature/index contracts andreceipts, reseed/restore/retention tests. Current access first follows policy;do not change backup/security unilaterally for green. No real source mutation here.

### Q4: Why do search orphans/chunks need separate deletion work?

Storage change tracking isn't deletion tracking.Initial-run native/custom policy, stable keys/paths andretention beyondindexers matter;later policy/reset doesn't cover previously misseddeletes.Nativeblob versioning constraints differ. [R2] One-to-many strategies need direct index/document contracts, not parent delete as every child/vector/cache. Record key/citation relationships andtest rebuild/restoration/revocation.No realindex operations/protection removal.

### Q5: How do WORM/history relate to membership lifecycle?

Azure locked policies can't shorten/delete;S3 protects individual versions withother versions/markers possible. [R7][R8] They protect write/delete, not read/purpose.Snowflake Fail-safe, BigQuery recovery andDatabricks history have type/mode scope, not universal legal deadlines. [R3–R6] Qualified review determines retained/access/removal/disputes;remaining scope stayspending/HOLD, not bypassed for complete-green.

### Q6: What must five-platform PoC/TCO andAgents cover?

Test current member/roles/purpose, nativeTTL/explicit changes, gold/features/index children/cache/chat/export/history/holds/reappearance, unknowns/outages/reseeds/keychanges andreceipts. Current queryRLS andsavedanswers differ. [R9] NIST guides purpose/minimization/lifecycle, notlaw/anonymity. [R10] Agents explain approvedstatus/evidence, not automaticerase.Include changes/rebuilds/retention/query/AI/audits/legal review/support.The200-thousand-request crossover is synthetic.

## 🧭 Architecture, decision tree and sequence

Separate approved member purpose/current access andsource changes;inventory derived stores/receipts/retention/holds.Currenteligibility isn't physical erasure,legal scope/execution differ.

```mermaid
flowchart TD
 A[Member lifecycle request] --> B[Verified identity purpose access scope]
 B --> R[Current activation/read/feature policy]
 R --> S[Raw/gold/features/index/chat/cache/export]
 S --> D[Sourceexplicit/TTL/delete/key contracts]
 D --> H{History/holds need review?}
 H -->|Yes| L[Qualified review;keep protections]
 H -->|No| C[Approved per-object procedures]
 L --> C
 C --> E[Receipts/access/residual/restore tests]
 E --> P{Scope evidence complete?}
 P -->|No| X[HOLD/pending;no all-erased guess]
 P -->|Yes| G[Approved status;no autoerase]
```

```mermaid
flowchart LR
 U[Verified member/purpose] --> P[Current access/activation]
 P --> S[Approved sourcechange]
 S --> G[Gold/features]
 G --> I[Index/chat/cache/export]
 I --> R[Object/key/version receipts]
 H[History/backups/WORM/holds] --> L[Qualified review]
 L --> R
 R --> A[Approved status/residual scope]
 C[Purpose/minimization/identity] -.-> P
 C -.-> I
 A --> N[No automaticerase/commands]
```

```mermaid
sequenceDiagram
 participant U as Request reviewer
 participant P as Policy service
 participant S as Sourceowner
 participant D as Derivedowner
 participant L as Qualified reviewer
 U->>P: Verifiedpurpose/scope
 P-->>U: Currentaccess/activation
 U->>L: Retention/hold review
 L-->>S: Approvedprocedure
 S-->>D: Change/key/version evidence
 D-->>U: Receipts/residual/HOLD
 Note over U,L: TTL/logical absence doesn't certify everycopy erased
```

![Member lifecycle: purpose/access→objects→reviewed receipts](enterprise-data-ai-20261225/retail-member-revocation-lifecycle/architecture.en.svg)

**Purpose/access, source logicalchanges, derived copies andprotected physical versions differ.Approvals define scope/legality/execution.**

## 📊 Platform and architecture decision matrix

| Stack | Nativechange | Derivedscope | History/protection | PoC/access | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric/Azure [R1][R2][R7] | Explicit vsTTL/Searchpolicy | Gold/features/chunks/cache/chat | History/WORM/holds | Keys/one-to-many/currentpolicy | Changes/rebuild/retention/query |
| Databricks [R3][R4] | Logical/schema notphysical | Features/index/cache/export | Files/logs/purge review | UC/restore/reappearance | History/recompute/index/audits |
| Snowflake [R5] | Tables retain history | Search/Agent/cache | TimeTravel/Fail-safe/types | Roles/retainedscope/receipts | Retention/recovery/search |
| BigQuery [R6] | Deletes/replacements retain | Agent/log/cache/copies | History/FailSafe/copies | Fullnative/regions pending | Storage/query/retention |
| AWS [R8] | Versions/markers/locks | Features/Agent/cache/export | Versionholds/retention | IAM/source/protectedversions | Copies/history/index/audits |

Not fastest-erasure/legal/anonymity rankings.Logical access, physical copies andlawful retention need independent evidence.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month:N thousand requests.Customderived support A=6400+80N;integratedreceipt/lifecycle B=18400+20N.Not deletion/legal/model prices.

`A = 6400 + volume × 80; B = 18400 + volume × 20`

| Thousand lifecycle requests N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 40 | 9,600 | 19,200 |
| 200 | 22,400 | 22,400 |
| 400 | 38,400 | 26,400 |

Synthetic lifecycle support crossover: **200** thousand lifecycle requests. 200 is maintenance arithmetic, not legaldeadline, all-copy erasure, privacy orprices.

No realPII/revocation/deletion/rebuild/erasure/legal tests.Nativefacts are public;customer PoCs require approval.


## 🛠️ Presales and production checklist

- [ ] Verify identity/purpose/scope
- [ ] Check current reads/activation/features
- [ ] Inventory raw/gold/index/chat/cache/export
- [ ] Record TTL/explicit/reseed/key contracts
- [ ] Qualify initial Searchpolicy/one-to-many
- [ ] Separate history/holds fromerasure
- [ ] Keep protections/no bypass
- [ ] Receipts/residual/restore-reappearance tests
- [ ] Separate legal review/status reporting
- [ ] Quote changes/rebuilds/retention/AI/audits

### Daily capability radar (verified vs unverified)

CosmosDecember 21 distinguishes explicit/TTL;Searchinitial/one-to-many rules verified. [R1][R2] Platform histories/Azure/S3locks differ. [R5–R8] No December 25/26launch orerasure/privacy breakthrough.

### Sources / 来源

- **[R1] [Cosmos DB Mirroring delete limits](https://learn.microsoft.com/en-us/fabric/mirroring/azure-cosmos-db-limitations)** — Fetched December21:source explicitdeletes reflected inOneLake,butTTLsoftdeletes unsupported;sourceAPI/backup/auth/region/writehub restrictions. No actualdeletion latency tested.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R2] [Search changed/deleted blobs](https://learn.microsoft.com/en-us/azure/search/search-how-to-index-azure-blob-changed-deleted)** — Fetched:changedetection !=deletiondetection,policy frominitialrun,nativeblobsoftdelete/versioning restrictions,retention beyondindexerinterval;one-to-many needsdirectindex deletion. No realindexes/documents deleted.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R3] [Databricks history retention](https://docs.databricks.com/aws/en/tables/history)** — Fetched December23:data/log history retained separately,notlong-termarchive orimmediatephysical erasure. Source/schema/consumer recovery paths separate.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R4] [Databricks metadata drops](https://docs.databricks.com/aws/en/tables/update-schema)** — Fetched December23:metadata columnremoval doesn'tdelete underlyingdatafiles;purge/storage/retention separate. No destructivecommands executed orrecommended aspolicybypass.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R5] [Snowflake Fail-safe](https://docs.snowflake.com/en/user-guide/data-failsafe)** — Fetched:separate best-effortSnowflake recovery7days afterTimeTravel,notnormalhistory API;table/architecture limits andbilling differ. Notimmediateerase orcustomerlegal deadline.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R6] [BigQuery retention](https://docs.cloud.google.com/bigquery/docs/time-travel)** — Official currentsearch:changed/deleted/replaceddata retainTimeTravel/default7days plus7dayemergencyFail-safe;windowchanges/copies affectrecovery. FullGooglepage untested,noerasure guarantee.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R7] [Azure immutable storage](https://learn.microsoft.com/en-us/azure/storage/blobs/immutable-storage-overview)** — Fetched:time-based/hold/container/version policies protectwrite/delete,lockedcannotshorten/delete;notreadcontrol orentireapplicationcertification. No protectionbypass.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R8] [S3 Object Lock](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html)** — Fetched:version-levelretention/legalholds/WORM;newversions/delete markers cancoexist withprotectedversions. Retention/protection isn'tsourceconsent orcurrentread;no bypassoperation.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R9] [SaaS thread/cache boundaries](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Fetched:currentuser/sourceaccess andhistory/audit separate;shareAgent doesn'tgrantdata,currentqueryread doesn'teraseoldexports orcopies.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R10] [Privacy engineering reference](https://doi.org/10.6028/NIST.IR.8062)** — NISTIR8062 planningobjectives,purpose/data minimization/lifecycle review;notlegaladvice,anonymity orcustomer deletion certification.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> For retail, Data+AI, identity, privacy/legal/SRE owners.Public/synthetic reference, no real deletion/certification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
