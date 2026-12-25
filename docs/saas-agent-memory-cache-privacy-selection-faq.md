# 多租户SaaS问数选型 FAQ：当前数据权限、对话记忆、缓存与导出是不同隐私边界

> [English](saas-agent-memory-cache-privacy-selection-faq.en.md) · [H5](enterprise-data-ai-20261225/saas-agent-memory-cache-privacy/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261225/saas-agent-memory-cache-privacy/cards.zh-CN.html)
> SaaS Data+AI隐私参考与合成运维预算；不读取真实对话/PII或运行Agent/缓存测试，不提供法律/匿名化认证。 Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **查询通过RLS不证明旧对话/cache/export同样安全**：分别列prompt、工具结果、摘要、querycache、文件、audit与导出生命周期/当前受众。
- **应用tenant/user/thread映射须server可信**：原生thread只属于nativeuser时，共用serviceprincipal仍需app隔离；不能直接接受client threadID或SQLtext单独作cachekey。[M5][M6]
- **五平台对话/缓存不是同一合同**：Fabrichistoryreset/PBIImportcache、Genie共享/review/PDF、Cortexcompaction/retention、BQloggingprivacycheck、Quickpersonal/shared/incognito各核。[M1–M9]
- **角色变化/撤权后仍要复核保留数据与已导出结果**：currentqueryaccess、chatsharing、logreader、retention/deletion、cacheinvalidations与外部副本分开。
- **NIST目标用于工程评审，不代法律资格**：说明数据用途(predictability)、可管理生命周期(manageability)、减少关联/原始标识(disassociability)，不把opaqueID或incognito当匿名化。[M10]

## 🎯 客户与架构师 Q&A

### Q1: SaaS客户A/B都按RLS查数，为什么还要单独设计对话与缓存？

Query/RLS只处理某个请求的数据源，不自动覆盖此前回答、prompts、工具返回、compaction摘要、用户文件、cache、review/日志与导出。App服务端从已验证membership生成tenant/user/thread/query映射，cachekey包含有效身份/权限context、metric/version/period/参数和必要scope，而非只SQL字符串。Cachehit前重新核currentaccess/expiry，角色或source授权变化要invalidate/重新计算，不能把旧特权答案返回给新角色。这里是架构要求，未实现或认证真实隔离。

### Q2: Fabric/PBI与Genie有哪些会话/缓存差别，不能一句“数据只读所以私有”？

FabricDataAgent用currentuser/sourceRead，分享Agent不授source，history有reset/丢失可能，outputs/audit/Purview资格单独核。[M1] PBIquerycache仅Premium/EmbeddedImport初始page、user/modelcontext并尊重security，DirectQuery/LiveConnect不是同路；XMLA/enhancedRESTrefresh不自动刷新querycache。[M2] Geniethreadcontext与别chat分开，review/manager/sharing/PDFexport有自己的受众；no-training不表示无prompt/metadata处理或全部transcripts仅本人可见。[M3][M4] 所以nativequerycache与appcache、livequery与分享副本需分别验证。

### Q3: Cortexthread归user为什么不等于所有SaaStenants都隔离了？

ThreadsAPI描述要求thread属于当前nativeuser；如果app共用一个nativeprincipal，多个SaaS客户在原生层可能还是同一个user，app必须映射/授权tenant/user/thread，不能把clientID当权限。[M6] 持续对话用最后successfulassistantmessageID，fork与compaction也有scope，读取summary与messages要独立评审。[M5] 默认idle180日或creation365日自动删除包括messages/摘要/files，不代表nativequerydata、app日志、外部export同步删除。此是当前产品合同，不作为客户法律保留期或实际隔离验证。

### Q4: BigQuery开启conversationlogging就有完整audit，RLS能否为日志临时关掉？

不能为logging关闭RLS/CLS/masking。官方搜索验证pre-turncheck用chattinguser读selectedsource metadata，存在这些policy或无法确认时该turn不logged，但Agent仍可答。[M7] Check看selectedtables/views而非viewbehindtables，不能因此推定所有content适合日志；logtable自有row/columnpolicy与sourcecheck独立。AgentIAM管Agent/config，不授underlyingsource，当前querycredentials仍需数据访问。[M8] 本班未拿到完整Google页面/实际部署，需验证protectedsource、views、metadata缺权、timeout、no-log状态和合法audit替代，不能把no-log误认为无query或无风险。

### Q5: AWSQuickincognito、signout或删除chat是否保证所有数据已经消失？

Quick区分personalcontext/userstore与sharedspaces/knowledge/datasets，按当前identity与ACL/RLS/CLS授权，chat包含prompt/response/tool/citations存userstore。[M9] Incognito不使用memory/knowledgegraph且不进history，但不推定audit/用户自有logs/devicecaches/export都清除。服务、自己账户日志与本地缓存有不同retention；signout/uninstall不移除全部localdata。减少收集/关联、限制logs/exports/currentaudience、核secretvault/full-disk保护与deletion流程，不以平台加密或opaqueID认证匿名化。

### Q6: 生产验收与TCO怎样把privacy变成可检查工程边界？

画collection→transfer→stores→use/share→retention/delete，分别列data类别与purpose；敏感/跨组织/profiling/自动决定另找合格privacy/legal review。以NIST三个目标说明用途/可管理性/减少关联。[M10] PoC测试tenant/user/role切换、共享nativeprincipal、threadfork/summary、cachehits/invalidations、manager/logreader、exports/offboarding、retention/legalholds与partial/no-log。TCO含memory/storage/cache/recompute/query/AI、治理/audit/删除/异议、migration和支持；A/B200千会话维护交点只是合成预算，无privacy认证或latency数据。

## 🧭 架构、决策树与时序

当前identity/source权限与query结果分层，对话/摘要/cache/files/logs/export分别有trustedtenant映射、当前受众、用途/地域/保留与撤销。只读Query不认证全部派生存储，privacy工程不代法律判断。

```mermaid
flowchart TD
 A[多租户SaaS自然语言问数] --> B[Verifiedtenant user role purpose]
 B --> Q[Currentnative sourcequeryscope]
 Q --> S[Chat summary cache files audit inventories]
 S --> C{Cache/memory参与回答?}
 C -->|是| R[Currentaccess/version/expiry重核;invalidate]
 C -->|否| N[最小保留与no-log状态明确]
 R --> H[分享/review/log/export受众独立]
 N --> H
 H --> D[Retention/revoke/offboarding与外部副本]
 D --> P{Privacy/必要法律review与证据齐?}
 P -->|否| X[HOLD;不省RLS/不猜匿名化]
 P -->|是| O[受审运行/支持与完整TCO]
```

```mermaid
flowchart LR
 I[Verifiedtenant user membership] --> Q[Currentauthorizedqueries]
 Q --> R[Scopedresults]
 R --> C[Chat/summary/cache stores]
 C --> V[Currentpolicy version expiry recheck]
 V --> A[Approved answer]
 A --> S[Separate shared/export audiences]
 C --> L[Audit/app/device logs]
 S --> D[Retention/revocation/deletion]
 L --> D
 P[Purpose minimization privacy/legal review] -.-> C
 P -.-> S
 P -.-> D
```

```mermaid
sequenceDiagram
 participant U as SaaS user
 participant A as Appbackend
 participant Q as Nativequeryservice
 participant S as Chat/cache store
 participant P as Privacyreviewer
 U->>A: Verifiedrequest context
 A->>Q: Currenttenant/source credentials
 Q-->>S: Scopedresults withversion/expiry
 U->>A: Followup orcache request
 A->>S: Server-ownedthread lookup/currentaccess check
 S-->>U: Approvedscope result orrecompute/HOLD
 A->>P: Separateexport/log/retention evidence
 Note over U,P: QueryRLS doesn'tapproveoldanswers,sharedlogs orpermanentexports
```

![SaaS问数：currentread→记忆/cache→独立分享/删除](enterprise-data-ai-20261225/saas-agent-memory-cache-privacy/architecture.zh-CN.svg)

**当前source、thread/nativeuser、appcache、logs/exports与retention/deletion独立；保留内容不从query权限自动认证。**

## 📊 平台与架构选型矩阵

| 平台路径 | Currentdata访问 | 记忆/cache | 分享/log/retention | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric/PBI [M1][M2] | Requestinguser/sourceRead | Historyreset；Importuser/modelcache | Purview/appchat/cache/export独立 | Role/refresh/partial/history/offboard | Query/AI/cache/storage/治理 |
| Databricks [M3][M4] | CurrentUC/source/volume | Threadlocal/model/modecontext | Managers/review/share/PDF不同scope | Currentrole/message/results/export | Warehouse/AI/files/history/审计 |
| Snowflake [M5][M6] | Currenttoolcontext/source | Nativeuserthread/compaction | 180idle/365created合同；appcopy独立 | Sharedprincipal/thread/fork/summary | Query/AI/history/appcache/治理 |
| BigQuery [M7][M8] | AgentIAM≠source；usercredentials | Protectedsourceprivacycheck→no-log | Selectedview/logtablepolicy不同 | RLS/CLS/mask/timeout/views；待PoC | Query/AI/log/storage/privacy |
| AWSQuick [M9] | Personal/sharedcurrentACL/RLS | Usermemory/history/incognito | Ownlogs/devicecaches/export独立 | User/sources/incognito/offboard | AI/index/history/device/治理 |

不是五平台privacy认证或无泄露排名。原生security与当前业务app映射/共享/derivedstores不同，必须真实验收。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：N千活跃会话；分散lifecycle支持A=5200+80N，整合privacy/lifecycle支持B=17200+20N。只维护假设，非token/storage/法律服务价格。

`A = 5200 + volume × 80; B = 17200 + volume × 20`

| 千活跃会话N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 40 | 8,400 | 18,000 |
| 200 | 21,200 | 21,200 |
| 400 | 37,200 | 25,200 |

合成privacy运维交点: **200** thousand active conversations. 200仅维护算术；不是安全、匿名化、retention或真实价格阈值。

未读真实conversations/PII、验证nativecache/隔离/retention或法律资格；NIST仅工程planningaid，no actualaccuracy/P95。


## 🛠️ 售前与生产落地 Checklist

- [ ] Data类别与purpose、最小fields/audience清单
- [ ] Serververifiedtenant/user/thread映射
- [ ] Currentsourcecredential/RLS正负访问
- [ ] Cachekey/currentpolicy/version/expiry与撤权重算
- [ ] Chat/summary/files/log/export生命周期分别列
- [ ] Managers/review/share/currentrecipient验收
- [ ] No-log/partial与metadata检查真实核
- [ ] Incognito/signout不当全删除/匿名化
- [ ] Offboarding/retention/legalhold/外部copy独立审
- [ ] 补query/AI/cache/storage/audit/删除/支持报价

### 每日能力突破雷达（已核验与未核验分开）

本班Genie12月23说明thread/mode/share/review/PDF不同；Cortexcurrent180/365retention/compaction/nativeuser ownership已核。[M3][M5][M6] BigQuery当前protectedsource不logged但stillanswers；AWSQuickstore/device/incognito合同已核。[M7][M9] 无12月25/26launch或本研究privacy/latency突破。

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

> 面向SaaS、Data/AI、应用identity、privacy/legal与SRE负责人；公开参考/合成预算，不认证真实隔离或匿名化。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
