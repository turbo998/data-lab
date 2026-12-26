# 零售商品混合检索选型 FAQ：语义相似、精确SKU、当前可售与用户读权是四道门

> [English](retail-product-hybrid-retrieval-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/retail-product-hybrid-retrieval/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/retail-product-hybrid-retrieval/cards.zh-CN.html)
> 商品导购/相似商品Data+AI检索参考与合成支持预算；不使用客户/实际catalog，不运行embedding/ANN/modelbenchmark、不下单或认证库存/召回/P95。 Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先用SKU/属性/业务gate，再选embedding底座**：精确商品码、语义描述、pack/category、currentstock/price/region和当前用户scope不同，相似不证明可售。
- **现有Azure/Fabric团队先评估Search的managedhybrid**：indexer/push/model与filter/ACL合同分别核；vectorFilterMode不是权限机制。[V1–V3]
- **现有Databricks数据产品可用AI Search，PG团队可用pgvector**：index权限/qualityPreview与SQL/RLS/ANNfilter/托管版本各有责任，不说开源或平台内必便宜。[V4–V7]
- **Qdrant/Milvus适合独立vector服务责任明确的团队**：payload/shard/partition与RBAC/tenantidentity不是同一隔离合同。[V8][V9]
- **其余cloudnative选项和换embedding要同样PoC**：Cortexowner-rights、BQexact/ANN/AIindexPreview、Bedrockhybridstore各核；sameDimension不代表同space。[V10–V12]

## 🎯 客户与架构师 Q&A

### Q1: 智能导购要找相似商品，为什么不能只按vector top-k返回？

先冻结product/SKU/pack/category、可读catalog与业务purpose。用户查询可能包含精确SKU/品牌/规格，semantic近似能漏精确码或找错pack，需要keyword+vector/hybrid和结构化属性过滤。当前可售、库存/价格、region/期限与用户授权从权威commerce/currentpolicy核，不在旧embedding里默认有效。检索给候选，RAG解释获准商品证据，结账/预留/推荐曝光批准独立；unknown/stale/noallowedcandidates不要补零或自动买，当前库存不由搜索相似度认证。

### Q2: Azure AI Search什么时候比自己搭省心，filter怎样验？

现有Azure/Fabric身份与indexer/push治理团队可优先评估managedkeyword/vector/hybrid、integratedembedding与nativeACL，但embedding/AI/容量/网络仍有独立费用。[V1][V3] preFilter在ANN过程中筛候选，postFilter/strictPostFilter可能有selective/small-k false negatives，strict仍Preview；旧index默认/兼容性不同。[V2] 业务属性filter与授权独立，可信source/permission与chunks映射必须核；不因returnedtop-k少而去掉tenant/权限filter。测强选择率、精确SKU/同名不同pack、撤权/lookup/currentstock与整链P95，不从服务概览推客户召回或转化。

### Q3: Databricks与pgvector怎么按现有资产选，不堆算法参数？

DatabricksAI Search贴近Delta/UC数据产品，可syncselectedsource，queryindex/embeddingendpoint/Workspaceentitlement与hybrid/fulltextBeta/QualityModePreview不同；新eligibleindex学排序不代表旧RRF也升级。[V4][V5] 现有Postgres业务/SQL/RLS团队、规模/变更/HA可承受时，pgvector可把vectors和data/join放一起；exact与ANN有speed/recall/filtertradeoff，托管extension/version必须核，不照masterREADME认为所有cloud已装v1。[V6] RLS启用、owner/superuser/BYPASSRLS与共享connectionidentity要审。[V7] 索引SELECT或SQLfilter都不单独认证tenant隔离；平台/开源选型先过运维、权限与质量门禁。

### Q4: Qdrant/Milvus的多租户设计能否替代数据授权？

不能。Qdrantpayload partition、customshard/tiered与separatecollections影响资源隔离/成本，is_tenant组织数据不自动验证请求身份。[V8] MilvusDB/collection可以RBAC，partition/partitionkey没有同样RBAC边界，多tenant可共partition；queryfilter/scalarindex与trustedtenantmapping独立。[V9] 选择sharedschema/规模/冷热/隔离合同后，应用后端构造获准scope，不让prompt/model决定tenantfilter。还要核index源、vector/citationlookup、cache/log/exports和备份/恢复，不能从partition叫“物理隔离”就宣称合法或所有API安全。

### Q5: Snowflake、BigQuery和AWS检索如何比较，embedding迁移怎么做？

CortexSearch结合vector/keyword/rerank但用owner-rights、serviceUSAGE与refresh/model范围，不自动等当前底表reader或commerce资格。[V10] BigQueryVECTOR_SEARCH/AI.SEARCH/AI.RANK、vectorindex/exact和AIindexPreview各有query/model成本；更换model/version即使dim相同也通常不兼容，要重算数据和queryembeddings、重建index并验。[V11] BedrockHYBRID只在列明store与filterabletextfield条件下支持，resultmax不等最终parentcount，Managed/custom/filters又不同。[V12] 不拿相似度分当统一confidence，不用不同vendorbenchmarks直接排名；当前可读/可售门禁、同问题集与版本合同先一致。

### Q6: TCO/PoC应测哪些拐点，为什么不写固定向量规模阈值？

核获准corpus与ID/属性/purpose，精确reference和ANN/hybrid/rerank在同允许subset比较；强filter、missing/stale/currentstock/不同pack、source更新/删除、embedding版本/重建、tenant/role/lookup/cache与HA/recovery负测。真实P95含embedding/auth/retrieval/rerank/currentbusinessgate/answer，不只vectorengine。报价含vectorstore/indexmemory/compute/storage、embedding/rebuild/dualspace、ingest/query/AI、SRE/backup/network/治理/人工；不同单位不能等价，未取价保持unknown。合成支持A5200+50N/B15200+25N在N400千检索维护单位各25200，不是vectorRAM、nativeprice、召回或商家收益。

## 🧭 架构、决策树与时序

获准catalog/keys与embedding版本→index+trustedmetadata/ACL→queryembedding+keyword/filter→当前读权/可售权威gate→scoped候选/解释，结账/预留authority独立。

```mermaid
flowchart TD
 A[商品导购/相似检索] --> C[Catalog/SKU/pack/purpose与currentrights]
 C --> K{精确SKU/属性重要?}
 K -->|是| H[Keyword+vector/hybrid与可信filter]
 K -->|否| V[向量candidate与同scopebaseline]
 H --> P[ExistingAzure/Databricks/PG或独立store责任]
 V --> P
 P --> G[Currentstock/price/region/businessgate]
 G --> E{证据/质量/权限已验?}
 E -->|否| X[Unknown/HOLD不去filter]
 E -->|是| R[Scoped解释/候选]
 R --> T[独立checkout/预留authority]
```

```mermaid
flowchart LR
 C[Approvedcatalog/SKU] --> E[Versionedembeddings]
 C --> M[Trustedmetadata/ACL]
 E --> I[Index/store]
 M --> I
 Q[Querykeyword/vector] --> R[Scopedhybridretrieval]
 I --> R
 A[Currentidentity/purpose] -.-> R
 R --> B[Currentstock/price/region]
 B --> S[Allowedcandidates/citations]
 S --> G[Readonlyguide]
 G --> N[Noautomaticcheckout]
```

```mermaid
sequenceDiagram
 participant U as Trustedapp
 participant I as Retrievalindex
 participant C as Commerceauthority
 participant A as Answerreview
 U->>I: Approvedqueryidentity/version/filter
 I-->>U: Candidates/citations/errors
 U->>C: CurrentSKU/stock/price/purpose
 C-->>A: Allowedfacts orunknown
 A-->>U: Scopedguide/HOLD
 Note over U,A: Similarity doesn'tauthorizecheckout
```

![商品检索：SKU、semantic、当前业务与读权分层](enterprise-data-ai-20261226/retail-product-hybrid-retrieval/architecture.zh-CN.svg)

**数据/index/embedding、SKU/业务filter、currentrights/commerce、候选解释与交易authority不同；unknown不默认可售。**

## 📊 平台与架构选型矩阵

| Cloud路径 | 检索/数据 | 权限/业务 | 运维边界 | PoC门禁 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric+Search [V1–V3] | Keyword/vector/hybrid/indexer | TrustedACL+currentcommerce | Filtermode/model/oldindex | 强filter/SKU/read/stock | Index/embedding/AI/SRE |
| Databricks [V4][V5] | Delta/AI Search/hybrid | Index/endpoint/tenantcontract | Beta/Preview/oldRRFsync | Modelspace/source/role | Endpoint/index/model/治理 |
| Snowflake [V10] | Cortexhybrid/rerank | Owner-rights+commercegate | USAGE/refresh/model | ReadableSKU/lookup/cites | Serving/refresh/embedding |
| Google [V11] | VECTOR_SEARCH/AIindex | SQL/currentdata/policy | Exact/ANN/Preview/lifecycle | Embeddingrebuild/quality | Query/index/model/AI |
| AWS [V12] | KB+supportedvectorstores | ACL/manualscope/commerce | Hybrid/textfields/parents | Store/filters/currentfacts | Ingest/store/model/SRE |

云路径与pgvector/Qdrant/Milvus作为独立base分别评审，不是vendor召回/pricebenchmark；currentrights/可售authority不能由similarity认证。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月：N千检索维护单位；A5200+50N/B15200+25N，400时各25200。不是vectorsize/RAM/price、召回/P95或转化收益。

`A = 5200 + volume × 50; B = 15200 + volume × 25`

| 千检索维护单位N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 10,200 | 17,700 |
| 400 | 25,200 | 25,200 |
| 800 | 45,200 | 35,200 |

合成检索维护交点: **400** thousand retrieval-maintenance units. 400是支持预算，不是vectorcount、QPS、nativeprice或质量阈值。

未跑真实embedding/ANN/SQL/Agent或读取catalog/customer；召回/质量/当前库存/tenant/identity/HA/P95均待获准客户PoC。


## 🛠️ 售前与生产落地 Checklist

- [ ] Approvedcatalog/SKU/pack/currentscope
- [ ] Embedding/version/distance/index兼容
- [ ] Keyword/ANN/hybrid同subsetbaseline
- [ ] Trustedfilters/ACL/queryidentity核
- [ ] 强选择率/lookup/alternategrants负测
- [ ] PG/RLS/managedextension与store责任
- [ ] Qdrant/Milvuspartition不代auth
- [ ] Currentstock/price/purposeauthority
- [ ] Model换space/rebuild/cache/HA验证
- [ ] 全价含embedding/dualindex/SRE/治理/双跑

### 每日能力突破雷达（已核验与未核验分开）

FreshAzurefilter/ACL、Databricks12月23AI Search qualityPreview/Beta、pgvector master与Qdrant/Milvusscope、Cortexowner-rights和BQembedding生命周期已核。[V1–V12] 只确认文档能力，不称12月26/27launch或向量benchmark。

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

> 面向零售电商/导购、DataAI/检索与identity/SRE；公开来源/合成预算，无客户catalog、模型成绩或交易动作。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Azure official icons](https://learn.microsoft.com/en-us/azure/architecture/icons/). No internal slides, raw customer data, or credentials are included.
