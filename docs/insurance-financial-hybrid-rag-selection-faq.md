# 保险投研混合 RAG 选型 FAQ：指标由 SQL 计算，解释由授权文档引用，二者不能互相代替

> [English](insurance-financial-hybrid-rag-selection-faq.en.md) · [H5](enterprise-data-ai-20261220/insurance-financial-hybrid-rag/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261220/insurance-financial-hybrid-rag/cards.zh-CN.html)
> 合成财报架构与预算案例；不提供投资决策、监管认证或云端检索性能实测。 Verified: 2026-12-20. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Azure / Microsoft 团队**：Fabric 金层指标 + Foundry IQ（Azure AI Search）文档检索，适合已建立 Microsoft 身份/文档治理的客户；按原生 ACL 支持的具体来源/API 验收。[R1][R2]
- **Databricks 团队**：湖仓指标与 AI Search 索引同处数据工程体系；source-table 同步、检索过滤与 endpoint ACL 必须分别验证，不能因为 Unity Catalog 在场就推断文档行级过滤。[R5]
- **Snowflake 团队**：Cortex Analyst/SQL 计算指标，Cortex Search 提供解释片段；Search 的 owner’s rights 要求独立设计服务范围与调用者过滤，不能照搬 SQL 安全假设。[R6]
- **pgvector / 独立向量库**：已有 PostgreSQL 运维且需关系授权 joins 时评估 pgvector；高专用检索需求评估 Qdrant，代价是自建摄取、撤权/删除传播、混合排序与监控。[R4][R9]
- **共同原则**：保费增长、赔付率等数值必须绑定期间/单位/来源表；文档只解释条款与假设。证据冲突或缺失时返回不确定性，不拼造完整答案。

## 🎯 客户与架构师 Q&A

### Q1: 一个好的财报问答到底长什么样？

问题是“本期保费增长是多少，年报如何解释变化”。答案包含来自批准指标表的计算结果、期间和币种；另附来自允许访问的年报页码/段落、版本与原文依据。不能让向量相似度决定金额，也不能让一个 SQL 数字代替政策解释。

### Q2: 为什么不只做 Text-to-SQL 或只做 RAG？

Text-to-SQL 擅长结构化聚合，但不会自然理解 PDF 的会计注释与政策；纯 RAG 可找解释，却可能混淆年份、合并/单体报表和万元/亿元。用问题分类拆成指标/文档两支，在答案组装时按企业、期间、口径和版本对齐；任何一支失败就明确只给可验证部分。

### Q3: Azure AI Search 的混合检索解决什么？

关键词适合报告号、产品代码、期间等精确实体；向量适合同义表达；混合请求并行检索并融合排序。RRF/semantic ranker 的分数不是财务正确率或授权概率。最终评测看检索证据、页码、数值口径与回答一致性，不能照抄厂商相关性宣传。[R1]

### Q4: 权限透传是不是给索引加个 tenant_id 就够了？

不够。Azure 原生 document ACL/RBAC 只覆盖文档支持的来源/API/权限子集；普通 string filter 不认证用户。必须从可信授权系统取身份、在每次查询强制构造过滤，并保证 chunk 保留来源/授权映射。来自文档正文的字段不能冒充 ACL 授权，撤权同步与授权来源正确性是两项独立验收。[R2][R3]

### Q5: Cortex Search 与 SQL 的安全语义为何不能混用？

官方说明 Search 以 owner’s rights 执行；用户获得服务 USAGE 后的可见内容，不自动等于他对源表的 SELECT/RLS。按数据域/允许受众分服务或强制应用范围过滤，验证越权查询和缓存/引用。只有实际调用路径验收成功才允许组合答案，不能用 SQL 那一支的安全结论盖住检索支路。[R6]

### Q6: pgvector 什么时候比独立向量库更省心？

当数据、授权表与运维已在 PostgreSQL，关系 joins 与同事务数据维护能减少组件。不要用“100万向量”作为通用分界；基于实际维度、更新率、过滤选择性、并发与可接受 recall 做 PoC。近似索引会牺牲召回，低延迟不代表高质量；索引和业务 OLTP 资源冲突需隔离。[R4]

### Q7: 索引删除与撤权如何验收？

记录源文件版本、chunk 标识、embedding 模型版本、授权版本和删除事件。删除需覆盖索引、缓存、生成答案引用与日志策略；法律保留/审计要求由负责人决定，不以过期时间自动授权删除。撤权用户不能继续从旧会话或共享缓存读出内容；吞掉查询错误返回旧答案不可接受。

### Q8: 成本与性能应该怎么对齐？

分开计入解析/OCR、embedding 重建、索引存储、检索/rerank、SQL、LLM tokens、网络与人员。固定同报告集合、语言、chunk 策略、权限过滤和问题集；测 P95、检索召回/引用正确性、指标正确性和完整请求费用。下面线性例子是合成问答请求预算，不是数百万向量的厂商价格对照。

## 🧭 架构、决策树与时序

交易与报表数据进入金层指标；年报/政策经来源校验、解析和授权映射进入检索索引。编排在同一身份/期间下组合，不扩大任一支路权限。

```mermaid
flowchart TD
 A[财报指标与解释问答] --> B{主要数据/身份体系?}
 B -->|Microsoft + 文档治理| M[Fabric SQL + Azure AI Search]
 B -->|Unity Catalog 工程| D[Databricks SQL + AI Search]
 B -->|Snowflake| S[SQL/Analyst + Cortex Search]
 B -->|PostgreSQL 可自管| P[关系授权 + pgvector]
 B -->|专用检索需求| V[Qdrant / 独立向量库]
 A --> G[GCP BigQuery / AWS Knowledge Bases 组合]
 M --> T[分别验收 SQL 权限与文档权限]
 D --> T
 S --> T
 P --> T
 V --> T
 G --> T
```

```mermaid
flowchart LR
 F[批准财报结构化数据] --> S[银金层指标与语义]
 S --> Q[只读 SQL/指标查询]
 D[年报 政策 PDF] --> I[解析 chunk 来源/权限映射]
 I --> R[Hybrid retrieval]
 Q --> A[期间 单位 实体 证据对齐]
 R --> A
 A --> H[带页码/版本的研究答案]
 P[身份 授权版本 预算 审计] --> Q
 P --> R
 X[删除与撤权事件] --> I
 X --> C[缓存/引用失效]
 C --> A
```

```mermaid
sequenceDiagram
 participant U as 投研分析师
 participant A as 问题拆解与编排
 participant S as 受治理 SQL
 participant R as 授权文档检索
 U->>A: 企业 期间 指标 + 解释问题
 A->>S: 只读指标查询 + 有效身份
 A->>R: 同期文档问题 + 可信权限范围
 S-->>A: 计算值 单位 口径 水位
 R-->>A: 允许片段 页码 文档版本
 A->>A: 对齐期间/实体 检查冲突
 A-->>U: 可核验答案 或明确证据缺口
 Note over A,R: Search 服务权限与源表权限分别验收；不默认相同
```

![保险投研：结构化指标与非结构化文档双支路](enterprise-data-ai-20261220/insurance-financial-hybrid-rag/architecture.zh-CN.svg)

**授权指标 + 授权文档才可组合；无证据不补造金额，研究答案不执行投资或监管报送。**

## 📊 平台与架构选型矩阵

| 平台/组件 | 适配客户与双路实现 | 质量/权限/延迟验收 | 开发运维成本 | TCO 与迁移 |
| --- | --- | --- | --- | --- |
| Microsoft [R1][R2][R3] | Fabric 指标 + Foundry IQ (Azure AI Search) | 支持来源/API 的 ACL；SQL 与 chunks 分别测；无本研究性能实测 | 托管 hybrid/rerank；仍需文档摄取与版本审计 | Dedicated/Serverless 网络边界不同；解析 embedding 查询 tokens 分项核价 |
| Databricks [R5] | UC 金层 SQL + AI Search source-table 索引 | endpoint ACL、过滤和同步分开测；部分功能 Beta/Preview | 工程与索引同团队；权限/质量评测仍需设计 | 目标索引与模型版本具迁移成本；不宣称免费重建 |
| Snowflake [R6] | SQL/Analyst + Cortex Search | Search owner's rights；USAGE 与源 SELECT 不等价 | 托管 hybrid 与刷新；受众/服务隔离需设计 | warehouse refresh、serving、embedding/storage 单独核价 |
| GCP / AWS [R7][R8] | BigQuery hybrid SQL；Bedrock KB + 受治理指标 | 实际 engine/source/filter 权限与输出引用测试 | 托管能力不同；不是统一 ACL 通道 | 模型/索引/SQL/网络全链路核价；preview 单列 |
| 自建 [R4][R9] | PostgreSQL pgvector / Qdrant + 指标服务 | recall、过滤选择性、撤权与删除；无通用规模阈值 | 负责解析 同步 排序 备份 安全与 on-call | 少组件不等于低 TCO；包括业务库资源隔离与维护工时 |

检索相关度、授权与财务计算是三项不同质量门禁；权限元数据的可信来源、传播新鲜度和查询执行身份也必须拆开。Databricks 官方进一步明确：源表 ABAC 不应用到 AI Search 索引，索引同步所有源行且 serving 不执行该行过滤/列掩码；必须单独设计索引访问范围。[R11]

## 🧪 业务规模、TCO 拐点与七卡报告

合成每月完整问答请求预算。A 假设低固定/高变量，B 高固定/低变量；未将价格绑定任一云厂商。解析/OCR、embedding 更新、SQL、网络、人工与合规审核由项目另填。

`A = 600 + volume × 0.08; B = 2400 + volume × 0.02`

| 完整问答请求/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10,000 | 1,400 | 2,600 |
| 30,000 | 3,000 | 3,000 |
| 90,000 | 7,800 | 4,200 |

假设路径成本交点: **30,000** requests/month. 只反映线性预算，不包含报告更新率、chunk 数量或实际服务 SKU；不会证明检索质量或厂商更便宜。

PoC 目标（非测量）：同企业不同期间、金额单位变化、权限撤销、恶意文档指令、源文档删除与双路冲突；1/10/50 并发下测端到端 P95、引用/指标正确性和完整成本。报告缺失测量为 null。


## 🛠️ 售前与生产落地 Checklist

- [ ] 指标定义、期间、币种、单位与合并范围经财务数据负责人审核
- [ ] SQL 与文档检索分别通过角色/撤权/跨域负向测试
- [ ] 明确 Cortex Search owner’s rights 与应用过滤边界
- [ ] 按具体 Azure source/API 配置原生 ACL，chunk 权限来源可信
- [ ] 保留文档/解析/embedding/语义版本和页码引用
- [ ] 删除/撤权传播覆盖索引 缓存 会话与输出引用
- [ ] 问题集包含冲突与缺证据案例，不用检索分数充当正确率
- [ ] 投资、报送和披露动作另走人审与原业务控制

### 每日能力突破雷达（已核验与未核验分开）

近期已核验：Azure 文档说明 November 2026 更名为 Foundry IQ（Azure AI Search），现有 endpoints/SDKs 不变；原生权限支持有明确 GA/Preview 分界，12-17 文档列出权限来源/解析约束。Databricks 当前 AI Search 页 12-18 更新，hybrid/filter/sync 与 Beta 质量功能分开。[R2][R5][R10] Snowflake owner’s rights、GCP AI index Preview、AWS KB 预处理/检索是本轮有效基线，不宣称 12-20 新发布或实测优势。[R6][R7][R8]

### Sources / 来源

- **[R1] [Azure hybrid search overview](https://learn.microsoft.com/en-us/azure/search/hybrid-search-overview)** — Hybrid query combines full-text/vector retrieval with RRF; exact identifiers may benefit from keyword search; no reproduced relevance benchmark.; accessed 2026-12-20.
- **[R2] [Azure document-level access control](https://learn.microsoft.com/en-us/azure/search/search-document-level-access-overview)** — Updated 2026-12-17; source-specific native ACL/RBAC ingestion GA with API 2026-10-01; Purview labels/OneLake source permissions Preview; authoritative permission provenance is separate from freshness.; accessed 2026-12-20.
- **[R3] [Azure security filter pattern](https://learn.microsoft.com/en-us/azure/search/search-security-trimming-for-azure-search)** — Application-managed string filtering is not authentication; trusted identity/filter construction required on every query.; accessed 2026-12-20.
- **[R4] [pgvector README](https://github.com/pgvector/pgvector)** — Exact/approximate search in PostgreSQL, HNSW/IVFFlat tradeoffs, relational joins; no measured scale threshold from this study.; accessed 2026-12-20.
- **[R5] [Databricks AI Search](https://docs.databricks.com/aws/en/ai-search/ai-search)** — Updated 2026-12-18; current name at legacy Vector Search URL; hybrid, filters, endpoint ACLs, source-table sync; some quality features Beta/Preview.; accessed 2026-12-20.
- **[R6] [Snowflake Cortex Search](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-search/cortex-search-overview)** — Hybrid retrieval; service queries run with owner's rights; USAGE is not original-table caller filtering; target lag and refresh need evaluation.; accessed 2026-12-20.
- **[R7] [BigQuery vector search introduction](https://docs.cloud.google.com/bigquery/docs/vector-search-intro)** — SQL vector/hybrid search; AI indexes Preview; ingestion/embedding and query identities must be reviewed.; accessed 2026-12-20.
- **[R8] [Amazon Bedrock Knowledge Bases](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-how-it-works.html)** — Unstructured preprocessing, embedding/index mapping and runtime retrieval; managed orchestration does not imply universal document ACL passthrough.; accessed 2026-12-20.
- **[R9] [Qdrant multitenancy](https://qdrant.tech/documentation/manage-data/multitenancy/)** — Payload partitioning, user-defined shards and tiered multitenancy; payload isolation design is not a substitute for trusted application authentication.; accessed 2026-12-20.
- **[R10] [Azure search what's new](https://learn.microsoft.com/en-us/azure/search/whats-new)** — November 2026 rename to Foundry IQ (Azure AI Search); endpoints/SDKs unchanged; Dedicated vs GA Serverless network capabilities differ.; accessed 2026-12-20.
- **[R11] [Unity Catalog ABAC requirements and AI Search](https://docs.databricks.com/aws/en/data-governance/unity-catalog/abac/requirements)** — Official limitation: source ABAC does not apply to AI Search indexes; indexes sync all source rows and do not enforce those row filters/column masks during serving.; accessed 2026-12-20.

> 面向保险与金融企业的技术架构学习；不是投资建议、监管认证或生产安全保证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
