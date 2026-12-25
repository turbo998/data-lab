# SaaS Agent privacy FAQ: current data access, memory, caches and exports are independent boundaries

> [中文](saas-agent-memory-cache-privacy-selection-faq.md) · [H5](enterprise-data-ai-20261225/saas-agent-memory-cache-privacy/workbench.en.html) · [7-Card](enterprise-data-ai-20261225/saas-agent-memory-cache-privacy/cards.en.html)
> Data+AI privacy architecture and synthetic support. No real conversations/PII, native isolation/cache tests or legal/anonymity certification. Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Query RLS does not certify old conversations/caches/exports**: inventory prompts, tools, summaries, files, audits and exports with current audiences/lifecycles.
- **Use trusted server tenant/user/thread mappings**: native user ownership does not separate app tenants sharing one principal;client IDs/SQL-only cache keys aren't authorization. [M5][M6]
- **Five memory/cache contracts differ**: Fabric history/PBI Import cache, Genie sharing/review/PDF, Cortex summaries/retention, BQ logging checks andQuick personal/shared/incognito. [M1–M9]
- **Revocation needs retained-copy review**: query access, sharing, log readers, caches, retention/deletion and external copies are independent.
- **NIST objectives guide engineering, not legal qualification**: explain use, manage lifecycle and reduce association;opaque IDs/incognito do not certify anonymity. [M10]

## 🎯 Customer and architect Q&A

### Q1: Why design conversations/cache separately when each tenant query uses RLS?

RLS governs a source request, not past answers, prompts, tool results, summaries, files, caches, reviews/logs or exports. Server verified membership maps tenants/users/threads/queries;cache keys include effective access, metric/version/period/parameters/scope, not SQL alone. Reauthorize cache hits/expiry andinvalidate/recompute on roles/source changes. Old privileged answers cannot serve new roles. These are architectural requirements, not implemented or certified isolation.

### Q2: How do Fabric/PBI andGenie differ beyond read-only data?

Fabric uses current users/sourceRead, sharing doesn't grant sources, history can reset andoutputs/audit need qualification. [M1] PBI Premium/Embedded Import initial-page user/model caching respects security;DirectQuery/LiveConnect andXMLA/enhancedREST refresh differ. [M2] Genie has thread-local context andspecific review/manager/share/PDF audiences. No-training isn't no metadata processing or universally private transcripts. [M3][M4] Test native/app caches andlive/shared copies independently.

### Q3: Why doesn't Cortex thread user ownership isolate all SaaS tenants?

Describe succeeds only for the owning native user, but a shared app principal can represent several tenants. Server-side tenant/user/thread authorization must not trust client IDs. [M6] Assistant parent IDs, branches/summaries have distinct scope. Idle180 days or creation365 days deletes threadmessages/summaries/files, not source data, app logs or exports. [M5] This is product retention, not legal periods or tested tenant isolation.

### Q4: Does BigQuery logging provide complete audit, and should RLS be disabled for it?

Never disable source controls for logging. Search verifies pre-turn selected-source metadata checks;RLS/CLS/masking or unverified metadata skips logging while answers continue. [M7] Views are checked, not underlying tables, so logs still need content review.Log-table controls differ.AgentIAM doesn't grant source access;queries use user credentials. [M8] Full Google deployment not tested. Verify policies/views/missing metadata/timeouts/no-log and lawful audit alternatives, not no-log as no query or no risk.

### Q5: Does Quick incognito, signout or chat deletion erase everything?

Quick separates personal/user stores andshared sources/current ACL/RLS/CLS;conversations include prompts/responses/tools/cites. [M9] Incognito omits memory/graph/history, not necessarily own audits/logs/device caches/exports.Stores have different retention andsignout/uninstall doesn't remove all local data. Minimize collection/association, audiences/logs, protect secrets/local disks andtest deletion. Encryption/opaque IDs do not certify anonymity.

### Q6: How can privacy become checkable engineering/TCO?

Map collection/transfer/stores/use/share/retention/deletion, with data categories distinct from purpose.Sensitive/cross-organization/profiling/automated decisions need qualified review.Use NIST predictability/manageability/disassociability as engineering goals, not law. [M10] Test tenants/roles/shared principals, branches/summaries, caches/revocation, manager/log readers, exports/offboarding/holds/no-log.TCO includes storage/cache/recompute/query/AI, audits/deletion/disputes/migration/support.200-thousand-conversation crossover is synthetic, no privacy/P95 evidence.

## 🧭 Architecture, decision tree and sequence

Separate current identity/source queries andderived chat/summary/cache/file/log/export stores.Trusted tenancy,current audiences,purpose/regions/retention/revocation are independent.Read-only queries don't certify retained copies.

```mermaid
flowchart TD
 A[SaaS questions] --> B[Verified tenant user role purpose]
 B --> Q[Current native source scope]
 Q --> S[Chat summary cache file audit inventory]
 S --> C{Memory/cache used?}
 C -->|Yes| R[Recheck access/version/expiry;invalidate]
 C -->|No| N[Minimumretention/no-log explicit]
 R --> H[Share/review/log/export audiences]
 N --> H
 H --> D[Retention/revoke/offboarding/copies]
 D --> P{Qualified review/evidence ready?}
 P -->|No| X[HOLD;keepRLS/no anonymityguesses]
 P -->|Yes| O[Reviewedoperation/fullTCO]
```

```mermaid
flowchart LR
 I[Verified tenant/user] --> Q[Authorized queries]
 Q --> R[Scoped results]
 R --> C[Chat/summary/cache stores]
 C --> V[Currentpolicy/version/expiry]
 V --> A[Approved answer]
 A --> S[Separate shares/exports]
 C --> L[Audit/app/device logs]
 S --> D[Retention/revocation/deletion]
 L --> D
 P[Purpose/minimization/privacy review] -.-> C
 P -.-> S
 P -.-> D
```

```mermaid
sequenceDiagram
 participant U as SaaS user
 participant A as Backend
 participant Q as Query service
 participant S as Chat/cache
 participant P as Privacy reviewer
 U->>A: Verifiedcontext
 A->>Q: Current scoped credentials
 Q-->>S: Versioned scoped results
 U->>A: Followup/cache request
 A->>S: Serverthread/currentaccess lookup
 S-->>U: Approvedresult orrecompute/HOLD
 A->>P: Export/log/retention evidence
 Note over U,P: SourceRLS doesn't approve oldanswers/sharedlogs/exports
```

![SaaS questions: current reads→memory/cache→share/delete](enterprise-data-ai-20261225/saas-agent-memory-cache-privacy/architecture.en.svg)

**Sources, native threads, app caches, logs/exports and deletion differ.Retained access isn't inherited from query authorization.**

## 📊 Platform and architecture decision matrix

| Platform | Current access | Memory/cache | Share/log/retention | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric/PBI [M1][M2] | User/sourceRead | Resettablehistory/Importusercache | Purview/app/export scope | Roles/refresh/history/offboard | Query/AI/cache/storage/audits |
| Databricks [M3][M4] | UC/sources/volumes | Thread/model/mode | Managers/review/share/PDF | Role/message/result/export scope | Warehouse/AI/files/history |
| Snowflake [M5][M6] | Current tools/sources | Native user/summaries | 180idle/365created;appcopies | Sharedprincipal/thread/fork/summary | Query/AI/history/appcache |
| BigQuery [M7][M8] | AgentIAM notsources | Protectedsource→no-log | Selectedviews/logtable policies | RLS/CLS/mask/metadata/PoC | Query/AI/log/storage/privacy |
| Quick [M9] | Personal/shared ACL/RLS | Usermemory/incognito | Ownlogs/device/export | Users/sources/offboard/stores | AI/index/history/device/audits |

Not privacy/no-leak certification rankings.Native security differs from app tenancy/sharing/derived stores;test actual workflows.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month:N thousand active conversations.Custom lifecycle support A=5200+80N;integrated support B=17200+20N.Not tokens/storage/legal prices.

`A = 5200 + volume × 80; B = 17200 + volume × 20`

| Thousand conversations N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 40 | 8,400 | 18,000 |
| 200 | 21,200 | 21,200 |
| 400 | 37,200 | 25,200 |

Synthetic privacy-support crossover: **200** thousand active conversations. 200 is maintenance arithmetic, not security, anonymity, retention orprices.

No real chats/PII/cache/isolation/retention/legal tests.NIST is planning aid, no accuracy/P95 evidence.


## 🛠️ Presales and production checklist

- [ ] Inventory categories/purpose/minimum audiences
- [ ] Server verified tenant/user/thread mapping
- [ ] Test current source credentials/RLS
- [ ] Reauthorize cache/context/expiry/revocation
- [ ] List chat/summary/files/log/export lifecycles
- [ ] Test managers/shares/current recipients
- [ ] Verify no-log/partial/metadata checks
- [ ] Incognito/signout isn't deletion/anonymity
- [ ] Review offboard/holds/external copies
- [ ] Quote storage/query/AI/cache/audits/deletion

### Daily capability radar (verified vs unverified)

Genie December 23 distinguishes threads/modes/review/PDF;Cortex currentretention/summaries/ownership verified. [M3][M5][M6] BQ protected sources skiplogs butanswer;Quick stores/devices/incognito differ. [M7][M9] No December 25/26launch orprivacy/P95 breakthrough.

### Sources / 来源

- **[M1] [Fabric Data Agent access/history](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Fetched:currentrequestinguser/sourceRead,sharingagentdoesn'tgrantsources;history mayreset,25rows/columns andPurviewaudit/discovery qualifications. Queryread isn't blankettranscript/export policy.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M2] [Power BI query caching](https://learn.microsoft.com/en-us/power-bi/connect-data/power-bi-query-caching)** — Fetched:Premium/Embedded Importonly,initialpage user/modelcontext cache respectssecurity;DirectQuery/LiveConnect different. XMLA/enhancedRESTrefresh doesn'tautomaticallyrefreshquerycache.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M3] [Genie conversations](https://docs.databricks.com/aws/en/genie-agents/talk-to-genie)** — Fetched December23:threadcontext/localdefinitions,sharing/review/PDFexport andmanageraccess;mode/modelchanges neednewchat. Exactmessage/queryresult/audience scope differs;don'tassumeprivateall.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M4] [Databricks AI privacy](https://docs.databricks.com/aws/en/databricks-ai/databricks-ai-trust)** — Fetched:UC/residency/datahandling andfeature-specificchatvisibility;no-thirdpartyfoundationtraining isn'tno processing/transcripts/storage. Manager versusqueryresult scopes neednative review.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M5] [Cortex threaded conversations](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents-threads)** — Fetched:assistant parentID/branches,compactionmessages/defaultvisibility;retention180daysidle or365dayscreated,deletion includesmessages/summaries/files. Not source-data orapp-log retention.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M6] [Cortex Threads API ownership](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents-threads-rest-api)** — Fetched:Describethread successful onlywhenbelongsuser;pagination/message types. Shared nativeuser doesn'tautomaticallyseparate applicationSaaStenants;no APIcalls executed.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M7] [BigQuery conversation logging](https://docs.cloud.google.com/bigquery/docs/conversation-logging-overview)** — Current officialsearch:pre-turnprivacycheck preventslogging ifselectedsourcesRLS/CLS/masking ornotverified,butagentstillanswers;views checked notbacking tables;logtablepolicies independent. FullGooglepage untested.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M8] [Google conversation IAM](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/access-control)** — Officialsearch:AgentIAM controlsconfiguration/access notsources;queryusesusercredentials/sourcepermissions. FullAPI/privacy/deploy nottested.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M9] [AWS Quick privacy architecture](https://docs.aws.amazon.com/quick/latest/userguide/security-privacy-and-architecture.html)** — Fetched:personalcontext/userstore versussharedsources/ACL/RLS,cloud/ownlogs/devicecaches,incognito avoidsmemory/history notallotherstores;signout/uninstall doesn'tclean all localdata.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[M10] [NIST privacy engineering objectives](https://doi.org/10.6028/NIST.IR.8062)** — NISTIR8062 public-domainplanningreference:predictability,manageability,disassociability;paraphrased privacyengineeringguidance,notlegaladvice,anonymization orregulatorycertification.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> For SaaS, Data+AI, application identity, privacy/legal/SRE owners.Public/synthetic reference, no isolation/anonymity certification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
