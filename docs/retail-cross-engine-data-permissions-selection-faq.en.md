# Group retail data-access FAQ: qualify current rights separately for copies, BI, Agents and indexes

> [中文](retail-cross-engine-data-permissions-selection-faq.md) · [H5](enterprise-data-ai-20261226/retail-cross-engine-data-permissions/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/retail-cross-engine-data-permissions/cards.en.html)
> Regional/legal entity analytics and margin columns. Synthetic keys/budgets only, no customer/employee/financial details, native IAM/RLS/ABAC runs or certification. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Shared lakes don't automatically carry policies**: source/copy/files/SQL/semantic/Agent/index/cache differ, current identity per entry. [A1–A11]
- **OneLake grant/authorized engine boundaries**: other grants/high work space roles differ, trusted Member engine isn't all readers. [A1–A3]
- **UC ABAC doesn't protect all derivatives**: runtime/views/refresh/EXCEPT/shares/clones/indexes differ. [A4][A5]
- **Snowflake/BQ/LF aren't one formula**: policy owner/context/masking/SELECT/broad grants/external intersections differ. [A6–A11]
- **Negative/revocation tests first**: unknown HOLD, no elevated/unfiltered fallback; synthetic union isn't native proof.

## 🎯 Customer and architect Q&A

### Q1: How draw retail data-access architecture?

Freeze entity/region/store/channel/sensitive columns/purpose/owners/retention. Control plane governs identity/groups/classification/policies/versions/approval/audit. Data plane filters at actual SQL/files/BI/Agent/search entries. Capture/ETL/index publisher can be wider but aren't ordinary readers. Copy/export/chunks/caches need separate approved contracts. Prompts/UI hiding not controls.RLS/CLS/mask not writes/encryption/deletion/business approval. Unknown identity/errors HOLD.

### Q2: What OneLake boundaries matter?

Grant model can't deny other grants/work space Admin Member Contributor. [A1] Supported engines filter, unsupported block; SELECT star/CLS/RLS role combinations/dynamic multi table limits differ. Authorized work space scoped Entr a Member engine can read physical files and policy metadata and must enforce user access. [A2] Trusted engine boundary, not all users Member.SQL Mirror source policies/masks not propagated, qualify targets. [A3]

### Q3: Which UC derivatives need separate checks?

Governed tags/row filters/masks/grants/service policy/Beta scopes differ. [A4] Runtime16.4+/views19/no metric views/five layers/replace view Preview/refresh owner-EXCEPT/sharing/clones/indexes differ. [A5] Refresh can persist filtered data, exempt ETL sees raw data.ABAC source policies don't apply AI indexes; sync/query doesn't en force row/masks. Approved columns/scopes/retrieval/revocation tests required. Conflicting policies error, no silent wide fallback.

### Q4: Why not reuse one grant formula in Snowflake/BQ?

Snowflake policy owner reads lookups, query context selects rows, object owner can be filtered, nested order applies. [A6] Row policy not insert/write authorization; mask/context/roles and APPLY/OWNERSHIP differ. [A7] BQ RLS/CLS/lookups/masking/JSON/roles differ, indexed only/full TLS failed. [A8] Policy-level guidance versus Resource Manager-only text needs API/version confirmation, no broad grant guess. [A9] Test actual entries/roles, not security rankings.

### Q5: How do Lake Formation filters/grants combine?

Filters apply integrated engine SELECT, not all S3/I AMor writes. [A10] Broad INSERT/DELETE/ALL can negate filters, principal/group grants can union/all rows prevail; external account/direct scope can intersect. [A11] Engine/version/region/partition/nested limits differ; general nested cell claims conflict limitations, qualify target not universal availability. Credentials/bucket/catalog/LF/query roles together, console filter existence isn't isolation.

### Q6: What do exercises, PoC and T CO prove?

Static declared regional{a, b}+overlap{b, c}union{a, b, c}, not{b}or4. Expected{a, b}/outside c review required. Unknown/incomplete/immature HOLD, native policy/identity/production flags false. Real approved tests cover reader/admin/ETL/index roles, cross scope/columns/files/BI/Agents/cache/revocation/tags/DDL/shares/errors; performance unknown. Synthetic A6400+36N/B19000+8N cross450hundred asset support units/22600each, not prices/compliance. Full governance/identity/query/BI/AI/index/audit/overlap costs.

## 🧭 Architecture, decision tree and sequence

Retail gold/source/copies/BI/Agent/index use current reader policy. Trusted identity/policy versions/approval/audit control plane, ETL/index publisher separate.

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

![Group retail: qualify rights at each Data/AI entry](enterprise-data-ai-20261226/retail-cross-engine-data-permissions/architecture.en.svg)

**Source/query/files, RLS/CLS/masks, engines, ETL/index/caches, management/authority differ.**

## 📊 Platform and architecture decision matrix

| Platform | Policy/execution | Derived/AI | Identity/version | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [A1–A3] | Grant/filter/block | Engine/copy scope | Member vs reader | Roles/CLS/RLS | CU/engine/governance |
| Databricks [A4][A5] | ABAC/tags/runtime | Refresh/index separate | EXCEPT/Beta/views | Tags/derived/revokes | Compute/AI/index |
| Snowflake [A6][A7] | Row/mask/context | Not all consumers | Policy/query owner | Nested/columns/roles | Query/AI/audit |
| Google [A8][A9] | RLS/CLS/mask | Lookup/consumers | Data/query/version | Columns/roles/scope | Query/AI/governance |
| AWS [A10][A11] | LF/SELECT/integrated | S3/IAM/AI separate | Broad/account/engine | Union/intersection | Engine/AI/governance |

No security/latency rankings. Native grants/filters/derivatives/identities differ. Declared union is teaching only.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N hundred-asset support units.A6400+36N/B19000+8N cross450/22600each. Not native prices/compliance guarantee.

`A = 6400 + volume × 36; B = 19000 + volume × 8`

| Hundred-asset support units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 10,000 | 19,800 |
| 450 | 22,600 | 22,600 |
| 1,000 | 42,400 | 27,000 |

Synthetic governance crossover: **450** hundred-asset support units. 450isn't permission/refusal/compliance/native price proof.

No native IAM/RLS/CLS/ABAC/index/identity/customer data/performance Po C. Revocation/regions/quotes require validation.


## 🛠️ Presales and production checklist

- [ ] Entity/region/purpose/column owners
- [ ] All source/query/file/BI/AI entries
- [ ] Trusted reader/ETL/index/admin
- [ ] Policy/tag/runtime/engine versions
- [ ] Broad grants/context/combinations
- [ ] Derived/cache/shares approval
- [ ] Scope/column/revoke/error tests
- [ ] Unknown/unsupported HOLD
- [ ] No elevated/unfiltered fallback
- [ ] Full quotes/audit/overlap/authority

### Synthetic declared grants / 合成授权声明

Static synthetic union only: a/b expected, regional a/b+overlap b/c=3/outside c/review-required. Unknown HOLD, native_policy_executed/identity_verified/production_access_authorized=false. Not native RLS/ABAC.

| Case | State | Expected scope | Declared union | Outside scope | Production authorized |
| --- | --- | --- | --- | --- | --- |
| A/B plus B/C: outside C | review-required | 2 | 3 | c | false |
| Unknown second role: HOLD | hold | 2 | unknown | unknown | false |
| Known regional scope only | review-ready | 2 | 2 | none | false |
| Incomplete membership declaration | hold | 2 | unknown | unknown | false |

[Sealed declarations/results](enterprise-data-ai-20261226/retail-cross-engine-data-permissions/summary.json)

### Daily capability radar (verified vs unverified)

Fresh December 23UC views/runtime/refresh/index, OneLake grant/engine, Snowflake context/LF broad grants. [A1–A11] Google indexed/LF nested cell conflicts remain unverified, no day launch/native certification.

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

> Retail governance/identity/BI/AI/ETL/index. Public/synthetic, not vulnerability s can/access certification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
