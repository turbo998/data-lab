# 零售实时推荐选型 FAQ：召回、排序与可购买资格分层，推荐结果不是库存或价格承诺

> [English](retail-retrieval-ranking-eligibility-selection-faq.en.md) · [H5](enterprise-data-ai-20261220/retail-retrieval-ranking-eligibility/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261220/retail-retrieval-ranking-eligibility/cards.zh-CN.html)
> 合成电商推荐架构与预算；未上传真实用户事件、训练推荐模型或测量转化增益。 Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Microsoft**：Fabric 金层商品/指标 + Azure AI Search hybrid candidates + 独立 ranking/eligibility 服务；已有 Microsoft 数据团队时入围，但向量检索不是完整个性化推荐。[S1][S2][S3]
- **Databricks**：UC/Lakeflow + AI Search + online features/model serving 适合工程/ML 团队；索引、特征同步、模型和业务资格是四层，源 ABAC 不自动保护索引。[S4][S5][S12]
- **Snowflake**：Cortex Search 提供受控候选，另接排序/业务资格；owner’s rights、ATTRIBUTES filter 与多索引查询范围必须明确，不把检索服务当订单服务。[S6]
- **GCP / AWS**：AI Commerce Search 或 Personalize 提供专用商业推荐路径；前者要求 enrichment 且禁止缓存/串用户个性化结果，后者需验证 filter参数及无score filler。[S7][S8][S9][S10][S11]
- **共同门禁**：最终库存、价格、促销资格和订单预留从原交易服务核验；没有候选不扩大权限或编造 score，cold-start 与 popular fallback 要显式标注。

## 🎯 客户与架构师 Q&A

### Q1: 为什么不能一个向量数据库包办推荐？

向量召回找相似候选，排序预测相对相关性，资格服务检查当前可售、地域、价格与促销规则。三者数据新鲜度和失败策略不同。湖仓负责历史与语义，在线服务负责请求上下文，原交易库负责下单一致性；不是有embedding就有完整推荐闭环。

### Q2: 怎么避免推荐已售罄或错误价格商品？

候选返回后以稳定 SKU/variant 键进入 enrichment/eligibility 服务，查询当前商品、价格、库存与资格；展示明确有效期/来源。下单时再次用 OLTP 原子预留并重验价格。源 catalog 或索引的更新成功不代表当前门店/用户可买，也不允许模型修改订单金额。

### Q3: Azure preFilter 与 postFilter 对业务有什么影响？

前置过滤在候选搜索期间限制范围，有利于选择性高的合法候选但可能增加成本/延迟；后置过滤可能导致候选不足。先确定用户/地区/商品资格中的硬约束，再测 recall、候选覆盖和 P95，不把少结果当无库存，也不扩大过滤范围填满 top-k。[S2]

### Q4: AWS filter 参数漏传可以当成功吗？

不能仅看 API 成功。官方规定 INCLUDE 条件参数要完整，EXCLUDE 的 filter-values 如果省略，相应部分不应用。应用必须验证自己依赖的所有资格参数。Personalize 可用 popular items 补足过滤后的数量，某些 filler 没 relevance score；缺分数保持未知，不填零/满分，也不当购买概率。[S10][S11]

### Q5: GCP 推荐结果能缓存给同组用户吗？

该产品文档明确不得缓存 end-user personalized results，也不得给另一个用户。Search 是 ranking service，必须经过 enrichment，不能把 response 直接当 catalog 数据绑定UI。Catalog primary/variant/国家货币要对齐；推荐不使用多 catalog branches。公开 PoC 只用合成数据，真实用户/处理用途和subprocessor条款先审查。[S7][S8][S9]

### Q6: 企业价格/区域访问如何保护？

公有商品与受限B2B价格/合同列分开处理；查询主体与索引/embedding endpoint 权限都要正确。UC 源 ABAC 不继承到 AI Search index；Cortex Search 以owner权限服务。用最小化字段、可信查询范围与独立资格服务，测试当前用户不可见的价格、结果、缓存和解释。[S4][S6][S12]

### Q7: 怎么评价推荐效果而不是只看点击？

分别测候选覆盖/相关性、有效可售率、ranking质量、端到端延迟、cold-start与错误回退。在线实验看合法同意人群下的业务结果和退货/投诉等guardrail，不能把离线排序分数或描述性转化当因果收入增益。保留同一指标与catalog/model版本。

### Q8: 什么时候选专用服务，什么时候自建？

专用服务可减少推荐pipeline工作，但有catalog、filter、数据用途和运行条款约束。已有ML团队、复杂企业资格/解释需求时，自建可更精确控制召回/排序/资格，但负责训练/同步/运维与评测。先用同catalog、同合法事件、同规则和负载PoC，不按“十亿向量”或起步价格定赢家。

## 🧭 架构、决策树与时序

交易商品/库存与历史交互进入金层与索引；在线请求依次召回、排序、enrichment/资格，最终下单仍在原OLTP。身份/用途/实验版本横贯全链路。

```mermaid
flowchart TD
 A[零售实时推荐] --> B{已有平台与ML团队?}
 B -->|Microsoft数据栈| M[Fabric + Azure Search + 排序/资格]
 B -->|UC/ML工程| D[AI Search + online features + 模型]
 B -->|Snowflake| S[Cortex候选 + 排序/资格]
 B -->|专用托管| G[GCP Commerce / AWS Personalize]
 A --> H[先定义SKU 资格 用途 cold-start]
 M --> T[分层质量 延迟 成本与交易重验]
 D --> T
 S --> T
 G --> T
```

```mermaid
flowchart LR
 O[商品/库存 OLTP] --> L[湖仓金层与Catalog]
 E[合成/合法交互] --> F[特征历史与online同步]
 L --> C[候选索引/检索]
 U[已认证请求与用途] --> C
 C --> R[排序 模型/特征版本]
 F --> R
 R --> V[Enrichment 当前资格/价格/库存]
 O --> V
 V --> A[可解释展示]
 A --> T[下单重验与原子预留]
 T --> O
 P[身份 最小字段 实验/保留政策] --> C
 P --> R
```

```mermaid
sequenceDiagram
 participant U as 用户请求
 participant C as 候选检索
 participant R as 排序
 participant V as 资格服务
 participant O as OLTP
 U->>C: 合法查询/当前上下文
 C-->>R: 允许候选与score/未知
 R->>V: 排序候选 + catalog/model版本
 V->>O: 当前SKU价格/库存/资格
 O-->>V: 允许的商品信息
 V-->>U: 展示与有效期/回退标记
 U->>O: 下单并再次原子重验
 Note over C,O: 检索/排序成功不等于购买资格或事务承诺
```

![零售推荐：召回、排序、资格与订单事务分离](enterprise-data-ai-20261220/retail-retrieval-ranking-eligibility/architecture.zh-CN.svg)

**推荐不是库存/价格承诺；缺候选或缺score不放宽权限，不串用户个性化结果。**

## 📊 平台与架构选型矩阵

| 平台/组件 | 适配路径 | 质量/权限/时效验收 | 开发运维成本 | TCO 与迁移 |
| --- | --- | --- | --- | --- |
| Microsoft [S1][S2][S3] | Fabric/Gold + Search候选 + 自有排序/资格 | 过滤候选覆盖/price权限/上下文；无本研究性能实测 | 数据/BI复用；排序与资格自己负责 | Index/embedding/features/model/OLTP/运维；不以Search费代总TCO |
| Databricks [S4][S5][S12] | UC + AI Search + online features/model | Index不继承ABAC；feature同步与embedding权限 | 工程/ML一体；在线/索引/规则运维 | Pipeline/index/store/model/网络/评测；元数据和特征迁移独立 |
| Snowflake [S6] | Cortex Search候选 + 排序/资格服务 | Owner’s rights、ATTRIBUTES/filter、多index范围 | 托管候选；private价格与业务服务另设 | Refresh/serving/model/资格查询/支持完整核价 |
| GCP [S7][S8][S9] | AI Commerce Search + enrichment | 禁止personalized缓存/串用户；catalog/variant/用途 | 专用商业模型；规则/实验/数据质量仍管理 | 请求/事件/模型/业务服务；条款与subprocessor先审查 |
| AWS [S10][S11] | Personalize recommender/campaign + 资格 | Filter完整性、unscored filler、score非购买概率 | Managed推荐；业务规则和事件同步自己负责 | Training/inference/events/资格/运维；不直接比较向量库单价 |

召回、个性化排序、资格与购买事务不是同一层。专用服务的product rules与通用vector search不同；不把所有分数当同一概率。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A/B推荐实施路径，volume为千次有效请求/月。不是平台报价；catalog/embedding更新、特征同步、模型/推理、资格查询、实验与人工运维需另计。

`A = 1400 + volume × 6; B = 3200 + volume × 3`

| 千次有效推荐/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 2,000 | 3,500 |
| 600 | 5,000 | 5,000 |
| 1,800 | 12,200 | 8,600 |

合成实施路径成本交点: **600** thousand recommendation requests/month. 只用于预算，不证明推荐质量或转化收益；候选/资格失败与真实业务效果独立验收。

PoC目标（非测量）：SKU/variant错配、cold-start、库存变化、过滤漏参、候选不足、缺score、price权限和跨用户；同合法样本与负载测可售率、质量、P95与完整成本。


## 🛠️ 售前与生产落地 Checklist

- [ ] 明确召回/排序/资格/OLTP四层职责
- [ ] 稳定SKU/variant键与catalog/feature/model版本
- [ ] 缺score/候选不足与cold-start显式回退
- [ ] 验证AWS依赖filter参数与filler行为
- [ ] GCP不缓存/串用户personalized结果，使用enrichment
- [ ] 验证index/价格/合同权限不默认继承源policy
- [ ] 用合法同意人群进行分层/在线实验与guardrails
- [ ] 最终下单重验价格/资格并原子预留，TCO计全链路

### 每日能力突破雷达（已核验与未核验分开）

近期已核验：Databricks 12-18 query页明确AI Search原Vector Search名称、query类型与embedding权限；GCP当前Commerce文档把ranking与catalog/enrichment分开并禁止personalized缓存；AWS说明EXCLUDE漏参不应用与unscored popular filler。[S4][S7][S8][S10][S11] Azure filter模式有明确recall/成本取舍，未核验本日新发布或复现实测转化，不做热度/延迟榜。[S2]

### Sources / 来源

- **[S1] [Azure hybrid retrieval](https://learn.microsoft.com/en-us/azure/search/hybrid-search-overview)** — Keyword/vector parallel retrieval and RRF; similarity/ranking scores are not purchase probabilities.; accessed 2026-12-21.
- **[S2] [Azure vector filters](https://learn.microsoft.com/en-us/azure/search/vector-search-filters)** — Prefilter versus postfilter recall/latency tradeoffs; strict postfilter Preview; filtered top-k is not complete product availability.; accessed 2026-12-21.
- **[S3] [Azure RAG design/evaluation](https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/rag/rag-solution-design-and-evaluation-guide)** — Dec 8 docs: separately evaluate ingestion, retrieval and generation; domain/test queries before implementation.; accessed 2026-12-21.
- **[S4] [Databricks AI Search querying](https://docs.databricks.com/aws/en/ai-search/query-ai-search)** — Dec 18 docs; formerly Vector Search; ANN/hybrid/filter/rerank and distinct query identity/embedding permissions; some features Beta/Preview.; accessed 2026-12-21.
- **[S5] [Databricks online features](https://docs.databricks.com/aws/en/machine-learning/feature-store/online-workflows)** — Feature/model serving versus direct Lakebase access; personalization features require explicit sync and supported paths.; accessed 2026-12-21.
- **[S6] [Snowflake Cortex Search querying](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-search/query-cortex-search-service)** — ATTRIBUTES filters, multi-index query scope and owner's-rights behavior; service usage not source-row access equality.; accessed 2026-12-21.
- **[S7] [Google AI Commerce Search overview](https://docs.cloud.google.com/gemini-enterprise-cx/ai-commerce-search/overview)** — Catalog/user-event quality; never cache personalized results or return them to another user; data handling/subprocessor review required.; accessed 2026-12-21.
- **[S8] [Google commerce serving controls](https://docs.cloud.google.com/gemini-enterprise-cx/ai-commerce-search/serving-control-rules)** — Ranking service, not catalog database; use enrichment layer rather than directly binding response to UI; justified controls and exact-match limits.; accessed 2026-12-21.
- **[S9] [Google commerce catalog](https://docs.cloud.google.com/gemini-enterprise-cx/ai-commerce-search/catalog)** — Primary/variant identity and catalog freshness; recommendations should not use multiple catalog branches.; accessed 2026-12-21.
- **[S10] [Amazon Personalize recommendations](https://docs.aws.amazon.com/personalize/latest/dg/recommendations.html)** — Custom recommendation scores relative within catalog; filtered filler popular items can lack relevance scores.; accessed 2026-12-21.
- **[S11] [Amazon Personalize filters](https://docs.aws.amazon.com/personalize/latest/dg/filter-real-time.html)** — INCLUDE parameters required; omitted EXCLUDE filter-values mean that expression portion is not applied.; accessed 2026-12-21.
- **[S12] [UC ABAC and AI Search indexes](https://docs.databricks.com/aws/en/data-governance/unity-catalog/abac/requirements)** — Source-table ABAC is not inherited by AI Search indexes; query scope and minimized columns must be independently designed.; accessed 2026-12-21.

> 电商技术架构学习；真实用户事件未上传，推荐/转化/延迟未实测，业务规则与隐私/条款需项目审核。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
