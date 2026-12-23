# 企业多租户AI批处理选型 FAQ：批次能提交，为什么仍需要准入、租户队列和逐行对账？

> [English](enterprise-multitenant-ai-batch-admission-budget-selection-faq.en.md) · [H5](enterprise-data-ai-20261223/enterprise-multitenant-ai-batch-admission-budget/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261223/enterprise-multitenant-ai-batch-admission-budget/cards.zh-CN.html)
> 企业文档/文本AI批处理架构与合成预算；无客户文本、云请求、上传、排队执行、收费或业务写入。 Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **批次提交、模型执行、逐请求结果和业务批准分层**：COMPLETED/100%不等于全部记录成功，更不等于抽取内容正确。
- **选A现有平台内合格批处理**：少量受控租户、工作负载/输出/配额可由现有流程管理；选B统一准入与租户队列**：多来源/优先级/预算/重试需隔离，团队能维护状态/适配/值班。B不创造底层模型容量。
- **当日雷达有明确阶段**：Databricks12月22日Async API为GA，而相关Lakeflow AI Function tasks仍Beta，且发布分阶段；不是所有入口/模型/地区自动同能力。[P2][P3]
- **并行行处理不是租户公平**：一个租户的大文档、长输出或失败重试可占用共享token/队列预算；按job个数平分也未必按实际工作量公平。
- **输入估算、max output与硬账单上限不同**：prompt/schema/RAG、推理token、重试、解析/图片、平台计算与存储各有口径；未知成本不补0。
- **合成3请求中2成功1失败，仍需review**：manifest覆盖可为true，但successful result set不是complete；业务批准始终false，不静默扔掉失败项。

## 🎯 客户与架构师 Q&A

### Q1: 为什么把全部文档放进一个DataFrame或JSONL还不算完成架构？

平台入口只解决某部分提交/执行，应用仍需批准数据/地域/processor与用途，生成稳定tenant/request/source/model/schema版本清单，限制内容大小/计划工作量并建立逐请求结果合同。Fabric高并行与行内容隔离不自动替代应用租户授权、独立队列或公平预算；SQL/Notebook/外部endpoint也有不同费用和故障范围。[P1] 本轮只用synthetic请求ID，不处理真实客户、合同或商品文档。

### Q2: Databricks新GA Async API有什么具体集成差别？

官方12月22日公告把Async API列为GA，Lakeflow Jobs相关AI Function tasks仍有Beta范围，rollout可能未到客户账户。[P2] Batch API用UC volume输入/输出和JSONL custom_id，SQL签名中的常量schema/options在batch params，内容/表达式放每行body，不能任意上下层重复。[P3] COMPLETED可以有失败请求，request_counts.failed也不是服务自动重试掉的成功；取消为best effort。调用者能列自己创建的batch，不意味着一个共享service principal下的多个应用租户已隔离。应用须按可信tenant manifest筛选受控结果/回执，不让用户自行填任意volume path或借共享身份扩大读取。

### Q3: Snowflake、BigQuery和Bedrock为什么不能共用一个“成功批次”判断？

Snowflake SQL AI Functions、交互REST与各函数返回/错误范围要分别适配，不能只看SQL completed。[P4] BigQuery AI.GENERATE_TABLE明确job成功仍可能有逐行RESOURCE_EXHAUSTED，status/缺失与schema业务核验独立；DEDICATED、SHARED和默认UNSPECIFIED的quota/overflow不同，不把买PT理解为所有请求一定只走保留配额。[P5] Bedrock S3 batch有模型/region/调用格式限制，不用于provisioned models；Converse batch的toolConfig不支持，不能从InvokeModel另一路的tool支持推导都能执行工具。[P6] 这里只做分析候选，不定义或调用任何业务工具。

### Q4: 准入和公平队列要控制什么，为什么仅限制并发线程还不够？

把获准租户和优先级绑定可信身份，控制在途请求、队列长度、单文档/单批范围、模型/地域、预计输入与允许输出、总重试及超时预算，并定义超限时拒绝/延后/人工review的显式状态。线程数相同不代表tokens/页数相同，按batch个数轮转也可能一个batch大很多。使用现有合格队列/限流/调度组件落实合同，不在本研究发明新的调度算法或宣称公平延迟保证。底层429/容量不足不靠无界retry、切到未获准模型/地域或扩大权限掩盖；恢复仍留在批准边界。

### Q5: max_output_tokens能否把预算保证成某个最高美元金额？

不能仅凭它保证。它约束选定请求/模型的部分输出口径，不约束全部输入、schema/检索上下文、适用reasoning/图片/解析、重试、平台查询/作业与留存成本。Structured output达到token limit仍可能产生不完整JSON，需要停止原因与逐字段核验。[P7] 价格、币种、地区、模型/功能版本与usage都需合格证据；估算是估算，不是合同或运行时硬cap。实际支出保护还要由获准平台预算/配额/调用控制与可观察usage结合，且核其更新/拒绝语义；本轮没有读租户账单或取得vendor报价。

### Q6: 本地3请求对账能证明什么？

声明manifest有tenant-a/request-1、a/request-2、b/request-1，synthetic结果前后两项success、a/request-2 error，job label仍COMPLETED。函数核出declared manifest covered=true、successful results complete=false、待review；如果结果重复、漏ID或出现未声明ID也不放行。所有business_approved=false。它只比较经适配的ID与状态，不解析provider SDK、不验证模型语义、源是否全、身份或成本，也不授权重试。summary.json密封这组例子；不能把本地对账通过当模型准确率、租户安全验收或实际业务完成。

### Q7: TCO与PoC该怎样公平比较A和B？

N千次同scope获准分析请求/月；固定数据/模型与质量、地域、租户/队列/重试、结果完整性、保护与恢复SLO。合成A=1200+70N、B=7200+20N，在120千次/月相交。它是编排实施预算，不是模型token单价、批量折扣或延迟优势；不满足tenant/SLO的路线先不合格。计模型/输入输出/推理、计算、存储、队列、重试/例外、适配器、业务review、usage对账和值班。获准synthetic/sandbox PoC覆盖大/小租户、token/页数差异、quota拒绝、PT共享overflow、逐行失败/重复/缺失、best-effort取消和受控恢复；本轮无吞吐、公平P95、模型质量或成本节省实测。

## 🧭 架构、决策树与时序

可信身份与source manifest进入准入/队列合同，平台专用adapter提交获准模型与范围；运行/逐请求/业务核验分阶段，错误/重复/缺失显式对账，预算与usage另有owner复核，不由COMPLETED自动发布。

```mermaid
flowchart TD
 A[企业文档/文本批量AI分析] --> B[批准数据/租户/地域/模型与输出合同]
 B --> C[manifest和预计工作量/队列/重试预算]
 C --> D{现有平台流程满足隔离/结果/SLO?}
 D -->|是| E[平台内合格batch工作流]
 D -->|否| F[统一准入与租户队列加专用adapter]
 E --> G[核支持模型/API/schema/配额与有效配置]
 F --> G
 G --> H[按custom/request ID收逐行结果]
 H --> I{缺失/重复/错误/未知已核?}
 I -->|否| J[显式review/受控重试; 不丢失败]
 I -->|是| K[独立业务质量/权限批准后发布候选]
```

```mermaid
flowchart LR
 U[Approved caller and tenant identity] --> M[Versioned input/request manifest]
 M --> A[Scope model region queue and retry admission]
 A --> Q[Qualified per-tenant queues and backpressure]
 Q --> P[Platform-specific batch adapters]
 P --> R[Native job and per-request outcomes]
 R --> C[Manifest/duplicate/missing/error reconciliation]
 C --> H[Explicit review or approved bounded retry]
 C --> B[Separate semantic/business review]
 B --> G[Approved analytical product revision]
 S[Qualified usage and cost evidence] --> A
 S --> O[Owner budget and invoice-scope review]
```

```mermaid
sequenceDiagram
 participant T as Trusted tenant
 participant A as Admission/queue
 participant P as Qualified provider
 participant R as Result review
 T->>A: Approved manifest and model/region scope
 A->>A: Queue work/retry budget and explicit accept/defer/reject
 A->>P: Qualified batch request via actual API contract
 P-->>A: Job label and per-request results/errors
 A->>R: Manifest reconciliation plus unresolved states
 R->>R: Independent business evidence and permissions
 R-->>T: Approved scope or explicit review/HOLD
 Note over T,R: No data uploads, model requests, tools, billing or business writes executed
```

![AI批处理：准入、队列、执行与结果review分层](enterprise-data-ai-20261223/enterprise-multitenant-ai-batch-admission-budget/architecture.zh-CN.svg)

**异步提交不是容量承诺；并发不是租户授权/公平；COMPLETED不是全成功；schema不是事实正确；输出token上限不是完整账单cap。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用画像 | 批处理合同 | 不能直接推导 | PoC/TCO重点 |
| --- | --- | --- | --- | --- |
| Fabric [P1] | Notebook/SQL/Dataflow内治理分析 | 按实际体验/API/endpoint处理行级结果 | 高并行/行内容隔离非tenant quota或支出cap | 模型/计算/上下文、队列、回执/保护 |
| Databricks [P2][P3] | UC文件/Delta与外部编排 | Async API GA与Jobs tasks Beta分开 | COMPLETED可含失败；caller不是应用tenant | params/body/custom ID、volume rights、重试/取消 |
| Snowflake [P4] | 仓内SQL吞吐型分析 | SQL函数/REST与model/function权限分开 | warehouse/query成功非所有语义或预算通过 | token计量适用范围、逐行错误、平台成本 |
| BigQuery [P5] | SQL remote model批量处理 | 逐行status与REQUEST_TYPE/overflow | PT购买非默认全流量只走DEDICATED | quota/row error、模型/查询、usage与恢复 |
| AWS Bedrock [P6][P7] | S3/队列与应用控制 | batch model/region/InvokeModel/Converse支持分开 | 非provisioned models；Converse toolConfig不支持 | 输入输出对象、停止/逐行结果、usage/队列 |

比较可交付的多租户批处理工作流，不给模型质量排名，也不把不同quota、billable unit和工具执行合同强行统一。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月；N千次同scope获准请求，固定质量/地域/租户队列/重试/结果/保护/SLO。A平台内流程，B统一准入队列；非模型价格、批量折扣或云效果。

`A = 1200 + volume × 70; B = 7200 + volume × 20`

| 千次获准分析请求/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 20 | 2,600 | 7,600 |
| 120 | 9,600 | 9,600 |
| 600 | 43,200 | 19,200 |

合成AI批处理实施预算交点: **120** thousand approved analytical requests/month. 120千次/月仅为预算相交；未满足模型/租户/结果合同的路线不以低价入选。

合成3个normalized请求结果含1error，business_approved始终false；不连接SDK、模型/队列/账单，无实际公平性、质量、价格、取消/重试行为或P95测试。


## 🛠️ 售前与生产落地 Checklist

- [ ] 可信tenant与source/model/schema/request manifest
- [ ] 逐入口核模型/地域/API/Preview/GA和有效配置
- [ ] 在途/工作量/队列/输出/重试预算分别定义
- [ ] 权限/公平/配额/支出限制不互相冒充
- [ ] 按ID核success/error/pending/缺失/重复/未声明结果
- [ ] 取消best-effort与受控恢复有状态/证据
- [ ] 估算与usage/真实账单/业务批准各自留证
- [ ] 不无界重试、不切未获准模型/地域或执行业务工具

### 每日能力突破雷达（已核验与未核验分开）

当班独立核到12月22日Databricks AI Functions Asynchronous API GA与相关Jobs tasks Beta边界；Batch API的COMPLETED/失败不自动retry、custom_id及UC路径合同需真实适配。[P2][P3] 12月23日新persistent streams Beta是另一类ingestion/offset保证，不把它套到AI每行结果或队列SLO。BigQuery逐行错误与PT overflow、Bedrock batch调用类型限制也已核。[P5–P7] 未执行云端实验。

### Sources / 来源

- **[P1] [Fabric AI Functions overview](https://learn.microsoft.com/en-us/fabric/data-science/ai-functions/overview)** — Pandas/PySpark/other experiences and built-in versus configured endpoints have distinct setup/processing/billing scope. Concurrent row transformations and row-content isolation do not automatically provide application-tenant authorization, fairness or a hard token budget. No inference executed.; accessed 2026-12-24.
- **[P2] [Databricks December AI Functions API release](https://docs.databricks.com/aws/en/release-notes/product/2026/december)** — December 22 states the Asynchronous API is GA; related AI Function tasks in Lakeflow Jobs have Beta scope. Releases are staged, so customer availability is not inferred from the note. No feature or job enabled.; accessed 2026-12-24.
- **[P3] [Databricks AI Functions Batch API](https://docs.databricks.com/api/ai-functions/v1/batch)** — JSONL body/params, input/output UC paths and custom IDs have exact scope. COMPLETED may include failed requests; failed counts are not service-retried, and cancellation is best effort. A batch created/listed by a caller is not logical application-tenant isolation or business output approval.; accessed 2026-12-24.
- **[P4] [Snowflake Cortex AI Functions](https://docs.snowflake.com/en/user-guide/snowflake-cortex/aisql)** — SQL AI Functions suit throughput-oriented batch analytics; interactive REST paths differ. AI_COUNT_TOKENS is model/function-specific assistance, not all-service financial spending enforcement. Model/function privileges and output/source review remain separate.; accessed 2026-12-24.
- **[P5] [BigQuery AI.GENERATE_TABLE request types and row status](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/bigqueryml-syntax-generate-table)** — Full official request/output/error sections read. DEDICATED/SHARED/UNSPECIFIED quota choices differ; default provisioned overflow can use shared quota. A successful query may still contain row RESOURCE_EXHAUSTED errors. Schema completeness is not semantic accuracy.; accessed 2026-12-24.
- **[P6] [Bedrock batch inference](https://docs.aws.amazon.com/bedrock/latest/userguide/batch-inference.html)** — S3-based async jobs, supported models/regions and API format differ from online inference. Batch is not supported for provisioned models. Converse batch toolConfig records fail; InvokeModel-native tool use and structured outputs have different documented support. No S3 upload, batch job or model request executed.; accessed 2026-12-24.
- **[P7] [Bedrock structured outputs limits](https://docs.aws.amazon.com/bedrock/latest/userguide/structured-output.html)** — Selected model/API/schema/stop-reason contracts apply; output-token exhaustion can return incomplete JSON even in structured mode. Generic maximum-output settings are not complete input/reasoning/retry or invoice caps.; accessed 2026-12-24.
- **[P8] [Fabric AI Functions billing](https://learn.microsoft.com/en-us/fabric/data-science/ai-functions/billing)** — Pricing and model billing must be verified for the actual endpoint/experience and region before commitment. No prices or tenant billing were retrieved; this source is a customer verification entry, not evidence for the synthetic budget rates.; accessed 2026-12-24.

> 多租户AI批处理架构/合成对账；无模型benchmark、真实usage或业务执行。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
