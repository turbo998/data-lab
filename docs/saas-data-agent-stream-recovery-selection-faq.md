# SaaS客户长问数接入选型 FAQ：Accepted、流式片段、Terminal与业务可交付是不同状态

> [English](saas-data-agent-stream-recovery-selection-faq.en.md) · [H5](enterprise-data-ai-20261221/saas-data-agent-stream-recovery/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261221/saas-data-agent-stream-recovery/cards.zh-CN.html)
> 合成stream恢复架构与离线JSON-event演示；无真实HTTP/SSE/gRPC、token、agent/query运行、断连/取消云工作或客户数据。 Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先定义应用状态**：开始输出或HTTP200不等完整答案。UI区分progress、暂存片段、terminal failed/incomplete、最终内容与当前业务交付授权；未知接受状态不能标成“未收费失败”。
- **Fabric组合 / Foundry**：Data Agent是query组件，Foundry agent/conversation/response是另一层编排与执行资源；stream/background不改变权限，也不能拿其中一个API事件名解析全部Microsoft端点。[R1][R2]
- **Databricks**：Genie One API Beta的output_item事件携带完整snapshot，要按index替换；terminal response.output为权威结果。Accepted后断流用保存IDs GET恢复，不盲目再POST；failed可在HTTP200内发生。[R3]
- **Snowflake**：Cortex SSE/JSON与typed events、partial/error/done要分清；当前durable background为GA但需threads与相应run恢复。不能沿旧“没有background”假设或把done当成功。[R4]
- **GCP / AWS**：Google stream含text/data/chart，A2A Preview还需capabilities/protocol检查；AgentCore按contentType与native SDK处理，session context不是通用幂等保证，不能强套Genie reducer。[R5][R6][R7]
- **共同门禁**：可信tenant/actor绑定native IDs、完成状态、source完整性/水位、取消回执与费用责任；保留最小诊断信息，不把敏感tool内容或内部thinking流无选择地显示/记录。

## 🎯 客户与架构师 Q&A

### Q1: 客户看见打字了，为何还不能显示“对账完成”？

经营query可能还有其他source、工具、数据校验或权限步骤。Text chunk只是交付过程，SQL/tool完成也不自动代表业务控制数齐全。UI把progress/draft与final分区，并显示明确失败、partial、incomplete或过期，不用空表/0元/默认成功补齐缺失。模型可读内容最后还需当前受众权限与业务scope检查。

### Q2: 微软两类组件怎样避免接错协议？

Fabric Data Agent查询后可由独立应用/orchestrator组合，不能据此把其endpoint当Foundry Responses API。Foundry agent是定义，conversation存history，response是执行单元；stream/background只改变收到结果的方式。按实际SDK/version、返回event schema和response ID读取状态，管理、query和MCP合同仍独立。此处比较组合架构，不断言Fabric所有query路径都支持相同stream方式。[R1][R2]

### Q3: Genie One的完整snapshot为什么不能像token delta一样append？

同output_index的added/updated/done事件携带该消息完整内容，反复append会复制旧表格/段落；terminal output还应整体作为权威结果，不把旧preview混回去。保存response.created的response/conversation IDs。Disconnect不取消response，已接受后用GET恢复；pre-created timeout或gateway error也可能已接受，不能据此安全地盲POST。Completed、failed、incomplete是不同终态，HTTP200也可能最终failed。[R3]

### Q4: Cortex与Genie能不能共用同一串event.type判断？

不能。Cortex有自己typed SSE schema和非stream JSON，stream中出错可能HTTP仍200并含error、partial response与done。Response聚合事件存在不等内容一定完整无error。当前background runs已GA，使用threads和run_id恢复有native要求，不能每次重连创建新run。逐provider保留error/warning与tool/source覆盖，不因为有自然语言片段就签业务完成。[R4]

### Q5: GCP和AWS为什么还要独立adapter？

Google Conversational Analytics会返回text/data/chart不同消息，A2A Preview还由agent card声明stream能力并发送status/artifact updates，不能都当字符串token。AWS AgentCore按contentType可能是SSE、JSON或其他runtime output，SDK与直接HTTPS/OAuth路径也有区别；runtimeSessionId维持context不等每次业务请求幂等。按官方SDK与应用schema做解码/状态，不把一个provider的JSON reducer当万能client。[R5][R6][R7]

### Q6: 本地reference到底覆盖了什么？

[封存输入/输出](enterprise-data-ai-20261221/saas-data-agent-stream-recovery/stream-evidence.json)在声明HTTP200的合成fixture里最终failed，final_text_available=false。genie-response-events.cjs仅处理声明过的Genie JSON事件子集：snapshot替换、terminal权威输出、相同replay幂等、冲突/乱序/跨IDs拒绝，已接受无terminal需GET，空观察保持unknown。它不解码SSE字节、不验证HTTP/auth、不持久化或调用API；final text可用也不授权业务交付。

### Q7: 怎样规划重试、取消、保留与实际成本？

区分明确未接受的rate-limit拒绝、接受后在途、接受未知、terminal可重试错误与业务重算。Backoff/重新POST必须按native合同、request IDs与owner政策，不能把client disconnect或cancel请求当云任务终止后立即释放预算预留。历史会话/响应留存、当前权限、source as-of、费用与产物生命周期分别治理，日志尽量保留IDs/状态/错误分类而不是credential或完整私密query结果。

### Q8: 售前PoC和TCO如何保持可比？

同问题、payload、身份、数据水位、tool scope与正确输出，测first progress到terminal再到获准交付，包含失败、partial、恢复、重发和持久state。合成A逐provider分散接入与B统一response-state broker在700千次检查/月相交仅为治理预算，不是token/query/GET价格或真正response时延。原生usage、在途费用、重复执行、history storage与运维另需quote；本轮未运行云接口。

## 🧭 架构、决策树与时序

Provider adapter保留native身份、ID、事件与错误语义，统一应用状态机但不抹平provider差异；业务交付仍单独核验权限、完整性与水位。

```mermaid
flowchart TD
 A[客户经营query] --> B[可信身份/tenant/请求合同]
 B --> C[Native adapter明确protocol与IDs]
 C --> D{接受状态?}
 D -->|未知| U[核对native接受 不盲POST]
 D -->|已接受| P[Progress/snapshot暂存]
 P --> T{终态?}
 T -->|未收到/断连| G[使用已授权IDs恢复GET/native run]
 T -->|failed/incomplete| F[显式失败/partial 不交付成功]
 T -->|completed| V[校验权威output与source/权限/水位]
 V --> O[获准final交付]
 G --> T
```

```mermaid
flowchart LR
 U[Authorized customer] --> B[Trusted request/tenant broker]
 B --> A[Provider-specific adapter]
 A --> P[Native query/agent response]
 P --> S[Progress/snapshot buffer]
 P --> I[Accepted conversation/response/run IDs]
 P --> T[Terminal result/errors/warnings]
 I --> R[Authorized recovery GET/native stream]
 R --> T
 S --> G[Business delivery gate]
 T --> G
 V[Current rights/source controls/as-of] --> G
 G --> U
 I --> L[Inflight/retention/cost ledger]
 T --> L
```

```mermaid
sequenceDiagram
 participant U as Customer
 participant B as Broker
 participant P as Provider
 participant S as State reducer
 participant G as Delivery gate
 U->>B: Approved scoped question
 B->>P: New request only under native contract
 P-->>S: Acceptance IDs and progress/snapshots
 Note over B,S: Save IDs before relying on stream completion
 B->>P: Recover existing authorized response if disconnected
 P-->>S: Authoritative terminal output or error
 S->>G: Explicit status/content/source evidence
 G-->>U: Approved final or visible failure/partial
 Note over S,G: Terminal text isn't business approval
```

![客户长问数：接受、片段、终态、恢复与交付分层](enterprise-data-ai-20261221/saas-data-agent-stream-recovery/architecture.zh-CN.svg)

**Streaming结束、done字符串或HTTP200不是业务成功；未知接受、在途和partial不能伪装成未执行、零费用或final答案。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用客户 | 传输/状态边界 | 工程运维责任 | TCO/待验项 |
| --- | --- | --- | --- | --- |
| Fabric组合/Foundry [R1][R2] | 自建客户问数Portal | Query工具与orchestrator response不是同API | SDK/version/response-history/业务gate | Query/model/状态/保留/ops |
| Databricks [R3] | Genie One API Beta | Full snapshot/权威terminal/HTTP200fail | Index替换/IDs/GET/未知接受/并发 | Chat/query/恢复/重复/存储 |
| Snowflake [R4] | Cortex Agent应用 | Typed SSE/JSON/background threads不同 | Error/done/partial/run_id/权限/回执 | Warehouse/model/background/state |
| GCP [R5][R6] | BQ/CA API/A2A组合 | Text/data/chart与A2A Preview能力不同 | Typed artifacts/protocol/citations/context | API/query/结构化输出/状态 |
| AWS [R7] | AgentCore自定义应用 | ContentType/SDK/session不同 | Frame解码/应用schema/身份/重试scope | Runtime/model/在途/状态/ops |

统一业务状态不是统一wire schema；不能把标准SSE、provider事件名与业务幂等当同一规范或互通认证。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A分散stream接入协调与B统一response-state broker治理，volume千次同scope状态检查/月。Native费用/时延/互通未测，不是每token/API价格。

`A = 4500 + volume × 24; B = 18500 + volume × 4`

| 千次响应状态检查/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 6,900 | 18,900 |
| 700 | 21,300 | 21,300 |
| 3,000 | 76,500 | 30,500 |

合成响应治理交点: **700** thousand matched response-state checks/month. 700千次仅工程协调预算交点，不证明响应更快、失败率更低或所有provider可用同client。

同身份/问题/数据/source scope，覆盖snapshot重放/乱序、HTTP200fail、缺terminal、未知接受、恢复/取消、权威输出与history权限；本轮仅离线事件一致性。


## 🛠️ 售前与生产落地 Checklist

- [ ] 每provider明确SDK/version/contentType/event schema
- [ ] 接受ID与tenant/actor绑定并先持久化
- [ ] 按snapshot/delta语义组装，不盲目append
- [ ] Completed/failed/incomplete/unknown保持分开
- [ ] 断流恢复已有请求，不把timeout当未接受
- [ ] 最终output仍查source完整性/权限/as-of
- [ ] Cancel请求不当终止证明，保留在途费用责任
- [ ] 最小日志/retention治理，不泄漏credential或私密内容

### 每日能力突破雷达（已核验与未核验分开）

当前原文核验：Genie One API Beta有权威snapshot/GET恢复与HTTP200 failed；Cortex background runs已GA且需threads，stream与非stream不同；Google A2A仍Preview，AgentCore按contentType与runtime schema处理。未声称今日launch、SDK互通测试或真实云执行。[R3][R4][R6][R7]

### Sources / 来源

- **[R1] [Fabric Data Agent component scope](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Governed data-query component can participate in external orchestration; this study doesn't assert its query endpoint is the same API as Foundry Responses.; accessed 2026-12-22.
- **[R2] [Foundry agents, conversations and responses](https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/runtime-components)** — Separate persisted configuration/history and response execution; streaming/background change delivery, not identity or business approval.; accessed 2026-12-22.
- **[R3] [Genie One API stream/recovery contract](https://learn.microsoft.com/en-us/azure/databricks/genie-one/api)** — Beta; replace full message snapshots by output_index, authoritative terminal output, failed/incomplete versus HTTP200, GET recovery with accepted IDs and uncertain pre-creation errors.; accessed 2026-12-22.
- **[R4] [Cortex Agents Run API](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents-run)** — SSE or JSON, typed events, partial/error/done semantics; durable background GA requires threads and has native run recovery, not a generic new POST.; accessed 2026-12-22.
- **[R5] [Conversational Analytics stream architecture](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/key-concepts)** — Responses can interleave text/data/charts and stateful/stateless context; don't flatten every message into final answer text.; accessed 2026-12-22.
- **[R6] [Conversational Analytics A2A](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/orchestrate-agents-a2a)** — Preview; inspect agent-card streaming/protocol capabilities and typed status/artifact updates separately from core chat transport.; accessed 2026-12-22.
- **[R7] [Invoke AgentCore Runtime](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-invoke-agent.html)** — Content-type-dependent streaming/JSON and runtime sessions; application payload and SDK framing aren't Genie events or an automatic business idempotency guarantee.; accessed 2026-12-22.

> 企业流式问数与离线provider子集reference；无网络/auth/SSE字节测试、云query、模型调用、取消、账号或资源变更，不是模型/API性能benchmark。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
