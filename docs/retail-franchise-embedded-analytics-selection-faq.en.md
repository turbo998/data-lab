# Franchise portals FAQ: embed URLs, data identities, licensing and AI are separate contracts

> [中文](retail-franchise-embedded-analytics-selection-faq.md) · [H5](enterprise-data-ai-20261226/retail-franchise-embedded-analytics/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/retail-franchise-embedded-analytics/cards.en.html)
> Retail portal Data+AI design/synthetic support. No real users/tokens/URLs/capacity/i frames/data, tenant certification or cloud benchmarks. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Distinguish franchisees and internal users**: portal/data/query/export/AI scopes differ.
- **Power BI App/User modes differ**: secure embed, F64/P footnotes and production capacity cannot be mixed. [P1–P3]
- **Databricks basic/external and shared/individual differ**: SP API s don't override publisher data; Ask Genie/Conversation API separate. [P4][P5]
- **Viewer/edition models differ across S IS/Looker/QuickSight**: service/viewer, signed attributes, registered/anonymous sessions. [P6–P11]
- **AI/exports/actions independent**: test current roles/cache/PDF/no Public/elevated fallback.

## 🎯 Customer and architect Q&A

### Q1: Start with visual filters or trusted identity?

Trusted backend verifies user/franchise/store/roles/purpose then maps BI/query subject. Visual filters aren't authorization.HQ/franchisees/partners/finance and exports differ. Fix gold/store/order/period/currency and native identity/RLS/OLS/isolation; cover caches/PDF/chats/citations. URLs/origins/sessions are not data rights; browser strings/prompts cannot grant tenant scope.

### Q2: How distinguish PBI modes/F64 licensing?

App owns data uses external appa u th/service/embed identity without independent P BI use rlogin/license. User owns data/secure embed use interactive access/proper licenses. [P1] Production needs capacity, not dev tokens; F64/P footnotes concern User/M365/service consumption, not all App users. [P3] RLS/OLS/profiles/token identity need scenario qualification; App service-assigned roles/visual filters aren't enough. [P2] No actual license/capacity configured, quality/regions need Po C.

### Q3: Can Databricks serve external users, and whose rights apply?

Basic requires native authentication; external SP/OAuth can serve users without Databricks accounts, subject to release/region qualification. [P5] Published snapshot/draft and publisher-shared(default)/individual data differ; compute publisher. [P4] SP API grants don't override shared publisher data. External Ask Genie isn't supported directly, use Conversation API separately. [P5] Test products/subjects/rights/tokens/cache/PDF, unique viewers aren't tenant certification.

### Q4: Do domains/signatures isolate Snowflake/Looker viewers?

No. Stream lit backend single use URLs/registered origins use service identity for non provisioned viewers with same allowed data, or own privileges for provisioned viewers. [P6][P7] Network/CSP/copy/external content differ; legacy dashboards aren't new proposals. [P12] Looker Core Embed edition/original enable ment, signed identity/models/permissions/attributes/closed-system/cookies need qualification. [P8][P9] Domains/signing do not replace query/data/exports/AI contracts.

### Q5: Is anonymous QuickSight free/public or source-user pass through?

No. Enterprise registered/anonymous/dashboard/console/Q differ, anonymous uses session capacity, registered needs asset sharing. Caller IAM/app authentication/domains/HTTPS are separate. [P10][P11] URL minting doesn't verify data set RLS/source identity, anonymous isn't public/free. Trusted server maps franchises into approved datasets/policies. Test caches/exports/AI/meters/regions; this H5configures nothing.

### Q6: What PoC/TCO matter beyond first load?

Approved tests cover multi-franchise/roles/revocation, published/draft, shared/service/viewer, expiry/session reuse, caches/PDF/exports/saved reports/AI/citations/unknowns. No Public/elevated fallback. Test actual refresh/P95/peaks/capacity; native units aren't equivalent. Quote capacity/authors/users/sessions/query/BI/AI/storage/identity/audit/support/overlap. Synthetic A10400+48N/B22400+24N cross500thousand maintenance s/34400 each, not bill able sessions/licenses/performance.

## 🧭 Architecture, decision tree and sequence

Trusted portal identity → native query/embed subject → approved gold/RLS → scoped BI/AI → audited outputs. License/mode/regions/operations separate.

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

**Portal/native/data identity, session, license, AI/outputs/actions differ. No URL strings as rights evidence.**

## 📊 Platform and architecture decision matrix

| Path | External UX | Data identity | License/limits | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric/PBI [P1–P3] | App/User/secure | Token/RLS/OLS | Production/mode footnotes | Subjects/refresh/exports | Capacity/author/AI |
| Databricks [P4][P5] | Basic/external | Publisher/individual | Snapshot/Genie API | SP/shared/cache | Compute/AI/logs |
| Snowflake [P6][P7] | Back endS IS URL | Service/viewer | Origins/network/runtime | Data/session/content | Container/query/AI |
| Google [P8][P9] | Signed/cookie less | Models/attributes/SQL | Embed edition/enable ment | Identity/session/filters | Looker/query/AI |
| AWS [P10][P11] | Registered/anonymous | Caller/app/data set | Enterprise/session meter | Assets/roles/domains | Users/sessions/SPICE |

Not cheapest license/isolation/load rankings. Native/data/session/AI/meters are different contracts.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N thousand portal-support units.A10400+48N/B22400+24N. Cross500/34400 each, not billing sessions/licenses/P95.

`A = 10400 + volume × 48; B = 22400 + volume × 24`

| Thousand portal-maintenance units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 15,200 | 24,800 |
| 500 | 34,400 | 34,400 |
| 1,000 | 58,400 | 46,400 |

Synthetic portal crossover: **500** thousand portal-maintenance units. 500 is budget, not users/concurrency/license/isolation.

No tokens/URLs/i frames/data/identity/capacity or customer P oCs. Licenses/scope/AI/refresh/peaks/P95 unverified.


## 🛠️ Presales and production checklist

- [ ] Trusted franchise/user/roles
- [ ] Portal/native/data identities
- [ ] Explicit embedding model
- [ ] RLS/shared data/token checks
- [ ] Licenses/capacity/edition/regions
- [ ] Published/draft/cache tests
- [ ] Expiry/sessions/PDF/AI
- [ ] Origins/CSP not data rights
- [ ] No Public/elevated fallback
- [ ] Quote author/session/query/AI/overlap

### Daily capability radar (verified vs unverified)

Fresh P BI November 20 modes/footnotes, December 23external/publisher, SIS September GA, Looker Embed/Quick API s. [P1–P11] No legacy/current confusion or December 26/27launch/benchmark.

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

> For franchise portals/IS Vs/BI/Data+AI/identity/SRE. Public/synthetic, no actual identity/data. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
