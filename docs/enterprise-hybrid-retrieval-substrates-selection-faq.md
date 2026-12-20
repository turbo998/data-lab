# 企业混合检索底座选型 FAQ：向量找相似，SQL算指标，权限与引用不能交给相似度决定

> [English](enterprise-hybrid-retrieval-substrates-selection-faq.en.md) · [H5](enterprise-data-ai-20261220/enterprise-hybrid-retrieval-substrates/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261220/enterprise-hybrid-retrieval-substrates/cards.zh-CN.html)
> 合成企业知识问答架构与预算；未建立真实索引、运行云检索或测量召回/时延。 Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Microsoft**：Fabric指标配Foundry IQ (Azure AI Search)检索，适合M365治理团队；支持来源的原生ACL/RBAC路径与OneLake Preview不同，Dedicated/Serverless网络与计费不能混用。[V1][V2][V3]
- **PostgreSQL pgvector**：已有SQL/授权表/运维时减少组件；v1.0.0 tag已核验，但托管云extension版本另验。RLS身份与资源隔离、filtered ANN recall仍是责任。[V10][V11]
- **Databricks**：湖仓工程与AI Search同团队可复用同步；源ABAC不继承到索引，Max质量Preview/keyword Beta与旧索引不同，不能拿不同模式比较质量。[V4][V5]
- **Snowflake / BigQuery**：仓内数据便于检索与SQL组合；Cortex默认owner rights需独立范围治理，BigQuery AI index Preview不能替代精确ID/数值过滤，index/query/embedding分项核价。[V6][V7][V8][V9]
- **AWS / Milvus / Qdrant**：托管KB或专用向量库适合不同团队；管理模式、过滤、模型/region和运营责任不同。Guardrails、metadata tenant字段与相似分数都不自动认证访问或证明答案正确。[V12][V13][V14][V15]

## 🎯 客户与架构师 Q&A

### Q1: 客户到底要找什么、算什么？

企业知识助手可能同时问产品条款和本月订单金额。文档检索找到批准的解释/引用，结构化SQL按已批准口径算金额/数量，两支按客户、期间、产品与版本对齐。SKU、合同号与严格数值约束不能只靠向量邻近关系，答案不完整就明确缺口，而不是拿相似片段补造业务指标。

### Q2: Keyword、vector与rerank怎么配？

关键词保留SKU/代码/实体，向量覆盖同义表达，rerank优化候选排序。分数不是正确率、权限概率或采购资格。用相同文档/语言/chunk/model/filter与问题集合比较keyword、vector、hybrid及rerank路径，检查引用支持与结构化数值，不把一个演示top hit当生产召回证明。

### Q3: Azure原生权限是否已经覆盖所有来源？

没有通用承诺。支持的SharePoint/ADLS/Blob和push权限路径以2026-10-01 API GA，需正确permission metadata、Search RBAC和delegated token。Copied ACL有摄取/撤权时效，OneLake采用source-location语义与2026-11-01-preview，并非复制user/group ACL；Purview标签也另有Preview。Serverless无private indexer execution/outbound shared private link，网络要求先决定路径。[V1][V2][V3]

### Q4: pgvector何时更省心，何时会拖累业务库？

已具PostgreSQL数据、SQL joins、RLS与运维时可减少复制/组件。业务角色不能默认是owner/BYPASSRLS/superuser，policy要实际启用。ANN与共享tenant index可能影响recall，过滤选择性/分区与查询计划需验证；批摄取、索引build与查询会竞争资源。没有通用百万向量分界，先保护OLTP，再比较隔离的检索任务。[V10][V11]

### Q5: Databricks UC在场，AI Search就自动继承ABAC吗？

不。当前官方明确源ABAC不用于索引，索引同步所有源行，serving不执行源row filter/column mask。Endpoint/index权限与业务row范围分开设计；可同步列不等于所有敏感行都被保护。新eligible Max质量模式为Preview，旧索引保持RRF；keyword/quality evaluation也有Beta，PoC要锁定模式与模型版本。[V4][V5]

### Q6: Cortex Search与SQL安全为什么要分开？

已读取官方overview明确默认owner's rights，服务USAGE不自动等于调用者的源SELECT/RLS。按数据域/受众和可信应用过滤设计，分别验证SQL与检索。搜索索引提及新的policy inheritance，但其官方文档/公告链接在本轮均404，不能仅凭snippet推荐或认证当前支持；本轮只确认默认语义，相关新能力待vendor验证。[V6]

### Q7: BigQuery AI index能取代所有vector/SQL处理吗？

AI index Preview管理embedding/index生命周期，方便自然语言列搜索；精确opaque ID与严格非字符串数值仍需结构化WHERE。VECTOR_SEARCH/AI.SEARCH的ANN可牺牲recall，不用索引的exact distance也不等于语义正确。RLS/policy-tag会影响stored columns优化，背景jobs、embedding、storage和query费用都计入；模型更新与schema/snapshot限制先评审。[V7][V8][V9]

### Q8: Milvus/Qdrant的tenant过滤能代替身份吗？

不能。Gateway从可信主体构造tenant/授权范围，不能让调用方任意选择collection/filter。Milvus标准与iterative filtering的性能/范围不同，NULL vector不应补成零向量；Qdrantpayload、shard、tiered和collection都有资源/隔离取舍，is_tenant只是布局优化。自建仍负责摄取、删除/撤权、缓存、备份、监控与on-call。[V12][V13]

### Q9: AWS托管KB把所有检索与安全细节隐藏了吗？

没有。当前managed KB用managedSearchConfiguration并固定hybrid路径，custom用vectorSearchConfiguration；rerank/model支持不同。Guardrails仅覆盖输入和LLM生成响应，不应用到runtime检索references，所以文档授权要单独实现。Embedding/parser/rerank/structured数据各有model/region边界，cross-region inference可能跨区移动数据，不因托管而取消地域评审。[V14][V15]

### Q10: 怎么比较真实TCO和迁移成本？

固定docs/chunks、维度/model、语言、更新/重建、查询/并发、权限选择性与准确引用目标。计入解析/OCR、embedding、索引、rerank、SQL、LLM tokens、网络、重建/备份与人力。Dedicated SU、Serverless CU、DBU/credit/slot与开源节点不是等价单位。更换model须版本化re-embed/reindex与回退，不用降低单次查询费证明总体省钱。[V1][V4][V6][V9][V10]

## 🧭 架构、决策树与时序

Gold指标与批准文档分两支，索引保存来源/model/权限版本。可信调用者约束SQL与检索，再按实体/期间组装带引用答案；缺失或不支持的证据保留未知。

```mermaid
flowchart TD
 A[企业指标与知识问答] --> B{既有数据/团队?}
 B -->|M365/Fabric| M[Foundry IQ原生来源权限与网络验收]
 B -->|PostgreSQL| P[pgvector + SQL/RLS/资源隔离]
 B -->|Databricks| D[AI Search索引授权独立]
 B -->|Snowflake/BigQuery| W[仓内检索 + SQL语义分支]
 B -->|AWS/自建| O[Managed/custom KB或Milvus/Qdrant]
 M --> C[同语言/model/chunk/filter与引用验证]
 P --> C
 D --> C
 W --> C
 O --> C
 C --> S[数值/ID约束走结构化查询]
 S --> H[获授权证据或明确缺口]
```

```mermaid
flowchart LR
 G[批准Gold指标] --> Q[Read-only SQL/语义口径]
 D[批准文档] --> I[解析/chunk/model版本]
 I --> V[Vector/keyword索引]
 U[可信用户/用途] --> P[SQL与检索授权门禁]
 P --> Q
 P --> R[Hybrid/rerank检索]
 V --> R
 Q --> A[实体/期间/单位/引用组装]
 R --> A
 A --> H[答案/缺口/业务人审]
 C[权限来源/撤权/水位/删除/缓存] --> P
 C --> V
```

```mermaid
sequenceDiagram
 participant U as 可信用户
 participant G as 授权门禁
 participant S as 结构化SQL
 participant R as 文档检索
 participant A as 答案
 U->>G: 已认证主体/用途/问题
 G->>S: 批准实体/期间/口径
 G->>R: 可信文档范围/model/index版本
 S-->>A: 结构化数值与来源
 R-->>A: 允许片段/引用/水位
 A->>A: 对齐实体/期间，保留缺口
 Note over G,A: Similarity/guardrails不替代授权或数值计算
```

![企业混合问答：结构化指标、文档检索与权限分层](enterprise-data-ai-20261220/enterprise-hybrid-retrieval-substrates/architecture.zh-CN.svg)

**相似度、metadata字段与guardrail不是授权或事实正确性证明；结构化约束、版本与引用分别验收。**

## 📊 平台与架构选型矩阵

| 底座/平台 | 客户与路径 | 权限/质量边界 | 开发运维成本 | TCO与选择门禁 |
| --- | --- | --- | --- | --- |
| Microsoft/Fabric + Foundry IQ [V1][V2][V3] | M365文档 + Gold/SQL + managed hybrid | 来源/API原生权限与OneLake Preview分开 | 托管索引/权限来源；Private ingestion SKU先验 | SU vs CU/storage/解析/embedding/rank/tokens/网络 |
| PostgreSQL pgvector [V10][V11] | 已有SQL/joins/RLS团队 | 业务角色/ANN过滤/tenant recall与OLTP隔离 | 少组件；摄取/排序/备份/运维自负责 | 内存/CPU/storage/build/replicas/人力；云extension另验 |
| Databricks AI Search [V4][V5] | 湖仓source-table sync + hybrid | 源ABAC不继承；Max Preview/keyword Beta模式明确 | 统一工程；索引权限/质量/模型endpoint仍负责 | Endpoint/index/embedding/rerank/同步/运维 |
| Snowflake Cortex Search [V6] | 仓内文本 + SQL指标 | 默认owner rights；新inheritance链接未确认 | 托管hybrid/rerank/refresh；受众范围另管 | Refresh warehouse/serving/embedding/storage/LLM |
| BigQuery vector/AI indexes [V7][V8][V9] | SQL/vector或AI index Preview | 精确ID/数值独立过滤；RLS优化与模型版本 | 可托管embedding/index，schema/恢复约束 | Background/query/embedding/storage/slots与重建 |
| AWS Bedrock KB [V14][V15] | Managed/custom retrieval +指标服务 | 配置/hybrid/rerank/model/region不同；references无guardrail | 托管编排；文档授权与地域审查不省 | Parsing/embedding/backend/rerank/LLM/network |
| Milvus / Qdrant [V12][V13] | 专用向量库 +SQL/授权gateway | Metadata过滤不认证；NULL/tenant粒度需验 | 自管或cloud；同步/删除/备份/on-call | Nodes/storage/replicas/ingestion/排序/运营 |

七种底座比较同一文档/语言/model/filter和业务指标。框架/索引服务可用不代表来源授权、完整引用或合法用途已验收。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A托管hybrid与B SQL/专用向量路径预算，volume为千次检索请求/月；双方同权限/引用合同。不是七平台报价或真实recall/时延。

`A = 1800 + volume × 8; B = 3600 + volume × 3`

| 千次检索请求/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 2,600 | 3,900 |
| 360 | 4,680 | 4,680 |
| 1,440 | 13,320 | 7,920 |

合成检索路径成本交点: **360** thousand retrieval requests/month. 另加docs/chunks、model重建、SQL/LLM、storage与on-call；交点不证明搜索质量或最低总成本。

PoC目标（非测量）：同docs/model/chunk/语言/权限，验证keyword/vector/hybrid/rerank、ID/数值约束、更新/撤权/NULL/删除与依赖故障。测引用、recall和完整成本；无真实索引/检索部署。


## 🛠️ 售前与生产落地 Checklist

- [ ] 结构化ID/数值与文档解释分支分别定义
- [ ] 锁定docs/chunk/model/维度/index与权限版本
- [ ] 可信身份生成过滤，metadata/score不作认证
- [ ] 原生ACL来源/API与Preview网络边界核验
- [ ] 源ABAC/owner rights/SQL RLS按实际路径验证
- [ ] Exact/ANN与NULL/tenant/过滤选择性用同样本评估
- [ ] 删除/撤权/缓存/model重建与地域需要owner
- [ ] 费用含解析/embedding/index/rank/SQL/LLM/网络/运营

### 每日能力突破雷达（已核验与未核验分开）

本轮核验：Foundry IQ12-18文档区分Dedicated/Serverless及网络，来源权限GA与OneLake Preview分开；Databricks12-18新eligible Max质量Preview与旧RRF不同；pgvector v1.0.0 tag/README由GitHub API确认，但formal release/date未确认；BigQuery AI indexes Preview有模型/背景费用与schema限制。Snowflake继承功能snippet的官方链接均404，不列为已确认能力。无本日发布或实际检索benchmark。[V1][V2][V3][V4][V6][V9][V10]

### Sources / 来源

- **[V1] [Foundry IQ / Azure AI Search tiers](https://learn.microsoft.com/en-us/azure/search/search-sku-tier)** — Dec 18: Dedicated SU versus Serverless CU/storage, no tier migration for Serverless, private execution/shared-private-link restrictions; same core API doesn't imply same network boundary.; accessed 2026-12-21.
- **[V2] [Query ACL/RBAC enforcement](https://learn.microsoft.com/en-us/azure/search/search-query-access-control-rbac-enforcement)** — Dec 11: supported SharePoint/ADLS/Blob/push permission paths GA with2026-10-01; delegated identity plus Search RBAC, copied permission freshness, Purview labels Preview.; accessed 2026-12-21.
- **[V3] [OneLake permission preservation](https://learn.microsoft.com/en-us/azure/search/search-indexer-onelake-permissions)** — Public Preview/Azure public cloud/API2026-11-01-preview; source-location metadata rather than copied user ACLs; each chunk requires source metadata.; accessed 2026-12-21.
- **[V4] [Databricks AI Search](https://docs.databricks.com/aws/en/ai-search/ai-search)** — Dec 18: vector/hybrid, full-text and quality evaluation Beta, eligible new Max quality Preview versus existing RRF; SDK/API naming differs.; accessed 2026-12-21.
- **[V5] [AI Search source ABAC limitation](https://docs.databricks.com/aws/en/data-governance/unity-catalog/abac/requirements)** — Dec 8: source ABAC does not apply to AI Search index; all source rows sync, row masks/filters not enforced when serving.; accessed 2026-12-21.
- **[V6] [Cortex Search](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-search/cortex-search-overview)** — Verified default owner's-rights, hybrid/reranking and model choices. Separate inheritance documentation/release URLs returned404; no new feature availability certified.; accessed 2026-12-21.
- **[V7] [BigQuery embeddings/search](https://docs.cloud.google.com/bigquery/docs/vector-search-intro)** — Vector/hybrid SQL, AI indexes Preview, exact/brute force versus ANN and embedding/model lifecycle; not semantic correctness guarantees.; accessed 2026-12-21.
- **[V8] [BigQuery vector indexes](https://docs.cloud.google.com/bigquery/docs/vector-index)** — Stored columns not used with row-access policies/policy tags; query batch/index eligibility and model dimensions matter.; accessed 2026-12-21.
- **[V9] [BigQuery AI indexes](https://docs.cloud.google.com/bigquery/docs/ai-index-overview)** — Preview, managed embedding/index lifecycle; opaque IDs/numeric constraints require structured handling; background/embedding/storage/query costs and schema/backup limits.; accessed 2026-12-21.
- **[V10] [pgvector v1.0.0 README](https://github.com/pgvector/pgvector/blob/v1.0.0/README.md)** — GitHub tags API verified v1.0.0 commit5ffa949c3f286ec8fe3b37ec4c17dd24d2522afc and README blob; Postgres15+, exact/ANN, SQL hybrid, tenant/filtered recall. Latest-release endpoint404, release date not asserted.; accessed 2026-12-21.
- **[V11] [PostgreSQL RLS](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)** — Default deny after enabled/no policies, normal owner/BYPASSRLS/superuser exceptions; schema label is not an enforced identity policy.; accessed 2026-12-21.
- **[V12] [Milvus filtered search](https://milvus.io/docs/filtered-search.md)** — Standard pre-filter versus iterative filtering, metadata scope; null-vector filtering doesn't produce comparable vector hits.; accessed 2026-12-21.
- **[V13] [Qdrant multitenancy](https://qdrant.tech/documentation/manage-data/multitenancy/)** — Payload/shard/tiered/collection tradeoffs and collection overhead; is_tenant optimization is not caller authentication.; accessed 2026-12-21.
- **[V14] [Bedrock knowledge-base retrieval](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-retrieve.html)** — Managed versus custom retrievalConfiguration differ; fully managed hybrid and reranking semantics; guardrails don't apply to retrieved references.; accessed 2026-12-21.
- **[V15] [Bedrock models/regions](https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base-supported.html)** — Embedding/parsing/rerank/structured features have distinct regional/model support; cross-region inference can move data.; accessed 2026-12-21.

> 企业知识与指标问答架构；全部预算合成，未运行真实检索、测量recall或证明生产权限。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
