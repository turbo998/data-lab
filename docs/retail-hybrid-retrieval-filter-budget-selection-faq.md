# 零售智能导购检索选型 FAQ：SKU、权限过滤与候选预算，为什么比“向量库能搜”更重要？

> [English](retail-hybrid-retrieval-filter-budget-selection-faq.en.md) · [H5](enterprise-data-ai-20261222/retail-hybrid-retrieval-filter-budget/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261222/retail-hybrid-retrieval-filter-budget/cards.zh-CN.html)
> 检索架构与合成预算；无真实文档、用户查询、向量索引、embedding/LLM调用、检索评测或云端benchmark。 Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先分结构化与文档问题**：价格/库存/金额走获准业务或Gold SQL；退换货/商品说明走带版本与受众的文档检索，向量相似不能证明经营数字。
- **选A：已有Postgres应用、规模/运维适配**，评估pgvector+全文检索+应用融合；选B：独立索引、分析器/混合排序与生命周期需求，评估托管Search。专用Milvus/Qdrant适合愿意负责独立检索面治理/运维的团队。
- **SKU与语义互补**：关键词/精确字段与dense语义各有职责；BM25、向量距离、融合分和reranker分不能直接当同一概率。[P1][P3–P7]
- **过滤的位置会改变候选，不只是速度**：Azure preFilter/postFilter/strictPostFilter不同，后两者可能少于k，即使库中有匹配文档。[P2]
- **召回不足不代表获准范围内无答案**：候选/过滤/索引水位/语言分词都要排查，不能为填满结果去掉受众、地区或生效版本约束。
- **五云与开源都按实际路径验**：Azure、Databricks、Snowflake、GCP、AWS的托管能力不同；pgvector、Milvus和Qdrant也不因开源就自带统一身份、源权限同步或零运维。

## 🎯 客户与架构师 Q&A

### Q1: 为什么智能导购不能把所有问题都发给向量检索？

“这个SKU当前能卖多少、库存多少”需要明确业务权威/Gold口径和水位；“此地区本版本退货政策是什么”需要文档证据。先按问题类型路由，必要时组合获准SQL结果与受众匹配的文档引用。SKU、型号、条款号适合保留keyword/精确字段，语义检索补同义表达。[P1] 还需测试分析器如何切分连字符、中文、缩写和大小写，不能把任何BM25命中都叫字节级精确SKU；LLM也不能因向量近邻就推断当前价格或库存。

### Q2: pgvector、托管Search、Milvus/Qdrant怎么划分团队边界？

pgvector可把向量与既有Postgres数据/SQL放近，结合Postgres全文检索与应用融合；团队仍负责schema、过滤、索引、备份、容量和检索评测。[P3] 托管Azure/Databricks/Snowflake等适合独立检索生命周期与已有平台治理，但同步/受众/成本和原生功能范围仍需验。[P1][P4][P7] Milvus提供BM25文本处理基础，Qdrant提供多阶段prefetch/fusion等接口；自管部署还要负责可用性、升级、内存/存储、备份、租户范围与客户端。[P5][P6] 不用“开源免费”或“托管自动安全”替代完整工程与许可核验。

### Q3: 过滤前后为什么会出现少于k，甚至没有结果？

Azure preFilter在候选搜索过程中限制范围；postFilter先形成分片候选再筛，strictPostFilter则先选全局未过滤top-k再筛，后者当前Preview，选择性强时可能漏掉原本匹配的文档。[P2] 因而少于k不是全库无答案的证明。Qdrant主查询只处理prefetch提供的候选，分页offset也不会自动扩大prefetch范围。[P6] 候选不足应在获准范围内调优/重试或显式说明不足，不能放松权限/地域/生效日期。先分别测有效过滤、相关性、资源和延迟，不把文档中的某组厂商测试当本项目结论。

### Q4: 同叫hybrid，能把各家的score直接比较吗？

不能。Azure文档用RRF融合词法与向量；pgvector可结合FTS/RRF或cross-encoder；Milvus BM25与dense需按路径组合，Qdrant有自己的fusion/多阶段接口；AWS Serverless该路径使用normalization pipeline。[P1][P3][P5][P6][P9] 当前Databricks Quality Mode Preview还会让合格新索引采用学习排序，已有索引继续RRF，不能说所有Databricks hybrid都永远同一算法。[P4] 原始距离、BM25、融合分与reranker分不是统一校准的正确概率；阈值须按各自检索/模型/语料版本验证，不凭相同数字做排行榜。

### Q5: 五个平台与开源替代怎样做公平PoC？

固定业务问题、获准语料/文档版本、chunk/语言、受众/地区/生效过滤、更新/删除水位、候选/上下文与可接受成本。能控制时固定embedding/重排器；若托管服务不能固定模型，应标为端到端pipeline比较，不声称只比较索引引擎。Azure测试filter mode/API；Databricks测试endpoint/index/Quality Mode；Snowflake测试source query/attributes/refresh；BQ全文现已核对：原生hybrid词法列、base-query/stored/partition过滤与RLS/policy-tag下stored优化限制需分别验，不为性能移除保护；AWS区分Serverless远程模型/collection/pipeline与其他部署。[P1–P4][P7–P9] pgvector按真实安装版本而非照抄上游main；Milvus/Qdrant同样锁客户端/服务端版本。

### Q6: 检索过滤能自动完成权限与政策有效性吗？

元数据过滤表达范围，但不能单独证明调用者身份或源权限同步已正确。由可信服务构造获准scope，每条词法/向量/重排路径和最终发送给模型的上下文都保持该范围；native ACL是否可用按具体源/接口核。保留doc/chunk/revision、适用日期、地区、索引水位与引用。改版、删除、撤回与保存产物需分别验；旧chunk相似度高也不能冒充当前有效政策。无法形成足够获准证据时明确不足/转人工，不静默跨受众扩大搜索或把缺失当“政策不存在”。

### Q7: 怎样算TCO，而不是只比较向量条数或一次query？

合成A应用共库pgvector+FTS/融合=2000+35N，B独立hybrid检索服务=8000+5N，N百万同scope检索/月，在200相交；它不是某品牌报价，也不把所有Milvus/Qdrant/托管服务套成同一费率。固定chunk数量/维度、更新/重嵌入、过滤、候选、重排、HA/保留与同等业务范围；计解析/OCR、embedding、词法/向量索引、同步/删除、计算/内存/副本、重排/LLM、网络、权限和运维。PoC用获准标注问题与拒绝/无答案案例测检索质量、引用正确性、更新/撤权与端到端P95/并发。本轮没有语料、标注集或执行结果，所以不填写Recall/准确率/延迟，缺测不是0。

## 🧭 架构、决策树与时序

结构化业务问数与文档检索分流；可信scope贯穿词法/向量、融合/重排与最终上下文，相关分数不变成业务事实或授权。

```mermaid
flowchart TD
 A[零售导购问题] --> B[识别意图与获准身份/scope]
 B --> C{结构化价格/库存/金额?}
 C -->|是| D[获准业务服务或Gold SQL]
 C -->|政策/说明文档| E[获准版本/地区/受众文档]
 E --> F{既有PG团队且共库适配?}
 F -->|是| G[pgvector+FTS与应用融合]
 F -->|否| H[托管Search或可运维专用向量层]
 G --> I[验候选/过滤/重排/水位/引用]
 H --> I
 I --> J{证据充分且有效?}
 J -->|否| K[明确不足或转人工; 不放松scope]
 J -->|是| L[带引用和边界的获准回答]
 D --> L
```

```mermaid
flowchart LR
 U[Question and authenticated caller] --> P[Trusted intent/scope gateway]
 P --> S[Authorized business/Gold SQL]
 P --> L[Scoped lexical retrieval]
 P --> V[Scoped vector retrieval]
 L --> F[Fusion and reranking under approved scope]
 V --> F
 D[Approved document revisions and index watermark] --> L
 D --> V
 F --> C[Context eligibility and citation checks]
 S --> A[Bounded grounded answer]
 C --> A
 C --> N[Explicit insufficient/unknown evidence]
 A --> B[Separate price stock and order authority]
```

```mermaid
sequenceDiagram
 participant U as Store assistant
 participant G as Trusted gateway
 participant R as Retrieval paths
 participant C as Context verifier
 U->>G: Question with authenticated caller
 G->>G: Resolve intent and approved scope
 G->>R: Lexical/vector requests with required scope
 R->>R: Candidate generation and qualified fusion/reranking
 R-->>C: Candidates with revisions scopes and watermarks
 C->>C: Check current applicability and citation evidence
 alt Insufficient qualified evidence
 C-->>U: Explicit limitation or approved human route
 else Evidence sufficient
 C-->>U: Bounded grounded answer
 end
 Note over G,C: No corpus, index, embeddings, model or permission tests executed here
```

![导购混合检索：业务权威、候选与受众边界](enterprise-data-ai-20261222/retail-hybrid-retrieval-filter-budget/architecture.zh-CN.svg)

**top-k不是全库总数；少结果不是无政策；检索score不是概率、权限或价格；过滤不能因召回不足被移除。**

## 📊 平台与架构选型矩阵

| 检索底座 | 适用画像 | 功能/候选合同 | 工程与治理 | TCO/PoC重点 |
| --- | --- | --- | --- | --- |
| Azure AI Search [P1][P2] | Azure/Fabric/Foundry应用检索层 | 词法+dense/RRF；filter mode与semantic候选分开 | 索引metadata、分析器、源ACL/受众与更新删除 | Search/embedding/rerank/AI/同步；不移植厂商QPS图 |
| Postgres pgvector [P3] | 既有PG应用与可承担DB/检索运维 | exact/ANN+FTS/应用融合，过滤/租户索引分布有影响 | 实际扩展版本、SQL/role策略、备份/容量与评测 | DB资源/索引/重排/更新/值班；开源不等于零工程 |
| Databricks AI Search [P4] | 已有UC/Lakehouse文档与数据产品 | hybrid；全文/评测Beta，Quality Mode Preview分索引 | endpoint/index/sync/过滤/模型与日志版本 | endpoint/sync/embedding/rerank/平台；不把旧RRF套全量 |
| Snowflake Cortex Search [P7] | 已有Snowflake与Cortex应用 | native关键词+向量，attribute与source-query刷新 | source范围、service受众、更新/删除与引用 | warehouse/index/serving/embedding/治理；无实测质量结论 |
| GCP BigQuery [P8] | BQ SQL数据与匹配vector/hybrid路径 | VECTOR_SEARCH/AI.SEARCH、hybrid词法列与base/stored/partition过滤 | 全文已核；RLS/policy-tag下stored优化限制，实际计划/权限待测 | SQL/index/embedding/后续重排；不假设等同独立Search |
| AWS OpenSearch Serverless [P9] | AWS检索与匹配远程模型/collection | hybrid query+normalization pipeline的指定路径 | remote模型、dimension/space、IAM与索引水位 | OCU/模型/索引/网络/治理；不推广所有部署等价 |
| Milvus [P5] | 有独立向量服务工程/运维能力 | 内建BM25文本处理与dense/hybrid另配置 | analyzer/schema/版本/租户scope/HA与备份 | 集群/内存/索引/embedding/重排/值班；托管另报价 |
| Qdrant [P6] | 需payload与多阶段候选接口的团队 | prefetch→主查询，fusion与分页候选须配套 | 服务/客户端版本、scope、索引与结果语义 | 服务/存储/副本/重排/候选/运维；非统一概率分 |

比较可交付的检索pipeline与团队边界，不把不同模型、语料、过滤、候选和score当同条件引擎benchmark。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月；N百万同scope检索，固定语料/chunk/更新、过滤、候选、重排、HA与AI范围。A共库+FTS/融合，B独立hybrid服务，不指定品牌赢家；真实全链路需报价。

`A = 2000 + volume × 35; B = 8000 + volume × 5`

| 百万合格检索请求/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 20 | 2,700 | 8,100 |
| 200 | 9,000 | 9,000 |
| 1,000 | 37,000 | 13,000 |

合成检索实施预算交点: **200** million matched retrieval requests/month. 200百万请求/月只是固定假设预算线交点；不是库容量、Recall/延迟拐点或厂商价格。

无语料/标注集/索引/embedding/模型/权限执行；Recall、引用正确率、P95和真实价格均未测。BQ索引与过滤原文已在网络恢复后核对，不等于查询或权限实测。


## 🛠️ 售前与生产落地 Checklist

- [ ] 结构化事实与文档检索正确路由
- [ ] 固定获准语料/版本/语言/analyzer与scope
- [ ] 按实际服务/API/扩展锁模型、filter与ranker版本
- [ ] 每个分支与最终上下文保持受众/地区/生效约束
- [ ] 候选/分页不足不当全库无答案
- [ ] score不当概率，缺测不补0
- [ ] 更新/删除/撤回、引用与旧产物分别验
- [ ] 同条件质量/拒绝/无答案、P95/并发与完整TCO验收

### 每日能力突破雷达（已核验与未核验分开）

当前Databricks Vector Search入口重定向AI Search，全文/检索质量评测有Beta范围，Quality Mode Preview区分合格新索引学习排序与既有RRF索引。[P4] pgvector v1.0.0 tag与对应README已读，但不代表客户托管扩展已同版本。[P3] Azure strictPostFilter仍标Preview，不能把文档厂商benchmark当本项目测量。[P2] 本轮无模型或检索执行。

### Sources / 来源

- **[P1] [Azure AI Search hybrid retrieval](https://learn.microsoft.com/en-us/azure/search/hybrid-search-overview)** — Current Foundry IQ navigation describes parallel lexical/vector retrieval and RRF; product codes can need lexical precision. Vendor benchmark claims on this page are not adopted or reproduced.; accessed 2026-12-23.
- **[P2] [Azure vector filter modes](https://learn.microsoft.com/en-us/azure/search/vector-search-filters)** — preFilter, per-shard postFilter and global strictPostFilter have distinct candidate/false-negative behavior; strictPostFilter remains Preview. The vendor benchmark section is excluded from our results.; accessed 2026-12-23.
- **[P3] [pgvector pinned v1.0.0 README](https://github.com/pgvector/pgvector/blob/v1.0.0/README.md)** — Pinned README read through GitHub API; upstream tag verified. Exact/approximate retrieval, SQL filtering, tenant-index interaction and combining Postgres full-text search/RRF differ from an already deployed managed extension version.; accessed 2026-12-23.
- **[P4] [Databricks AI Search](https://docs.databricks.com/aws/en/ai-search/ai-search)** — Former Vector Search entry redirects here. Full-text/evaluation have Beta scope; Quality Mode Preview makes eligible new indexes differ from existing RRF indexes. Do not claim every hybrid query always uses the same ranker.; accessed 2026-12-23.
- **[P5] [Milvus full-text search](https://milvus.io/docs/full-text-search.md)** — Analyzer plus built-in BM25 can derive sparse representations from text; dense retrieval/hybrid and deployment/governance remain separately configured. No server, embeddings or benchmark was run.; accessed 2026-12-23.
- **[P6] [Qdrant hybrid and multi-stage queries](https://qdrant.tech/documentation/search/hybrid-queries/)** — Prefetch results feed the main query, supporting fusion and multi-stage ranking. Main-query offset does not expand prefetch limits; application metadata and authorization contracts remain explicit.; accessed 2026-12-23.
- **[P7] [Snowflake Cortex Search](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-search/cortex-search-overview)** — Native vector/keyword retrieval, attribute filters and source-query materialization/refresh form a managed service. Search source scope and final audience require qualification, not inferred permissions.; accessed 2026-12-23.
- **[P8] [BigQuery vector index filters](https://docs.cloud.google.com/bigquery/docs/vector-index)** — Full official page reviewed after transient retrieval failures. Native hybrid lexical columns, base-query stored/partition prefilters and postfilters have explicit contracts. Row policies/policy tags disable stored-column optimization; never remove protection for index performance. No queries were tested.; accessed 2026-12-23.
- **[P9] [OpenSearch Serverless neural and hybrid search](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/serverless-configure-neural-search.html)** — Serverless uses remote models and a normalization search pipeline for its documented hybrid path; collection/model/dimension/space configuration matters. Do not generalize every open-source/managed deployment to this mode.; accessed 2026-12-23.

> 零售混合检索选型与接口合同研究，不是模型benchmark、算法研究、召回率排行或真实客户语料评估。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
