# Franchise portals FAQ: embed URLs, data identities, licensing and AI are separate contracts

> [中文](retail-franchise-embedded-analytics-selection-faq.md) · [H5](enterprise-data-ai-20261226/retail-franchise-embedded-analytics/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/retail-franchise-embedded-analytics/cards.en.html)
> Retail portal Data+AI design/synthetic support. No realusers/tokens/URLs/capacity/iframes/data, tenantcertification orcloudbenchmarks. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Distinguish franchisees andinternalusers**:portal/data/query/export/AI scopes differ.
- **Power BI App/User modes differ**:secureembed, F64/P footnotes andproductioncapacity cannotbemixed. [P1–P3]
- **Databricksbasic/external andshared/individual differ**:SPAPIs don'toverridepublisherdata; AskGenie/ConversationAPI separate. [P4][P5]
- **Viewer/editionmodels differacrossSIS/Looker/QuickSight**:service/viewer, signedattributes, registered/anonymoussessions. [P6–P11]
- **AI/exports/actions independent**:test current roles/cache/PDF/noPublic/elevatedfallback.

## 🎯 Customer and architect Q&A

### Q1: Start with visual filters or trusted identity?

Trustedbackend verifiesuser/franchise/store/roles/purpose thenmapsBI/querysubject. Visualfilters aren'tauthorization.HQ/franchisees/partners/finance andexports differ. Fix gold/store/order/period/currency andnativeidentity/RLS/OLS/isolation; covercaches/PDF/chats/citations. URLs/origins/sessions are notdata rights; browserstrings/prompts cannotgranttenant scope.

### Q2: How distinguish PBI modes/F64 licensing?

Appownsdatausesexternalappauth/service/embedidentity withoutindependentPBIuserlogin/license. Userownsdata/secureembeduseinteractiveaccess/properlicenses. [P1] Productionneeds capacity, notdevtokens; F64/Pfootnotes concernUser/M365/serviceconsumption, notallAppusers. [P3] RLS/OLS/profiles/tokenidentity needscenarioqualification; Appservice-assignedroles/visualfilters aren'tenough. [P2] No actuallicense/capacity configured, quality/regions needPoC.

### Q3: Can Databricks serve external users, andwhose rights apply?

Basicrequiresnativeauthentication; externalSP/OAuth canserveuserswithoutDatabricksaccounts, subjecttorelease/region qualification. [P5] Publishedsnapshot/draft andpublisher-shared(default)/individualdata differ; computepublisher. [P4] SPAPI grants don'toverride sharedpublisherdata. ExternalAskGenie isn'tsupported directly, useConversationAPIseparately. [P5] Testproducts/subjects/rights/tokens/cache/PDF, uniqueviewersaren't tenantcertification.

### Q4: Do domains/signatures isolate Snowflake/Looker viewers?

No. Streamlitbackend singleuseURLs/registeredorigins use serviceidentity fornonprovisionedviewers withsamealloweddata, orownprivileges forprovisionedviewers. [P6][P7] Network/CSP/copy/externalcontent differ; legacydashboardsaren'tnewproposals. [P12] LookerCoreEmbededition/originalenablement, signedidentity/models/permissions/attributes/closed-system/cookies needqualification. [P8][P9] Domains/signing do notreplacequery/data/exports/AI contracts.

### Q5: Is anonymous QuickSight free/public or source-user passthrough?

No. Enterprise registered/anonymous/dashboard/console/Q differ, anonymoususes sessioncapacity, registeredneeds assetsharing. CallerIAM/appauthentication/domains/HTTPS areseparate. [P10][P11] URLminting doesn'tverify datasetRLS/sourceidentity, anonymousisn'tpublic/free. Trustedserver mapsfranchisesintoapproveddatasets/policies. Test caches/exports/AI/meters/regions; thisH5configures nothing.

### Q6: What PoC/TCO matter beyond first load?

Approvedtests covermulti-franchise/roles/revocation, published/draft, shared/service/viewer, expiry/sessionreuse, caches/PDF/exports/savedreports/AI/citations/unknowns. NoPublic/elevatedfallback. Testactualrefresh/P95/peaks/capacity; nativeunits aren'tequivalent. Quote capacity/authors/users/sessions/query/BI/AI/storage/identity/audit/support/overlap. SyntheticA10400+48N/B22400+24Ncross500thousandmaintenances/34400 each, notbillablesessions/licenses/performance.

## 🧭 Architecture, decision tree and sequence

Trustedportalidentity → nativequery/embedsubject → approvedgold/RLS → scopedBI/AI → auditedoutputs. License/mode/regions/operations separate.

```mermaid
flowchart TD
 A[Franchiseportal] --> T[Trustedtenant/store/role]
 T --> U{Internalnative orexternalappauth?}
 U -->|Internal| N[User/basic/provisionedviewer]
 U -->|External| E[App/SP/service/signed contract]
 N --> D[Dataidentity/RLS/rights]
 E --> D
 D --> L[License/capacity/region/session]
 L --> V{Tenants/exports/AI tested?}
 V -->|No| H[HOLD noPublic/elevation]
 V -->|Yes| S[Scopedexperience]
 S --> O[Operationsseparate]
```

```mermaid
flowchart LR
 P[Trustedportal] --> B[Backendsubject/token]
 B --> N[Nativeembed]
 G[Approvedgold] --> D[Queryrights/RLS]
 D --> N
 N --> U[ScopedBI]
 D --> A[SeparateAI]
 U --> C[Outputs/cache/log]
 A --> C
 L[License/regions] -.-> N
 C --> R[Audit/review]
 R --> X[Nooperations]
```

```mermaid
sequenceDiagram
 participant U as Portalserver
 participant N as Nativeembed
 participant D as Dataservice
 participant V as Viewer
 U->>U: Verifytenant/store/role
 U->>N: Approvedsubject/session
 N->>D: Actualqueryidentity
 D-->>V: Currentallowedreport
 V-->>U: SeparateAI/action
 Note over U,V: EmbedURLisn'tallsource rights
```

![Franchise portals: login, query identity, data and licensing](enterprise-data-ai-20261226/retail-franchise-embedded-analytics/architecture.en.svg)

**Portal/native/dataidentity, session, license, AI/outputs/actions differ. NoURLstrings asrightsevidence.**

## 📊 Platform and architecture decision matrix

| Path | External UX | Data identity | License/limits | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric/PBI [P1–P3] | App/User/secure | Token/RLS/OLS | Production/modefootnotes | Subjects/refresh/exports | Capacity/author/AI |
| Databricks [P4][P5] | Basic/external | Publisher/individual | Snapshot/GenieAPI | SP/shared/cache | Compute/AI/logs |
| Snowflake [P6][P7] | BackendSISURL | Service/viewer | Origins/network/runtime | Data/session/content | Container/query/AI |
| Google [P8][P9] | Signed/cookieless | Models/attributes/SQL | Embededition/enablement | Identity/session/filters | Looker/query/AI |
| AWS [P10][P11] | Registered/anonymous | Caller/app/dataset | Enterprise/sessionmeter | Assets/roles/domains | Users/sessions/SPICE |

Notcheapestlicense/isolation/loadrankings. Native/data/session/AI/meters aredifferent contracts.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month:Nthousandportal-supportunits.A10400+48N/B22400+24N. Cross500/34400 each, notbillingsessions/licenses/P95.

`A = 10400 + volume × 48; B = 22400 + volume × 24`

| Thousand portal-maintenance units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 15,200 | 24,800 |
| 500 | 34,400 | 34,400 |
| 1,000 | 58,400 | 46,400 |

Synthetic portal crossover: **500** thousand portal-maintenance units. 500 isbudget, notusers/concurrency/license/isolation.

No tokens/URLs/iframes/data/identity/capacity orcustomerPoCs. Licenses/scope/AI/refresh/peaks/P95 unverified.


## 🛠️ Presales and production checklist

- [ ] Trustedfranchise/user/roles
- [ ] Portal/native/data identities
- [ ] Explicitembeddingmodel
- [ ] RLS/shareddata/token checks
- [ ] Licenses/capacity/edition/regions
- [ ] Published/draft/cachetests
- [ ] Expiry/sessions/PDF/AI
- [ ] Origins/CSPnotdata rights
- [ ] NoPublic/elevatedfallback
- [ ] Quoteauthor/session/query/AI/overlap

### Daily capability radar (verified vs unverified)

FreshPBI November 20 modes/footnotes, December 23external/publisher, SIS SeptemberGA, LookerEmbed/QuickAPIs. [P1–P11] No legacy/current confusion orDecember 26/27launch/benchmark.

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

> For franchiseportals/ISVs/BI/Data+AI/identity/SRE. Public/synthetic, noactualidentity/data. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
