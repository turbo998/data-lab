# SaaS data-product exit FAQ: references, authorized copies, application migration and retained-copy exit differ

> [中文](saas-data-product-exit-sharing-selection-faq.md) · [H5](enterprise-data-ai-20261226/saas-data-product-exit-sharing/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/saas-data-product-exit-sharing/cards.en.html)
> Enterprise delivery/exit design and synthetic migration. No real sharing/exports/deletions/accounts/apps, protection bypass or legal/erasure certification. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Scope what customers may move**: ownership/licenses/purpose/tenants/history/metadata/AI/backups/regions first.
- **References grant reads, not permanent copies/full portability**: source/consumer rights and apps differ. [X1–X9]
- **Native contracts differ**: delegated/users, open/native assets, direct/fulfillment, egress controls, RAM/target grants.
- **Revocation and copy cleanup differ**: pointers/caches/exports/backups/holds need separate receipts. [X1][X9][X10]
- **Synthetic monthly delta2000 but24-month8000higher**: transition56000, pay back28 months, old288000/new296000.

## 🎯 Customer and architect Q&A

### Q1: What must exit inventories define first?

Approved ownership/licenses/purpose/tenant scopes, raw/derived/history, third-party rights, metadata/SQL/metrics/models/embedding s/indexes/logs/chats/exports/backups/holds/regions and owners. Read only shares don't grant permanent copy/resale. Open formats don't export restricted assets. Missing rights/source/identity HOLD; AI cannot decide permission/export/delete accounts.

### Q2: How do shortcuts affect exit and source cleanup?

Deleting a pointer leaves target; deleting content with source write rights can affect source. These are different operations, caches/schema/paths/engines/regions matter. [X1] Pass through/delegated/external/cross tenant and owner identity SQL/Direct Lake differ. [X2] Authorize copies, semantic/BI/AI rebind and old connections separately, without protection removal or unneeded writes.

### Q3: Do open protocols/direct shares remove all lock-in?

Open Sharing native/open/self managed differ in assets/au th/connectors; tabular reads don't carry UC policies/metrics/models/Agents.OID C/bearer/cloud tokens/URLs differ. [X3][X4] Snowflake direct read-only shares/consumer R BAC differ from readers/listings/cross region fulfillment which incurs compute/storage/egress/refresh. [X5][X6] Exit needs licensed data/metadata/identity/AI evidence, not open/zero-copy slogans.

### Q4: Why aren't linked datasets/resource links offline exit packages?

BQ read-only linked resources and publisher egress controls can restrict copy/clone/export/snapshot/CT AS/destination writes. [X7] Seek approved owner/license process, never API bypass.LF/RAM/invitations/hybrid/direct/account grants and links differ; link permissions don't grant target, creation doesn't verify target, and deleting link doesn't delete target. [X8][X9] Aliases/partial queries aren't full scope/ownership/erasure.

### Q5: How prove cut over and old-platform exit?

Approved source/target versions/counts/keys/currency/metrics, tenant/role tests, BI/AI/connectors/citations/cache/log/backup inventories support double-run/canary. Writer/routes/rollback, grant revocation and old copy retention need separate approvals/receipts. Revocation doesn't reclaim exports/protected versions. [X10] Residual/unknown HOLD, not protection bypass. No actual migration/deletion performed.

### Q6: Why can lower monthly costs raise horizon costs?

Synthetic old12000/new10000, migration32000, two old overlap months gives56000transition/2000delta/28-month pay back.24-month old288000, new240000+56000=296000,8000more. Fixed inputs, no growth/tax/FX/discounting/vendor benefits. Quote copy/egress/retained sources, SQL/metrics/RLS/identity/AI/index rebuild/BI/licenses/review/rollback. Maintenance A7600+70N/B19600+30N cross300 is also only synthetic.

## 🧭 Architecture, decision tree and sequence

Approved product scope → native read/copy contracts → target data/semantics/identity/AI validation → cut over → old grants/caches/holds receipts.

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

![SaaS exit: references, copies, apps and retention](enterprise-data-ai-20261226/saas-data-product-exit-sharing/architecture.en.svg)

**Reads, licensed copies, formats, applications, current rights and exit differ. Each needs approval/receipts.**

## 📊 Platform and architecture decision matrix

| Path | Delivery | Target/rights | Exit limits | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [X1][X2] | Shortcut/live/copy | Pass through/delegated | Pointer/target/cache | Engine/rights/rebind | Copy/retention/BI/AI |
| Databricks [X3][X4] | Native/open | Assets/OID C/connectors | Data not full UC/AI | Schema/metrics/clients | Egress/rebuild/history |
| Snowflake [X5][X6] | Direct/listing/fulfillment | R BAC/regions | Share not all app copies | Licensed copy/AI | Compute/storage/egress |
| Google [X7] | Read only linked data | IAM/RLS/egress | Read not copy | Owner/target scope | Query/copy/retention |
| AWS [X8][X9] | LF/RAM/links | Link vs target grants | Creation not validation | Principals/consumers | Catalog/copy/query |

Not zero-lock in/cheapest exit/erasure rankings. References, licenses, metadata/AI/retention differ.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N thousand product-support units.A7600+70N/B19600+30N. Cross300/28600 each. Migration/overlap separate, not vendor prices.

`A = 7600 + volume × 70; B = 19600 + volume × 30`

| Thousand product-maintenance units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 75 | 12,850 | 21,850 |
| 300 | 28,600 | 28,600 |
| 600 | 49,600 | 37,600 |

Synthetic product-exit crossover: **300** thousand product-maintenance units. 300 is budget, not tenant/license/native price threshold.

No real sharing/copies/deletes/identity/AI migration. License/rights/availability/exit/P95 need approved P oCs.


### Migration horizon / 迁移期限

Synthetic assumptions: one-time USD 32,000, old monthly USD 12,000, new monthly USD 10,000, old-platform overlap 2 months.

Transition cost USD **56,000**; steady monthly saving USD **2,000**; simple payback from new-platform start: **28 months**. At 24 months: old USD **288,000**, migrated USD **296,000**. No positive savings means no positive payback; discounting, growth, tax and risk excluded.


## 🛠️ Presales and production checklist

- [ ] Ownership/licenses/purpose/tenant
- [ ] Live reads vs copy permissions
- [ ] Objects/versions/regions
- [ ] Native identity/engine/assets
- [ ] SQL/metrics/RLS/AI rebuild
- [ ] BI/caches/citations negative tests
- [ ] Approved writer/routes/rollback
- [ ] Old grants/exports/backups/holds
- [ ] No egress/protection bypass
- [ ] Quote copy/rebuild/retention/overlap

### Daily capability radar (verified vs unverified)

Fresh shortcuts/identity, December 23sharing protocols, fulfillment costs, BQ egress/LF target grants. [X1–X9] Corrected one404guess. No December 26/27launch/exit benchmark.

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

> For enterprise SaaS products/Data+AI/identity/governance/SRE. Public/synthetic, no actual exports/deletion/legal certification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
