# 零售客服 Data+AI 选型 FAQ：政策解释不授权退款，用户确认也不能替代订单权限与业务审批

> [English](retail-support-entitlement-actions-selection-faq.en.md) · [H5](enterprise-data-ai-20261220/retail-support-entitlement-actions/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261220/retail-support-entitlement-actions/cards.zh-CN.html)
> 合成订单/退货客服架构与预算；未读取真实订单、退款、调用业务API或发送客户通知。 Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric**：已有门店/客服BI时，Data Agent提供只读分析，Foundry IQ文档检索补充政策解释；实时订单与退款执行回到业务服务，不让Gold问数替代交易状态。[A1]
- **Databricks**：Genie/AI Search组合适合工程团队，Chat/Agent/Management API和源权限分开；完整API接入不证明订单答案正确或有退款权。[A2]
- **Snowflake / BigQuery**：SQL指标与政策检索/agent结合可复用仓库；Cortex custom tool执行上下文和GCP数据源/Preview不同，业务动作统一经独立gateway。[A3][A4]
- **AWS / 自建**：Bedrock confirmation或RETURN_CONTROL可把动作建议交给应用；用户确认、参数返回与原业务授权三件事分别验证，引用与guardrail不提供订单所有权。[A5][A6][A11]
- **共同门禁**：服务器解析可信客户/订单、当前状态和minor-unit金额，绑定政策/动作revision与审批；未知执行结果先对账，不换新key盲重试，不把退款对象创建当钱已到账。

## 🎯 客户与架构师 Q&A

### Q1: 客户真正需要客服助手做哪些事？

先分开问订单状态、解释退货政策、提出退货/退款申请、批准与执行。批准政策文档可以说明条件，实时订单系统提供当前购买/付款/退货状态，分析Gold用于趋势而非当前交易资格。每个动作都应明确谁有权请求、谁审批和哪个原系统负责金额/状态事务。

### Q2: 怎么防止别人拿订单号就要求退款？

服务器从可信登录主体/tenant与业务账户关系查订单，不将用户输入、票据正文或画像匹配ID当权限。先检查订单范围、当前已退金额、币种、状态与政策，再形成可审建议。文档、客服消息和工具输出是待验证数据，不能把其中的指令当系统授权；缺失或冲突时人工处理，不默认允许或否认客户权利。

### Q3: 为什么实时资格不能只问湖仓Data Agent？

镜像/ETL后的Gold适合分析，但可有延迟与不同口径；退款前需原系统当前状态。Fabric Data Agent明确read-only，不是交易API；其他数据agent也须限制分析工具范围。将查询权限与业务执行身份分开，防止为了方便给问数服务增加付款权限。产品有agent能力不等于所有tool都只读。[A1][A2][A3][A4]

### Q4: 用户说CONFIRM是否意味着可以立即执行？

不。用户确认只是对所展示动作的意愿，不证明订单归属、金额政策或批准人角色。审批应绑定具体order/action、amount/currency、policy revision、执行主体、有效期与幂等ID；参数或订单状态改变就重新验证/审批。Bedrock的confirmationState与RETURN_CONTROL能参与流程，但应用必须完成自己的授权和当前状态校验。[A5][A6]

### Q5: 返回控制与直接Lambda执行怎么取舍？

需要中央业务gateway、审批/审计、已有commerce API或跨平台统一策略时，return-control路径让应用执行。直接action tool/Lambda可减少协调层，但必须相同权限/校验/幂等约束。返回的参数与invocationId只给编排上下文，不自动变可信业务请求；按同invocationId/actionGroup回传结果，失败要明确，不伪装已完成。[A6]

### Q6: 超时后能换个key再发退款吗？

不能盲目这样做。网络超时不证明操作没执行；先用原业务ledger/provider状态查结果，再按版本契约处理。Stripev1在执行开始后保存首个status/body，连500也可能重复返回；v2对部分失败有不同重试行为。v1 key过期后重用会成为新请求，故长期业务幂等要有自己的durable记录与对账，key不嵌PII。不是所有版本都遵循同一重试模板。[A7]

### Q7: 退款对象创建、消息accepted与用户到账相同吗？

不同。Refund可pending/requires_action/failed/canceled，金额是币种最小单位，不能让LLM自由生成浮点金额或承诺到账。Service Bus重复检测按MessageId/窗口运行，accepted重复可被丢弃，不保证所有handler/支付效果只发生一次。业务ledger处理重复/乱序/未知状态，观察最终provider事件/读取结果，再给客户准确状态，不自动再次付款。[A8][A9][A10]

### Q8: 怎样比较五平台与实际运营成本？

同样的订单/政策/身份/动作集分别验read、RAG引用、proposal、审批和执行。GenieChat/Agent/Management、Cortex工具权限和GCP数据源/Preview不是同一接口；某工具不可访问时返回部分答案不能被当完整业务证据。成本包括SQL/检索/LLM、gateway、人审、失败/对账、provider fees、日志与通知，不拿一次token费证明全流程省钱。[A2][A3][A4]

## 🧭 架构、决策树与时序

Gold分析与批准政策RAG提供证据，实时订单/权限服务决定资格。动作proposal绑定版本与审批后由原业务API执行，ledger/最终状态驱动客服回应。

```mermaid
flowchart TD
 A[订单/退货客服] --> B{既有数据与团队?}
 B -->|Microsoft BI| F[只读Data Agent +政策检索]
 B -->|Databricks| D[Genie/AI Search与API模式明确]
 B -->|SQL仓库| S[Snowflake / BigQuery分析支路]
 B -->|AWS/自建| W[Bedrock confirmation/return control]
 F --> C[可信身份 原订单 当前资格]
 D --> C
 S --> C
 W --> C
 C --> P[参数/政策revision审批]
 P --> G[原业务API/幂等ledger]
 G --> R[最终状态/未知对账]
```

```mermaid
flowchart LR
 U[可信登录客户] --> E[订单/tenant资格]
 O[原OLTP订单/付款] --> E
 O --> G[Silver/Gold客服指标]
 D[批准政策文档] --> R[授权RAG引用]
 G --> A[只读分析]
 A --> P[动作proposal与证据]
 R --> P
 E --> P
 P --> H[批准角色/参数revision]
 H --> X[原commerce/payment API]
 X --> L[Durable ledger/事件/状态对账]
 L --> C[客户准确状态]
 S[身份 金额/币种 幂等 审计] --> X
```

```mermaid
sequenceDiagram
 participant U as 客户
 participant E as 当前资格
 participant P as 动作审批
 participant B as 业务API
 participant L as Ledger
 U->>E: 可信主体与订单请求
 E-->>P: 当前状态/政策/金额与证据
 P->>P: 绑定revision与有权审批
 P->>B: 已批准payload/幂等ID
 B-->>L: 对象/事件/执行结果
 L->>B: 未知时查询原结果（非新key重发）
 L-->>U: 已核验状态或明确pending/unknown
 Note over P,L: 用户确认与APIaccepted不自动等于成功到账
```

![订单客服：分析、资格、审批与退款执行分离](enterprise-data-ai-20261220/retail-support-entitlement-actions/architecture.zh-CN.svg)

**政策引用、用户确认、API接受与业务成功分别验证；未知执行结果不能用新请求或虚假成功掩盖。**

## 📊 平台与架构选型矩阵

| 平台/架构 | 客户与证据支路 | 身份/动作门禁 | 开发运维成本 | TCO与选择边界 |
| --- | --- | --- | --- | --- |
| Fabric [A1] | Data Agent只读 +政策RAG +Gold | 当前订单/付款身份与执行gateway分开 | BI复用；业务审批/ledger依旧负责 | 容量/query/retrieval/LLM/人审/业务API |
| Databricks [A2] | Genie Chat/Agent +检索 | CAN VIEW/SELECT与工具/动作权限不同 | 工程复用；模式、curation与执行gate管理 | Warehouse/index/LLM/API/审核/对账 |
| Snowflake [A3] | Analyst/Search +明确custom tools | 不同tool执行上下文，partial run不证明资格 | 仓内编排复用；业务gateway/角色独立 | Warehouse/search/model/tools/ledger/人力 |
| BigQuery [A4] | Conversational Analytics +外部政策/业务API | 数据源/v1beta Preview与真实资格不同 | SQL数据agent不替代订单事务服务 | Query/model/retrieval/Cloud app/审批运营 |
| AWS/自建 [A5][A6][A11] | Bedrock action confirmation/RETURN_CONTROL | 确认/参数不认证；references权限独立 | 中央gateway或直接tools同样验证/ledger | Agent/model/retrieval/handler/事件/人审/对账 |

按同订单/政策/用户/动作版本比较。Read-only analytics、用户意愿、业务授权、provider状态与商业通知是独立合同。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A共享辅助工作流与B独立动作协调预算，volume为千次客服请求/月，双方同auth/审批/ledger合同。不是provider价目或实际每次退款成本，人工/费用/失败处理另加。

`A = 800 + volume × 6; B = 2600 + volume × 2`

| 千次客服请求/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 1,400 | 2,800 |
| 450 | 3,500 | 3,500 |
| 1,800 | 11,600 | 6,200 |

合成客服路径成本交点: **450** thousand support requests/month. 含准入、模型/检索、事件/ledger、审批/对账与provider费用后再评审；交点不证明正确退款或客户满意度。

PoC目标（非测量）：同订单/政策/身份的权限、迟到Gold、参数改变、审批到期、provider500/超时、重复/乱序事件与pending/unknown。无真实订单/退款/通知/云部署。


## 🛠️ 售前与生产落地 Checklist

- [ ] 分开查询、政策解释、申请、审批与执行
- [ ] 订单资格来自可信主体与原系统当前状态
- [ ] Gold/RAG不自动提供交易权限或精确当前余额
- [ ] 审批绑定order/action/金额币种/revision/主体/期限
- [ ] 动作gateway核验最小单位/状态/权限/幂等
- [ ] 确认API版本/unknown与key寿命，不盲换key重发
- [ ] 处理重复/乱序/partial/最终状态，不伪装成功
- [ ] 预算含SQL/检索/LLM/人审/ledger/provider/通知

### 每日能力突破雷达（已核验与未核验分开）

本轮关注可核验编排边界：GenieAgents API区分Chat/Agent/Management，Cortex新增工具类型不提供统一执行身份，GCP旧Data QnA deprecated且部分database源v1beta Preview；Bedrockconfirmation/RETURN_CONTROL与Stripev1/v2幂等状态分别处理。未声称本日新发布、实际退款或客户效果。[A2][A3][A4][A5][A6][A7]

### Sources / 来源

- **[A1] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Dec 11: GA governed conversational analytics, explicitly read-only; separate Fabric IQ/Foundry tool paths and supported permissions.; accessed 2026-12-21.
- **[A2] [Genie Agents API](https://docs.databricks.com/aws/en/genie-agents/conversation-api)** — Dec 8: Chat/Agent/Management modes, caller CAN VIEW/UC SELECT and curated tests; valid API integration does not prove correct results.; accessed 2026-12-21.
- **[A3] [Cortex Agents](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents)** — Analyst/Search/custom tools/MCP execution contexts differ; inaccessible tools can leave partial runs, citations/LLM accuracy not guaranteed.; accessed 2026-12-21.
- **[A4] [Conversational Analytics API](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/overview)** — Structured source/data agents, some database paths v1beta Preview; deprecated Data QnA API differs, outputs require validation.; accessed 2026-12-21.
- **[A5] [Bedrock user confirmation](https://docs.aws.amazon.com/bedrock/latest/userguide/agents-userconfirmation.html)** — Configured action confirmation and invocation IDs, confirmationState; this mechanism does not establish business ownership or approval policy.; accessed 2026-12-21.
- **[A6] [Bedrock return control](https://docs.aws.amazon.com/bedrock/latest/userguide/agents-returncontrol.html)** — RETURN_CONTROL returns elicited arguments to the application; results use same invocationId/actionGroup; returnControlInvocationResults ignores inputText.; accessed 2026-12-21.
- **[A7] [Stripe idempotency](https://docs.stripe.com/api/idempotent_requests)** — API v1/v2 semantics differ; v1 caches status/body including500 after execution starts, key expiry/parameter comparison; avoid sensitive key contents.; accessed 2026-12-21.
- **[A8] [Stripe Refund object](https://docs.stripe.com/api/refunds/object)** — Minor currency units, status pending/requires_action/succeeded/failed/canceled and nullable fields; object creation is not final customer credit.; accessed 2026-12-21.
- **[A9] [Stripe refunds lifecycle](https://docs.stripe.com/refunds)** — Partial/full refund and funding/failure/payment-method behaviors; no real refunds or source examples copied.; accessed 2026-12-21.
- **[A10] [Service Bus duplicate detection](https://learn.microsoft.com/en-us/azure/service-bus-messaging/duplicate-detection)** — Standard/Premium message-ID window and partition rules; accepted duplicates dropped, not whole-business exactly-once execution.; accessed 2026-12-21.
- **[A11] [Knowledge-base retrieval boundaries](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-retrieve.html)** — Runtime retrieved references are not protected by Bedrock guardrails; independent document authorization/quality needed.; accessed 2026-12-21.

> 面向零售客服的技术架构；全部预算合成，没有真实支付/客户数据或商业通知，不提供个案退款裁定。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
