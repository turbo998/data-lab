# 企业Data Agent多轮问数选型 FAQ：能继续聊天，不等于能读取上一条SQL结果或锁定业务口径

> [English](enterprise-data-agent-followup-selection-faq.en.md) · [H5](enterprise-data-ai-20261223/enterprise-data-agent-followup/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261223/enterprise-data-agent-followup/cards.zh-CN.html)
> 公开官方接口合同与合成集成预算；只做架构/指导，不运行对话API、SQL、模型或真实历史，不测试问数准确率、授权有效性或跨云互通。 Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **把三层拆开**：conversation history帮助理解追问，analysis scope定义指标/期间/单位/过滤，query result snapshot说明实际数据与版本；一个conversation_id不能代替全部。
- **选A：单一原生入口加显式业务scope**，适合少量应用和一个受治理数据平台；仍需核当前调用身份、源权限、生成查询及答案范围，不把“平台记住了”当验收。
- **选B：共享跨入口编排与scope合同**，适合多个业务应用/平台；按原生状态模型管理历史与查询生命周期，不制造通用messages/session DTO。[H1–H7]
- **明确原生限制**：Cortex Analyst支持多轮问题，但官方说明不能读取之前SQL查询结果来回答“第二个产品的收入”等位置指代；需要显式确定产品键/受审结果引用，不能猜。[H4]
- **saved agent≠saved conversation**：BigQuery ConversationReference有状态，而DataAgentContext/InlineContext在API级无状态；ADK等框架记住会话也不自动改变该API合同。[H6]

## 🎯 客户与架构师 Q&A

### Q1: 第一问“Q4华东净销售额”，追问“那上海呢”，应用要保留什么？

先把拟分析scope显式化：指标ID/版本、日历/期间、币种/单位、允许过滤、来源与结果水位，以及当前有效调用身份。追问若只改变城市，不应默默丢掉Q4或把净销售额改成含税订单额。展示完整解释摘要，并核生成的SQL/DAX/KQL及发布范围。本文是架构建议，不提供NLP解析器，也没有模型真实回答可以证明这些字段被继承。

### Q2: Fabric、Genie和Cortex Analyst各自保管的是什么？

Fabric文档描述跨会话历史及其清理/保留，同时源查询仍受用户权限和read-only合同约束；历史保留不是数据库快照或全部接口统一TTL。[H1][H2] Genie Chat mode API提供有状态追问，Agent/Management模式与运行入口不同，需具备agent及底层Unity Catalog访问权限。[H3] Cortex Analyst多轮由请求传入按时间排列的messages，主文说明每次处理完整历史并增加相应计算工作；它生成SQL，不应被当作所有Cortex产品的统一状态/执行API。[H4][H5]

### Q3: 为什么“上一张表的第二个产品”可能需要澄清，而不是继续补一句话？

语言历史与真实查询结果不是同一数据。Cortex Analyst明确不访问之前SQL结果，所以不能凭第一条结果列表定位“第二个产品”。[H4] 即使某应用保存了结果，也要绑定稳定结果引用/实体键、原查询scope、排序、源版本、受众与有效权限；否则分页、并列排序、数据刷新或用户切换都可能改变“第二个”。不要把答案中的显示位置直接当业务主键，也不把旧结果引用当新查询授权。

### Q4: BigQuery和AWS为什么不能共用一个sessionId封装？

BigQuery ConversationReference继续API托管历史；DataAgentContext引用已保存agent却仍无状态，InlineContext也由应用提供上下文，框架内部session不等于API保管历史。[H6] AWS这里核的是Bedrock KB RetrieveAndGenerate：首次由服务生成sessionId，后续同一会话复用；当前文档还说明managed knowledge bases需使用其他操作。[H7] 这些都不是可互换字段，不能拿某个KB接口的生命周期外推全部AWS Lakehouse/Agent服务。

### Q5: 身份、问题意图或数据源变了，是否只要沿用同一聊天线程？

不要把线程延续当通行证。由可信后端重新确定当前身份、源授权与业务scope；歧义时澄清，明显换主题时显式重建scope或开新会话，并给出用户可理解的范围摘要。历史内容不是权威业务规则，也不应携带权限覆盖。新鲜度要求则核结果/源版本与缓存合同；sessionId不能证明“最新数据”或“与上次同一快照”。会话删除也不自动认证其他系统中的结果日志、导出或派生副本已删除。

### Q6: PoC和TCO怎么比，而不是做一个能聊天的演示？

测试只改城市、显式改期间、取消过滤、同名指标、结果位置指代、用户/权限变化、换源/刷新、重启/清空历史等场景，分别核语言解释、查询scope、原生状态、结果范围与审计。不要只看HTTP成功或像样的答案。成本另计每轮history/token、查询计算、结果保留、身份/日志和适配维护。本例A=2000+300N、B=8600+80N在30个消费应用相交，仅合成集成工程预算，不是模型/云价格、上下文限制或编排效果。

## 🧭 架构、决策树与时序

可信身份与显式analysis scope独立于聊天历史；原生会话适配器按各自接口供历史，受审查询产生绑定版本的结果引用，答案发布前再核scope/受众与新鲜度。

```mermaid
flowchart TD
 A[企业多轮问数] --> B{单一平台/少量应用?}
 B -->|是| C[原生会话入口+显式analysis scope]
 B -->|多入口/多平台| D[共享scope与原生会话适配]
 C --> E[核history供应方式与当前身份]
 D --> E
 E --> F{追问scope/结果指代明确?}
 F -->|否| G[澄清/重建scope; 不猜默认]
 F -->|是| H[受审查询+版本化结果引用]
 H --> I[核范围/受众/水位后发布答案]
```

```mermaid
flowchart LR
 U[Authenticated follow-up] --> S[Explicit analysis-scope proposal]
 H[Native or application-owned history] --> A[Version-specific conversation adapter]
 S --> A
 C[Current identity and source permissions] --> Q[Reviewed read-only query path]
 A --> Q
 Q --> R[Native job and typed result reference]
 R --> V[Scope audience freshness and entity-reference review]
 V --> O[Answer with full scope and evidence]
 M[Metric and source versions] -.-> V
```

```mermaid
sequenceDiagram
 participant U as Business user
 participant B as Trusted application
 participant N as Native conversation API
 participant Q as Query/result path
 U->>B: Follow-up question
 B->>B: Resolve current identity and explicit scope proposal
 B->>N: Correct native history/context mode
 N-->>B: Query proposal or native response
 B->>Q: Approved read path under effective permissions
 Q-->>B: Versioned result and scope evidence
 B-->>U: Supported scoped answer or clarification
 Note over B,Q: History is not permission, a snapshot or a result-position key
```

![多轮问数：聊天历史、业务scope与结果快照三层分离](enterprise-data-ai-20261223/enterprise-data-agent-followup/architecture.zh-CN.svg)

**conversation_id、保存的agent、框架session、历史文本或一个旧结果，都不能单独认证当前权限、业务口径、新鲜度或结果指代。**

## 📊 平台与架构选型矩阵

| 入口 | 适用画像 | 历史/状态合同 | 工程与治理 | TCO/PoC待核 |
| --- | --- | --- | --- | --- |
| Fabric data agent [H1][H2] | OneLake/语义模型主栈 | 原生history/清理与源查询权限分别处理 | 按实际消费入口/地区与scope版本核 | 容量/历史/源计算/日志；无会话PoC |
| Genie Chat mode API [H3] | Unity Catalog与原生Chat应用 | stateful follow-up；模式/管理接口分开 | 当前caller权限、conversation与SQL结果引用分开 | SQL/API/history与适配；不以线程认证答案 |
| Cortex Analyst [H4][H5] | 语义view/SQL生成应用 | 应用供完整messages；旧SQL结果不可自动引用 | 生成SQL与执行/结果scope分别核 | 完整历史/查询计算/应用结果管理 |
| BigQuery Conversational Analytics [H6] | BigQuery与ADK/应用组合 | conversation reference stateful；saved-agent context仍stateless | 框架state与API state分开；按模式供history | history/token/query/适配；搜索证据 |
| AWS Bedrock KB path [H7] | KB结构化/文档问答应用 | 此API sessionId由服务首建；managed KB另有操作 | KB入口不等于所有AWS会话；身份/scope独立 | 推理/检索/结构化查询/历史与审计 |

对比的是已核的具体入口，不是五家Agent API可互换或全部产品能力的总表。语义模型、conversation、job、result与权限是不同对象。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：N为消费应用数；A少量单平台应用集成预算2000+300N，B共享多入口编排预算8600+80N。两者都需要显式scope与当前授权；未包含全部native推理/查询/history价格，也不假设共享后回答更准确。

`A = 2000 + volume × 300; B = 8600 + volume × 80`

| 消费应用数 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 3 | 2,900 | 8,840 |
| 30 | 11,000 | 11,000 |
| 100 | 32,000 | 16,600 |

合成集成预算交点: **30** consuming applications. 30仅对应这些教学工程预算，不是上下文窗口、并发上限、云成本或应建共享层的门槛。

本轮只有公开接口合同、六段FAQ、架构与预算交互；没有NLP scope解析器、实际对话历史、native API、SQL执行、权限验证或模型准确率实验。页面结构/交互通过不证明真实追问继承正确。


## 🛠️ 售前与生产落地 Checklist

- [ ] 分开chat history、analysis scope、native job与result snapshot
- [ ] 按当前入口核谁存history及每轮应传什么
- [ ] 显式记录指标/期间/单位/过滤和来源版本
- [ ] 每轮绑定当前有效用户与底层源权限
- [ ] 结果位置指代使用获准稳定引用/实体键，歧义先澄清
- [ ] 用户/意图/源变化显式重建scope或会话
- [ ] 答案显示完整scope、水位和exact/approx等方法
- [ ] 按原生合同处理清空/保留与其他副本生命周期
- [ ] 逐案native PoC核追问，不以HTTP/会话ID或语言流畅度验收

### 每日能力突破雷达（已核验与未核验分开）

当班接口能力追踪：Genie API现行文档明确stateful Chat与其他模式分开；BigQuery的saved-agent引用可仍为stateless；Cortex Analyst多轮明确不读取上次SQL结果。[H3–H6] 这些是当前合同核验，不包装成12月23日新发，也不推断客户已部署。目的在于把“能聊下去”与“指标/结果正确”分开。

### Sources / 来源

- **[H1] [Fabric data agent tenant settings](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-tenant-settings)** — Official page fetched. Describes cross-session history, up to28days if not cleared, regional handling and non-Fabric consumer boundaries. Not an API/session lifetime guarantee for every entry point.; accessed 2026-12-24.
- **[H2] [Fabric data agent concepts](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Official page fetched earlier this shift. Query generation, effective user permissions and read-only source access are distinct from conversation history and business-scope correctness.; accessed 2026-12-24.
- **[H3] [Genie Agents API](https://docs.databricks.com/aws/en/genie-agents/conversation-api)** — Official page fetched. Chat mode supports stateful history/follow-ups; mode/management APIs differ, and runtime access uses required agent and Unity Catalog permissions.; accessed 2026-12-24.
- **[H4] [Cortex Analyst multi-turn conversation](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst#label-analyst-multi-turn-conversation)** — Official main-page section fetched. Supply chronological messages; full history is processed per request. Analyst does not have access to results of earlier SQL queries for result-position references.; accessed 2026-12-24.
- **[H5] [Cortex Analyst REST API](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst/rest-api)** — Official page fetched. Generates SQL using semantic model/view and returns typed text/suggestions/sql blocks; the selected execution path and endpoint/SDK schema require separate validation.; accessed 2026-12-24.
- **[H6] [Conversational Analytics API state management](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/state-management)** — Official search excerpts verified; direct fetch failed. ConversationReference is stateful; DataAgentContext/InlineContext are stateless. Framework session state is not automatically API state.; accessed 2026-12-24.
- **[H7] [Bedrock RetrieveAndGenerate API](https://docs.aws.amazon.com/bedrock/latest/APIReference/API_agent-runtime_RetrieveAndGenerate.html)** — Official page fetched. Server generates first sessionId, reused for that conversation. Current API notes managed knowledge bases need other operations. This is a KB path, not a generic AWS lakehouse conversation API.; accessed 2026-12-24.

> 企业Data Agent多轮应用架构参考；公开来源与合成预算，AI辅助整理，需应用/数据/身份负责人审核。不是模型评测、真实授权或五云互通证明。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
