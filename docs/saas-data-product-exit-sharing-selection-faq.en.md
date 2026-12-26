# SaaS data-product exit FAQ: references, authorized copies, application migration and retained-copy exit differ

> [中文](saas-data-product-exit-sharing-selection-faq.md) · [H5](enterprise-data-ai-20261226/saas-data-product-exit-sharing/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/saas-data-product-exit-sharing/cards.en.html)
> Enterprise delivery/exit design and synthetic migration. No realsharing/exports/deletions/accounts/apps, protection bypass orlegal/erasure certification. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Scope what customers may move**: ownership/licenses/purpose/tenants/history/metadata/AI/backups/regions first.
- **References grantreads, notpermanentcopies/fullportability**: source/consumer rights andapps differ. [X1–X9]
- **Native contracts differ**: delegated/users, open/nativeassets, direct/fulfillment, egresscontrols, RAM/targetgrants.
- **Revocation andcopycleanup differ**: pointers/caches/exports/backups/holds needseparatereceipts. [X1][X9][X10]
- **Synthetic monthlydelta2000 but24-month8000higher**: transition56000, payback28 months, old288000/new296000.

## 🎯 Customer and architect Q&A

### Q1: What must exit inventories define first?

Approvedownership/licenses/purpose/tenant scopes, raw/derived/history, third-partyrights, metadata/SQL/metrics/models/embeddings/indexes/logs/chats/exports/backups/holds/regions andowners. Readonlyshares don'tgrantpermanentcopy/resale. Openformats don'texportrestrictedassets. Missingrights/source/identityHOLD; AIcannotdecidepermission/export/deleteaccounts.

### Q2: How do shortcuts affect exit and source cleanup?

Deletingapointer leaves target; deletingcontentwithsourcewrite rights canaffectsource. These aredifferentoperations, caches/schema/paths/engines/regions matter. [X1] Passthrough/delegated/external/crosstenant andowneridentitySQL/DirectLake differ. [X2] Authorizecopies, semantic/BI/AIrebind andoldconnections separately, without protectionremoval orunneededwrites.

### Q3: Do open protocols/direct shares remove all lock-in?

OpenSharingnative/open/selfmanaged differinassets/auth/connectors; tabularreads don'tcarry UCpolicies/metrics/models/Agents.OIDC/bearer/cloudtokens/URLs differ. [X3][X4] Snowflakedirectread-onlyshares/consumerRBAC differfromreaders/listings/crossregionfulfillmentwhich incurscompute/storage/egress/refresh. [X5][X6] Exitneedslicenseddata/metadata/identity/AIevidence, notopen/zero-copyslogans.

### Q4: Why aren't linked datasets/resource links offline exit packages?

BQread-onlylinkedresources andpublisher egresscontrols canrestrictcopy/clone/export/snapshot/CTAS/destinationwrites. [X7] Seekapprovedowner/licenseprocess, neverAPIbypass.LF/RAM/invitations/hybrid/direct/accountgrants andlinks differ; linkpermissions don'tgranttarget, creationdoesn'tverifytarget, anddeletinglink doesn'tdeletetarget. [X8][X9] Aliases/partialqueries aren'tfullscope/ownership/erasure.

### Q5: How prove cutover and old-platform exit?

Approved source/targetversions/counts/keys/currency/metrics, tenant/role tests, BI/AI/connectors/citations/cache/log/backup inventories supportdouble-run/canary. Writer/routes/rollback, grantrevocation andoldcopyretention needseparate approvals/receipts. Revocationdoesn'treclaimexports/protectedversions. [X10] Residual/unknownHOLD, notprotectionbypass. Noactualmigration/deletionperformed.

### Q6: Why can lower monthly costs raise horizon costs?

Syntheticold12000/new10000, migration32000, two oldoverlapmonths gives56000transition/2000delta/28-monthpayback.24-monthold288000, new240000+56000=296000,8000more. Fixedinputs, nogrowth/tax/FX/discounting/vendorbenefits. Quote copy/egress/retainedsources, SQL/metrics/RLS/identity/AI/indexrebuild/BI/licenses/review/rollback. MaintenanceA7600+70N/B19600+30Ncross300 isalsoonlysynthetic.

## 🧭 Architecture, decision tree and sequence

Approvedproduct scope → native read/copy contracts → target data/semantics/identity/AI validation → cutover → oldgrants/caches/holds receipts.

```mermaid
flowchart TD
 A[Productexit] --> L[License/purpose/tenant/objects]
 L --> P{Onlyapprovedlive read?}
 P -->|Yes| S[Native share/link]
 P -->|No| C[Separatecopy/regionpermission]
 S --> D[Identity/metadata/rights]
 C --> D
 D --> V{Data/semantics/AI/consumers tested?}
 V -->|No| H[HOLD nobypass]
 V -->|Yes| R[Approvedcutover/rollback]
 R --> E[Oldcopies/holds/receipts]
 E --> T[FullhorizonTCO]
```

```mermaid
flowchart LR
 S[Approvedsource] --> N[Native references]
 S --> C[Authorizedcopies]
 N --> T[Targetcatalog/data]
 C --> T
 T --> A[SQL/identity/AI]
 A --> R[Approvedroutes]
 O[Oldcache/exports/backup/holds] --> E[Exitreceipts]
 R --> E
 I[License/purpose/rights] -.-> C
 I -.-> A
 E --> H[Residual/HOLD]
```

```mermaid
sequenceDiagram
 participant O as Productowner
 participant S as Sourceplatform
 participant T as Targetowner
 participant R as Reviewer
 O-->>S: Approvedread/copy scope
 S-->>T: Nativedata/versions
 T-->>R: Keys/metrics/rights/AItests
 R-->>T: Separatecutover approval
 S-->>R: Oldcopies/holdsreceipts
 Note over O,R: Pointerremoval isn'tcompleteexit
```

![SaaS exit: references, copies, apps andretention](enterprise-data-ai-20261226/saas-data-product-exit-sharing/architecture.en.svg)

**Reads, licensedcopies, formats, applications, current rights andexitdiffer. Eachneedsapproval/receipts.**

## 📊 Platform and architecture decision matrix

| Path | Delivery | Target/rights | Exitlimits | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [X1][X2] | Shortcut/live/copy | Passthrough/delegated | Pointer/target/cache | Engine/rights/rebind | Copy/retention/BI/AI |
| Databricks [X3][X4] | Native/open | Assets/OIDC/connectors | Data notfullUC/AI | Schema/metrics/clients | Egress/rebuild/history |
| Snowflake [X5][X6] | Direct/listing/fulfillment | RBAC/regions | Share notallappcopies | Licensedcopy/AI | Compute/storage/egress |
| Google [X7] | Readonlylinked data | IAM/RLS/egress | Readnotcopy | Owner/targetscope | Query/copy/retention |
| AWS [X8][X9] | LF/RAM/links | Linkvstargetgrants | Creationnotvalidation | Principals/consumers | Catalog/copy/query |

Notzero-lockin/cheapestexit/erasure rankings. References, licenses, metadata/AI/retentiondiffer.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month:Nthousandproduct-supportunits.A7600+70N/B19600+30N. Cross300/28600 each. Migration/overlapseparate, notvendorprices.

`A = 7600 + volume × 70; B = 19600 + volume × 30`

| Thousand product-maintenance units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 75 | 12,850 | 21,850 |
| 300 | 28,600 | 28,600 |
| 600 | 49,600 | 37,600 |

Synthetic product-exit crossover: **300** thousand product-maintenance units. 300 isbudget, nottenant/license/native price threshold.

No realsharing/copies/deletes/identity/AI migration. License/rights/availability/exit/P95 needapprovedPoCs.


### Migration horizon / 迁移期限

Synthetic assumptions: one-time USD 32,000, old monthly USD 12,000, new monthly USD 10,000, old-platform overlap 2 months.

Transition cost USD **56,000**; steady monthly saving USD **2,000**; simple payback from new-platform start: **28 months**. At 24 months: old USD **288,000**, migrated USD **296,000**. No positive savings means no positive payback; discounting, growth, tax and risk excluded.


## 🛠️ Presales and production checklist

- [ ] Ownership/licenses/purpose/tenant
- [ ] Live reads vs copypermissions
- [ ] Objects/versions/regions
- [ ] Nativeidentity/engine/assets
- [ ] SQL/metrics/RLS/AI rebuild
- [ ] BI/caches/citations negative tests
- [ ] Approvedwriter/routes/rollback
- [ ] Oldgrants/exports/backups/holds
- [ ] Noegress/protection bypass
- [ ] Quotecopy/rebuild/retention/overlap

### Daily capability radar (verified vs unverified)

Freshshortcuts/identity, December 23sharingprotocols, fulfillmentcosts, BQegress/LFtargetgrants. [X1–X9] Correctedone404guess. No December 26/27launch/exitbenchmark.

### Sources / 来源

- **[X1] [OneLake shortcuts](https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcuts)** — Fresh:shortcut pointer/targetindependent,deletepointer doesn'tdeletetarget,butcontentdeletecanreachsourcewithrights;cache/schema/engine/region scope. Notallcopyless/exitproof.; accessed 2026-12-27.
- **[X2] [Shortcut security](https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcut-security)** — Fresh:passthrough/delegatedengine/sourceidentity differ,external/crosstenantdelegation,owneridentitysomeSQL/DirectLakepaths,OneLakeroles/workspace/targetlimits. Notsourceenduserrightsautomaticparity.; accessed 2026-12-27.
- **[X3] [Databricks OpenSharing](https://docs.databricks.com/aws/en/opensharing/)** — FreshDecember23:native/open/selfmanagedprotocols andshares/providers/recipients,read-onlyassettypematrix;revokeprovideraccessnotallconsumerretainedcopies.; accessed 2026-12-27.
- **[X4] [Databricks-to-Open](https://docs.databricks.com/aws/en/opensharing/share-data-open)** — FreshDecember23:open tabularprotocol/OIDC orbearer,eligiblecloudtokens vsURLaccess;recipientconnectors—notcompleteUC/model/metric/AIappmigration.; accessed 2026-12-27.
- **[X5] [Snowflake secure sharing](https://docs.snowflake.com/en/user-guide/data-sharing-intro)** — Fresh:read-onlyshares/consumerRBAC,directshareinregion/listings/readerproviderbillingdifferent;no datareplication fordirectshare notallcrossregion fulfillment.; accessed 2026-12-27.
- **[X6] [Snowflake auto-fulfillment costs](https://docs.snowflake.com/en/collaboration/provider-understand-cost-auto-fulfillment)** — Freshcorrected404guess:secure shareareas/compute/storage/egress andrefreshcosts;optimizedegress notzerooverallbill orallappportability.; accessed 2026-12-27.
- **[X7] [BigQuery sharing](https://docs.cloud.google.com/bigquery/docs/analytics-hub-introduction)** — Freshfullfirstfetch+officialsearch:linkedreadonlydatasets/roles,columnrowpolicies,egresscontrolsrestrictcopy/clone/export/snapshot/CTAS/destinationwrites. Laterfullfetchfailed;notlicensedexitpermission.; accessed 2026-12-27.
- **[X8] [Lake Formation cross-account](https://docs.aws.amazon.com/lake-formation/latest/dg/cross-account-permissions.html)** — Fresh:RAM/org/invitations,LF-TBAC/namedgrants/hybrid,recipientprincipal/accountgrantunion,directrecipientcannotre-share;integratedservicelinks andsource rights separate.; accessed 2026-12-27.
- **[X9] [Lake Formation resource links](https://docs.aws.amazon.com/lake-formation/latest/dg/resource-links-about.html)** — Fresh:linkpermissionsdon'tgranttarget,creationdoesn'tvalidateexistence/grants,delete linknotdelete target/cascadedelete;query/region/servicecontracts separate.; accessed 2026-12-27.
- **[X10] [S3 Object Lock](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html)** — Firstpartyversion/retention/hold protection;pointer/revocation/currentreadnotallretainedversionsremoved. No bypass or deletion performed.; accessed 2026-12-27.

> For enterpriseSaaSproducts/Data+AI/identity/governance/SRE. Public/synthetic, noactualexports/deletion/legalcertification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
