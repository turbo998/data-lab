# 财务自然语言问数选型 FAQ：“本月净收入”为什么不能只靠换一个更强的 Data Agent？

> [English](finance-data-agent-semantic-execution-selection-selection-faq.en.md) · [H5](enterprise-data-ai-20261222/finance-data-agent-semantic-execution-selection/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261222/finance-data-agent-semantic-execution-selection/cards.zh-CN.html)
> 企业问数语义与执行架构、合成预算；不连接财务库、创建Agent/ontology、执行SQL/DAX、导入配置或运行模型评测。 Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先把问题变成业务合同**：净/毛收入、订单/支付日期、财务月/自然月、报告币/汇率、退款、水位、受众与指标版本明确后，才比较Agent。
- **选原生Agent**：已有受治理Fabric/Power BI、UC/Genie、Snowflake语义或其他生态，能复用指标/身份/运维；**选受控自建**：确需跨平台、强执行门禁且团队能承担语义/网关/评测，不是给LLM数据库管理员权限。
- **生成、执行、取全与解释是四道验收**：返回SQL不等于已执行，执行成功不等于取全，更不证明问题口径正确。
- **示例机制不等价**：Fabric Preview模板命中直接跑author DAX；Snowflake VQR用相关已验证逻辑辅助生成；Genie trusted assets又有自身合同，不能统一叫“有例子就保证正确”。[P2][P4–P6]
- **当前Fabric基本Data Agent已GA，但子能力分开**：高级DAX标准runtime为GA，模板/部分source配置及Ontology Agent仍有Preview范围。[P1–P3]
- **五平台+自建按语义、身份与执行路径选**：metadata、ontology、knowledge store、semantic view、Topic和普通prompt都不是同一种权限或业务批准。

## 🎯 客户与架构师 Q&A

### Q1: 为什么同一句“本月净收入”，几个Agent可能都答得很自信却不一样？

先确认net是扣退款、折扣、税还是其他项，month是财务期间还是自然月，使用订单、履约、支付还是到账日期，币种/汇率和关账重述版本是什么。这些由Finance owner在指标产品中批准，不让LLM根据字段名猜。Agent应澄清歧义或显式呈现获准默认；具体原生澄清行为需要PoC。更强模型不能自动修复重复join、缺汇率、迟到退款或错误日期维度，显示了一个数也不代表可以用于正式报送。

### Q2: 语义模型、Ontology、knowledge store和prompt究竟分别做什么？

语义产品定义业务指标、维度、关系和版本；ontology可组织实体/关系与来源绑定；agent context/knowledge store提供路由、同义词、示例与解释提示。当前Genie knowledge store为agent-local，不直接改UC metadata；Fabric source schema选择是聚焦机制，不替代模型权限。[P2][P4] Prompt只是其中一层上下文，不是数据质量、身份授权或执行引擎。用清晰Gold/显式指标承载必须复用的规则，再按各平台机制配置，而不是把全部财务逻辑塞成长提示词。

### Q3: Fabric Data Agent与Ontology Agent可以混成一个产品承诺吗？

不能。当前Fabric Data Agent概览为GA，按请求用户权限执行只读SQL/DAX/KQL等路径；语义source的高级DAX标准runtime也是GA，但部分source配置/示例模板为Preview。[P1][P2] Ontology Agent是另一Preview体验，Plan可发现/草拟/查询，Act才应用ontology定义变更，使用委派身份且有地域/对话保护限制。[P3] 这不把财务只读Data Agent变成可改业务账的授权。作者配置与最终用户查询分角色；保护或地域不匹配时停止/选合规替代，不降低CMK要求或开启未经批准的跨geo处理。

### Q4: 为什么导入Prep data for AI后，原来的verified answers可能不再起作用？

当前文档说import复制支持的schema/instructions，不导入verified answers；之后该Data Agent使用自己的source配置，不再实时读取模型Prep-for-AI设置。再次import会覆盖已有source配置。[P2] 这不是live同步，也不是自动把旧visual验证场景转成新模板。应保存配置revision、盘点旧场景、重建并验证必要示例后再发布。模板命中会直接执行已写DAX并填参数，未命中则走生成路径；“支持模板”不等于默认硬性禁止任意生成。若组织只许批准模板，必须核native是否满足该门禁或采用独立受控网关，不能靠提示词假装强制。

### Q5: Genie、Cortex Analyst、GCP与AWS怎样比较才不偷换执行阶段？

Genie当前分Chat结构化与Agent mode多步/文件/MCP等路径，示例、trusted assets与evaluation benchmark用途不同；生成SQL只读不代表外接工具都无副作用。[P4] Cortex Analyst此REST方法生成SQL并返回text/suggestions/sql块，VQR为相似问题提供逻辑SQL依据；应用执行与Cortex Agents编排另核，不能把VQR等同直接模板执行。[P5][P6] GCP全文现已核对：context/SQL/Python、stateful/stateless、源Preview与IAM角色不同，Agent Viewer仅查看详情，Chat需Agent User；A2A委派不替代来源/受众验证。[P7] AWS Quick Topics有dataset enrichment/relationships/instructions、作者/查看者权限，SPICE与Direct Query不能同Topic混用，runtime join有dataset RLS。[P8] 所有路径仍需验证粒度/指标与有效执行身份。

### Q6: 自建Text-to-SQL怎样才是可交付架构，而不是LLM直连？

把业务词典/指标合同、允许的表列/语义对象、调用者身份、数据库最小只读角色、结构化查询检查、超时/用量与结果取全分层。使用成熟SQL解析/数据库权限等既有机制，不用字符串黑名单或提示词当唯一控制；应用不能为方便改用超范围共享身份。多Agent/工具委派需明确上下文与受众，不自动继承授权。答案包含单位、期间、指标/查询/数据版本与限制；无法满足范围或证据时明确拒绝/不足。财务写入、过账、付款与元数据发布保持独立批准，本轮不实现或测试任何生产网关。

### Q7: 怎样评估质量与TCO，避免把示例库变成虚高成绩？

把作者示例/模板、调优问题和独立获准验收集分开，覆盖指标/日期/币种歧义、同义表达、无答案、拒绝、join/空值、结果分页、schema/配置修订与权限变化。Genie文档明确benchmark用于评估，不用作context调优。[P4] 原生模板或VQR命中不是全问题准确率；先核数值/范围/身份/取全，再测端到端延迟、查询量和成本。本轮没有执行，不能出准确率排行。N百万同scope问题/月，合成A原生集成=3000+50N、B受控自建=11000+10N在200相交；固定语义/身份、模型/工具与SLO范围，计许可/容量、推理、查询、语义维护、网关、日志/评测和运维，非任何厂商报价。

## 🧭 架构、决策树与时序

Finance指标与受众合同先行，来源路由/上下文、查询生成或模板、原生授权执行、结果完整性与答案解释分别留证；作者变更与业务操作另审批。

```mermaid
flowchart TD
 A[财务自然语言问数] --> B[批准指标/期间/币种/受众与水位]
 B --> C{已有合格原生语义/身份生态?}
 C -->|是| D[评估匹配的native Data Agent]
 C -->|跨平台/硬门禁| E[评估可运维的受控自建网关]
 D --> F[核context/template/VQR与执行阶段]
 E --> F
 F --> G[同问题验证口径/权限/取全/版本]
 G --> H{歧义/越界/不足或未测?}
 H -->|是| I[澄清/拒绝/明确限制; 不伪造答案]
 H -->|否| J[发布带单位/期间/版本的结果]
 J --> K[财务报送/过账/元数据更改独立批准]
```

```mermaid
flowchart LR
 U[Financial question and caller identity] --> B[Approved business semantics]
 B --> C[Agent routing and scoped context]
 C --> T[Qualified authored-template path]
 C --> G[Qualified query-generation path]
 T --> E[Native read-only execution with caller scope]
 G --> E
 E --> R[Result coverage and value checks]
 R --> A[Answer with units period revisions and watermark]
 D[Versioned Gold metrics and semantic objects] --> E
 P[Source identity access and governance policies] --> E
 V[Authoring/configuration review] --> C
 A --> O[Separate reporting/posting approval]
```

```mermaid
sequenceDiagram
 participant U as Finance user
 participant A as Analytical agent
 participant S as Semantic/query layer
 participant E as Authorized engine
 participant V as Result gate
 U->>A: Question with authenticated identity
 A->>S: Resolve metric period currency and source
 S-->>A: Approved definition and query/template contract
 A->>E: Qualified authored/generated read query
 E-->>V: Result with execution and coverage metadata
 V->>V: Check values scope completeness units and revisions
 alt Ambiguous or insufficient
 V-->>U: Clarification/refusal/explicit limitation
 else Qualified evidence
 V-->>U: Bounded analytical answer
 end
 Note over A,E: Conceptual only; no native agents, SQL/DAX or configuration changes executed
```

![财务Data Agent：语义、查询、身份与取全分层](enterprise-data-ai-20261222/finance-data-agent-semantic-execution-selection/architecture.zh-CN.svg)

**metadata不是权限；示例不是全量准确率；返回SQL不是执行完成；模板/ontology定义修改不等于财务写权限。**

## 📊 平台与架构选型矩阵

| 方案 | 适用画像 | 语义/查询机制 | 执行/治理边界 | TCO/PoC重点 |
| --- | --- | --- | --- | --- |
| Fabric Data Agent+IQ [P1–P3] | 既有Fabric/Power BI与Entra语义资产 | base GA；DAX生成与Preview直接模板/ontology机制分开 | 用户只读；schema非权限；author与query角色/geo保护核 | 容量/AI/查询/语义维护/评测；import非live同步 |
| Databricks Genie Agents [P4] | 已有UC/metric与SQL工程团队 | agent-local knowledge/trusted assets；Chat与Agent mode不同 | readonly SQL与外部tool权限分开；benchmark非调优context | warehouse/AI/多步工具/上下文与评测/值班 |
| Snowflake Cortex Analyst [P5][P6] | 已有semantic view/SQL与API应用 | 此API生成SQL；VQR引导逻辑，不等于直接模板 | 应用执行身份/取全另核；Cortex Agents编排分开 | Analyst/warehouse/语义/VQR/应用网关与运维 |
| GCP Conversational Analytics [P7] | BigQuery/Looker等来源与API应用 | context+工具、stateful/stateless与A2A；源Preview分开 | 全文已核；User/Viewer不同，来源/委派身份与retention仍需实测 | API/模型/查询/应用/状态/评测；不冒称同一SQL代理 |
| AWS Quick Topics [P8] | Quick Sight数据集与语义消费 | enrichment/relationships/instructions；SPICE/DQ不能混Topic | owner/viewer、dataset RLS runtime join；粒度仍需验 | 许可/数据/查询/多dataset语义/支持/评测 |
| 受控开源自建 | 确需跨平台且能承担完整工程 | 批准词典/语义/模板/查询gateway与模型组合 | 成熟parser+DB最小权限+scope/预算/取全；prompt非权限 | 模型/查询/语义/安全集成/评测/日志/网关/值班全计 |

比较可交付的问数系统，不把ontology、knowledge store、VQR、直接模板、查询生成API和执行引擎当一个机制。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月；N百万同scope问题，固定语义/身份、模型/工具、结果/水位与SLO。A原生集成，B受控自建，不指定品牌赢家；许可/容量/多步查询/评测与运维需报价。

`A = 3000 + volume × 50; B = 11000 + volume × 10`

| 百万合格问数问题/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 20 | 4,000 | 11,200 |
| 200 | 13,000 | 13,000 |
| 1,000 | 53,000 | 21,000 |

合成native/自建实施预算交点: **200** million matched analytical questions/month. 200百万问题/月只对应预算线，不是原生限额、准确率、模型能力或真实成本临界点。

未连接财务数据、创建Agent/ontology、执行SQL/DAX、导入配置或跑验收集；无真实准确率、拒绝率、延迟或厂商性价比排行。GCP原文已在网络恢复后核对，不是API/身份实测。


## 🛠️ 售前与生产落地 Checklist

- [ ] Finance批准指标/期间/币种/退款与版本
- [ ] 区分语义/上下文/模板/生成/执行/取全
- [ ] 核实际native GA/Preview/runtime与source机制
- [ ] 配置import/authoring有revision与回归验证
- [ ] 读调用者权限不靠schema选择/提示词替代
- [ ] 原生SQL只读不推广为外接工具均无副作用
- [ ] 示例/调优/独立验收分离，未测指标保留未知
- [ ] 完整TCO含语义、推理、查询、网关、评测/日志与值班

### 每日能力突破雷达（已核验与未核验分开）

当前Fabric概览已写base Data Agent为GA，DAX标准生成GA与Preview模板/source配置仍分开；Prep-for-AI import不带verified answers也非live同步。[P1][P2] Ontology Agent是独立Preview authoring/query体验。[P3] 当前Genie Agents（原Spaces）区分Chat与Agent mode及其文件/MCP来源，不能沿用“Genie一律只处理结构化”的旧笼统说法。[P4] 本轮无模型质量测量。

### Sources / 来源

- **[P1] [Fabric data agent current overview](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Current overview calls the base feature generally available, with user-credential read-only source access and SQL/DAX/KQL execution. Specific configurations/Purview integrations have their own Preview scope; an agent is not merely SQL text generation.; accessed 2026-12-23.
- **[P2] [Fabric semantic source configuration and template behavior](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-semantic-model-sources)** — Advanced DAX generation is GA in standard runtime; authored example/template execution is Preview. Prep-for-AI import copies supported settings, not verified answers, and changes the active configuration owner rather than creating live sync. Schema selection is not a permission boundary.; accessed 2026-12-23.
- **[P3] [Fabric Ontology Agent Preview](https://learn.microsoft.com/en-us/fabric/iq/ontology/how-to-use-ontology-agent)** — A distinct authoring/query agent: Plan versus Act, delegated identity, supported engine queries and ontology changes. Preview geography/conversation protection limitations require qualification, not weakening protections.; accessed 2026-12-23.
- **[P4] [Databricks Genie Agents concepts](https://docs.databricks.com/aws/en/genie-agents/concepts)** — Former Genie Spaces; agent-local knowledge store, trusted assets and evaluation benchmarks are distinct. Chat structured data differs from Agent mode files/MCP/subagents. Read-only generated SQL is not proof every attached external tool lacks side effects.; accessed 2026-12-23.
- **[P5] [Snowflake Cortex Analyst REST API](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst/rest-api)** — The message method generates SQL from semantic models/views and returns typed text/suggestions/SQL content. Application execution and broader Cortex Agents orchestration must not be conflated.; accessed 2026-12-23.
- **[P6] [Cortex Analyst VQR](https://docs.snowflake.com/en/user-guide/views-semantic/verified-query-repository)** — Relevant verified logical SQL examples guide generated SQL; this is not the same contract as direct authored-template execution. Verified fields do not certify every future response.; accessed 2026-12-23.
- **[P7] [Conversational Analytics API concepts](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/key-concepts)** — Full official concepts reviewed after connectivity recovered: source-specific Preview scope, creator/consumer IAM, User versus Viewer, stateful/stateless history and A2A delegation differ. Agent access does not by itself prove source execution/audience correctness; no API was run.; accessed 2026-12-23.
- **[P8] [AWS Quick Topics](https://docs.aws.amazon.com/quick/latest/userguide/topics-how-it-works.html)** — Topics combine enriched datasets, relationships/instructions and author/viewer permissions. SPICE and Direct Query cannot mix in one Topic; dataset RLS applies to runtime joins. Native joins do not replace business-grain validation.; accessed 2026-12-23.

> 企业财务Data Agent选型、语义与执行合同研究；不是提示词竞赛、模型benchmark、权限测试或财务报送意见。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
