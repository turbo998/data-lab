# 企业知识库RAG迁移选型 FAQ：新旧向量维度相同，为什么仍不能只换查询embedding endpoint？

> [English](enterprise-rag-embedding-space-migration-selection-faq.en.md) · [H5](enterprise-data-ai-20261223/enterprise-rag-embedding-space-migration/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261223/enterprise-rag-embedding-space-migration/cards.zh-CN.html)
> 检索迁移架构与合成预算；无客户文档、模型调用、向量生成、索引/权限变更或真实检索benchmark。 Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **同维度不是同语义空间**：改endpoint或vectorizer不会重算旧文档向量；文档与query必须使用经验证兼容的模型/版本、预处理和task合同。[V1–V5]
- **选A独立目标索引/服务重建**：更易分离验证、追平和回滚；选B同索引新增字段**：仅当实际push/engine支持且能治理并发、双写和回滚。Azure内建indexer路径不能直接套B。[V1]
- **endpoint名称也不是唯一判断**：Databricks普通路径可让同一模型使用不同ingest/query serving endpoint，但Max quality training还要求同endpoint；query/document task也可按provider合同有意不同。[V2][V5]
- **迁移不是复制备份**：需获准源/完整可导出内容、chunk/parent-child/ACL与变更边界，重嵌入并核新索引；双索引写入不自动原子。
- **合成迁移样例月省1000，却需20个月简单回本**：12000一次性加2个月旧路线重叠8000，共20000；12个月迁移路径56000高于旧路线48000，不是当年已节省。
- **保留旧路径不代表一直新鲜或可永远回滚**：需要处理更新/delete/权限、cache命名空间、模型退役和回滚窗口；不因新索引ready就切所有用户。

## 🎯 客户与架构师 Q&A

### Q1: 为什么相同向量长度还会检索到不相关内容？

长度与字段类型只检查结构，不建立不同模型学习的空间相同。模型版本、预处理、chunking、truncation、normalization及document/query task都属于embedding合同；查询向量要与目标字段兼容。[V1][V4][V5] 不要把旧模型向量复制到新字段后仅换query模型；同样不能因为两个endpoint名字不同就断言不兼容，它们也可能运行同一模型。本文不计算向量距离、不排名模型，也不用合成相似度假装检索测量。

### Q2: Azure AI Search两种迁移路线的边界是什么？

当前官方推荐多生产迁移保留旧索引、独立重建目标，验证/追平后切流；同索引路线也应新增字段保留旧向量，已有字段维度不能直接改。[V1] 关键区别是内建indexer迁移要求从authoritative source全量重建新index/new indexer，导出/第二字段方案主要面向应用push ingestion。新indexer不自动继承旧enrichment cache，导出也非事务快照。身份、数据retrievability、完整导出、source变化与权限迁移必须先核；不为省容量删除生产索引或把受保护文档放进公开仓库。

### Q3: Databricks、Snowflake和BigQuery有哪些更细的合同？

Databricks可分ingest/query两个serving endpoint运行同模型，但Max quality mode训练要求同embedding endpoint，不能只凭“模型一样”忽略特定mode约束。[V2] Snowflake单索引EMBEDDING_MODEL不可原地alter，managed/user-provided/managed query embeddings也有不同输入与query_model配置；具体服务重建和消费者依赖要计划，不直接覆盖生产。[V3] BigQuery官方示例要求与表中相同模型，task_type还应按document/query各自用途核，不能把“参数字符串全相同”当唯一标准。[V4][V5] 对未取得的实际region/model/API配置保持待验。

### Q4: AWS OpenSearch路径是否改一个model_id就能完成历史迁移？

先区分托管Amazon OpenSearch Service的engine/version/feature与上游OpenSearch文档，不把latest文档的每个功能推广到客户部署。[V6–V8] dense ingest pipeline的模型/输出字段/维度，与query或field/index default model的优先级要共同核；自动sparse semantic enrichment又不是同一dense迁移。不要假定改默认model就已重算历史文档。由合格源重生成目标向量并验证持续ingest、query和授权，按实际支持的独立index/字段/alias等发布机制实施；本文没有建pipeline、换model或执行任何写入。

### Q5: 双写、追平、权限与缓存怎样共同验收？

选获准write pause，或一致source snapshot加耐久变更重放，或受控old/new并行路径；creates/updates/deletes与权限变化都要追平。旧索引仍在线不说明新鲜，双写也不自动原子。[V1] cache key/命名空间应绑定源revision/embedding contract、目标index generation/query config与当前授权范围，而非只看query文本或endpoint别名。校验parent-child、文档键、缺行/重复/失败及权限，做合格冷/热路径和代表性query评估，不能让warm cache遮掩模型错配或越权。原始score跨模型通常不直接可比，阈值和rerank/hybrid配置需重新验收，不照抄旧值。

### Q6: 模型退役与回滚为什么也是迁移范围？

当前Microsoft迁移指南列明Cohere Embed v3退役计划，并区分V5 Fast/Pro的Preview catalog身份与native skill/vectorizer支持；catalog里能找到不等于wizard/内建skill可直接替换。[V1] 任何实际选型仍须核当前region、API、认证和document/query设置，不照抄示例参数。旧模型退役后“把流量切回旧模型”未必可行，所以要在旧路径可用期内完成验收/演练，明确rollback数据新鲜度和窗口。管理端、Search调用模型的身份、adapter再调provider的身份不同；一次本地embedding成功不是整链路服务身份测试。

### Q7: 怎样算TCO，避免把每月单价下降当作迁移立即省钱？

先比较同文档/权限/质量/新鲜度/SLO。独立合成迁移样例：一次性12000、旧月4000、新月3000、旧重叠2个月，transition20000，稳定月省1000，简单回本20个月；12个月旧48000、迁移56000，不含折现/增长/税/风险。它不由下方A/B用量曲线自动推算。另一个合成实施预算A=4500+800N、B=8500+400N，N百万同scope changed chunks/月，在10百万相交，仅用于两条均合格push路线。Dedicated Search按已配置容量/保留时长计费，第二index/field不自动使账单翻倍，清vector也不自动降replica/partition。[V1] 纳入全量embedding、源读/解析、重试、双路变更、临时容量、cache warm-up、评估/权限、rollback与ops；本轮无vendor报价、云P95或召回提升。

## 🧭 架构、决策树与时序

版本化源与embedding合同驱动独立目标/字段重建，持续变更与权限追平后，按文档/query/缓存/调用身份共同验证；发布和回滚保留源范围证据，不让endpoint改名替代重嵌入。

```mermaid
flowchart TD
 A[企业知识RAG embedding迁移] --> B[核源/文档query合同/权限/退役与SLO]
 B --> C{内建indexer或需新chunking?}
 C -->|是| D[获准源重建独立target/new indexer]
 C -->|push且engine合格| E[独立target或新增字段; 保留旧路径]
 D --> F[确定pause/snapshot replay/双路变更策略]
 E --> F
 F --> G[重嵌入并追平内容/delete/ACL]
 G --> H{完整性/质量/身份/cache与rollback已验?}
 H -->|否| I[HOLD; 不只换query模型]
 H -->|是| J[协调切换索引字段与query embedding路径]
 J --> K[观察并在批准窗口退役旧资源]
```

```mermaid
flowchart LR
 S[Approved documents revisions and ACL] --> C[Versioned chunk/preprocessing contract]
 C --> O[Old embedding/index/query path]
 C --> N[Qualified target embedding/index or field]
 D[Durable changes deletes permission replay] --> O
 D --> N
 N --> V[Corpus query identity freshness and cache acceptance]
 Q[Compatible query embedding and task contract] --> V
 V --> R[Approved release/rollback gate]
 R --> A[Permitted RAG consumer]
 B[Separate old/new cache generations] --> V
 T[Provider lifecycle and complete migration budget] --> R
```

```mermaid
sequenceDiagram
 participant O as Migration owner
 participant S as Approved source
 participant N as Target index
 participant Q as Query path
 O->>S: Approved revision watermark and source access
 S->>N: Re-embed under target contract; catch up updates/deletes/ACL
 Q->>N: Compatible target query embedding and caller scope
 N-->>O: Complete corpus/retrieval/access/cache evidence
 O->>Q: Approved coordinated cutover or HOLD
 Q-->>O: Observed outcomes and qualified rollback window
 Note over O,Q: No source exports, embeddings, index changes or cloud queries executed
```

![RAG迁移：文档、query和索引generation一起切换](enterprise-data-ai-20261223/enterprise-rag-embedding-space-migration/architecture.zh-CN.svg)

**同维度不等于兼容空间；endpoint切换不重算历史；ready不等于完整/新鲜/授权；旧路径在线不保证可回滚；月费下降不等于迁移已回本。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用画像 | embedding/索引合同 | 关键迁移边界 | TCO/PoC重点 |
| --- | --- | --- | --- | --- |
| Fabric + Azure AI Search [V1] | OneLake/Gold内容加专用检索 | 文档skill、query vectorizer、字段与源版本 | indexer需new index/new indexer；push双字段另核 | 全量源/临时容量/ACL/追平/cache/退役 |
| Databricks AI Search [V2] | UC表与managed/self-managed向量 | 普通同模型可分endpoint；Max quality需同endpoint | endpoint online非index ready/质量合格 | source/同步mode、model/权限与回滚 |
| Snowflake Cortex Search [V3] | 仓内managed/自带向量服务 | EMBEDDING_MODEL与VECTOR INDEXES/query_model分开 | 模型property不可原地alter；重建/依赖需计划 | source key、embedding/refresh、完整性/usage |
| BigQuery [V4][V5] | 表向量与VECTOR_SEARCH | same model和document/query task配对 | 模型特定shape；索引支持非检索业务验收 | 生成错误/类型/metric/index/代表query；部分索引证据 |
| AWS + OpenSearch [V6–V8] | S3/Bedrock或custom embedding到检索 | ingest model/field/metric与query/default model | 托管版本非upstream latest；sparse/dense不同 | 连接/region/权限、历史重建/默认优先级/回滚 |

按选定检索服务/引擎比较，不把湖仓原表、向量字段和服务化索引混为同一层；Fabric Warehouse本身不因此被宣称支持任意向量类型。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月；N百万同scope changed chunks，先匹配源/权限/质量/新鲜度与SLO。A独立target，B合格push双字段，非vendor费率。下方迁移horizon是独立合成情形。

`A = 4500 + volume × 800; B = 8500 + volume × 400`

| 百万changed chunks/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 1 | 5,300 | 8,900 |
| 10 | 12,500 | 12,500 |
| 40 | 36,500 | 24,500 |

合成检索迁移实施预算交点: **10** million matched changed chunks/month. 10百万/月只是两条合格push预算线交点；内建indexer不自动满足双字段路线，亦非模型质量/容量阈值。

无真实文档、export、embedding生成/距离计算、index/vectorizer/权限更改或模型测试；合成迁移预算与报告密封，实际召回/P95/价格未知。GCP部分仅官方索引核对。


### Migration horizon / 迁移期限

合成假设：一次性迁移 USD 12,000，旧平台月费 USD 4,000，新平台月费 USD 3,000，旧平台重叠运行 2 个月。

迁移加双跑成本 USD **20,000**；稳定月度节省 USD **1,000**；从新平台开始运行起的简单回本期：**20 个月**。12 个月内：旧路径 USD **48,000**，迁移路径 USD **56,000**。无正节省时无正回本期；未包含折现、增长、税费和风险。


## 🛠️ 售前与生产落地 Checklist

- [ ] 文档/query模型/版本/task/维度/metric与预处理合同
- [ ] 区分indexer源重建和合格push双字段路线
- [ ] 源/parent-child/keys/ACL与导出完整性先核
- [ ] pause/replay/双路变更及失败对账有明确边界
- [ ] 旧新cache按contract/index generation/当前权限分开
- [ ] schema/ready/质量/完整/新鲜/身份分别验收
- [ ] source与model退役/回滚窗口和服务身份分别核
- [ ] TCO纳一次性、overlap、稳定费与capacity实际账单

### 每日能力突破雷达（已核验与未核验分开）

当班Microsoft Learn现行迁移指南明确Cohere v3退役与V5 Fast/Pro Preview、native skill/vectorizer并非自动支持，且内建indexer与push迁移路线不同。[V1] Databricks当前Max quality要求同endpoint，不只同模型；Snowflake模型property与managed/user向量也有独立合同。[V2][V3] 这是当前生命周期/集成边界复核，不伪称同日新模型上线或客户迁移成功。

### Sources / 来源

- **[V1] [Foundry IQ/Azure AI Search embedding migration guide](https://learn.microsoft.com/en-us/azure/search/vector-search-how-to-migrate-embedding-models)** — Microsoft Learn MCP search/full capture and relevant migration/configuration/cost sections read. Equal dimensions do not imply compatible spaces; old vectors need regenerated document/query contracts. Built-in indexers require a new index/indexer source rebuild; second-field alternatives apply to push ingestion. Search exports are not transactional snapshots.; accessed 2026-12-24.
- **[V2] [Databricks AI Search index creation](https://docs.databricks.com/aws/en/ai-search/create-ai-search)** — Current managed/self-managed sources, endpoints and query-embedding choices differ. A separate query endpoint can serve the same model, but Max quality training requires the same embedding endpoint. Storage/sync modes and source/permission requirements are separate from mere endpoint readiness.; accessed 2026-12-24.
- **[V3] [Snowflake CREATE CORTEX SEARCH SERVICE](https://docs.snowflake.com/en/sql-reference/sql/create-cortex-search)** — Managed/user-provided and managed-query embeddings have distinct VECTOR INDEXES contracts. EMBEDDING_MODEL cannot be altered after creation; changes require recreation under the actual dependency/release plan. Source primary-key duplicates can be ignored in indexing; success alone is not corpus completeness.; accessed 2026-12-24.
- **[V4] [BigQuery semantic-search tutorial](https://docs.cloud.google.com/bigquery/docs/vector-index-text-search-tutorial)** — Official indexed tutorial requires the same model for query and stored embeddings. Direct full-page availability was inconsistent; no cloud index/model invocation or regional claim.; accessed 2026-12-24.
- **[V5] [BigQuery embedding function contracts](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/bigqueryml-syntax-generate-embedding)** — Official indexed docs distinguish RETRIEVAL_QUERY/RETRIEVAL_DOCUMENT task types and model-specific output shapes. Compatible query/document task settings need not be identical strings; one model's dimension limit is not universal.; accessed 2026-12-24.
- **[V6] [Amazon OpenSearch Service semantic search](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/semantic-search.html)** — Managed-service semantic search/AI connectors depend on engine/features. Automatic sparse semantic enrichment is not dense embedding-model replacement. Upstream documentation is not proof every feature exists in a managed deployment.; accessed 2026-12-24.
- **[V7] [OpenSearch semantic ingestion/query setup](https://docs.opensearch.org/latest/vector-search/ai-search/semantic-search/)** — Official upstream docs specify ingestion text_embedding, model/dimension mapping and query model settings. Query/default-field/default-index precedence differs. Actual managed version/plugins/auth/region require separate acceptance; no APIs executed.; accessed 2026-12-24.
- **[V8] [Amazon OpenSearch Service vector search](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/vector-search.html)** — Dense fields, distance choices and Bedrock/SageMaker/custom-model integration exist in the documented service scope. Dimension conformity is structural, not a certificate of model-space compatibility or retrieval quality.; accessed 2026-12-24.

> 检索迁移架构/合成预算；非模型benchmark、真实召回、云延迟或客户批准。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
