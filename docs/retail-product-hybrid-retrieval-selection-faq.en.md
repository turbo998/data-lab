# Retail retrieval FAQ: semantic similarity, exact SKUs, current saleability and access are four gates

> [中文](retail-product-hybrid-retrieval-selection-faq.md) · [H5](enterprise-data-ai-20261226/retail-product-hybrid-retrieval/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/retail-product-hybrid-retrieval/cards.en.html)
> Product-guide/retrieval design andsynthetic support. No realcatalog/customers/embeddings/ANN/models/checkout orrecall/P95 certification. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Scope SKU/attributes/business gates beforeembeddings**: similarity isn'tsaleability.
- **Azure/Fabric teams can evaluate managedhybrid**: ingestion/models/filters/ACLs have distinct contracts. [V1–V3]
- **ExistingDatabricks orPG assets matter**: indexes/qualitypreview andSQL/RLS/ANN/hostedversions differ. [V4–V7]
- **Independent stores need owners**:payload/shards/partitions are notidentity/ACLs. [V8][V9]
- **Nativecloud/embedding migrations needPoCs**:Cortexrights, BQindexes/ANN andKBstores differ; equalityofdimensions doesn'tmeancompatibility. [V10–V12]

## 🎯 Customer and architect Q&A

### Q1: Why not return vector top-k as products?

Freeze approvedSKUs/packs/categories/currentaudience/purpose. Exactcodes/specifications needkeyword/hybrid andattribute filters. Currentstock/price/region/validity/identitycome fromauthoritativecommerce, notstaleembeddings. Retrievalsuggestscandidates andallowedexplanations, notcheckout/reservations. Unknown/stale/noallowedresults are notzero orautomaticpurchases.

### Q2: When use Azure Search andhow testfilters?

ExistingAzure/Fabric governance can evaluate managedkeyword/vector/hybrid andvectorization, withseparatemodel/capacity/network costs. [V1][V3] Pre/post/strictpostfilter differinselectivity/false-negatives, Preview andolderindexdefaults. [V2] Businessfilters aren'tauthorization; trustedpermissions/chunks matter. Do notremove rightsforrecall. Testselectivefilters/exactSKUs/packs/revocation/lookups/currentstock/fullP95, notvendorheadlines.

### Q3: How choose Databricks versus pgvector?

AI Search fitsDelta/UC assets, selectedsync/index/embeddingendpoint/entitlements andBeta/Preview/oldRRF scope. [V4][V5] ExistingPostgres/SQL/RLS teams mayusepgvectorwhenload/updates/HA fit. Exact/ANN/filtertradeoffs andhostedextensionversions needqualification, notmasterv1asallcloudavailability. [V6] Owner/superuser/BYPASSRLS/pooledidentity mustbeaudited. [V7] IndexSELECT/SQLfilters aren'talone tenancycertification; noopen-sourcefreeassumption.

### Q4: Do Qdrant/Milvus multitenant layouts replace authorization?

No. Payload/shards/tiered/collections/is_tenant affectresource/cost/layout, nottrustedidentity. [V8] MilvusDB/collectionRBAC differsfrompartition/keywithoutRBAC andsharedpartitions. [V9] Approvedserverconstructsscope; prompts/models do notgranttenantfilters. Testsource/index/lookup/citations/cache/log/export/backup/recovery, notphysicalpartitionlabels aslegalcertificates.

### Q5: How differ nativeclouds andembeddingmigrations?

Cortexhybrid/rerank usesowner-rights/serviceUSAGE/refresh/modelscope, notcurrentunderlyingreaders orcommerce. [V10] BQexact/ANN/VECTOR_SEARCH/AIindexPreview havequery/modelcosts. Differentmodels/versions aregenerallyincompatibleevensamedimensions; regenerate data/queryembeddings andrebuild. [V11] KBhybrid requireslistedstores/textfields andresultlimits differfromparents/Managedcustom/filters. [V12] Scores aren'tuniversalconfidence; qualifysameallowedquestions/currentgates.

### Q6: What PoC/TCO thresholds are defensible?

Approvedsame-subsetexact/ANN/hybrid/rerank comparisons coverselectivity/SKU/packs/stale/deletes/model versions/tenants/lookups/caches/HA. FullP95includesembedding/auth/retrieval/rerank/currentbusinessgate/answer. Quoteindex/store/compute/memory/storage/embedding/rebuild/dualspaces/ingest/AI/SRE/backups/network/governance/review. Unknownprices stayunknown. SyntheticA5200+50N/B15200+25Ncross400thousandsupportunits/25200 each, notvectors/RAM/recall/benefits.

## 🧭 Architecture, decision tree and sequence

Approved catalog/keys/model versions → index/trustedACL → hybridquery → current rights/commercegates → scopedcandidates/citations. Checkoutauthority separate.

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

![Product retrieval: SKUs, similarity, current business and rights](enterprise-data-ai-20261226/retail-product-hybrid-retrieval/architecture.en.svg)

**Indexes/models/SKUs/filters, current rights/commerce, candidates andcheckoutauthority differ. Unknownnotdefaultsellable.**

## 📊 Platform and architecture decision matrix

| Cloud path | Retrieval | Rights/business | Operations | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric/Search [V1–V3] | Keyword/vector/hybrid | ACL/currentcommerce | Filters/models/oldindexes | SelectiveSKU/rights | Index/models/AI/SRE |
| Databricks [V4][V5] | Delta/AI Search | Index/endpoints/tenancy | Beta/preview/RRFsync | Spaces/sources/roles | Endpoints/index/model |
| Snowflake [V10] | Hybrid/rerank | Owner-rights/gates | USAGE/refresh/models | Lookup/cites/SKUs | Serving/embedding |
| Google [V11] | Vector/AIindex | SQL/currentpolicy | Exact/ANN/Preview | Modelrebuild/quality | Query/index/AI |
| AWS [V12] | KB/supportedstores | ACL/manualscope/gates | Hybrid/text/parents | Filters/currentfacts | Ingest/store/model |

Clouds andPG/Qdrant/Milvus independentstores needseparateowners, notrecall/price rankings. Currentbusinessrights aren'tsimilarity.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month:Nthousandretrieval-supportunits.A5200+50N/B15200+25N. Cross400/25200 each, notvectorsize/RAM/prices/recall/P95.

`A = 5200 + volume × 50; B = 15200 + volume × 25`

| Thousand retrieval-maintenance units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 10,200 | 17,700 |
| 400 | 25,200 | 25,200 |
| 800 | 45,200 | 35,200 |

Synthetic retrieval crossover: **400** thousand retrieval-maintenance units. 400 isbudget, notvectors/QPS/native price/quality.

No realembeddings/ANN/SQL/Agent/catalog/customers. Recall/currentstock/identity/HA/P95 needapprovedPoCs.


## 🛠️ Presales and production checklist

- [ ] ApprovedSKUs/packs/scope
- [ ] Model/version/indexcompatibility
- [ ] Same-subsetexact/ANN/hybrid
- [ ] Trustedfilters/ACL/identity
- [ ] Selective/lookup/revocation tests
- [ ] PG/RLS/hostedversions/HA
- [ ] Partitions aren'tauth
- [ ] Currentcommerceauthority
- [ ] Rebuild/spaces/cache/recovery
- [ ] Quoteembedding/dualindex/SRE/overlap

### Daily capability radar (verified vs unverified)

Freshfilters/ACL, December 23AI Searchpreview/Beta, pgvectormaster/stores, ownersrights andBQmodel lifecycle. [V1–V12] DocsnotDecember 26/27launch orbenchmark.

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

> For retail/Data+AI/retrieval/identity/SRE. Public/synthetic, nocatalog/models/transactions. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Azure official icons](https://learn.microsoft.com/en-us/azure/architecture/icons/). No internal slides, raw customer data, or credentials are included.
