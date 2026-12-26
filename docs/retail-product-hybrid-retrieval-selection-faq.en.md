# Retail retrieval FAQ: semantic similarity, exact SK Us, current sale ability and access are four gates

> [中文](retail-product-hybrid-retrieval-selection-faq.md) · [H5](enterprise-data-ai-20261226/retail-product-hybrid-retrieval/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/retail-product-hybrid-retrieval/cards.en.html)
> Product-guide/retrieval design and synthetic support. No real catalog/customers/embedding s/ANN/models/checkout or recall/P95 certification. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Scope SKU/attributes/business gates before embedding s**: similarity isn't sale ability.
- **Azure/Fabric teams can evaluate managed hybrid**: ingestion/models/filters/A CLs have distinct contracts. [V1–V3]
- **Existing Databricks or PG assets matter**: indexes/quality preview and SQL/RLS/ANN/hosted versions differ. [V4–V7]
- **Independent stores need owners**: payload/shards/partitions are not identity/A CLs. [V8][V9]
- **Native cloud/embedding migrations need P oCs**: Cortex rights, BQ indexes/ANN and KB stores differ; equality of dimensions doesn't mean compatibility. [V10–V12]

## 🎯 Customer and architect Q&A

### Q1: Why not return vector top-k as products?

Freeze approved SK Us/packs/categories/current audience/purpose. Exact codes/specifications need keyword/hybrid and attribute filters. Current stock/price/region/validity/identity come from authoritative commerce, not stale embedding s. Retrieval suggests candidates and allowed explanations, not checkout/reservations. Unknown/stale/no allowed results are not zero or automatic purchases.

### Q2: When use Azure Search and how test filters?

Existing Azure/Fabric governance can evaluate managed keyword/vector/hybrid and vector iz ation, with separate model/capacity/network costs. [V1][V3] Pre/post/strict post filter differ in selectivity/false-negatives, Preview and older index defaults. [V2] Business filters aren't authorization; trusted permissions/chunks matter. Do not remove rights for recall. Test selective filters/exact SK Us/packs/revocation/lookups/current stock/full P95, not vendor headlines.

### Q3: How choose Databricks versus pg vector?

AI Search fits Delta/UC assets, selected sync/index/embedding endpoint/entitlements and Beta/Preview/old R RF scope. [V4][V5] Existing Postgres/SQL/RLS teams may use pg vector when load/updates/HA fit. Exact/ANN/filter tradeoffs and hosted extension versions need qualification, not master v1as all cloud availability. [V6] Owner/superuser/BYPASS RLS/pooled identity must be audited. [V7] Index SELECT/SQL filters aren't alone tenancy certification; no open-source free assumption.

### Q4: Do Qd rant/Mil v us multi tenant layouts replace authorization?

No. Payload/shards/tiered/collections/is_tenant affect resource/cost/layout, not trusted identity. [V8] Mil v usD B/collection R BAC differs from partition/key without R BAC and shared partitions. [V9] Approved server constructs scope; prompts/models do not grant tenant filters. Test source/index/lookup/citations/cache/log/export/backup/recovery, not physical partition labels as legal certificates.

### Q5: How differ native clouds and embedding migrations?

Cortex hybrid/re rank uses owner-rights/service USAGE/refresh/model scope, not current underlying readers or commerce. [V10] BQ exact/ANN/VECTOR_SEARCH/AI index Preview have query/model costs. Different models/versions are generally incompatible even same dimensions; regenerate data/query embedding s and rebuild. [V11] KB hybrid requires listed stores/text fields and result limits differ from parents/Managed custom/filters. [V12] Scores aren't universal confidence; qualify same allowed questions/current gates.

### Q6: What PoC/TCO thresholds are defensible?

Approved same-subset exact/ANN/hybrid/re rank comparisons cover selectivity/SKU/packs/stale/deletes/model versions/tenants/lookups/caches/HA. Full P95includes embedding/au th/retrieval/re rank/current business gate/answer. Quote index/store/compute/memory/storage/embedding/rebuild/dual spaces/ingest/AI/SRE/backups/network/governance/review. Unknown prices stay unknown. Synthetic A5200+50N/B15200+25N cross400thousand support units/25200 each, not vectors/RAM/recall/benefits.

## 🧭 Architecture, decision tree and sequence

Approved catalog/keys/model versions → index/trusted A CL → hybrid query → current rights/commerce gates → scoped candidates/citations. Checkout authority separate.

```mermaid
flowchart TD
 A[Productguide/retrieval] --> C[SKU/packs/purpose/rights]
 C --> K{Exactcodes/attributes important?}
 K -->|Yes| H[Keyword/hybrid/trustedfilter]
 K -->|No| V[Vectorcandidate/samebaseline]
 H --> P[Azure/Databricks/PG/independentowners]
 V --> P
 P --> G[Currentcommercegates]
 G --> E{Quality/rights/evidence tested?}
 E -->|No| X[HOLD nofilterremoval]
 E -->|Yes| R[Scopedcandidates]
 R --> T[Separatecheckoutauthority]
```

```mermaid
flowchart LR
 C[Approvedcatalog] --> E[Versionedembeddings]
 C --> M[TrustedACL/metadata]
 E --> I[Index/store]
 M --> I
 Q[Keyword/vectorquery] --> R[Scopedretrieval]
 I --> R
 A[Identity/purpose] -.-> R
 R --> B[Currentstock/price]
 B --> S[Allowedcandidates]
 S --> G[Readonlyguide]
 G --> N[Noautomaticcheckout]
```

```mermaid
sequenceDiagram
 participant U as Trustedapp
 participant I as Index
 participant C as Commerceauthority
 participant A as Answerreview
 U->>I: Approvedidentity/query/version/filter
 I-->>U: Candidates/citations/errors
 U->>C: CurrentSKU/businessscope
 C-->>A: Facts orunknown
 A-->>U: Scopedguide/HOLD
 Note over U,A: Similaritydoesn'tauthorizecheckout
```

![Product retrieval: SK Us, similarity, current business and rights](enterprise-data-ai-20261226/retail-product-hybrid-retrieval/architecture.en.svg)

**Indexes/models/SK Us/filters, current rights/commerce, candidates and checkout authority differ. Unknown not default sell able.**

## 📊 Platform and architecture decision matrix

| Cloud path | Retrieval | Rights/business | Operations | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric/Search [V1–V3] | Keyword/vector/hybrid | ACL/current commerce | Filters/models/old indexes | Selective S KU/rights | Index/models/AI/SRE |
| Databricks [V4][V5] | Delta/AI Search | Index/endpoints/tenancy | Beta/preview/R RF sync | Spaces/sources/roles | Endpoints/index/model |
| Snowflake [V10] | Hybrid/re rank | Owner-rights/gates | USAGE/refresh/models | Lookup/cites/SK Us | Serving/embedding |
| Google [V11] | Vector/AI index | SQL/current policy | Exact/ANN/Preview | Model rebuild/quality | Query/index/AI |
| AWS [V12] | KB/supported stores | ACL/manual scope/gates | Hybrid/text/parents | Filters/current facts | Ingest/store/model |

Clouds and PG/Qd rant/Mil v us independent stores need separate owners, not recall/price rankings. Current business rights aren't similarity.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N thousand retrieval-support units.A5200+50N/B15200+25N. Cross400/25200 each, not vector size/RAM/prices/recall/P95.

`A = 5200 + volume × 50; B = 15200 + volume × 25`

| Thousand retrieval-maintenance units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 10,200 | 17,700 |
| 400 | 25,200 | 25,200 |
| 800 | 45,200 | 35,200 |

Synthetic retrieval crossover: **400** thousand retrieval-maintenance units. 400 is budget, not vectors/QPS/native price/quality.

No real embedding s/ANN/SQL/Agent/catalog/customers. Recall/current stock/identity/HA/P95 need approved P oCs.


## 🛠️ Presales and production checklist

- [ ] Approved SK Us/packs/scope
- [ ] Model/version/index compatibility
- [ ] Same-subset exact/ANN/hybrid
- [ ] Trusted filters/ACL/identity
- [ ] Selective/lookup/revocation tests
- [ ] PG/RLS/hosted versions/HA
- [ ] Partitions aren't au th
- [ ] Current commerce authority
- [ ] Rebuild/spaces/cache/recovery
- [ ] Quote embedding/dual index/SRE/overlap

### Daily capability radar (verified vs unverified)

Fresh filters/ACL, December 23AI Search preview/Beta, pg vector master/stores, owners rights and BQ model lifecycle. [V1–V12] Docs not December 26/27launch or benchmark.

### Sources / 来源

- **[V1] [Azure vector search](https://learn.microsoft.com/en-us/azure/search/vector-search-overview)** — FreshNovember17:vector/hybrid/multimodal/metadata filters,indexer orpush/integratedvectorization,modelcharges separate;notretailconversion orcustomerP95.; accessed 2026-12-27.
- **[V2] [Azure vector filters](https://learn.microsoft.com/en-us/azure/search/vector-search-filters)** — FreshNovember19:preFilter/postFilter/strictPostFilterPreview andselectivity/false-negatives;nonvectorfilterablefields,olderindexdefaults differ. Filtersnotautomaticauthorization.; accessed 2026-12-27.
- **[V3] [Azure document permissions](https://learn.microsoft.com/en-us/azure/search/search-document-level-access-overview)** — FreshDecember17:GA2026-10-01listednativeACLflows/trustedmapping,sensitivity/OneLakeothercontracts;notallproduct/customerpolicyinheritance.; accessed 2026-12-27.
- **[V4] [Databricks AI Search](https://docs.databricks.com/aws/en/ai-search/ai-search)** — FreshDecember23:vector/hybrid/fulltextBeta/rerank/evaluationBeta,sourceindexsync,QualityModePreview neweligibleindexesvsoldRRF;notblanketqualityimprovement.; accessed 2026-12-27.
- **[V5] [Databricks query access](https://docs.databricks.com/aws/en/ai-search/query-ai-search)** — FreshDecember23:USE CATALOG/SCHEMA/SELECTindex/workspaceentitlement,embeddingendpointpermission,querytypes/modes differ. Indexaccessnotactualtenant/rowcontrol certification.; accessed 2026-12-27.
- **[V6] [pgvector first-party README](https://raw.githubusercontent.com/pgvector/pgvector/master/README.md)** — FreshmasterREADME:exact/ANN HNSW/IVFFlat/filtertradeoffs,v1.0/Postgres15+ guidance;version/hostedproviderqualification separate. Laterfetchfailed;noinstallation/engine source analysis orbenchmark.; accessed 2026-12-27.
- **[V7] [Postgres RLS](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)** — FreshPostgres19:enabledpolicy/defaultdeny,currentroles/owner/superuser/BYPASSRLS distinctions;notallpooledapps automaticallyisolated.; accessed 2026-12-27.
- **[V8] [Qdrant multitenancy](https://qdrant.tech/documentation/manage-data/multitenancy/)** — Freshpayloadfilter/shards/tiered/collections/is_tenantlayout differs;performanceadvice notidentity/ACL/retailbenchmark.; accessed 2026-12-27.
- **[V9] [Milvus multitenancy](https://milvus.io/docs/multi_tenancy.md)** — FreshDB/collection/partition/partitionkey;RBACsupportedDB/collection notpartition/key,sharedpartitions/filters/scalarindex;notlegalisolationcertification.; accessed 2026-12-27.
- **[V10] [Cortex Search](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-search/cortex-search-overview)** — Freshhybrid/rerank/serviceUSAGE/ownersrights/refresh/indexmodelscope;notunderlyingtablepermissions/currentSKUauthority.; accessed 2026-12-27.
- **[V11] [BigQuery vectors](https://docs.cloud.google.com/bigquery/docs/vector-search-intro)** — Freshfullfetch:VECTOR_SEARCH/AI.SEARCH exact/ANN,AIindexesPreview,modelspaces incompatibleevenequaldimensions/retirementplan,query/modelcosts separate.; accessed 2026-12-27.
- **[V12] [Bedrock KB configuration](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-config.html)** — FreshHybridonlylistedstores/filterabletextfield,numberOfResults maximumnotfinalparentcount,manualfilters/ManagedvsCustom scope;notcurrentstock/identity.; accessed 2026-12-27.

> For retail/Data+AI/retrieval/identity/SRE. Public/synthetic, no catalog/models/transactions. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Azure official icons](https://learn.microsoft.com/en-us/azure/architecture/icons/). No internal slides, raw customer data, or credentials are included.
