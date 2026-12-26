# 零售加盟商门户选型 FAQ：嵌入URL、数据身份、许可与AI问数是四份合同

> [English](retail-franchise-embedded-analytics-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/retail-franchise-embedded-analytics/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/retail-franchise-embedded-analytics/cards.zh-CN.html)
> 加盟商经营报表/门户Data+AI参考，含合成维护预算；不签发真实token/URL、不配置容量/身份或读取加盟商数据，不运行iframe/云性能或认证隔离。 Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先明确外部加盟商与总部员工身份**：portal登录、BI/查询subject、数据scope、export/AI权限不同，iframe不自动隔离或省license。
- **现有Microsoft团队先区分App/User owns data**：外部App用户、secureembed、F64/P消费资格和productioncapacity不能混用。[P1–P3]
- **Databricksbasic/external和publishedshared/individual不同**：SP API权限不覆盖publisher data权限，external Ask Genie与另一个ConversationAPI分开。[P4][P5]
- **Snowflake/Google/AWS按actualviewermodel与edition核**：Streamlit服务user/独立viewer、Looker签名属性、QuickSightregistered/anonymoussession不是同一subject。[P6–P11]
- **AI/保存输出和经营动作独立**：报表数据、tokens/currentroles/caches/PDF与问数各负测；门户不自动调价/补货或公开私有数据。

## 🎯 客户与架构师 Q&A

### Q1: 加盟商只看自己的门店，第一层设计是报表filter还是身份？

先验证portaluser/加盟主体/门店scope、当前role与purpose，再映射到BI/token/query的可信subject；报表视觉filter不是授权。总部、多加盟商、多门店、代理运营和财务读者有不同scope与exports权限。统一gold店/订单/期间/币种口径，按实际nativeidentity/RLS/OLS或隔离workspace/data产品执行，cache/PDF/chat/citation也覆盖。EmbeddingURL、allowedorigin和session不是数据许可本身；最小subject与token由可信server构造，不让浏览器/querystring/prompt决定tenant。

### Q2: Power BI App-owns-data、User-owns-data与F64许可怎么区分？

App-owns-data面向外部客户，用自己的appauth和服务身份/embedtoken，用户无需独立PowerBI登录/license；User-owns-data是用户交互身份/已可读PowerBI内容，secureembed也有properlicense要求。[P1] Production需要capacity，devfreetokens不能生产；F64/Pfreeusers脚注针对User/M365/service消费，不套给所有App场景。[P3] RLS/OLS、workspace/profile与tokenIdentity要按方案核：App token不能只靠PowerBIservice分配roles，visualfilter不证明tenantscope。[P2] 不把F64当吞吐/全部用户free门槛，也不变更实际许可/容量；当前BI/AI/地区与customerPoC另验。

### Q3: Databricks门户可以无账号吗，谁的data权限真正执行？

Basic嵌入需要Databricks登录/显式dashboard访问，externalembedding让app以SP/OAuth服务外部无Databricks账户用户，支持条件stage/region需核；不能沿用旧accountsharing概览否认external路径。[P5] Publisheddashboard逻辑snapshot与draft不同，shareddata默认publisherpermissions，individual用实际querysubject数据权限，compute由publisher提供。[P4] SP权限控制API却不覆盖sharedpublisherdata，不能只缩SP却把widepublisherdashboard发给加盟商。External AskGenie不直接支持，独立ConversationAPI/currentrights另设计。[P5] Data产品/subject/RLS、token/cache/PDF当前范围一起负测，不假定uniqueviewer等isolatedtenant。

### Q4: Snowflake嵌入和Looker签名可否只靠域名防止串店？

不能。SnowflakeStreamlit新current路径由backendmint短期singleuseURL与registeredorigins，非Snowflake账户viewer跑serviceuser同alloweddata，provisionedviewer按自身privileges；不同数据需求必须按正确model审。[P6][P7] Origin/network/CSP对frame/connect不同，不控制所有复制或外部内容，不把legacyJune22removeddashboard作为新方案。[P12] Looker GCPcore签名要Embededition、original需enable；backend绑定externaluser/models/permissions/attributes与closed-system，cookie/cookieless/onebrowserSession需测。[P8][P9] 域/签名只是一层，trustedsubject/currentSQL/数据scope、exports/AI独立。

### Q5: QuickSight匿名嵌入是否等于公开免费或原生sourceuser透传？

不是。Enterprise registered/anonymous/dashboard/visual/console/Q不同，anonymous使用sessioncapacity，registered要事先assetshare；callerIAM/assumeRole和appauth、allowedDomains/HTTPS配置分别核。[P10][P11] 不从可mintURL推当前dataset/rowpolicy或sourceDB用户自动同identity，也不把匿名session当public/unlicensedfree。Portalserver核加盟scope，再配置获准dataset/RLS或分区产品；currentroles/cache/export/AI与计费meter、region都需实际PoC。HTML本研究只有离线规则，不签token、不改第三方cookie/账户/域策略。

### Q6: 五平台PoC/TCO怎样覆盖运营和AI，而不只看首次加载？

用获准synthetic/脱敏门店问题集核多加盟商/rolechange/撤权、published vsdraft、shared/individual/service/viewer、tokenexpiry/sessionreuse、cache/导出PDF/保存报告、AI/question/citationlookup、empty/unknown与fallback；权限失败不换高权或PublishToWeb。测data/modelrefresh与整链P95、峰值并发/容量，但nativevcore/warehouse/slot/session不等价。本参考AI只读解释，调价/补货authority独立。真实报价含capacity/author/user/session、query/cache/BI/AI/storage、identity/log/审计/运营/迁移双跑；合成A10400+48N/B22400+24N在N500千门户维护单位各34400，不是nativebillablesessions、许可价或加载性能。

## 🧭 架构、决策树与时序

Trustedportalidentity→nativeembed/querysubject与获准gold/RLS→当前允许BI/AI→cache/export/logcontrols；publisher/service/viewer、license/mode/region与经营authority分开。

```mermaid
flowchart TD
 A[零售加盟商门户] --> T[Trustedtenant/store/role]
 T --> U{内部native账号或外部appauth?}
 U -->|内部| N[User/basic/provisionedviewer]
 U -->|外部| E[App/SP/service/signed/anonymous合同]
 N --> D[Data/querysubject/RLS/currentrights]
 E --> D
 D --> L[License/capacity/region/session]
 L --> V{多tenant/cache/export/AI已验?}
 V -->|否| H[HOLD;不Public/高权回退]
 V -->|是| S[Scopedportalexperience]
 S --> O[经营authority独立]
```

```mermaid
flowchart LR
 P[Trustedportalidentity] --> B[Backendtoken/URLsubject]
 B --> N[Nativeembed/session]
 G[Approvedgold/metrics] --> D[Queryrights/RLS/OLS]
 D --> N
 N --> U[ScopedBI]
 D --> A[SeparateAIquery]
 U --> C[Cache/export/log]
 A --> C
 L[License/capacity/region] -.-> N
 C --> R[Review/audit]
 R --> X[Noautomaticoperations]
```

```mermaid
sequenceDiagram
 participant U as Portalserver
 participant N as Nativeembed
 participant D as Dataservice
 participant V as Viewer
 U->>U: Verifytenant/store/role
 U->>N: Approvedsubject/resources/session
 N->>D: Actualqueryidentity
 D-->>V: Currentallowedreport
 V-->>U: SeparateAI/actionrequest
 Note over U,V: EmbedURLdoesn'tgrantallsourcepermissions
```

![加盟门户：登录、查询身份、数据与许可分层](enterprise-data-ai-20261226/retail-franchise-embedded-analytics/architecture.zh-CN.svg)

**Portal身份、nativequery/data权限、嵌入session、license、AI/exports与实际业务动作不同；不能用URL串值证明readscope。**

## 📊 平台与架构选型矩阵

| 路径 | 外部体验 | Dataidentity | 许可/局限 | PoC门禁 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric/PBI [P1–P3] | App/User/secureembed | Token/RLS/OLS/profile | Productioncapacity/mode脚注 | Tenant/subject/refresh/export | Capacity/author/BI/AI |
| Databricks [P4][P5] | Basic/externalSP | Publisher vsindividual | Publishedsnapshot/GenieAPI | SPscope/shareddata/cache | Compute/index/AI/log |
| Snowflake [P6][P7] | StreamlitbackendURL | Serviceuser vsviewer | Origin/network/runtime | Currentdata/session/content | Container/warehouse/AI |
| Google [P8][P9] | Looker signed/cookieless | Models/attributes/query | CoreEmbededition/original | Identity/session/SQLfilters | Looker/query/BI/AI |
| AWS [P10][P11] | Registered/anonymous | Caller/app/datasetRLS | Enterprise/sessioncapacity | Assets/domains/roles/AI | User/session/SPICE/query |

不是五平台嵌入license最低价、隔离或加载性能榜。Native/data/session/AI权限与报价meter不可混为同一用户数。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月：N千门户维护单位；A10400+48N/B22400+24N，500时各34400。不是billablesessions、license/price或P95。

`A = 10400 + volume × 48; B = 22400 + volume × 24`

| 千门户维护单位N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 15,200 | 24,800 |
| 500 | 34,400 | 34,400 |
| 1,000 | 58,400 | 46,400 |

合成门户维护交点: **500** thousand portal-maintenance units. 500是支持预算，不是并发/用户license/隔离或nativeprice阈值。

未minttoken/URL、iframe/数据/identity/capacity部署或实际加盟商PoC；license/isolatedscope/AI/refresh/并发/P95须获准验证。


## 🛠️ 售前与生产落地 Checklist

- [ ] Trusted加盟/store/user/role映射
- [ ] Portal/native/data subject分开
- [ ] App/User/basic/external/serviceviewer明确
- [ ] CurrentRLS/OLS/shareddata/token核
- [ ] License/capacity/region/edition核
- [ ] Published/draft/refresh/cache负测
- [ ] Tokenexpiry/session/PDF/export/AI
- [ ] Domains/network/CSP不代data授权
- [ ] 权限失败不Public/高权回退
- [ ] 完整价含author/session/query/AI/双跑

### 每日能力突破雷达（已核验与未核验分开）

FreshPBI11月20模式/容量、Databricks12月23external/publisher、Streamlit9月GA身份、LookerEmbededition与QuickSight新API合同已核。[P1–P11] Legacyremovedwarning不当current能力；无12月26/27launch或embeddingbenchmark。

### Sources / 来源

- **[P1] [Power BI embedding models](https://learn.microsoft.com/en-us/power-bi/developer/embedded/embedded-analytics-power-bi)** — FreshNovember20:Appownsdataexternalusers vsUserownsdata/secureembed,productioncapacity vsdevtokens,userlicensingdifferent. No licensing/tenantdeployment performed.; accessed 2026-12-27.
- **[P2] [Power BI embedding security](https://learn.microsoft.com/en-us/power-bi/developer/embedded/embedded-row-level-security)** — FreshNovember20:RLS/OLS/workspaceprofiles,Appembedtokenidentity notserviceassignedroles,admin/member/contributor andtokenidentity differ. Notclientfilter tenantboundary.; accessed 2026-12-27.
- **[P3] [Power BI capacity](https://learn.microsoft.com/en-us/power-bi/developer/embedded/embedded-capacity)** — FreshNovember20:A/F/P/EM scenarios,productioncapacityrequired,F64/Pfreetierfootnotes forUser/M365 serviceconsumption—notallAppownsdata. No regionalSKUprice orcapacityPoC.; accessed 2026-12-27.
- **[P4] [Databricks dashboard sharing](https://docs.databricks.com/aws/en/dashboards/share/share)** — FreshDecember23:publishedsnapshot vsdraftdata/logic,sharepublisher(default) vsindividualviewerdata,computepublisher,membership/workspace-boundobjects/PDFexports separate.; accessed 2026-12-27.
- **[P5] [Databricks embedded dashboards](https://docs.databricks.com/aws/en/dashboards/share/embedding/)** — FreshDecember23:basicDatabrickssignin vsexternalSP/OAuth,individualvs shareddata remains,externalAskGenie unsupported/useConversationAPI separately. Release/region/customerqualification notinferred.; accessed 2026-12-27.
- **[P6] [Snowflake Streamlit embedding](https://docs.snowflake.com/en/developer-guide/streamlit/features/embedding/overview)** — Fresh:registeredorigins/backendsingle-useURL,serviceuserwithoutSnowflakeviewerssamealloweddata vsviewerprovisionedownprivileges,network/CSP/externalmedia/ privateconnectivity different.; accessed 2026-12-27.
- **[P7] [Streamlit embedding GA](https://docs.snowflake.com/en/release-notes/2026/other/2026-09-15-sis-embedding-ga)** — Freshsearch:September15GAcontainer-runtimeexternalembed,viewer/serviceidentitymodels. NotDecemberlaunch orlegacydashboardeligibility.; accessed 2026-12-27.
- **[P8] [Looker signed embedding](https://docs.cloud.google.com/looker/docs/signed-embedding)** — Freshfullfetch:LookerGCPcoreEmbededition/originalenablement,backendidentity/models/permissions/attributes,closed-system andcookieless/cookies/targetpaths;notLookerStudioequivalent.; accessed 2026-12-27.
- **[P9] [Looker embedded users](https://docs.cloud.google.com/looker/docs/gs-admin-for-app-devs)** — Freshfullfetch:models/connections/permissions/userattributes anddataviewvscontentwrite distinct;trustedservervalues required forportalcontract.; accessed 2026-12-27.
- **[P10] [AWS Quick Sight embedding](https://docs.aws.amazon.com/quick/latest/userguide/embedded-analytics.html)** — FreshEnterpriseedition/registered/anonymous/sessioncapacity,consolevsdashboard/visual/Q,callerIAM/applicationauth/regioncontracts. Notallportalusers anonymousfree.; accessed 2026-12-27.
- **[P11] [AWS embedding APIs](https://docs.aws.amazon.com/quick/latest/userguide/embedded-analytics-api.html)** — FreshGenerateEmbedUrl roles/assets/alloweddomains/serverauth/SDK/audit;RLS/scopes andnativepricingnotverifiedbyreference. OldAPIreferenceguess404 notused.; accessed 2026-12-27.
- **[P12] [Legacy Snowflake dashboards](https://docs.snowflake.com/en/user-guide/ui-snowsight-dashboards)** — FreshlegacyinstructionswithJune22removalwarning;notcurrentnewportalproposal. Use supportedcurrentStreamlit/customBI path instead.; accessed 2026-12-27.

> 面向零售加盟/门户ISV、BI/DataAI与identity/SRE；公开合同/合成预算，无真实身份/token或商业数据。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
