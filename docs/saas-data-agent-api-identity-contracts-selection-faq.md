# SaaS客户自助问数API选型 FAQ：用户委托、后台SP身份、工具权限与历史会话是四张授权清单

> [English](saas-data-agent-api-identity-contracts-selection-faq.en.md) · [H5](enterprise-data-ai-20261221/saas-data-agent-api-identity-contracts/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261221/saas-data-agent-api-identity-contracts/cards.zh-CN.html)
> 合成B2B客户问数集成架构；不注册app、获取token、修改IAM/roles、创建gateway/agent/MCP连接或调用客户云数据。 Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先选身份模式**：有用户在场且产品支持时评用户委托；后台自动化用获准service identity。共享SP的source权限不是最终用户权限，tenant/role写进prompt也不是鉴权。
- **Fabric**：Data Agent产品GA不等SP query路径全GA；当前SP认证为Preview，agent/workspace/source权限分别需有，managed identity与SP+KQL还有明确不支持项。[A1][A8]
- **Databricks**：Genie One API为Beta，OAuth U2M/M2M以实际caller运行；query API的consumer entitlement不等Python code执行entitlement。旧conversation/response读取是存储内容，不重跑/重验底层源权限。[A2]
- **Snowflake / GCP**：Cortex的primary/secondary role与tool/source授权分开；Google agent/chat/stateless、BigQuery job和data权限也分开，不以一个API token代表所有数据路径。[A3][A4]
- **AWS / Foundry组合**：inbound、runtime/gateway与outbound tool身份不同；Foundry共享auth不保留user context，用户委托/passthrough要具体支持和consent，不能把所有MCP或微软组件当同一auth模式。[A5][A6][A7]
- **共同门禁**：可信backend绑定user/tenant、native调用主体、source scope与conversation/response/artifact；按当前用户权限与保留政策交付，而不是只要agent可调用就返回任何旧内容。

## 🎯 客户与架构师 Q&A

### Q1: 把内部Data Agent放进客户Portal，最先补哪一层？

先由受信应用完成真实用户/tenant与用途认证，选择已支持的delegated或scoped service调用模式；source端继续执行最小数据权限。请求内tenant/role字段与模型指令仅是业务context，不是可信主体。不要把共享高权限credential放浏览器，也不要为方便把所有客户流量映射成一个不分scope的source actor。管理agent、调用query、MCP工具与导出/历史内容需分别授权。

### Q2: Fabric SP已支持，是否所有source与身份都能直接复用？

当前SP认证为Preview，调用published query端点需要tenant API开关、workspace与attached source权限，sharing agent item本身不够。Native limitations仍写managed identity不支持、连接KQL source的SP路径不支持，不能从prerequisites枚举多source推断每条SP链路均可用。Endpoint token audience/角色按该接口文档，不把Power BI embed token或别的MCP连接身份直接当可通用credential。本轮不获取任何token。[A1][A8]

### Q3: Genie One API为何还要单独绑定历史会话权限？

API当前Beta，U2M用user权限，M2M用SP权限且需相关data/warehouse许可；query API的Consumer access足够，但不代表代码执行等功能同entitlement。Conversation属于调用user或SP；同后台SP服务多个tenant时，应用还须可信绑定conversation/response与客户scope。Source权限用于新query，读取saved response/history不重跑或重验source，所以交付历史、缓存与snapshot要有独立受众/retention合同，不能把它当实时新查询。[A2]

### Q4: Snowflake与BigQuery为什么不能只检查agent USAGE或项目登录？

Cortex会使用请求的实际primary/secondary角色，SQL工具评估其row/mask policy；只记一个primary role可能不代表有效role集合。Agent、warehouse、每个tool/source的权限不同，缺tool权限还可能以warning继续其他部分，不能将部分答案当全部source已验收。Google agent管理/chat/stateless、billing project Job User与dataset/table/graph读权限也独立；生产backend身份必须明确，不能因用Python SDK就默认终端用户权利自动逐跳透传。[A3][A4]

### Q5: Foundry MCP和AWS身份链路如何避免用错组件规则？

Foundry auth方法分共享身份与individual，agent/project managed identity或OAuth client credentials不等user context；UserEntraToken/OBO或passthrough需对应tool/downstream支持与consent。携带认证的MCP工具对Agent Service入口也有Entra要求，不能沿用普通API-key调用假设。这不推翻Fabric特定query路径的MI限制。AWS同样分runtime/gateway inbound与target outbound，user-id需受信绑定；当前CLI auth配置与旧starter自动JWT示例不同，应按实际authorizer/role验收，不部署无鉴权入口。[A1][A5][A6][A7]

### Q6: API调用成功就能给客户显示答案吗？

HTTP accepted、完整执行、所需source齐备、当前交付授权与业务正确是不同状态。保存已授权的native IDs与actor/tenant/source版本，检查terminal status/warnings/缺失tool与结果水位；不将HTTP200或部分text当最终成功，也不盲重发不确定的新POST。历史会话、report与下载文件单独做受众/保留核验，不回传secret或在日志存完整token。使用成熟官方auth库/配置，不自造token验证。

### Q7: 怎样选型并计算真实集成TCO？

同客户/tenant/用户规模、delegation/consent、region、source与工具scope、会话保留、撤权与失败恢复，验证user和service模式各自的实际身份与数据结果。合成A逐平台分散协调与B统一身份broker治理在800千次已授权调用/月相交仅为工程预算，nativeAPI/model/query、identity、会话存储、review与运维另需quote。可用性/Preview/Beta和客户实际enablement分别确认，不以agent UI可登录当生产API已授权。

## 🧭 架构、决策树与时序

用户认证、平台query身份、每个tool的数据面权限与保存内容的交付授权分层；共享service身份需要应用tenant隔离合同，而不是prompt字段代替RLS。

```mermaid
flowchart TD
 A[客户Portal问数] --> B[可信user/tenant/用途]
 B --> C{该接口支持何种身份?}
 C -->|用户在场/支持delegation| U[获准user OAuth/consent]
 C -->|后台automation| S[最小scope service identity]
 U --> P[平台query API特定audience/entitlement]
 S --> P
 P --> T[逐tool/source角色与policy]
 T --> R[Terminal/warnings/水位]
 R --> H[Conversation/artifact受众与retention]
 H --> O[当前授权交付 不以prompt鉴权]
```

```mermaid
flowchart LR
 U[Authenticated customer] --> B[Trusted tenant/purpose broker]
 B --> D[Supported delegated identity]
 B --> S[Scoped service identity]
 D --> A[Agent query API]
 S --> A
 A --> T[Authorized SQL/retrieval/tools]
 P[Source roles/row-column/doc rights] --> T
 T --> R[Actual terminal result/evidence]
 A --> C[Conversation/response IDs]
 C --> H[App tenant/owner/retention binding]
 R --> O[Current delivery gate]
 H --> O
 O --> U
 M[Separate management/MCP/export authority] --> B
```

```mermaid
sequenceDiagram
 participant U as Customer
 participant B as Trusted broker
 participant A as Agent API
 participant T as Tools/sources
 participant H as History/output
 U->>B: Authenticated user/tenant/purpose
 B->>A: Supported scoped identity
 A->>T: Actual caller/tool execution context
 T-->>A: Authorized data or explicit tool warning
 A-->>B: IDs/terminal result/metadata
 B->>H: Bind owner/tenant/output scope
 H-->>U: Current authorized delivery only
 Note over A,H: Stored content retrieval isn't a fresh source-permission check
```

![客户Portal：user、broker、agent、source与历史交付身份](enterprise-data-ai-20261221/saas-data-agent-api-identity-contracts/architecture.zh-CN.svg)

**Read-only、Agent USAGE、平台登录与HTTP200不等终端tenant数据授权；保存的历史内容不是重新验证过的实时query。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用客户 | Auth/data边界 | 工程运维责任 | TCO/待验项 |
| --- | --- | --- | --- | --- |
| Fabric [A1][A8] | Published Data Agent应用 | SP query Preview；MI/KQL路径限制 | Tenant/workspace/source/audience/实际role | Capacity/query/identity/集成 |
| Databricks [A2] | Genie One客户Portal | API Beta/U2M-M2M/历史存储不同 | Entitlement/data/warehouse/conversation-tenant | Chat/query/history/consent/ops |
| Snowflake [A3] | Cortex Agent应用 | Primary-secondary/tool/source权限不同 | Active roles/缺tool warnings/输出scope | Warehouse/model/identity/日志 |
| GCP [A4] | BQ/Conversational API | Agent/chat/job/data scopes独立 | 实际caller/跨project/字段与会话授权 | API/query/identity/存储/治理 |
| AWS [A5][A6] | AgentCore组合 | Runtime/gateway inbound≠tool outbound | 实际authorizer/受信user绑定/target IAM | Runtime/model/tools/identity/ops |

Foundry MCP[A7]作为组合orchestrator另验，不拿它的managed identity/user delegation支持替代Fabric或其他平台的接口限制。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A分散API身份协调与B统一broker治理，volume千次同scope已授权调用/月，固定用户/tenant/source/consent/retention合同。Native费用/认证互通未测，不是安全或合规认证。

`A = 4500 + volume × 18; B = 16500 + volume × 3`

| 千次已授权Agent调用/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 6,300 | 16,800 |
| 800 | 18,900 | 18,900 |
| 4,000 | 76,500 | 28,500 |

合成身份协调交点: **800** thousand authorized agent calls/month. 800千次仅工程治理预算交点，不证明认证成功、tenant隔离或每vendor原生API价格。

同user/tenant/service主体、实际active roles与source permissions，验证委托/consent、缺权限、source撤权、history/artifact交付、terminal/warnings与保留；无真实认证或API测试。


## 🛠️ 售前与生产落地 Checklist

- [ ] 用户/tenant/用途由受信backend绑定
- [ ] 按endpoint确认query/管理/MCP/export范围
- [ ] Preview/Beta/entitlement/source限制逐项核验
- [ ] Service权限不冒充最终用户权限
- [ ] 记录每tool实际role/identity与source policy
- [ ] History/response/artifact独立受众与retention
- [ ] HTTP200/部分答案/warning不计完整成功
- [ ] Credential不入前端/日志，采用正式auth库与最小权限

### 每日能力突破雷达（已核验与未核验分开）

近期核验：Fabric SP query仍Preview且MI/KQL受限；Genie One API为Beta并区分新query与saved history；Foundry12-18文档细分user delegation/shared auth与入口认证；当前AgentCore CLI显式auth配置不能套旧自动starter假设。不是当日launch、真实租户授权或漏洞认证。[A1][A2][A6][A7]

### Sources / 来源

- **[A1] [Fabric Data Agent service-principal authentication](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-service-principal)** — Preview query identity, source/workspace access, endpoint audience; current limitations exclude managed identity and SPN agents attached to KQL sources.; accessed 2026-12-22.
- **[A2] [Genie One API](https://learn.microsoft.com/en-us/azure/databricks/genie-one/api)** — Beta, OAuth U2M/M2M, consumer entitlement for query API, caller-owned conversations and stored-history/source-recheck distinction.; accessed 2026-12-22.
- **[A3] [Cortex Agent authentication and active roles](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents-setup)** — Caller authentication, primary/secondary roles, agent/tool/source rights and inaccessible-tool warnings differ; no production role changes performed.; accessed 2026-12-22.
- **[A4] [BigQuery Conversational Analytics source permissions](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/connect-bigquery)** — Agent creation/chat/stateless, billing-project jobs and dataset/table/graph reads are separate authorization scopes.; accessed 2026-12-22.
- **[A5] [AgentCore inbound and outbound authentication](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-oauth.html)** — Runtime IAM/JWT, trusted user-identity delegation and downstream OAuth credentials are distinct; user-id labels aren't independent authentication.; accessed 2026-12-22.
- **[A6] [Current AgentCore gateway CLI auth example](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway-using-auth-ex-starter.html)** — Current CLI requires explicit authorizer selection for authenticated gateways, unlike old auto-JWT assumptions; target outbound auth is separate. No gateway created.; accessed 2026-12-22.
- **[A7] [Foundry MCP authentication](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/mcp-authentication)** — Shared/individual methods and user-context persistence differ; authenticated MCP tool calls require appropriate Entra-authenticated Agent Service requests, not a blanket API-key assumption.; accessed 2026-12-22.
- **[A8] [Fabric Data Agent capability scopes](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Product GA/read-only querying doesn't make every SPN/channel/source/governance feature GA or grant underlying data rights.; accessed 2026-12-22.

> 企业客户问数API与防御性身份架构；只读公开资料/本地静态产物与合成预算，不注册app、生成/读取token、改role、探测授权或连接真实数据。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
