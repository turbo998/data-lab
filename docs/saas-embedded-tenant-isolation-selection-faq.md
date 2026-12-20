# B2B SaaS 嵌入式分析选型 FAQ：签发 token 不等于租户隔离，数据权限与容量隔离要分开

> [English](saas-embedded-tenant-isolation-selection-faq.en.md) · [H5](enterprise-data-ai-20261220/saas-embedded-tenant-isolation/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261220/saas-embedded-tenant-isolation/cards.zh-CN.html)
> 合成 SaaS 架构与会话预算；未部署真实嵌入系统，不提供权限认证或云端性能结论。 Verified: 2026-12-20. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric / Power BI**：已有语义模型、客户需要熟悉的 BI 体验时优先。小范围共享模型可评估 dynamic RLS；独立客户模型/工作区用于更强管理隔离。新方案按官方建议评估独立 customer service principals，profiles 仍可选且非弃用。[E1][E2][E3]
- **Databricks**：数据已在 Unity Catalog、需要嵌入 AI/BI 时入围。shared data permissions 用发布者权限；外部嵌入的服务身份与用户过滤须单独设计，Ask Genie 不支持不能假装同内网功能。[E4][E5]
- **Snowflake**：客户希望数据/逻辑留在自己的 Snowflake account 时评估 Native App；这是部署到消费者账户，不是与 shared SaaS iframe 完全同一模式。Streamlit 私网嵌入另有独立通道。[E6][E7]
- **GCP / AWS**：Looker signed embed 或 Quick Sight 在相应生态入围；签名、session tags、数据策略和后端路由都要来自可信配置，不让浏览器自填租户。[E8][E9][E10]
- **共同边界**：数据授权隔离和 noisy-neighbor 容量隔离是两件事。单租户过载不会因为 RLS 正确而被限制；必须设配额、负载分池和租户级成本观察。

## 🎯 客户与架构师 Q&A

### Q1: SaaS 客户在意的是哪个隔离边界？

至少四层：身份属于谁、数据允许看哪些、计算会不会被别的客户拖慢、导出/缓存/审计是否泄露。先明确客户是应用逻辑 tenant，还是独立云身份/地区/账户；不能把一个业务 tenant_id 误当独立 Microsoft Entra tenant。

### Q2: 共享模型 RLS 与客户独立工作区怎么选？

少量相似客户且语义一致可评估共享模型 + dynamic RLS，重点测试 token 的有效身份和所有导出。客户定制、驻留/隔离要求或独立运维较强时选客户模型/工作区，但模板发布、回滚、onboarding 和容量规划成本上升。工作区隔离不自动隔离共享 runtime 或容量。[E1][E3]

### Q3: Power BI profiles 是独立客户身份吗？

不是。profile 依赖其 parent service principal，不能用于 Fabric REST APIs，也没有独立 Entra sign-in/Conditional Access。新方案官方推荐 dedicated customer service principals；profiles 仍是有效可选方案，并非必须立即迁移。共用 managed identity 可代表所有信任它的客户应用，所以 runtime 与可信路由仍是重要边界。[E2][E3]

### Q4: Databricks 外部嵌入会按真实用户查询吗？

必须区分发布模式。shared data 使用 publisher 的数据权限；individual-data 路径与 app service principal 权限不同。external_viewer_id 支持审计，external_value 用于数据过滤；值必须由服务端授权映射决定。官方外部嵌入不支持 Ask Genie，需要独立 Conversation API 方案及授权验收。[E4][E5]

### Q5: Native App 与托管 SaaS 仪表板有什么商业取舍？

Native App 把 package 安装到 Snowflake consumer account，适合客户数据驻留与其账户运维；provider 需维护 package/version/patch 与客户升级流程。共享 SaaS dashboard 则由厂商统一运行服务与租户隔离。二者数据持有责任、合同与支持边界不同，不能直接用一个月 iframe 费对一个 consumer-account 成本。[E6]

### Q6: Looker 与 AWS 的 token/tag 是权限本身吗？

Looker signed URL 包含应用确定的用户/权限，需 server-side 签名和 closed-system/cookieless 配置。AWS anonymous embedding 的 session tags 参与 tag-based RLS，但仍依赖可信后端身份映射与 dataset policy。前端修改 tag/URL/query 参数不得改变可见数据；隐藏筛选器不是授权。[E8][E9][E10]

### Q7: 为什么 500 名用户不够做容量选型？

活跃会话率、仪表板同时打开峰值、查询复杂度、刷新/导出和缓存命中比注册用户数更重要。Databricks external embedding 文档列出每秒最多 20 个 dashboard 开始加载，不是总并发上限，也不是查询 QPS。本研究未测性能；应分别测登录风暴、负载分池和租户 P95。[E5]

### Q8: 上线前必须测哪些负向路径？

错误 tenant-to-workspace 映射、过期/撤销 token、同浏览器切换客户、缓存碰撞、导出/订阅、参数篡改和 publisher 权限扩大。禁用或撤权后仍能读旧答案必须被发现。不要在公共 demo 中放真实 secret、embed URL、客户标识或截图。

## 🧭 架构、决策树与时序

应用身份映射在服务端；控制平面选择客户主体/工作区/语义版本并签发最小 token，数据平面执行真实策略；每租户配额与缓存范围独立。

```mermaid
flowchart TD
 A[B2B SaaS 嵌入] --> B{客户的数据与部署边界?}
 B -->|现有 Power BI 模型| P{共享语义还是客户独立?}
 P -->|共享且可验证| R[Dynamic RLS + effective identity]
 P -->|独立客户运维| W[客户工作区/模型 + dedicated identity]
 B -->|Unity Catalog| D[Databricks external embedding]
 B -->|客户 Snowflake account| S[Native App 部署模型]
 B -->|GCP / AWS| G[Looker signed / Quick Sight]
 R --> T[路由 token 数据 导出 缓存 配额验收]
 W --> T
 D --> T
 S --> T
 G --> T
```

```mermaid
flowchart LR
 U[客户用户] --> A[SaaS 认证]
 A --> R[服务端可信 tenant 资源映射]
 R --> T[Scoped embed token]
 T --> B[嵌入式 BI]
 B --> Q[模型/数据库授权策略]
 Q --> D[客户数据]
 C[客户主体 工作区 语义版本] --> R
 P[配额 计算分池 成本观测] --> Q
 X[撤权/卸载] --> R
 X --> K[租户缓存 导出 订阅失效]
 K --> B
```

```mermaid
sequenceDiagram
 participant U as SaaS 用户
 participant A as 应用后端
 participant I as 身份/token 服务
 participant B as 嵌入 BI
 participant Q as 受治理查询
 U->>A: 已认证请求看板
 A->>A: 查可信客户资源/权限配置
 A->>I: 最小主体 资源 scope
 I-->>A: 短期嵌入 token
 A-->>U: 允许的看板配置
 U->>B: 嵌入加载
 B->>Q: 实际数据权限 + 租户范围
 Q-->>B: 允许的结果
 Note over A,Q: 后端路由、query policy 和容量配额分别验收
```

![SaaS 嵌入：可信租户路由、数据授权与容量配额三层](enterprise-data-ai-20261220/saas-embedded-tenant-isolation/architecture.zh-CN.svg)

**浏览器不能自选租户权限；token 正确不证明数据隔离或计算配额已经生效。**

## 📊 平台与架构选型矩阵

| 平台/架构 | 适配客户/部署模式 | 授权/并发验收 | 开发运维成本 | TCO 与迁移 |
| --- | --- | --- | --- | --- |
| Fabric / Power BI [E1][E2][E3] | Shared RLS 或客户工作区/模型 + dedicated identity | Effective identity、token scope、导出；容量另测 | 模板/身份/模型 lifecycle；profiles 非独立身份 | 容量/许可/客户模型维护/导出；不以 viewer 数代替 sizing |
| Databricks [E4][E5] | Published AI/BI external embedding + trusted filter | Shared vs individual data；20 starts/s 文档限额非总并发 | 服务端 scoped tokens 与外部值映射；无 Ask Genie 按钮 | SQL warehouse、queries、app 运维；身份/语义迁移仍需重做 |
| Snowflake [E6][E7] | Native App consumer account 或 Streamlit embedding | 部署/受众/私网连接分别验收 | Package/version/patch 与客户账户支持 | Consumer compute 与 provider/support 分摊；不是同类 shared iframe SKU |
| GCP [E8] | BigQuery/SQL + Looker signed embedding | 模型访问、closed system、cookieless 与可信签名 | LookML/应用后端与 identity lifecycle | Embed edition/合同/查询；权限与语义迁移独立 |
| AWS [E9][E10] | Lakehouse + Quick Sight registered/anonymous embedding | Trusted tags + dataset RLS；reader/owner 不同 | Dataset/roles/session packs 与后端配置 | 匿名会话/容量与底层 query 等完整核价 |

客户隔离不是单一功能比较；须分开数据授权、运行身份、计算资源和输出通道。原生账户部署与 shared SaaS 不是同一种责任模型。

## 🧪 业务规模、TCO 拐点与七卡报告

合成月度嵌入会话预算，A/B 只是两条实施路径。不是许可价格、session-pack 报价或 cloud capacity sizing；含容量峰值、客户运维与源查询的完整 TCO 需另外填入。

`A = 700 + volume × 0.01; B = 2100 + volume × 0.004`

| 嵌入会话/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50,000 | 1,200 | 2,300 |
| 250,000 | 3,200 | 3,100 |
| 1,000,000 | 10,700 | 6,100 |

假设路径成本交点: **233,333.33** sessions/month. 月度预算交点与瞬时打开速度是不同维度，不能用会话数量推断每秒 load 能力或租户隔离效果。

PoC 目标（非测量）：同浏览器客户切换、错误路由、共享权限扩大、token 过期、参数篡改、缓存与导出；负载采用 1/5/20 次开始加载/秒，并独立记录长期并发、每租户 P95 与限流行为。


## 🛠️ 售前与生产落地 Checklist

- [ ] 明确应用逻辑客户与云身份/账户/区域边界
- [ ] 服务端可信映射 tenant -> 主体/工作区/模型/权限
- [ ] 确认 Power BI profile/dedicated identity 的支持范围
- [ ] 确认 Databricks shared/individual permissions 与外部 Genie 功能差异
- [ ] 检验 signed URL/session tags 不能由不可信前端扩权
- [ ] 测试切租户、撤权、缓存、导出、订阅及审计
- [ ] 容量分池/配额和租户级成本观察独立于数据 RLS
- [ ] 不用真实 secret/embed URLs/客户截图做公开演示

### 每日能力突破雷达（已核验与未核验分开）

已核验关键变化：Power BI 11-03 指南推荐 dedicated customer principals，新旧 profiles 仍有效；Databricks 12-15 外部嵌入页明确 scoped viewer token 与 Ask Genie 不支持；Snowflake 12-14 Streamlit private embedding GA，但容器内连接仍需单独私网配置。[E2][E3][E5][E7] Looker 与 AWS 权限/edition 是当前官方基线，不宣称 12-20 当日新功能或云端实测。[E8][E9][E10]

### Sources / 来源

- **[E1] [Power BI embedded security](https://learn.microsoft.com/en-us/power-bi/developer/embedded/embedded-row-level-security)** — RLS/OLS and workspace isolation; app-owns-data embed-token effective identity differs from Power BI service role membership.; accessed 2026-12-20.
- **[E2] [Power BI dedicated customer service principals](https://learn.microsoft.com/en-us/power-bi/developer/embedded/multitenancy-service-principals)** — Updated 2026-11-03; recommended for new solutions; managed identity/federation has same-directory trust requirements; profiles remain optional, not deprecated.; accessed 2026-12-20.
- **[E3] [Power BI service principal profiles](https://learn.microsoft.com/en-us/power-bi/developer/embedded/embed-multi-tenancy)** — Profiles are not Entra identities, do not support Fabric REST APIs, and do not create cryptographic isolation; correct routing/token/workspace scope required.; accessed 2026-12-20.
- **[E4] [Databricks dashboard embedding](https://docs.databricks.com/aws/en/dashboards/share/embedding)** — Shared data uses publisher identity; individual-data and service-principal API permissions differ; only published dashboards embedded.; accessed 2026-12-20.
- **[E5] [Databricks external embedding](https://docs.databricks.com/aws/en/dashboards/share/embedding/external-embed)** — Updated 2026-12-15; scoped external-viewer tokens, external_value filtering, no Ask Genie button, documented 20 dashboard starts/second rate limit.; accessed 2026-12-20.
- **[E6] [Snowflake Native App Framework](https://docs.snowflake.com/en/developer-guide/native-apps/native-apps-about)** — Provider package/listing installed in consumer account; distinct deployment model from a shared browser dashboard.; accessed 2026-12-20.
- **[E7] [Snowflake private Streamlit embedding GA](https://docs.snowflake.com/en/release-notes/2026/other/2026-12-14-sis-embedding-private-connectivity-ga)** — Dated 2026-12-14; private mint URL/viewer hostname; application container connections require separate SNOWFLAKE_HOST configuration.; accessed 2026-12-20.
- **[E8] [Looker signed embedding](https://docs.cloud.google.com/looker/docs/signed-embedding)** — Embed edition/enablement, server-signed permissions, closed-system and cookieless configuration; signed identity is not a universal data entitlement.; accessed 2026-12-20.
- **[E9] [AWS Quick Sight embedded analytics](https://docs.aws.amazon.com/quick/latest/userguide/embedded-analytics.html)** — Enterprise edition; registered and anonymous embedding APIs; anonymous viewers require capacity session packs.; accessed 2026-12-20.
- **[E10] [AWS Quick row-level security](https://docs.aws.amazon.com/quick/latest/userguide/row-level-security.html)** — Reader RLS vs owner behavior; anonymous embedding tag-based RLS requires trusted session tag values.; accessed 2026-12-20.

> 仅用于企业 SaaS 架构/PoC；未部署认证系统，生产身份/数据隔离/许可与性能需实际验证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
