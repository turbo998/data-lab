# Group retail data-access FAQ: qualify current rights separately for copies, BI, Agents and indexes

> [中文](retail-cross-engine-data-permissions-selection-faq.md) · [H5](enterprise-data-ai-20261226/retail-cross-engine-data-permissions/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/retail-cross-engine-data-permissions/cards.en.html)
> Regional/legalentityanalytics andmargincolumns. Synthetickeys/budgets only, nocustomer/employee/financialdetails, nativeIAM/RLS/ABACruns orcertification. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Sharedlakesdon'tautomaticallycarrypolicies**:source/copy/files/SQL/semantic/Agent/index/cache differ, current identityperentry. [A1–A11]
- **OneLakegrant/authorizedengine boundaries**:othergrants/highworkspaceroles differ, trustedMemberengineisn'tallreaders. [A1–A3]
- **UCABACdoesn'tprotectallderivatives**:runtime/views/refresh/EXCEPT/shares/clones/indexes differ. [A4][A5]
- **Snowflake/BQ/LFaren'toneformula**:policyowner/context/masking/SELECT/broadgrants/externalintersections differ. [A6–A11]
- **Negative/revocationtestsfirst**:unknownHOLD, noelevated/unfilteredfallback; syntheticunionisn'tnativeproof.

## 🎯 Customer and architect Q&A

### Q1: How draw retail data-access architecture?

Freezeentity/region/store/channel/sensitivecolumns/purpose/owners/retention. Controlplanegovernsidentity/groups/classification/policies/versions/approval/audit. DataplanefiltersatactualSQL/files/BI/Agent/searchentries. Capture/ETL/indexpublishercanbewiderbutaren'tordinaryreaders. Copy/export/chunks/cachesneedseparateapprovedcontracts. Prompts/UIhidingnotcontrols.RLS/CLS/masknotwrites/encryption/deletion/businessapproval. Unknownidentity/errorsHOLD.

### Q2: What OneLake boundaries matter?

Grantmodelcan'tdenyothergrants/workspaceAdminMemberContributor. [A1] Supportedenginesfilter, unsupportedblock; SELECTstar/CLS/RLSrolecombinations/dynamicmultitablelimits differ. AuthorizedworkspacescopedEntraMemberenginecanreadphysicalfilesandpolicymetadataandmustenforceuseraccess. [A2] Trustedengineboundary, notallusersMember.SQLMirrorsourcepolicies/masksnotpropagated, qualifytargets. [A3]

### Q3: Which UC derivatives need separate checks?

Governedtags/rowfilters/masks/grants/servicepolicy/Beta scopes differ. [A4] Runtime16.4+/views19/no metricviews/fivelayers/replaceviewPreview/refreshowner-EXCEPT/sharing/clones/indexes differ. [A5] Refreshcanpersistfiltereddata, exemptETLseesrawdata.ABACsourcepoliciesdon'tapplyAIindexes; sync/querydoesn'tenforcerow/masks. Approvedcolumns/scopes/retrieval/revocationtests required. Conflictingpolicieserror, nosilentwidefallback.

### Q4: Why not reuse one grantformula in Snowflake/BQ?

Snowflakepolicyownerreadslookups, querycontextselectsrows, objectowner canbefiltered, nestedorderapplies. [A6] Rowpolicynotinsert/writeauthorization; mask/context/rolesandAPPLY/OWNERSHIP differ. [A7] BQRLS/CLS/lookups/masking/JSON/rolesdiffer, indexedonly/fullTLSfailed. [A8] Policy-levelguidanceversusResourceManager-onlytextneedsAPI/versionconfirmation, nobroadgrantguess. [A9] Testactualentries/roles, notsecurityrankings.

### Q5: How do Lake Formation filters/grants combine?

FiltersapplyintegratedengineSELECT, notallS3/IAMorwrites. [A10] BroadINSERT/DELETE/ALL cannegatefilters, principal/groupgrantscanunion/allrowsprevail; externalaccount/directscopecanintersect. [A11] Engine/version/region/partition/nestedlimits differ; generalnestedcellclaimsconflictlimitations, qualifytargetnotuniversalavailability. Credentials/bucket/catalog/LF/queryroles together, consolefilterexistenceisn'tisolation.

### Q6: What do exercises, PoC andTCO prove?

Staticdeclaredregional{a, b}+overlap{b, c}union{a, b, c}, not{b}or4. Expected{a, b}/outsidec reviewrequired. Unknown/incomplete/immatureHOLD, nativepolicy/identity/productionflagsfalse. Realapprovedtestscoverreader/admin/ETL/indexroles, crossscope/columns/files/BI/Agents/cache/revocation/tags/DDL/shares/errors; performanceunknown. SyntheticA6400+36N/B19000+8Ncross450hundredassetsupportunits/22600each, notprices/compliance. Fullgovernance/identity/query/BI/AI/index/audit/overlapcosts.

## 🧭 Architecture, decision tree and sequence

Retailgold/source/copies/BI/Agent/index usecurrent readerpolicy. Trustedidentity/policyversions/approval/audit controlplane, ETL/indexpublisherseparate.

```mermaid
flowchart TD
 A[RetailBI/AI] --> S[Scope/columns/purpose]
 S --> I[Reader/ETL/index/adminidentity]
 I --> E{Supportedenginepolicy?}
 E -->|No| H[Block/HOLD nofallback]
 E -->|Yes| P[Nativepolicies/versions]
 P --> D[Derived/index/cachecontracts]
 D --> T{Scope/revoke/errortestspass?}
 T -->|No| H
 T -->|Yes| R[Approvedreadonlyentries]
```

```mermaid
flowchart LR
 S[Retailgold] --> E[Nativeengine]
 I[Currentidentity] -.-> E
 P[Policies/versions/approvals] -.-> E
 E --> B[BI/Agentallowedfacts]
 S --> X[Approvedpublisher]
 X --> D[Derived/index/cache]
 P -.-> D
 D --> Q[Authorizedretrieval]
 B --> R[Review/audit]
 Q --> R
```

```mermaid
sequenceDiagram
 participant U as User
 participant E as Engine
 participant P as Policyowner
 participant D as Data
 U->>E: Query/currentidentity
 P-->>E: Policy/version
 E->>D: Supportedcontrolledreads
 D-->>E: Allowedfacts/error
 E-->>U: Scopedfacts/HOLD
 Note over U,D: Publisherisn'tordinaryreader
```

![Group retail: qualify rights ateach Data/AIentry](enterprise-data-ai-20261226/retail-cross-engine-data-permissions/architecture.en.svg)

**Source/query/files, RLS/CLS/masks, engines, ETL/index/caches, management/authority differ.**

## 📊 Platform and architecture decision matrix

| Platform | Policy/execution | Derived/AI | Identity/version | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [A1–A3] | Grant/filter/block | Engine/copyscope | Membervsreader | Roles/CLS/RLS | CU/engine/governance |
| Databricks [A4][A5] | ABAC/tags/runtime | Refresh/indexseparate | EXCEPT/Beta/views | Tags/derived/revokes | Compute/AI/index |
| Snowflake [A6][A7] | Row/mask/context | Notallconsumers | Policy/queryowner | Nested/columns/roles | Query/AI/audit |
| Google [A8][A9] | RLS/CLS/mask | Lookup/consumers | Data/query/version | Columns/roles/scope | Query/AI/governance |
| AWS [A10][A11] | LF/SELECT/integrated | S3/IAM/AIseparate | Broad/account/engine | Union/intersection | Engine/AI/governance |

Nosecurity/latencyrankings. Nativegrants/filters/derivatives/identities differ. Declaredunionisteachingonly.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month:N hundred-assetsupportunits.A6400+36N/B19000+8Ncross450/22600each. Notnative prices/complianceguarantee.

`A = 6400 + volume × 36; B = 19000 + volume × 8`

| Hundred-asset support units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 10,000 | 19,800 |
| 450 | 22,600 | 22,600 |
| 1,000 | 42,400 | 27,000 |

Synthetic governance crossover: **450** hundred-asset support units. 450isn'tpermission/refusal/compliance/native priceproof.

No nativeIAM/RLS/CLS/ABAC/index/identity/customerdata/performancePoC. Revocation/regions/quotesrequirevalidation.


## 🛠️ Presales and production checklist

- [ ] Entity/region/purpose/columnowners
- [ ] Allsource/query/file/BI/AIentries
- [ ] Trustedreader/ETL/index/admin
- [ ] Policy/tag/runtime/engineversions
- [ ] Broadgrants/context/combinations
- [ ] Derived/cache/sharesapproval
- [ ] Scope/column/revoke/errortests
- [ ] Unknown/unsupportedHOLD
- [ ] Noelevated/unfilteredfallback
- [ ] Fullquotes/audit/overlap/authority

### Synthetic declared grants / 合成授权声明

Static synthetic union only:a/bexpected, regionala/b+overlapb/c=3/outsidec/review-required. UnknownHOLD, native_policy_executed/identity_verified/production_access_authorized=false. NotnativeRLS/ABAC.

| Case | State | Expected scope | Declared union | Outside scope | Production authorized |
| --- | --- | --- | --- | --- | --- |
| A/B plus B/C: outside C | review-required | 2 | 3 | c | false |
| Unknown second role: HOLD | hold | 2 | unknown | unknown | false |
| Known regional scope only | review-ready | 2 | 2 | none | false |
| Incomplete membership declaration | hold | 2 | unknown | unknown | false |

[Sealed declarations/results](enterprise-data-ai-20261226/retail-cross-engine-data-permissions/summary.json)

### Daily capability radar (verified vs unverified)

FreshDecember 23UCviews/runtime/refresh/index, OneLakegrant/engine, Snowflakecontext/LFbroadgrants. [A1–A11] Googleindexed/LFnestedcellconflictsremainunverified, no daylaunch/nativecertification.

### Sources / 来源

- **[A1] [OneLake table/column/row security](https://learn.microsoft.com/en-us/fabric/onelake/security/table-column-row-security)** — Freshgrantmodel/otherrolesnotdeny/workspaceAdminMemberContributor/notallengines/filtervsblock/CLSselectstar/unsupportedcombinedroles/dynamicmultitablelimits.; accessed 2026-12-27.
- **[A2] [OneLake authorized engine](https://learn.microsoft.com/en-us/fabric/onelake/security/onelake-security-integrations-overview)** — Freshcentraldefinitions/distributedenforcement/engineMemberphysicalfiles+metadata/Entra/workspacescoped;trustedengineappliesuserpolicy,notallusersMember.; accessed 2026-12-27.
- **[A3] [SQL Mirroring permission boundary](https://learn.microsoft.com/en-us/fabric/mirroring/azure-sql-database-limitations)** — FreshsourceRLS/objectpermission/masking/sensitivitynotpropagatedtoOneLake;captureprincipalversusqueryidentity separate.; accessed 2026-12-27.
- **[A4] [Unity Catalog ABAC](https://docs.databricks.com/aws/en/data-governance/unity-catalog/abac/)** — FreshDecember23governedtags/rowfilters/masks/grant/servicepolicies,identity/context/metastore/DENYBeta different scopes;notallGA.; accessed 2026-12-27.
- **[A5] [UC ABAC requirements](https://docs.databricks.com/aws/en/data-governance/unity-catalog/abac/requirements)** — Fresh16.4+/views19/metricviewsunsupported/5layers/CREATEORREPLACEpreview/refreshidentity/EXCEPT/AIindexnotapply/recipientpolicyseparate/conflicts error.; accessed 2026-12-27.
- **[A6] [Snowflake row policies](https://docs.snowflake.com/en/user-guide/security-row-intro)** — Freshquerypolicyowner/evenobjectownerfiltered/nestedorder/context/agentactivity/readselectedDMLnotinsert/writeauthorization;notalladmins bypass.; accessed 2026-12-27.
- **[A7] [Snowflake dynamic masking](https://docs.snowflake.com/en/user-guide/security-column-ddm-intro)** — Freshquerycontext/roles/plainpartialfullmask/APPLY-OWNERSHIP/audit/privilegeduserscanrestricted;notphysicalencryption/deletion/automaticindexpolicy.; accessed 2026-12-27.
- **[A8] [BigQuery row security](https://docs.cloud.google.com/bigquery/docs/row-level-security-intro)** — FreshofficialindexedsummaryRLS+CLS/subquerylookup/JSONunsupported/maskingoverlay/finegrainedrole;fullTLSunavailable,notallfeatures validated.; accessed 2026-12-27.
- **[A9] [BigQuery masking](https://docs.cloud.google.com/bigquery/docs/column-data-masking-intro)** — OfficialindexedsummaryMasked/FineGrainedReader/differenthierarchies/SELECTstar;data-policy-levelguidancevsResourceManager-onlyscope text needsAPI/versionconfirmation.; accessed 2026-12-27.
- **[A10] [Lake Formation filtering](https://docs.aws.amazon.com/lake-formation/latest/dg/data-filtering.html)** — Freshintegratedengines/SELECTonly/filtering/nestedclaims;notallS3/IAM consumers.; accessed 2026-12-27.
- **[A11] [Lake Formation filtering limitations](https://docs.aws.amazon.com/lake-formation/latest/dg/data-filtering-notes.html)** — FreshonlySELECT/broadgrants/unionprincipalgroups/allrows/externalaccountintersection/engine-regions/partition/nestedcelllimitationsconflictwithgeneralpage;notuniversalgrantcalculator.; accessed 2026-12-27.

> Retailgovernance/identity/BI/AI/ETL/index. Public/synthetic, notvulnerabilityscan/accesscertification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
