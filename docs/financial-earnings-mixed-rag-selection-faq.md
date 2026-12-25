# 金融投研混合 RAG 选型 FAQ：财报指标用 SQL，管理层解释用检索，两个分支必须对齐披露版本

> [English](financial-earnings-mixed-rag-selection-faq.en.md) · [H5](enterprise-data-ai-20261225/financial-earnings-mixed-rag/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261225/financial-earnings-mixed-rag/cards.zh-CN.html)
> 金融投研企业参考设计；公开平台合同与合成集成预算，非投资建议、财务审计、真实模型评测或交易批准。 Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **财报数字来自受治理结构化指标，不从相似文本直接算总额**：固定公司、报告期、币种/单位、GAAP/非GAAP和披露版本；文档RAG解释原因并给页码引用。
- **Fabric/Power BI主栈选双分支组合**：Data Agent读指标，Foundry IQ/Azure AI Search做文档检索；Data Agent本身不直接读PDF。[F1][F2]
- **Databricks主栈评估Genie Agent mode**：可组合Unity Catalog表与获准managed-volume文件，但READ VOLUME、全volume范围、地区和跨Geo各自核验。[F5]
- **Snowflake主栈评估Cortex Agents而不只Analyst**：Analyst负责指标，Search负责文档。Search使用owner's rights，不能从Agent角色或table RLS推定文档已按读者过滤。[F6][F7]
- **Google/AWS客户保留本云数据路径再收敛集成**：BigQuery表/检索与Bedrock结构化/文档KB分别有执行、权限和地区合同；必须明示双分支版本与结果范围。[F8–F11]

## 🎯 客户与架构师 Q&A

### Q1: 投研问“Q3收入为什么下降”，答案应先输出什么？

先显示公司键、Q3的具体期间、收入指标定义、币种/单位、已发布还是重述版本、结构化数据版本和文档发布日期。数字从获准指标查询产生，解释只引用对应披露版本的段落。没有对齐披露版本时返回明确缺口，而不是拿旧财报解释新数字。不能因文字有“revenue”就替代经过审核的净收入/分部收入定义。

### Q2: Fabric方案为什么必须区分Data Agent和文档检索？

Fabric Data Agent只读受治理表/语义模型，当前不直接支持PDF等非结构化资源。[F1] 将财报文档解析成有公司/期间/页码/披露版本和权限元数据的块，走Foundry IQ/Azure AI Search独立检索。Simple单次hybrid检索适合直接事实查询；复杂多问才评估agentic query planning，其延迟和费用额外增加。[F2] 保留两条结果合同，在组合前核指标与引用版本；知识库名称不会自动完成财务对账。

### Q3: 权限透传是不是给应用一个Search Reader或平台服务角色就够？

不够。Search的Authorization授权调用操作，x-ms-query-source-authorization用于受支持的delegated-user文档权限，两者不是同一身份。[F3] copied ACL更新、role传播和缓存各有时效，索引成功不证明撤权完成。OneLake permission preservation是preview，使用源location metadata，而且shortcut-derived content当前被排除，不能套用普通shortcut可读结论。[F4] 角色或授权错误时明确失败，不能转成不带用户身份/高权限/未过滤搜索。

### Q4: Genie和Cortex原生集成能省掉哪些工作，不能省掉什么？

Genie Agent mode可同时分析表与volume文件，使用询问者READ VOLUME；attach整个managed volume，不能只选volume子目录，地区/文件限制和跨Geo前提必须评审。[F5] Cortex Agents可组合Analyst和Search并保留thread，但每tool执行上下文分别决定数据访问。[F6] Cortex Search采用owner's rights，服务USAGE可暴露创建者读取并索引的内容，不能把caller在源表的RLS当自动搜索过滤。[F7] 原生编排减少适配代码，不免除公司/期间/单位/版本、索引范围与答案审核。

### Q5: BigQuery、Bedrock和跨云自建怎样建立可迁移的答案合同？

固定结构化分支输出metric_id/company/period/currency/unit/disclosure_id与数据版本；文档分支输出同一业务范围、page/span/document_version和获准检索证据。BigQuery的向量/混合检索与RLS要按具体功能验证，embedding远程执行和模型生命周期另核。[F8][F9] Bedrock GenerateQuery/structured KB与文档KB不是天然同一快照；推理、parser、reranker地区支持也不同。[F10][F11] 跨云适配的是这些业务合同，不要假装一个SQL/KB接口能通用；迁移同时包含重解析、重embedding、权限与引用回归。

### Q6: 怎样测收益与TCO，为什么不能只按token或向量量决定？

用同一财报集合和获准读者测试准确金额/单位、报告期、原始与重述、公司同名、缺数字、表格脚注、段落引用、撤权及无结果；记录数值与叙述错误，不能只看citation存在。另测解析/索引更新和完整答案P95。成本含文档解析、embedding/index、SQL/语义查询、检索/rerank、规划/生成、身份审计和支持。A=3000+12N/B=9000+4N仅合成原生集成与共享跨云适配维护，N为需维护的公司-期间包，750是教学交点，不是最优RAG规模或云节省。

## 🧭 架构、决策树与时序

财报指标入金层和语义模型，文件走解析/块/检索索引；两个分支在公司、期间、币种/单位与披露版本对齐后组合答案。有效权限、数据/文档版本和审计独立于模型提示词。

```mermaid
flowchart TD
 A[财报指标与原因问答] --> B{只要确定结构化数字?}
 B -->|是| S[受治理指标/SQL或语义查询]
 B -->|否| D[同时建立文档检索分支]
 D --> C{主要数据平台?}
 C -->|Fabric| F[Data Agent + 独立Foundry IQ/Search]
 C -->|Databricks| G[Genie Agent mode + managed volumes]
 C -->|Snowflake| N[Cortex Agents Analyst + Search]
 C -->|Google/AWS或跨云| X[本云查询/检索 + 明确适配]
 S --> V[核公司期间单位披露版本与权限]
 F --> V
 G --> V
 N --> V
 X --> V
 V --> P{数字与引用业务范围一致?}
 P -->|未知或冲突| H[澄清/HOLD; 不补数字]
 P -->|是| R[受审研究答案; 不授权金融行动]
```

```mermaid
flowchart LR
 T[Approved structured financial metrics] --> G[Gold and semantic view]
 G --> Q[Read-only metric query]
 D[Authorized filing documents] --> P[Parse chunks page release metadata]
 P --> I[Permission-aware retrieval index]
 I --> R[Document evidence]
 Q --> V[Company period currency unit disclosure alignment]
 R --> V
 V --> A[Reviewed financial research answer]
 C[Effective identity native policies and source versions] -.-> Q
 C -.-> I
 E[Evaluation audit and budgets] -.-> V
```

```mermaid
sequenceDiagram
 participant U as Analyst
 participant A as Trusted application
 participant S as Metric service
 participant R as Document retrieval
 U->>A: Revenue and reasons for an explicit filing period
 A->>A: Resolve company metric units release and effective identity
 par Independent approved branches
 A->>S: Read-only metric query
 S-->>A: Value and scope/data version
 and
 A->>R: Permission-preserving filing retrieval
 R-->>A: Passages pages disclosure/document versions
 end
 A->>A: Check scope/version alignment and missing evidence
 A-->>U: Reviewed value/explanation or explicit uncertainty
 Note over A,R: Neither SQL success nor a citation grants financial action
```

![金融投研：指标查询与文档 RAG 双分支](enterprise-data-ai-20261225/financial-earnings-mixed-rag/architecture.zh-CN.svg)

**公司、期间、指标定义、币种/单位、披露版本与有效权限缺一不可；RAG引用、SQL成功和thread连续不自动证明答案一致或金融正确。**

## 📊 平台与架构选型矩阵

| 平台 | 适用客户 | 结构化/文档分工 | 权限与地区边界 | 性能/质量验收 | 完整成本责任 |
| --- | --- | --- | --- | --- | --- |
| Fabric + Foundry IQ [F1–F4] | Power BI/OneLake主栈 | Data Agent指标+独立Search检索 | caller与delegated文档身份分开；OneLake preview/shortcut限制 | 数值/引用版本/撤权/完整P95；未实测 | 容量/SQL+解析/索引+检索/规划/生成+支持 |
| Databricks [F5] | Unity Catalog表与managed volumes | Genie Agent mode组合表与文件 | READ VOLUME/whole-volume范围；cloud/Geo另核 | 模式/语言/页码/更新/权限和完整P95 | SQL/解析索引/模型/存储/支持 |
| Snowflake [F6][F7] | 指标/文档主要在Snowflake | Analyst+Search由Cortex Agents编排 | Search owner's rights；各tool上下文独立 | 精确数字/文档范围/版本/引用/权限 | warehouse/Analyst/Search/生成/支持 |
| Google BigQuery [F8][F9] | Google主栈与SQL分析团队 | 指标表+vector/hybrid文档块+编排 | RLS/feature edition/remote embedding另核 | SQL/检索/索引覆盖/模型迁移/整链P95 | scan或slots+解析/embedding/index/生成/支持 |
| AWS Lakehouse/Bedrock [F10][F11] | AWS主栈数据和应用团队 | 结构化store/GenerateQuery与文档KB分开 | 模型/parser/reranker/跨Region各自核 | scope/引用/地区/撤权与完整答案P95 | 源查询/KB/vector/模型/解析/网络/支持 |

原生集成不等于所有tool都继承同一权限；Search owner-rights与caller查询尤其要分开。没有跨平台金融准确率、检索性能或TCO排名。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：N需维护的公司-期间数据/文档包。A单平台原生集成维护=3000+12N；B共享跨云适配维护=9000+4N。未含全量云/模型账单；仅教学工程预算。

`A = 3000 + volume × 12; B = 9000 + volume × 4`

| 公司-期间包N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 4,200 | 9,400 |
| 750 | 12,000 | 12,000 |
| 2,000 | 27,000 | 17,000 |

合成维护预算交点: **750** company-period packages. 750仅是当前假设交点；不是向量数量/财报规模上限或迁移建议。

未运行真实财报、金融模型、SQL、Search或Agent；本轮为架构与合成成本研究，不得据此声称金融问答准确率、审计通过或投资收益。


## 🛠️ 售前与生产落地 Checklist

- [ ] 明确公司主键、指标/GAAP、期间、币种/单位
- [ ] 区分原始披露、重述和内部发布版本
- [ ] 结构化金额与文档叙述分支分别准备
- [ ] 每引用绑定文档页码/块/版本及范围
- [ ] 按各tool核有效caller与文档读取身份
- [ ] 验证Search owner-rights/索引范围与拒绝用户
- [ ] GA/preview、地区、parser/reranker支持分别核
- [ ] 模拟源刷新/撤权/删除后核父文档与chunks
- [ ] 逐问题检查数值、脚注、引用、版本和缺失
- [ ] 补齐解析/索引/查询/检索/模型/运维/迁移报价

### 每日能力突破雷达（已核验与未核验分开）

本次未核到12月25/26日新发布。现行公开合同明确Foundry IQ agentic retrieval在2026-10-01 REST提供GA规划/合成，而OneLake权限保留仍为2026-11-01-preview且排除shortcuts。[F2][F4] 最近已核Databricks AI Functions异步API于12月22日GA，pipeline任务仍Beta；批处理能力不能当财报正确性证明。[F12] 只记录已核合同/日期，不冒称今日能力实测。

### Sources / 来源

- **[F1] [Fabric data agent concepts](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Official full page fetched this shift: governed read-only SQL/DAX/KQL, current-user source permissions, no direct PDF/DOCX/TXT support; language limitations remain.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F2] [Foundry IQ agentic retrieval overview](https://learn.microsoft.com/en-us/azure/search/agentic-retrieval-overview)** — Official page fetched: index/knowledge-source/knowledge-base roles; GA 2026-10-01 versus preview-only capabilities; planning adds latency and model charges separate from retrieval/reranking.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F3] [Search query-time ACL and RBAC enforcement](https://learn.microsoft.com/en-us/azure/search/search-query-access-control-rbac-enforcement)** — Official page fetched: Search caller and delegated document-permission user are different; copied ACL freshness and source-specific contracts; no unfiltered/elevated fallback on authorization errors.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F4] [OneLake permission preservation](https://learn.microsoft.com/en-us/azure/search/search-indexer-onelake-permissions)** — Official page fetched: Public Preview, source-location metadata, current-user token, shortcut-derived content excluded and no fixed end-to-end revocation interval.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F5] [Genie Agent volume analysis](https://docs.databricks.com/aws/en/genie-agents/volumes)** — Official page fetched: Agent mode combines files and tables, READ VOLUME per asking user, whole managed volumes attached; file/region/entitlement and cross-Geo requirements differ.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F6] [Cortex Agents](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents)** — Official page fetched: Analyst semantic views plus Search tools and tool-specific execution contexts; citations and answers are not guaranteed accurate.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F7] [Cortex Search overview](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-search/cortex-search-overview)** — Official page fetched: managed hybrid retrieval; queries use owner's rights. Service USAGE is not proof that underlying source rows obey the caller's table permissions.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F8] [BigQuery vector search overview](https://cloud.google.com/bigquery/docs/vector-search-intro)** — Official page fetched: structured tables/vector or hybrid search, AI indexes preview; remote embedding execution and index/cost/lifecycle boundaries. Same dimensions do not imply compatible embedding spaces.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F9] [BigQuery row-level security](https://cloud.google.com/bigquery/docs/row-level-security-intro)** — Official page fetched: row access policies coexist with other controls subject to edition/feature boundaries; not proof of native RLS propagation to every search or agent path.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F10] [Bedrock knowledge bases and structured stores](https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base-build-structured.html)** — Official page fetched: structured-store natural-language SQL with GenerateQuery and separate retrieve/generate paths. A structured KB is not automatically one merged document/SQL snapshot.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F11] [Bedrock knowledge base model/region support](https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base-supported.html)** — Official page fetched: parsing/reranking/structured-store support differs; cross-region inference can share data across regions. No financial accuracy or latency measured.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F12] [December 2026 Databricks releases](https://learn.microsoft.com/en-us/azure/databricks/release-notes/product/2026/december)** — Official dated page fetched this shift: AI Functions Asynchronous API GA December22; pipeline AI task Beta is a distinct path. No verified December25/26 launch asserted.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> 金融研究参考架构，须由数据/投研/应用/身份负责人审核；所有合成预算与公开事实分开，不构成投资或过账批准。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
