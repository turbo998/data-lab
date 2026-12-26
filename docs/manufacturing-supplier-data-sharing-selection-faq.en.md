# Supplier-data sharing FAQ: in-place access, cross-cloud copies, consumer governance and procurement authority differ

> [中文](manufacturing-supplier-data-sharing-selection-faq.md) · [H5](enterprise-data-ai-20261226/manufacturing-supplier-data-sharing/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/manufacturing-supplier-data-sharing/cards.en.html)
> Inventory/delivery data products with synthetic budgets. No real suppliers, commercial prices, tenant/account shares, purchasing or reservations; no confidentiality or live-ATP certification. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Minimize the approved supplier product first.** Keys, units, as-of times, definitions, confidential columns, purposes, consumers and retention need owners.
- **In-place access does not describe every cloud or region.** Fabric external shortcuts, direct Snowflake shares, linked BigQuery datasets and OpenSharing/LF have distinct contracts. [A1–A10]
- **Provider policy is not automatically consumer policy.** Qualify tenant/recipient roles, imported objects, dataset IAM and target/engine permissions.
- **Copies, exports and caches need their own controls and costs.** Auto-fulfillment replicates; revoking access does not recall every authorized derivative.
- **Accepted pointers are not freshness or procurement proof.** Missing sources, units or age HOLD; full unknown quotes cannot rank platforms.

## 🎯 Customer and architect Q&A

### Q1: What product contract comes before sharing?

Approve recipients and purposes, supplier/SKU/location keys, quantity units, as-of/completeness/corrections, versions, confidential columns and retention. Publish minimized gold rather than broad raw procurement prices. Separate provider, recipient, reader and publisher identities. Shared reads, historical access, export/cache/AI reuse and procurement authority are distinct. Missing or stale data is not zero or available-to-promise stock.

### Q2: Does a Fabric invitation limit reads to that person?

External shares provide in-place cross-tenant readonly access, accepted into a lakehouse with tenant settings and Read/Reshare requirements; this is not B2B semantic-model sharing. [A1] The mechanism has receiving-tenant scope; provider governance does not fully transfer and the consumer governs its readers. Source restrictions can still block access. Geography and unresolved nested shortcuts matter. Approve a minimal product and organization boundary, then test actual consumer paths—not the contact name or no-ETL claim.

### Q3: Why not use one zero-copy/RLS label for shortcuts and OpenSharing?

Pointers and targets have separate lifecycles; renames can break access, Tables/Files and engines differ, some delegated paths use owner identity, and Eventhouse database shortcuts have tenant/region limits. [A2] D2D, Open and customer-managed sharing differ in identity, clients, asset types, governance and auditing. [A3] Provider ABAC is not recipient enforcement; owners, recipient policies and derivatives need qualification. [A4] Sharing data/AI assets is not full application, execution or license migration. Authorized copies need separate retention receipts.

### Q4: Where do Snowflake/BQ paths involve copies?

Same-region direct shares use metadata and readonly imported databases; consumer query costs/roles and provider-owned reader accounts differ. [A5] Cross-cloud auto-fulfillment creates regional replicas/secure areas with refresh and costs; full accounts, trial restrictions and protected regions matter. [A6] BigQuery linked datasets can avoid initial replication, but resources, editions, region/perimeter, dataset IAM, egress controls and materialization differ. Google evidence is indexed only. [A7] Classify in-place access, replication, caches and exports separately.

### Q5: Why does an AWS resource link not prove readable data?

LF/RAM sharing uses organization/invitation, named/tag and hybrid/version rules; consumers still need IAM/catalog/engine permissions. [A8] Resource-link creation does not check target existence or grants. Link permissions do not grant target SELECT; dropping a link does not drop the target. [A9] Filters, broad grants, unions/intersections, types, regions and engines differ. [A10] Acceptance and pointer visibility prove neither current inventory nor isolation. Business age/units/completeness need separate checks.

### Q6: What should the PoC and TCO verify?

Test approved products across identities, accounts/regions, keys/units/as-of/coverage, acceptance, target existence/rights, native row/column controls, consumer governance, derivatives, revocation, failures, schema and contracts. Freshness, ATP, query P95, transfer costs and procurement authority were not measured. Synthetic A9200+44N/B23600+8N cross at400 thousand sharing-support units and USD26800 each, not native prices or compliance. Include both sides' queries, replication/storage/network, connectors, BI/AI, licenses, audits and overlap.

## 🧭 Architecture, decision tree and sequence

Approved supplier gold → minimized provider product → share/copy contract → consumer identity/policy → current facts → review. Procurement authority is separate.

```mermaid
flowchart TD
 A[Supplier product] --> M[Scope/units/as-of/purpose]
 M --> P{In-place path sufficient?}
 P -->|Yes| S[Native readonly share/link]
 P -->|No| C[Approved copy/export]
 S --> R[Provider/consumer identity/policy]
 C --> R
 R --> V[Region/target/derived/freshness/costs]
 V --> Q{Consumer/business tests passed?}
 Q -->|No| H[HOLD no stock guesses]
 Q -->|Yes| B[BI/Agent/separate authority]
```

```mermaid
flowchart LR
 G[Approved gold] --> P[Minimized product]
 P --> S[Share or replica]
 S --> C[Consumer/policy]
 I[Identity/contracts/region] -.-> C
 C --> Q[BI/Agent facts]
 A[Units/as-of/coverage] -.-> Q
 Q --> R[Reviewed collaboration]
 D[Exports/retention] -.-> C
 R --> N[No procurement writes]
```

```mermaid
sequenceDiagram
 participant P as Provider
 participant C as Consumer
 participant Q as Engine
 participant B as Business
 P->>C: Approved share/scope
 C->>Q: Identity/target query
 Q-->>C: Facts/as-of/error
 C->>B: Reviewed evidence
 Note over P,B: Accept/link/copy/authority differ
```

![Supply-chain sharing: provider, consumer and copy boundaries](enterprise-data-ai-20261226/manufacturing-supplier-data-sharing/architecture.en.svg)

**Product scope, share pointers, regional copies, consumer policies, derivatives, freshness and authority differ.**

## 📊 Platform and architecture decision matrix

| Composition | Share/copy | Consumer governance | Limits/ops | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [A1][A2] | External/pointer | Receiving tenant | Lakehouse/geo/owner | Scope/target/reader | CU/query/BI/network |
| Databricks [A3][A4] | D2D/Open/assets | Recipient ABAC | Protocol/client/owner | Rights/derivatives | Query/network/AI |
| Snowflake [A5][A6] | Direct/SSA copies | Imported roles | Region/reader/account | Refresh/retention | Query/SSA/egress |
| Google [A7] | Linked/derivatives | Dataset IAM/egress | Edition/regions | Scope/consumer | Query/store/BI |
| AWS [A8–A10] | RAM/link/target | IAM/LF/engine | Versions/filter/grants | Target/as-of | Query/S3/network |

Not equivalent zero-copy, rights or latency rankings. Sharing, replication, governance and commercial terms differ.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N thousand sharing-maintenance units. A9200+44N/B23600+8N cross at400/26800 each, not native rates, ROI or compliance.

`A = 9200 + volume × 44; B = 23600 + volume × 8`

| Thousand sharing-maintenance units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 13,600 | 24,400 |
| 400 | 26,800 | 26,800 |
| 1,000 | 53,200 | 31,600 |

Synthetic supplier-sharing crossover: **400** thousand sharing-maintenance units. 400 is not freshness, confidentiality, procurement or pricing proof.

No native sharing, copies, SQL or supplier data. Scope, rights, regions, timing, costs and licenses require PoCs.


## 🛠️ Presales and production checklist

- [ ] Supplier/keys/units/as-of/owners
- [ ] Approved columns/purposes
- [ ] Provider/reader/publisher identities
- [ ] In-place/copy/export/cache
- [ ] Protocols/items/clients/regions
- [ ] Provider/consumer policies
- [ ] Target existence/rights/failures
- [ ] Quality/freshness/ATP/authority
- [ ] Derived retention/revoke receipts
- [ ] Full quotes/licenses/overlap

### Daily capability radar (verified vs unverified)

Fresh Fabric external sharing, December23 OpenSharing/ABAC, Snowflake fulfillment and LF/RAM/link contracts. [A1–A10] Google indexed evidence remains qualified; no day-launch, zero-copy savings or SLA claims.

### Sources / 来源

- **[A1] [Fabric external data sharing](https://learn.microsoft.com/en-us/fabric/governance/external-data-sharing-overview)** — FreshNovember24crossTenant/inplace/read-only/consumerlakehouse/dedicatedauth/notB2Bsemanticmodel/readreshare/providergovernancenotflow/consumerbroadscope/geo/nestedshortcutlimits.; accessed 2026-12-27.
- **[A2] [OneLake shortcuts](https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcuts)** — Freshpointervstarget/FilesvsTables/schema/engineidentity/delegatedowner/Eventhouse sameTenantRegion/dependencies;notallshortcutszerocopy/currentuser.; accessed 2026-12-27.
- **[A3] [OpenSharing overview](https://docs.databricks.com/aws/en/opensharing/)** — FreshDecember23D2DvsOpen/customer-managed/readonlyshares/assettypes/recipients/identity/tokenOIDC/metastores;notfullappmigration/nativeallclients.; accessed 2026-12-27.
- **[A4] [UC sharing and ABAC](https://docs.databricks.com/aws/en/data-governance/unity-catalog/abac/requirements)** — FreshshareownerEXCEPT/sourcepolicynotrecipient/recipient ownpolicy/refresh/index/clone scopes;notautomaticproviderrowmasksallconsumers.; accessed 2026-12-27.
- **[A5] [Secure Data Sharing](https://docs.snowflake.com/en/user-guide/data-sharing-intro)** — Freshreadonlymetadata/importedDB/directsameRegion/objects/consumercompute/readeraccountprovider/corpusdifferent;notallcrossregionnocopy.; accessed 2026-12-27.
- **[A6] [Auto-fulfillment](https://docs.snowflake.com/en/collaboration/provider-listings-auto-fulfillment)** — Freshcrosscloudregionreplication/secureareas/refresh/costs/fullaccount/nottrial/SSA/privatepublic/protectedregions;notdirectshareSLAorzerocopy.; accessed 2026-12-27.
- **[A7] [BigQuery sharing](https://docs.cloud.google.com/bigquery/docs/analytics-hub-introduction)** — Officialindexedfreshlinkedreadonlydataset/noinitialreplica/supportedresources/dataset-levelIAM/egress/edition/region/perimeters;fullTLSunavailable/nocost-SLAverified.; accessed 2026-12-27.
- **[A8] [Lake Formation cross-account](https://docs.aws.amazon.com/lake-formation/latest/dg/cross-account-permissions.html)** — FreshRAM/invitation/org/LFtags-named/hybrid/crossaccountversions/directandaccountgrants/engine resource links;notallIAMusers/targetgrants.; accessed 2026-12-27.
- **[A9] [LF resource links](https://docs.aws.amazon.com/lake-formation/latest/dg/resource-links-about.html)** — Freshlinkpermissionsnot target/noexistence check/separateIAMLF/create/drop/engine/crossregion/onehop;pointergreen notauthorizeddata.; accessed 2026-12-27.
- **[A10] [LF filter boundaries](https://docs.aws.amazon.com/lake-formation/latest/dg/data-filtering-notes.html)** — FreshSELECT/broadgrants/principalgroupunion/externalintersection/engine/region/partition/types;notuniversalconsumerpolicy.; accessed 2026-12-27.

> For supply-chain Data products, platform, identity and commercial owners. Public/synthetic; no confidential supplier data or shares. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
