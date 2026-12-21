# 零售经营分析Agent选型 FAQ：SQL取数、Python计算、沙箱权限与报告交付分开设计

> [English](retail-analyst-sql-python-tool-boundaries-selection-faq.en.md) · [H5](enterprise-data-ai-20261221/retail-analyst-sql-python-tool-boundaries/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261221/retail-analyst-sql-python-tool-boundaries/cards.zh-CN.html)
> 合成只读经营分析与运行时预算；无云代码执行、真实CSV/会员数据上传、沙箱配置/探测、agent创建或业务写入。 Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric**：Data Agent GA以受治理read-only SQL/DAX/KQL等问数为核心，不因底层有notebook就自动触发Python或业务workflow；独立Python worker需单独设计与授权。[X1][X2]
- **Databricks**：Genie One code execution12-17GA，按caller现有权限、read-only UC执行；需要workspace entitlement，不能把consumer/SQL-only访问直接当可用许可。[X3][X4]
- **Snowflake**：单Python code_execution与full code_toolset_all不同且互斥；sandbox SQL、mounted stage、审批与持久输出scope需逐项确认，不能把Pending默认行为当全account已启用。[X5]
- **GCP**：Data Studio Pro Code Interpreter为Preview/需启用与supported libraries；API显式analysis选项、数据源/Job IAM与SDK语言是不同概念，不把UI或Looker限制套全部BigQuery。[X6][X7][X8]
- **AWS**：当前Agents Classic不再接受新注册，new-build需评审AgentCore等路径；Code Interpreter的Sandbox/S3、Public与VPC网络/执行角色不同，不能假设都是断网或自动继承源权限。[X9][X10][X11]
- **共同门禁**：可信身份先在SQL/检索侧限定数据，再将获准且带完整性证据的结果交Python；保留代码/库/参数/数据水位、执行回执与输出权限，不以“出图成功”认证业务正确。

## 🎯 客户与架构师 Q&A

### Q1: 经营分析为什么需要SQL与Python分工，而非让模型随意读文件？

例如解释季度毛利变化、会员cohort和促销what-if：SQL先按获准tenant、期间、币种、口径与取消/退款规则聚合，Python再对明确输入做计算/图表。传入的是已批准数据产品或最小结果，不是默认导出全量会员明细。保留完整/截断/样本状态；只读分析不触发优惠、库存或订单动作，模型提出的what-if还需业务owner评审。

### Q2: Fabric Data Agent本身能否直接当通用Python执行器？

不能这样承诺。当前GA agent维持read-only data connections，生成/验证受选定source scope约束的read查询；Eventhouse或Fabric平台支持notebook不意味着agent会触发它们。若业务确需Python，可由独立orchestrator调用Data Agent取得获准结果，再交单独受控worker；worker的identity、网络、依赖、时间/费用与output权限是额外应用责任，不能借agent的read-only标签覆盖。[X1][X2]

### Q3: Genie One GA为什么仍可能不适合某些消费者用户？

Code execution要求workspace access，只有consumer或SQL entitlement不够；它不会额外授权，UC表/view/volume是read-only访问，不能据此建写回业务流程。Interactive与scheduled task的代码确认方式不同，后者需清晰获准用途而非默认无人监督。Serverless sandbox compute也是额外meter，不等同只付LLM tokens；原有数据权限与新功能GA并不互相替代。[X3][X4]

### Q4: Snowflake Cortex的sandbox只是一种Python能力吗？

当前有单Python code_execution和完整coding toolset，两者互斥、能力不同。单Python路径通过受限child session只读先前SQL工具的结果，不直接query tables或执行DDL/DML；mounted workspace/stage的文件与持久性又不同，写入workspace可比sandbox活得更久。Default sandbox开关/调用面尚有Pending行为变化，owner-rights调用等还会移除代码能力或给warning。要读取实际tool配置/执行状态；没有执行时不能拿模型纯文本冒充已跑分析。[X5]

### Q5: Google的Python SDK、API analysis与Data Studio UI是什么关系？

Python SDK是调用API的客户端语言，不自动证明远端跑Python；需核对显式analysis选项、location、source与执行回执。BigQuery Job和数据读权限、agent权限分别配置。Data Studio Pro的Code Interpreter目前Preview、需开启，只支持列明libraries；Looker query行数限制是该路径的限制，不能直接套成BigQuery全量上限。任何截断/抽样结果都不应被当全量经营基数。[X6][X7][X8]

### Q6: AWS Code Interpreter是否只能走旧Bedrock Agents教程？

不是。当前Classic文档已提示不再接受新signups，既有customer可继续；新方案应按当前AgentCore等产品实际support评审，不复制Classic quota/file/region当新runtime规格。AgentCore支持多语言managed sessions，custom resource的execution role与network mode决定资源可达性；Sandbox模式仍可S3数据操作，Public与VPC又是不同边界。限定source、role、文件/输出、session与审计，不把sandbox名当零外发证明。[X9][X10][X11]

### Q7: 上线验收和TCO要看哪些证据？

同业务问题/授权数据、截断/缺失、依赖/代码/参数、身份/网络与region，核验SQL结果控制数、Python实际执行、timeout/部分失败、持久artifact访问和业务口径。执行exit0/模型自检/图表生成都不是业务批准。合成A原生受限分析协调与B独立受控worker在500次分析/月相交仅为治理预算；native query、sandbox、tokens、存储、Pro/entitlements、review与运维另需quote，未测accuracy或runtime性能。

## 🧭 架构、决策树与时序

数据授权与scope先在query/retrieval侧落实，Python只处理获准输入；sandbox、网络、文件持久性、原生tool能力与产物交付分别治理。

```mermaid
flowchart TD
 A[零售经营what-if/图表] --> B[先定义权限/口径/输入完整性]
 B --> C{是否需要Python?}
 C -->|否| Q[原生受治理query答案]
 C -->|是| T{获准runtime?}
 T -->|Fabric组合| F[Read-only Data Agent+独立worker]
 T -->|Databricks| D[Genie One GA/workspace entitlement]
 T -->|Snowflake| S[单Python与full toolset分清]
 T -->|GCP| G[API options或Pro Preview路径]
 T -->|AWS| W[AgentCore角色/网络/会话]
 F --> V[同输入/执行/产物/业务验收]
 D --> V
 S --> V
 G --> V
 W --> V
 Q --> V
```

```mermaid
flowchart LR
 U[Approved analyst question] --> I[Trusted tenant/purpose/identity]
 I --> Q[Scoped SQL/retrieval tool]
 G[Gold semantics/source watermark] --> Q
 Q --> C[Minimal typed input/completeness]
 C --> P[Approved Python runtime]
 L[Dependencies/code/parameters] --> P
 N[Role/network/files/time/cost policy] --> P
 P --> E[Execution/log/partial-warning evidence]
 E --> R[Scoped report/artifact]
 R --> O[Owner review]
 A[Audience/retention/persistence] --> R
 O --> X[Business action requires separate authorization]
```

```mermaid
sequenceDiagram
 participant U as Analyst
 participant Q as Query tool
 participant P as Python runtime
 participant E as Evidence
 participant O as Owner
 U->>Q: Approved question and effective identity
 Q-->>P: Scoped data/schema/watermark/completeness
 P->>P: Authorized libraries/code/parameters
 P-->>E: Actual execution/result or explicit failure
 E-->>O: Code/data/output scope and assumptions
 O->>O: Verify business meaning before use
 Note over Q,O: Sandbox availability isn't extra source or action permission
```

![经营分析：受控SQL输入、Python运行与报告权限](enterprise-data-ai-20261221/retail-analyst-sql-python-tool-boundaries/architecture.zh-CN.svg)

**Read-only SQL、代码沙箱、无额外权限与报告可分享不是同一保证；模型自检或exit0也不等于业务结果正确。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用团队 | 代码/身份边界 | 工程运维责任 | TCO/待验项 |
| --- | --- | --- | --- | --- |
| Fabric [X1][X2] | 治理问数+组合应用 | Data Agent read-only，非内置通用worker | 外部Pythonidentity/数据/网络/产物合同 | Capacity/query/worker/治理 |
| Databricks [X3][X4] | Workspace经营分析者 | Genie One GA/read-only UC/entitlement | User scope/确认语义/代码与数据证据 | Sandbox/query/model/许可 |
| Snowflake [X5] | 仓内Agent应用 | Python与full toolset/SQL/持久stage不同 | Tool配置/审批/调用权利/执行warning | Warehouse/sandbox/model/storage |
| GCP [X6–X8] | BQ/API或Data Studio Pro | API option与UI Preview/库/Looker限制不同 | IAM/location/完整性/实际Python回执 | Query/runtime/Pro/model/存储 |
| AWS [X9–X11] | 自建企业Agent | Classic入口变化；AgentCore角色/网络分模式 | Current产品/执行角色/S3/session/输出 | Runtime/model/传输/保留/运维 |

比较具体analyst runtime与组合责任，不把SQL助手、Python客户端SDK和完整coding agent当同一产品能力。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A原生受限分析协调与B独立受控worker协调，volume次分析/月，同输入/依赖/网络/输出与owner review；非native runtime报价，query/sandbox/model/entitlement等实际费用另计。

`A = 3000 + volume × 30; B = 15000 + volume × 6`

| 次获准分析/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 6,000 | 15,600 |
| 500 | 18,000 | 18,000 |
| 2,000 | 63,000 | 27,000 |

合成分析协调交点: **500** approved analysis runs/month. 500次是治理预算交点，不是Python执行速度、预测accuracy或低价云结论。

同获准SQL/RAG输入、口径/完整性、依赖与身份/网络，核验实际代码执行、warnings/timeout/部分失败、持久artifact与business review；无真实runtime测试。


## 🛠️ 售前与生产落地 Checklist

- [ ] 先固定业务口径、有效身份与获准数据scope
- [ ] SQL/RAG输出带schema/水位/完整性/截断状态
- [ ] Runtime/tool type/GA-Preview/entitlement分别核验
- [ ] 不以SDK语言推断远端Python已执行
- [ ] 最小role/网络/依赖/文件持久与费用合同
- [ ] 保留实际代码/参数/执行状态，不隐藏warning
- [ ] 报告产物按受众/retention治理，不继承全部源授权假设
- [ ] 只读分析与业务写入/批准流程分开

### 每日能力突破雷达（已核验与未核验分开）

近期突破：Genie One12-17 code execution GA并不等于consumer entitlement足够；当前Cortex Agents单Python/full coding toolset及Pending默认sandbox须区分；AWS Classic入口已限制新注册，应核对AgentCore新路径；Data Studio Code Interpreter仍Preview。未声称12-22新launch、代码安全认证或云分析benchmark。[X3][X4][X5][X6][X9]

### Sources / 来源

- **[X1] [Fabric data agent capability and governance](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — GA governed read-only queries; not an implicit notebook/job/write-workflow trigger. Individual examples, runtime and governance features have separate Preview status.; accessed 2026-12-22.
- **[X2] [Fabric NL2SQL runtime scope](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-sql-sources)** — Standard read-only SQL capabilities versus Preview templates/datetime improvements; source permissions and selected schema constrain query tools.; accessed 2026-12-22.
- **[X3] [Genie One code execution](https://learn.microsoft.com/en-us/azure/databricks/genie-one/code-execution)** — Runs as caller with read-only UC access; workspace entitlement required, not consumer/SQL-only. Sandbox compute billed separately; scheduled-use behavior differs.; accessed 2026-12-22.
- **[X4] [Databricks December releases](https://learn.microsoft.com/en-us/azure/databricks/release-notes/product/2026/december)** — Dec17 Genie One code execution GA doesn't make every neighboring feature/entitlement generally available.; accessed 2026-12-22.
- **[X5] [Cortex Agent code execution tool](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents-code-execution-tool)** — Python code_execution versus full code_toolset_all are exclusive; restricted SQL/session scope, workspace persistence, approvals and pending default-sandbox behavior differ by configuration/call surface.; accessed 2026-12-22.
- **[X6] [Data Studio Conversational Analytics Code Interpreter](https://docs.cloud.google.com/data-studio/conversational-analytics-code-interpreter)** — Preview/Pro/admin enablement, supported libraries and Looker-specific row limits; not arbitrary local Python or a blanket BigQuery limit.; accessed 2026-12-22.
- **[X7] [Conversational Analytics API SDK](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/build-agent-sdk)** — Source/context/location configuration and explicit Python-analysis options differ from merely using a Python client SDK.; accessed 2026-12-22.
- **[X8] [BigQuery data-agent source access](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/connect-bigquery)** — Data-agent rights, BigQuery job rights and dataset/table/graph reads are separate; external compute doesn't automatically inherit source authorization.; accessed 2026-12-22.
- **[X9] [Bedrock Agents Classic code interpretation](https://docs.aws.amazon.com/bedrock/latest/userguide/agents-code-interpretation.html)** — Current notice: Agents Classic isn't accepting new signups; existing customers continue. Don't design new accounts solely from legacy code-interpreter tutorials.; accessed 2026-12-22.
- **[X10] [AgentCore Code Interpreter](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/code-interpreter-tool.html)** — Managed code sessions/runtimes, file handling, execution duration and observability; not automatic correctness or data-source permissions.; accessed 2026-12-22.
- **[X11] [AgentCore resource/network configuration](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/code-interpreter-resource-management.html)** — System/custom resources, execution roles and Sandbox/S3 versus Public/VPC modes differ. Sandbox isn't a universal no-egress statement.; accessed 2026-12-22.

> 企业经营分析与防御性运行时架构；公开资料/合成预算，无代码执行、sandbox测试、真实文件上传、云资源配置或业务动作。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
