# SaaS 多租户嵌入式分析选型 FAQ：租户路由、数据身份和容量隔离是三件不同的事

> [English](saas-embedded-tenant-analytics-selection-faq.en.md) · [H5](enterprise-data-ai-20261225/saas-embedded-tenant-analytics/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261225/saas-embedded-tenant-analytics/cards.zh-CN.html)
> 企业SaaS参考架构与合成维护预算；不签发真实token、不部署RLS、不测试原生隔离或云性能，不构成租户安全认证。 Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **已有Power BI报表，先评估App owns data嵌入**：应用后端可信映射用户→客户→workspace/model/effective identity；RLS、OLS与客户workspace隔离分别设计。[S1–S3]
- **共享小租户、专用大租户可以混合**：安全数据边界与资源池隔离独立；专用workspace不自动拥有专用容量，专用容量也不自动过滤其他租户数据。
- **Databricks外部嵌入不等于内网Ask Genie**：publisher/shared data permissions、服务principal API权限和external_value过滤分别核；外部嵌入当前无Ask Genie按钮。[S5][S6]
- **Snowflake/BigQuery是数据底座，不自动提供同一种嵌入体验**：Snowflake自建应用须设计SQL结果/身份合同；Streamlit owner-rights与外部SaaS不同；Google可评估Looker signed embed及其版本/身份配置。[S7–S10]
- **AWS anonymous embed仍须应用认证授权**：后端签发resource范围和session tags，不能让浏览器指定tenant标签；BI用户、session capacity和问数费用分别算。[S11–S13]

## 🎯 客户与架构师 Q&A

### Q1: 多租户SaaS要先确定哪些边界，才讨论五平台？

定义SaaS客户主键、用户成员关系、获准报表/模型、列级敏感字段、导出/订阅权限、租户退出与审计保留。安全路由由可信后端决定，不信任URL或前端tenant参数。再分开数据隔离（共享模型RLS或客户专有模型）、身份生命周期（principal/token）和计算隔离（共享或专用池）。三个边界不能凭一个tenant_id或workspace推定全部成立。

### Q2: Power BI shared model RLS与每客户workspace分别什么时候选？

相似指标/模型与较少定制可先验证共享模型+RLS/OLS；需要客户特定schema、单独发布/恢复/驻留或明显资源差异时评估客户workspace/model。[S1] 新设计文档推荐dedicated customer principals，符合trust条件时可用managed identity/federation；profiles仍为可选且未deprecated，但不是独立Entra身份，也不能用Fabric REST。[S2][S3] 这些是身份选择，不自动形成加密隔离；共享runtime可使用其信任的多个客户身份，必须保护路由和runtime。

### Q3: F64以上读者免Pro，是否表示所有SaaS嵌入都要F64？

不是。组织内部user-owns-data阅读许可与外部App-owns-data嵌入是不同场景。[S4] 用户许可资格不是容量吞吐或RLS授权，不能用读者人数一键选F64。按模型内存、查询/刷新并发、忙闲、Direct Lake/DirectQuery和租户峰值测容量；还要明确作者许可、客户身份/嵌入合同和托管费用。不从公开SKU表推导“支持多少客户”的性能结论。

### Q4: Databricks外部嵌入与Snowflake/Looker应用，容易误判什么？

Databricks shared permissions可按publisher读数据；服务principal控制API并不覆盖publisher data rights。external_value参与dataset过滤，后端必须生成正确范围，external_viewer_id用于审计且不应含PII；外部嵌入不支持Ask Genie，需单独Conversation API设计。[S5][S6] Snowflake SQL API提供查询/状态/分区结果，不是现成报表授权；Streamlit默认owner-rights，不等于外部客户的table RLS。[S7][S8] Looker signed embedding要显式permissions/model/user attributes及closed system，Cloud core还需Embed edition。[S9]

### Q5: AWS anonymous embedding能否拿客户提供的tag直接生成URL？

不能把客户或浏览器输入当授权事实。应用先认证用户并查可信成员/租户映射，再后端确定允许resources和session tags。[S11][S12] Quick中的anonymous指没有注册Quick用户，不是没有SaaS身份。tag-based RLS只适用于文档指定anonymous API；registered user路径不同。MatchAllValue、OR rules、allowed domains和导出权限必须审核，不把一个成功URL当租户隔离验收。

### Q6: 共享容量何时切专用，TCO拐点怎么测？

测每租户峰值/持续负载、数据体积、刷新、SQL扫描/缓存、问数、导出及后台任务；用相同负载分别测共享与专用的全链P95和影响范围。租户count不是并发count，统一平均P95不能证明每租户达标。成本包含BI/user/session、底座计算/存储/采集、AI、网络、后端、身份/发布运维和迁移双跑。A=1800+50N/B=12000+8N仅合成共享模板维护/规模化专用自动化维护预算，242.86是算术交点，不是租户规模门槛。权限不通过不能靠便宜豁免。

## 🧭 架构、决策树与时序

应用认证用户后通过可信路由解析客户与获准资源；原生token/query身份承载经审核的数据范围；报表/问数缓存以客户/用户/权限版本隔离。资源池与数据授权各自控制。

```mermaid
flowchart TD
 A[SaaS客户分析] --> B{是内部用户自己的BI身份?}
 B -->|是| I[原生用户身份和源权限]
 B -->|否| E[App认证+可信客户路由+外部嵌入]
 E --> M{模型/指标高度相似?}
 M -->|是| P[共享模型+原生RLS/OLS PoC]
 M -->|否或需专有恢复/驻留| D[客户专有workspace/model]
 P --> R{大租户存在资源干扰?}
 D --> R
 R -->|是| C[独立资源池/容量; 权限另验]
 R -->|否| S[共享资源池; 逐租户限额]
 C --> V[测试跨租户/缓存/导出/退出]
 S --> V
 I --> V
 V --> H{授权和性能均过关?}
 H -->|否| X[阻断发布/改架构]
 H -->|是| T[完整周期报价与发布]
```

```mermaid
flowchart LR
 U[Authenticated SaaS user] --> B[Trusted backend membership routing]
 B --> A[Native identity/resource adapter]
 A --> M[Tenant model or row/column policy]
 M --> Q[Dashboard or read-only query]
 Q --> C[Tenant user permission-version cache]
 C --> V[Approved embedded response/export]
 P[Capacity queues and per-tenant budgets] -.-> Q
 I[Identity lifecycle policy versions audit] -.-> A
 I -.-> C
```

```mermaid
sequenceDiagram
 participant U as SaaS user
 participant B as Trusted backend
 participant N as Native BI/query service
 U->>B: Authenticated dashboard request
 B->>B: Resolve membership tenant resources and policies
 B->>N: Scoped native identity or embed token request
 N-->>B: Native response under documented context
 B->>B: Bind tenant user policy version and export scope
 B-->>U: Embedded analytics or explicit authorization error
 Note over B,N: User supplied tenant filters are not authorization
```

![SaaS：租户路由到五平台分析](enterprise-data-ai-20261225/saas-embedded-tenant-analytics/architecture.zh-CN.svg)

**认证成功、token生成、报表显示和容量有余量都不证明数据授权/租户范围/导出与缓存隔离；必须按当前客户有效身份验收。**

## 📊 平台与架构选型矩阵

| 平台路径 | 客户画像 | 数据隔离/身份 | 嵌入与AI边界 | 性能/治理验收 | TCO责任 |
| --- | --- | --- | --- | --- | --- |
| Power BI/Fabric [S1–S4] | 已有Power BI与统一指标SaaS | RLS/OLS或客户model；principals/profiles有边界 | App owns data与组织身份不同；Agent另设计 | 有效身份/跨租户/刷新/模型内存/峰值 | 容量+作者/嵌入+数据/后端/运维 |
| Databricks [S5][S6] | UC与SQL/AI BI主栈 | publisher/shared和individual data permissions分开 | External embedding无Ask Genie；API另核 | external_value/缓存/版本/权限/加载峰值 | SQL+embed/API+AI+后端/运维 |
| Snowflake [S7][S8] | 已有Snowflake指标与应用团队 | 角色/后端路由/结果合同；Streamlit owner-rights注意 | SQL API非现成BI；外部体验单独设计 | 完整结果分页/租户scope/缓存/源策略 | Warehouse+云服务+AI/应用/运维 |
| BigQuery/Looker [S9][S10] | Google指标与LookML团队 | Signed user/permissions/model与BigQuery策略分开 | Cloud core Embed edition；问数scope另核 | closed system/浏览器/租户/扫描或slots | Looker合同+BigQuery+AI+应用/运维 |
| AWS Lakehouse/Quick [S11–S13] | AWS SaaS与session嵌入需求 | Backend IAM/resource范围+tag RLS | Anonymous指Quick未注册；应用仍认证 | tag/match-all/OR/域/导出/缓存 | session/user/question/SPICE+底座/后端 |

五平台并非同一种嵌入产品；租户路由、数据读取身份与计算资源隔离分层比较。没有测得跨租户安全性、并发上限或性能/TCO排名。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：N客户数；共享模板维护A=1800+50N，规模化专用自动化维护B=12000+8N。只示意工程维护，不包含原生完整容量/许可/云账单，B单价是假设非实测。

`A = 1800 + volume × 50; B = 12000 + volume × 8`

| SaaS客户数N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 20 | 2,800 | 12,160 |
| 200 | 11,800 | 13,600 |
| 1,000 | 51,800 | 20,000 |

合成维护预算交点: **242.86** SaaS customers. 约242.86仅是教学预算交点，不是RLS、workspace、身份配额或专用容量阈值。

未签发embed token、验证原生RLS、部署多租户或运行云负载；工作台只用于架构/报价评审，不构成授权或隔离证明。


## 🛠️ 售前与生产落地 Checklist

- [ ] 定义可信客户/成员/资源映射与scope
- [ ] 区分内部user owns data与外部app owns data
- [ ] RLS/OLS、专有model与计算池隔离分别设计
- [ ] 核principal/profile API/目录与trust限制
- [ ] 服务端生成受控embed/query身份与session tags
- [ ] 共享publisher权与caller权分别核
- [ ] 缓存键绑定客户/用户/权限与数据版本
- [ ] 测试导出/订阅/问数与报表同等授权
- [ ] 演练退出/撤权/改schema与租户资源干扰
- [ ] 按客户负载补齐许可/session/底座/后端/运维报价

### 每日能力突破雷达（已核验与未核验分开）

本次未核到12月25/26日新发布。现行Power BI官方多租户文档推荐新设计用dedicated customer principals，profiles仍可选且未deprecated；不能把profile当Fabric REST身份。[S2][S3] Databricks当前外部嵌入明确Ask Genie不支持。[S5] AWS当前定价促销与user/session/question层次需核有效日期，不将当前文档包装成今日发布。[S13]

### Sources / 来源

- **[S1] [Security in Power BI embedded analytics](https://learn.microsoft.com/en-us/power-bi/developer/embedded/embedded-row-level-security)** — Official page fetched: RLS/OLS and workspace isolation; app-owns-data embed-token effective identity differs from service-role assignments.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[S2] [Multitenancy with dedicated service principals](https://learn.microsoft.com/en-us/power-bi/developer/embedded/multitenancy-service-principals)** — Official page fetched: dedicated customer principals recommended for new designs; managed identity/federation trust constraints; profiles optional/not deprecated and not independent Entra identities.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[S3] [Service principal profiles](https://learn.microsoft.com/en-us/power-bi/developer/embedded/embed-multi-tenancy)** — Official page fetched: profiles/customer workspaces/models and resource routing; no Fabric REST API support; shared runtime/principal trust is not cryptographic tenant isolation.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[S4] [Power BI Premium capacity and licensing](https://learn.microsoft.com/en-us/fabric/enterprise/powerbi/service-premium-what-is)** — Official page fetched: SKU/semantic model constraints and organizational viewer licensing; app-owns-data embedding is a separate licensing scenario, so F64 is not a universal minimum or performance promise.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[S5] [Databricks external dashboard embedding](https://docs.databricks.com/aws/en/dashboards/share/embedding/external-embed)** — Official page fetched: service principal/user-scoped tokens, external_viewer_id audit, external_value dataset filtering; shared publisher rights differ; external embedding does not support Ask Genie.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[S6] [Databricks embedding permissions](https://docs.databricks.com/aws/en/dashboards/embedding)** — Official page fetched: shared publisher versus individual data permissions; external embedding token has one-hour validity and applies separate API/data access rules.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[S7] [Snowflake SQL API](https://docs.snowflake.com/en/developer-guide/sql-api/intro)** — Official page fetched: query status/cancellation/partitioned result retrieval and API/network policy; a backend SQL API is not an embedded dashboard product or tenant authorization.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[S8] [Streamlit owner's rights](https://docs.snowflake.com/en/developer-guide/streamlit/owners-rights)** — Official page fetched: owner-rights default, shared app visibility and separate restricted-caller container option. Not a generic external SaaS embedding guarantee.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[S9] [Looker signed embedding](https://cloud.google.com/looker/docs/signed-embedding)** — Official page fetched: application-authenticated users, signed permissions and model scope; Embed edition requirement for Cloud core; closed-system and browser/cookieless setup.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[S10] [BigQuery row-level security](https://cloud.google.com/bigquery/docs/row-level-security-intro)** — Official page fetched: row access policies with principal grants and other controls; a shared backend identity does not by itself represent each SaaS tenant.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[S11] [AWS Quick anonymous embedding](https://docs.aws.amazon.com/quicksight/latest/user/embedded-analytics-dashboards-for-everyone.html)** — Official page fetched: authenticated application backend generates anonymous embed URLs; Enterprise/session capacity and allowed-domain controls are separate prerequisites.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[S12] [AWS Quick tag-based RLS](https://docs.aws.amazon.com/quicksight/latest/user/quicksight-dev-rls-tags.html)** — Official page fetched: supported anonymous API only; trusted backend sets session tags; match-all/OR rules need review. Anonymous in Quick does not mean unauthenticated in the SaaS application.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[S13] [AWS Quick Sight pricing](https://aws.amazon.com/quick/quicksight/pricing/)** — Official page fetched this date: user/session/question/SPICE and infrastructure fees plus promotions; no complete SaaS platform quote inferred.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> 面向SaaS应用/数据/身份/FinOps负责人；仅公开参考架构与合成预算，未给出原生隔离或生产批准。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
