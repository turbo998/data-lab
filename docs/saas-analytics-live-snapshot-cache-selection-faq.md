# SaaS经营看板与AI问数缓存选型 FAQ：Live、Snapshot和Query Cache不同，命中率不能代替权限与新鲜度

> [English](saas-analytics-live-snapshot-cache-selection-faq.en.md) · [H5](enterprise-data-ai-20261221/saas-analytics-live-snapshot-cache/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261221/saas-analytics-live-snapshot-cache/cards.zh-CN.html)
> 合成多租户经营分析缓存与成本设计；无真实tenant数据、缓存读写、云查询、权限撤销、artifact创建或分享。 Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric / Power BI**：特定query caching是Premium/Embedded的Import初始落地页能力，遵守user/model安全上下文；不把它套到全部Direct Lake、DirectQuery或AI回答缓存。[C1][C2]
- **Databricks**：12-18新增的Genie One live artifacts为Beta。Live按viewer access查询，snapshot随artifact可见；同一页面可混合两种dataset，不按页面名字猜权限。[C3][C7]
- **Snowflake**：persisted SELECT结果复用仍要求必要table权限、数据/config等条件；SHOW同role等要求不同，条件满足也不承诺一定复用。[C4]
- **BigQuery / Athena**：BQ有security/streaming等缓存排除项，cross-user受edition与权限约束；Athena在max-age内可能返回旧数据，细粒度权限等路径不支持复用。[C5][C6]
- **共同门禁**：应用缓存须绑定tenant/有效身份/授权版本、规范query与业务参数、源水位/语义/model版本及新鲜度合同；已分发snapshot/export另行治理。

## 🎯 客户与架构师 Q&A

### Q1: 多租户经营分析为什么不能只按SQL或自然语言问题当cache key？

相同文字可能对应不同tenant、用户角色、行列权限、币种/时间、指标定义、RAG文档scope与source水位。应用缓存应使用经批准的有效上下文，并在访问时按撤权SLO重新校验/失效；不能因为key相同就发回旧用户结果。模型最终回答还包含prompt/tool/检索证据，原生SQL cache不自动覆盖它。这里不设计跨租户结果共享。

### Q2: Fabric的缓存与身份该如何分层？

Power BI这项query caching仅适用于Premium/Embedded Import初始页面，不覆盖每次visual交互；结果尊重user/model上下文。Model refresh与XMLA/enhanced refresh对query cache的行为不同。Direct Lake另有SSO或fixed identity、OneLake或SQL路径；不把默认SSO泛化为所有部署都以viewer直连所有source，嵌入场景仍要正确的semantic/RLS合同。[C1][C2]

### Q3: Genie One新live artifacts是否让所有分享都自动按viewer权限？

只对其live数据按该viewer允许的metric-view接口运行，不要求每个viewer都能直接SELECT底层表；snapshot数据仍随artifact可读而可见。一个artifact能混合live和snapshot，编辑者要逐dataset核查类型/时间/来源与分享受众。Live在打开/refresh等时运行查询，不是保证每个已打开页面持续实时，也不等于页面不受底层query cache影响。[C3][C7]

### Q4: Snowflake与BigQuery的native cache可以怎样正确引用？

Snowflake SELECT复用要求当前role具有涉及tables的必要权限，SHOW要求与生成role相同，query/data/config等也有条件，符合条件仍不保证命中。BigQuery原文query、源变更、streaming与security路径影响复用；RLS查询不缓存，column policy/masking可能不缓存，Enterprise/Plus cross-user也需执行权限。不要将引擎内部复用规则当成自己的跨用户answer cache授权。[C4][C5]

### Q5: Athena max-age和source最新数据是什么关系？

结果复用限定同workgroup并检查query/catalog/database/output配置、table与S3结果访问等条件。Source数据变化不会在max reuse age前自动检查，因此年轻cache也可能不符合业务最新水位。Lake Formation/row-column filtering等受限路径不支持复用；结果S3对象本身应有写入/读取/retention控制，不将native复用当作外部结果对象再认证。[C6]

### Q6: 命中率怎样影响成本交点而不是伪装成性能测量？

封存model假设A每千views查询单位10、固定1500；B每千views lookup1加未命中查询成本、固定4500，eligible hit share假设0.7，因此B单位=1+10×(1−0.7)=4。两者在500千views/月各6500相交。若权限/流式新鲜度使eligible hit=0，B单位变11，便不存在非负交点。全为合成预算，不是native命中率、价格或延迟。

### Q7: 应该怎样做可批准的PoC？

同tenant/rights/semantic/source水位/数据变化与并发，分cold/warm/native hit/app hit，记录真实query ID、cacheHit、源水位和最终有效身份。测撤权、policy/index/model变化、late data、混合live/snapshot、失效失败及结果对象访问。BQ cacheHit query可免该query费但仍有quota与应用/model等成本；不凭client变快就宣称源实时或权限全通过。[C5]

## 🧭 架构、决策树与时序

OLTP湖仓水位、平台原生query cache与应用回答/页面snapshot分层治理；任何缓存交付仍遵守有效身份、freshness与输出合同。

```mermaid
flowchart TD
 A[SaaS经营看板/AI问数] --> B[身份/tenant/水位/语义合同]
 B --> C{结果路径?}
 C -->|Platform query| N[核验native cache eligibility/权限/freshness]
 C -->|Live artifact| L[逐dataset viewer/metric接口]
 C -->|Snapshot| S[创建时数据/分享受众/retention]
 C -->|App answer cache| K[有效context key/撤权/失效合同]
 N --> G[同源水位/权限/模型/结果PoC]
 L --> G
 S --> G
 K --> G
 G --> O[Owner批准 不按命中率猜安全与实时]
```

```mermaid
flowchart LR
 T[OLTP/events] --> M[Bronze/Silver/Gold watermark]
 U[Tenant viewer/approved app] --> P[Effective identity/purpose]
 P --> G[Query and freshness gate]
 M --> G
 V[Semantic/prompt/index/model revisions] --> G
 G --> N[Native query/result cache]
 G --> C[Scoped app cache]
 N --> L[Live metric result]
 C --> L
 L --> O[Authorized as-of answer]
 L --> S[Explicit snapshot creation]
 S --> R[Independent recipients/retention]
 I[Revocation/invalidation evidence] --> G
```

```mermaid
sequenceDiagram
 participant U as Tenant viewer
 participant G as Context gate
 participant C as Query/cache
 participant S as Sources
 participant O as Output
 U->>G: Identity/purpose/query parameters
 G->>G: Rights epoch/semantic/source freshness
 G->>C: Approved scoped request
 C->>S: Query if eligible cached result unavailable
 S-->>C: Result/source evidence
 C-->>O: Native/app hit state plus as-of scope
 O-->>U: Authorized result or explicit failure
 Note over C,O: Snapshot output has its own audience contract
```

![多租户经营分析：身份、水位与三种结果状态](enterprise-data-ai-20261221/saas-analytics-live-snapshot-cache/architecture.zh-CN.svg)

**缓存命中、页面live标签与更快响应都不证明同一权限、最新源数据或实时业务结果；snapshot是独立受控数据资产。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用客户 | Cache/identity边界 | 工程运维责任 | TCO/验收 |
| --- | --- | --- | --- | --- |
| Fabric/Power BI [C1][C2] | BI嵌入经营分析 | 特定Import初始页cache；SSO/fixed分开 | Model refresh/semanticRLS/source映射 | Capacity/query/refresh/验证 |
| Databricks [C3][C7] | Genie可视化经营问数 | Live Beta per-viewer与snapshot sharing不同 | 逐dataset类型/metric接口/refresh/受众 | Warehouse/metrics/snapshot/治理 |
| Snowflake [C4] | 重复仓内分析 | SELECT privileges/SHOW role/data/config条件 | 真实hit证据与app回答缓存独立 | Query/warehouse/应用cache/失效 |
| BigQuery [C5] | 相同SQL反复分析 | RLS/streaming等排除；cross-user限scope | Query ID/cacheHit/edition/安全与quota | Miss query/应用/LLM/保留 |
| AWS Athena [C6] | 可接受限定age的S3分析 | Workgroup/output/source-age与FGAC限制 | 水位/结果对象/访问/失效/rollback | 扫描/lookup/结果存储/治理 |

不比较未测cache latency或vendor命中率；以同一tenant/rights/freshness与支持路径比较。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A逐view查询与B合格cache路径：query单位10、lookup单位1、eligible hit假设0.7，B单位4；volume为千views/月。Hit=0时改B单位11，不能继续沿用500交点。不是报价或实测命中率。

`A = 1500 + volume × 10; B = 4500 + volume × 4`

| 千views/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 2,500 | 4,900 |
| 500 | 6,500 | 6,500 |
| 2,000 | 21,500 | 12,500 |

合成eligible-cache预算交点: **500** thousand views/month. 只适用于封存的0.7合格命中假设；权限或新鲜度不允许复用时重新算，不承诺性能/收益。

同tenant/有效身份/semantic/source水位；分cold/warm/native/app hit，测policy变更/撤权/late data/snapshot分享与失效失败，保留query和输出证据。


## 🛠️ 售前与生产落地 Checklist

- [ ] 区分native query cache、app回答cache与snapshot
- [ ] Context含tenant/identity/rights/params/version/watermark
- [ ] 按具体支持路径核验，不套用全平台缓存承诺
- [ ] 逐dataset核对Genie live/snapshot与受众
- [ ] 权限撤销与freshness合同控制复用和失效
- [ ] 源更新/流式/FGAC排除项进入成本假设
- [ ] 结果对象读写/保留/导出独立治理
- [ ] 真实hit/query/watermark/成本证据不由延迟猜测

### 每日能力突破雷达（已核验与未核验分开）

近期突破：Genie One12-18新增live artifacts Beta，每次打开以viewer access查local metric view；snapshot的权限/新鲜度语义仍不同。各原生cache的security与source-change限制影响能否真正获得命中收益；不声称本日新launch、已启用或云cache实测。[C3][C5][C6][C7]

### Sources / 来源

- **[C1] [Power BI query caching](https://learn.microsoft.com/en-us/power-bi/connect-data/power-bi-query-caching)** — Specific Premium/Embedded Import feature: initial landing page, user/model context, refresh-path differences; not a claim about all Fabric caches.; accessed 2026-12-22.
- **[C2] [Direct Lake security integration](https://learn.microsoft.com/en-us/fabric/fundamentals/direct-lake-security-integration)** — SSO versus fixed identity, OneLake versus SQL endpoint and semantic-layer permissions are distinct.; accessed 2026-12-22.
- **[C3] [Genie One snapshot and live artifacts](https://learn.microsoft.com/en-us/azure/databricks/genie-one/artifacts)** — Beta/admin opt-in. One artifact can mix live/snapshot datasets; viewer access for live queries differs from snapshot sharing.; accessed 2026-12-22.
- **[C4] [Snowflake persisted query results](https://docs.snowflake.com/en/user-guide/querying-persisted-results)** — SELECT privileges versus SHOW role matching, unchanged data/config/query requirements, non-guaranteed reuse; not a universal app-response cache.; accessed 2026-12-22.
- **[C5] [BigQuery cached query results](https://docs.cloud.google.com/bigquery/docs/cached-results)** — Exact text, data/security exclusions, edition-scoped cross-user reuse and cacheHit billing/quota boundaries.; accessed 2026-12-22.
- **[C6] [Athena query result reuse](https://docs.aws.amazon.com/athena/latest/ug/reusing-query-results.html)** — Workgroup/table/output-access matching, age-based freshness, source changes not checked before max age and unsupported fine-grained-policy paths.; accessed 2026-12-22.
- **[C7] [Databricks December releases](https://learn.microsoft.com/en-us/azure/databricks/release-notes/product/2026/december)** — Dec18 live Genie One artifacts Beta; live per-viewer data doesn't convert embedded snapshot data into live datasets.; accessed 2026-12-22.

> 企业SaaS只读分析缓存架构；合成hit与预算，不创建/分享artifact，不读写真实cache、查云数据或执行撤权测试。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
