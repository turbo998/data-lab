# 企业客服知识库混合检索选型 FAQ：先保留产品编码和文档权限，再比较托管 Search 与自建向量库

> [English](enterprise-support-hybrid-retrieval-selection-faq.en.md) · [H5](enterprise-data-ai-20261225/enterprise-support-hybrid-retrieval/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261225/enterprise-support-hybrid-retrieval/cards.zh-CN.html)
> 企业客服/产品知识参考设计；公开检索合同与合成维护预算，未执行真实检索、embedding或LLM，不声称recall、时延或权限已验收。 Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **产品型号、SKU、错误码和版本查询优先hybrid而不是只用向量**：关键词保留精确词，dense向量补语义，融合/重排再选结果；排序分数不是答案概率。[V1][V3][V6][V9]
- **Azure/企业文档权限主栈先评估Azure AI Search**：选择受支持native文档权限或可信应用过滤，不把Search API角色当文档用户权限；OneLake权限保留仍preview且排除shortcut。[V2][V11]
- **已有Postgres团队、业务数据适合共库时评估pgvector**：可复用SQL/全文检索和RLS，但要核实际连接角色、owner/BYPASSRLS以及共享近似索引的租户召回影响。[V3][V4]
- **已有Databricks/Unity Catalog则评估AI Search原生同步**：当前产品名与keyword Beta/quality preview要分开，endpoint ACL不证明源行级权限自动进入索引。[V5]
- **需要独立跨云搜索服务时评估Qdrant/Milvus**：更灵活也新增API认证、网络、备份、更新、租户过滤和文档权限运维；collection RBAC不等于源文档ACL。[V6–V10]

## 🎯 客户与架构师 Q&A

### Q1: 客服问“X-240错误E17如何处理”，为什么纯向量可能不够？

业务关键是型号、版本、错误码与获准手册，不只是语义相近。保留原始编码和标题/版本字段，keyword精确词与dense语义并行检索，再在获准结果内融合/重排。[V1] 先测试拼写、连字符、同型号不同版本、中英术语和无结果。不要为提高命中擅自扩大到别的产品/语言/客户，分数高也不能证明处理步骤适用。

### Q2: 完整端到端架构要有哪些东西，索引是不是数据源？

权威文档库管理审批、版本、ACL与删除；解析器产出带parent_doc_id、chunk_id、产品/版本/语言/引用页码与权限来源的块。embedding和关键词索引是派生副本。可信后端决定有效身份/用途/过滤，检索获准块后生成答案并引用可读取来源；缓存也绑定用户/权限/数据版本。文档更新、移动、撤权、删除须覆盖父文档、chunks、索引和缓存，不把索引ready当完整源或权限同步证明。

### Q3: Azure AI Search与pgvector的权限如何比较？

Search native ACL/RBAC flow区分操作caller与delegated文档用户；复制ACL刷新和授权缓存有不同延迟，失败不能去掉身份或转高权限。[V2] OneLake preview使用源location，不是复制user/group ACL，shortcut-derived content排除。[V11] pgvector可在Postgres查询中结合RLS，但启用策略、实际pool连接角色、owner/BYPASSRLS和多租户会话上下文都需核；owner通常绕过，FORCE也不是所有角色通用替代。[V4] 应用手写tenant filter不是自动认证，必须来自可信membership。

### Q4: Databricks、Qdrant和Milvus可以直接接湖仓权限吗？

Databricks AI Search原生table/index sync与endpoint ACL可减少集成，但必须按实际索引/查询权限核源row/column政策，不推断UC名称就已透传。[V5] Qdrant payload tenant与is_tenant优化布局，shards/collections帮助隔离，但仍需要可信filter与受限key；自托管需显式认证/TLS/私网/审计。[V7][V8] Milvus角色授权collection/database/instance操作，文档ACL过滤与更新另设计。[V9][V10] 以上都不能用一个API key或collection_id替代源文档可见范围。

### Q5: 五大数据平台怎么与这个组件选型结合，迁移哪些资产？

Fabric/OneLake可组合Search，但权限preview/shortcut边界先核；Databricks用AI Search原生索引；Snowflake可评估Cortex Search但owner-rights/索引受众独立；BigQuery有table/vector/hybrid路径，AWS可用KB/独立搜索组合。[V5][V11–V14] 迁移带走权威文档/引用、chunk策略、产品词汇、权限映射、测试集与模型版本，不假装向量和index参数可跨引擎直接搬。换embedding必须重算兼容空间并重建/验收索引，维度相同不等于语义兼容。

### Q6: 检索规模、性能和TCO拐点怎么测？

按文档/块数量、向量维度/模型、更新/删除率、语言、filter选择性、并发和结果k定义负载；对同一获准子集比较exact参考与ANN/hybrid，分别测有效recall、引用适用性、拒绝用户、更新/撤权时效和完整P95。成本含解析、embedding/index、replicas、数据库/搜索compute、rerank、生成、备份/网络和运维。A=2600+220N/B=9200+70N仅合成托管集成/自托管支持维护，N十万chunk，44只是算术交点，不能说440万chunk就是迁移阈值。

## 🧭 架构、决策树与时序

权威产品/客服文档解析成有产品、版本、引用与权限来源的块；关键词与向量在获准范围内检索融合，答案保留可读引用。索引、权限和缓存更新各自验收。

```mermaid
flowchart TD
 A[客服产品知识检索] --> B{含型号/错误码/版本?}
 B -->|是| H[保留keyword+vector hybrid]
 B -->|否| V[评估semantic或hybrid]
 H --> C{主要数据/团队?}
 V --> C
 C -->|Azure权限/文档主栈| S[AI Search; native权限或可信filter]
 C -->|Postgres成熟且共库合适| P[pgvector+全文+RLS验收]
 C -->|Databricks主栈| D[AI Search原生同步; policy另核]
 C -->|独立跨云搜索| Q[Qdrant/Milvus; 明确运维]
 S --> T[同数据/filter/语言的质量与撤权PoC]
 P --> T
 D --> T
 Q --> T
 T --> R{权利/引用/更新/性能均满足?}
 R -->|否| X[修设计; 不以预算豁免]
 R -->|是| F[完整报价+迁移验收]
```

```mermaid
flowchart LR
 D[Authoritative documents versions ACL] --> P[Parse stable parent/chunk references]
 P --> K[Keyword index]
 P --> V[Versioned embeddings/vector index]
 I[Trusted identity and source-aware scope] --> Q[Allowed retrieval request]
 K --> Q
 V --> Q
 Q --> R[Hybrid fusion/rerank allowed evidence]
 R --> A[Answer with applicable readable citations]
 C[Document permission deletion and cache lifecycle] -.-> P
 C -.-> Q
 E[Evaluation version audit budgets] -.-> A
```

```mermaid
sequenceDiagram
 participant U as Support user
 participant B as Trusted application
 participant S as Retrieval service
 participant D as Authoritative document source
 U->>B: Product code version and question
 B->>B: Resolve user product/tenant scope
 B->>S: Permission-aware keyword/vector request
 S-->>B: Allowed chunks source/version references
 B->>D: Supported citation access/metadata review
 D-->>B: Current source evidence or denial
 B-->>U: Applicable cited answer or explicit gap
 Note over B,S: Scores are not permissions or answer probabilities
```

![企业客服：五种混合检索底座](enterprise-data-ai-20261225/enterprise-support-hybrid-retrieval/architecture.zh-CN.svg)

**检索组件、权威文档ACL、答案适用性和索引/缓存生命周期是不同合同；跨云迁移需重新验证embedding与权限，不直接复制成绩。**

## 📊 平台与架构选型矩阵

| 组件 | 适用客户/团队 | 混合检索路径 | 授权/更新责任 | 质量/性能验收 | TCO/锁定度 |
| --- | --- | --- | --- | --- | --- |
| Azure AI Search [V1][V2] | Azure企业文档/权限主栈 | keyword/vector+融合/semantic ranker | native source合同或可信应用filter；权限刷新另核 | 产品码/语言/filter/引用/撤权与整链P95 | 托管服务+解析/model/replica/运维；API/ACL适配 |
| PostgreSQL pgvector [V3][V4] | 已有SQL/DBA团队；共库适合 | 全文+向量，应用融合/重排 | 实际role/RLS/owner；shared ANN租户recall影响 | exact参考与ANN/filter，OLTP干扰/恢复 | DB/replicas/index/model/DBA；SQL生态迁移 |
| Databricks AI Search [V5] | Delta/UC工程团队 | table sync+vector/hybrid；keyword Beta | index/endpoint权限和文档scope各核 | sync/delete/filter/语言/质量mode不同路径 | endpoint/model/DBU/更新/支持；原生同步适配 |
| Qdrant [V6–V8] | 独立跨云搜索与运维团队 | dense/sparse/BM25+prefetch/fusion | collection keys与trusted payload scope；私网/TLS | tenant/filter/更新/备份/恢复/引用 | host/cloud+state/replicas/model/SRE；query API适配 |
| Milvus [V9][V10] | 专职检索/多vector团队 | dense/sparse/multi-vector+ranker | collection RBAC与文档filter不同；权限同步自管 | filter/ANN/更新/恢复/引用与整链 | 计算/storage/metadata/replica/model/SRE；架构运维 |

五种组件不是五个等价托管SKU，底层向量距离/融合分数也不是同一概率。平台集成、文档ACL、运维与检索质量要分别比较。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：N十万chunks；托管集成维护A=2600+220N、自托管支持维护B=9200+70N。仅教学工程预算，非搜索报价、存储账单、性能或人效。

`A = 2600 + volume × 220; B = 9200 + volume × 70`

| 十万chunks单位N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 5 | 3,700 | 9,550 |
| 44 | 12,280 | 12,280 |
| 100 | 24,600 | 16,200 |

合成支持预算交点: **44** 100k-chunk units. 44即假设440万chunks，只是当前算术；不是实测引擎容量或迁移阈值。

未执行embedding、vector/keyword检索、RAG或权限PoC；无recall/准确率/P95/撤权时效成绩。七卡只展示设计合同和封存合成预算。


## 🛠️ 售前与生产落地 Checklist

- [ ] 定义产品/错误码/版本/语言与答案用途
- [ ] 保持稳定parent/chunk引用和权威ACL来源
- [ ] 区分operation role与文档有效用户
- [ ] keyword与vector共享获准scope，禁止扩大fallback
- [ ] 核RLS/owner/BYPASSRLS和collection/index权限
- [ ] 测强filter下ANN召回与exact参考
- [ ] 核父文档/chunks的更新/删除/撤权
- [ ] 缓存绑定user/permission/data版本
- [ ] embedding迁移重算与重建索引并回归引用
- [ ] 补齐解析/model/index/replica/network/backup/SRE报价

### 每日能力突破雷达（已核验与未核验分开）

本轮未核到12月25/26日新发布。现行Databricks文档将产品称AI Search，keyword和retrieval-quality evaluation为Beta，quality mode为preview。[V5] Qdrant当前文档明确tiered multitenancy与key/tenant过滤分工。[V7][V8] Azure OneLake权限preview排除shortcuts。[V11] 这些是当前合同，不包装成今日检索性能突破。

### Sources / 来源

- **[V1] [Azure AI Search hybrid search](https://learn.microsoft.com/en-us/azure/search/hybrid-search-overview)** — Official page fetched: one request combines full-text/vector retrieval and rank fusion; semantic reranking optional. No customer recall or latency measured.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V2] [Search query-time ACL and RBAC enforcement](https://learn.microsoft.com/en-us/azure/search/search-query-access-control-rbac-enforcement)** — Official page fetched: operation caller and delegated document user differ; supported native ACL/RBAC flows and permission freshness. Application filters are a separate design.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V3] [pgvector official README](https://github.com/pgvector/pgvector)** — Official upstream README fetched: exact/approximate search, Postgres full-text hybrid composition, shared-index multitenant recall effects and partition/table options. No source-engine implementation copied.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V4] [PostgreSQL row security](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)** — Official page fetched: enabled RLS policy default-deny, owner/BYPASSRLS exceptions and force behavior; connection role and business identity must be tested.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V5] [Databricks AI Search](https://docs.databricks.com/aws/en/ai-search/ai-search)** — Official page fetched: current name, Delta/table sync, vector/hybrid/full-text Beta and quality-mode/evaluation previews. Endpoint ACLs do not prove inherited source row filtering.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V6] [Qdrant hybrid queries](https://qdrant.tech/documentation/concepts/hybrid-queries/)** — Official page fetched: dense/sparse/BM25 multi-stage queries, prefetch/fusion and result limits. Query fusion is not identity authorization.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V7] [Qdrant multitenancy](https://qdrant.tech/documentation/guides/multiple-partitions/)** — Official page fetched: payload filters, user shards and tiered multitenancy; tenant indexes optimize data layout, not authenticated identity. Trusted filter/key scope remains required.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V8] [Qdrant security](https://qdrant.tech/documentation/security/)** — Official page fetched: self-hosted deployment requires explicit authentication/TLS/network/audit; read-only and collection-scoped keys are different from per-document business ACLs.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V9] [Milvus multi-vector hybrid search](https://milvus.io/docs/multi-vector-search.md)** — Official page fetched: multi-vector/dense-sparse/full-text combination and ranking stages. No production benchmark or enterprise data access inferred.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V10] [Milvus RBAC](https://milvus.io/docs/rbac.md)** — Official page fetched: roles/privileges at collection/database/instance scope; not automatically original document ACL propagation.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V11] [OneLake permission-aware retrieval](https://learn.microsoft.com/en-us/azure/search/search-indexer-onelake-permissions)** — Official page fetched: preview source-location permissions; shortcut-derived content excluded, stale paths/chunks and revocation need separate checks.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V12] [BigQuery vector and hybrid retrieval](https://cloud.google.com/bigquery/docs/vector-search-intro)** — Official page fetched: table/vector/hybrid and AI-index preview; embedding-space migration and execution/cost boundaries. No equivalent performance comparison.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V13] [Cortex Search](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-search/cortex-search-overview)** — Official page fetched: managed hybrid retrieval with owner's-rights search; keep service/index audience separate from caller table rights.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V14] [Bedrock knowledge bases](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-how-it-works.html)** — Official page fetched: parsing/chunks/embeddings/index and retrieval/generation pipeline. A KB doesn't automatically implement enterprise document entitlements.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> 企业客服/知识平台参考架构，供文档/身份/检索/应用负责人审核。官方Azure AI Search图标保持原文件；无真实检索或权限认证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Azure official icons](https://learn.microsoft.com/en-us/azure/architecture/icons/). No internal slides, raw customer data, or credentials are included.
