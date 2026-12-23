# 跨国零售经营 Agent 选型 FAQ：湖仓在本地，为什么推理、会话和外部消费者仍要分别核驻留边界？

> [English](enterprise-data-ai-residency-inference-routing-selection-faq.en.md) · [H5](enterprise-data-ai-20261223/enterprise-data-ai-residency-inference-routing/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261223/enterprise-data-ai-residency-inference-routing/cards.zh-CN.html)
> 企业Data+AI驻留架构、离线合成合同核对与预算；无客户数据、云推理、租户/SCP配置或合规批准。 Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **数据落盘、AI处理、历史留存、响应消费是四个边界**：OneLake/Delta/Snowflake/BigQuery/S3的存储位置，不能单独回答prompt与结果在哪里处理或保存。
- **选A合格本地/既定地域路径**：合同要求更窄、所需模型/功能实际可用；选B获准范围内跨区路由**：允许全部候选地域/processor与留存且收益有PoC。严格单区不满足时B直接不合格，不能用低价或更强模型抵消。
- **默认值、Geo和region别混称**：Snowflake新旧组织默认不同；Databricks部分workspace可能默认允许cross-Geo，Geo未必一国；AWS geographic profile也可跨同地理范围多个region。[P3–P7]
- **Fabric必须区分provider与下游**：Azure OpenAI和OpenAI-operated subprocessor不是同一交付，处理和会话storage有分开的设置；Agent接非Fabric服务后还要按消费者合同核。[P1][P2]
- **“不持久化”不是所有服务的通用承诺**：Snowflake该推理路径有瞬态说明；Bedrock存在model/account特定retention，Fabric会话与连接消费者也有自己存储范围。[P1][P5][P6][P8]
- **H5核的是你填的声明，不是云观测或法律结论**：四个synthetic案例分别得到within、outside、review、outside；地域字符串不映射真实厂商region，不自动改路由或批准上线。

## 🎯 客户与架构师 Q&A

### Q1: 经营数据没离开湖仓，为什么摘要仍涉及跨区处理？

Agent可能取到当前调用者获准的SQL结果、schema、文档片段和对话，再把它们作为推理payload发给另一运行服务。原件没复制，不代表这些内容没传输。分别画出source/retrieval、推理、会话/诊断/适用abuse retention和下游consumer，核每一跳的地域、processor、保留、用途与身份。权限核对与驻留核对独立：数据可读不代表可发任意模型，地域在内也不代表对方有权读取。这里只设计跨国零售经营分析，不使用顾客记录或任何真实销售数据。

### Q2: Fabric是否只要容量放EU，再关一个跨区开关就行？

不能用一个标签代表所有AI功能。当前设置区分Microsoft-operated Azure OpenAI与OpenAI-operated subprocessor、跨boundary处理和部分体验的会话storage；启用范围/tenant与capacity约束要按实际功能核。[P1][P2] OpenAI-operated交付有单独region承诺和合规可用性边界，不把其说明套给所有Azure OpenAI。Fabric data agent若由Foundry、Copilot Studio、M365或MCP等外部消费者使用，响应处理/存储还受non-Fabric服务合同约束；该服务也不是仅因名字里有Microsoft就自动同一boundary。本文不启用任何设置、不上传对话，也不把文档默认值当客户租户实际配置。

### Q3: Databricks workspace、Geo和GPU model endpoint怎样区别？

普通regional compute与Designated Services的Geo合同分开；AWS Geos的一组地区并非一个country，Azure的Geography又要读独立说明，不能跨云抄表。[P3][P11] 当前cross-Geo默认还受workspace所在地与compliance security profile影响。服务表与脚注更细：某些功能有country-specific路径，Custom Model Serving GPU endpoints在region容量短缺时可在同Geo另一区运行，Unity Search索引副本位置也需单独核。[P4] 因而不能从“自定义模型/SQL warehouse在本区”推断所有AI处理和索引都严格单区。先核实际service/model/version/配置，再决定是否满足批准的边界。

### Q4: Snowflake与AWS跨区路由是同一种开关吗？

不是。Snowflake账户参数可选home-only、cloud/geography或global边界，默认取决于组织/账户历史；它是account-level而非给每个用户session单独覆盖。该文档说明payload瞬态处理与账户region计费，但这不覆盖应用自己保存的会话。[P5] Bedrock geographic/global inference profile按模型/源region定义候选destination，还受IAM/SCP与支持范围约束；profile不等于Provisioned Throughput。日志中的inferenceRegion说明特定已执行请求，不能凭几次样本推断所有未来路由；profile候选范围必须先全部获准。[P6][P7] 若策略不符，换合格路线或HOLD，不扩大SCP/关闭安全控制以让调用成功。

### Q5: BigQuery函数和Gemini助手为何也要分两份地域说明？

SQL remote model/job位置约束与助手/数据工程Agent特性不是一个API合同。官方索引核到AI.GENERATE_TEXT的job/remote model同region或multi-region要求，也核到Gemini in BigQuery不同功能的jurisdiction/global与model/version路径差异。[P9][P10] 本轮Google全文直取失败，未检客户模型endpoint/区域/配额，所以不把BigQuery dataset位置或一个global hostname推导成单region推理隔离。具体特性若缺所需地域证据，就保持未知/待审，不用其他产品的地域表补齐空白。

### Q6: 四个离线案例到底证明什么？

声明policy允许processing zones a/b、storage只a、processor仅approved-platform且最长24小时。A inference候选a/b加a中24小时history：within_declared_contract；B inference在a但下游history到b且72小时：outside；C目的地/retention未知且inventory不完整：needs_review；D地域a但processor未获准：outside。所有名称为synthetic opaque labels，不是EU/US的实际region映射。模块只比较声明集合和时长，输入完整性也是声明；它不能发现未登记copy、验证真实设置、重现vendor路由、保证法律合规或批准传数据。H5可切换案例，summary.json密封输入/输出；独立预算不由这些状态自动改价格或放行。

### Q7: 怎样做公平TCO与客户PoC，而不是默认更大路由范围更划算？

先固定允许地域/processor/留存、同一模型任务/输出质量、身份、容量/失败和SLO。合成A合格本地实施=2500+18N、B获准跨区实施=5500+12N，N千次同scope调用/月，在500千次/月相交。它不是vendor费率、跨区费用或实际模型性能；若合同只允许某一区而B可去外区，先判B不合格，不能把便宜写成推荐。TCO还包括容量/模型、连接、会话/日志、受控诊断、provider审阅、跨服务治理、拒绝/重试与值班。获准synthetic/sandbox PoC核全部候选范围、有效配置/模型版本、拒绝行为、真实region日志、历史/consumer存储与限界内恢复；本轮没有云调用、P95、吞吐、可用性或价格观测。

## 🧭 架构、决策树与时序

获准经营问题先按当前身份取得最小结果，独立gate核实际模型路由候选、processor、历史/日志与下游consumer边界；不符或未知显式停止，由owner选合格路径，不扩权限或跨区兜底。

```mermaid
flowchart TD
 A[跨国零售经营Agent] --> B[Owner批准地域/processor/留存/用途]
 B --> C[列检索/模型/历史/日志/consumer全部候选]
 C --> D{证据完整且每跳符合合同?}
 D -->|未知| E[HOLD; 补配置与服务证据]
 D -->|不符合| F[另选合格服务或缩减功能; 不放宽策略]
 D -->|符合| G{本地路径功能/质量/容量合格?}
 G -->|是| H[合格本地或既定地域路线]
 G -->|需获准跨区且可用| I[已批准边界内路由]
 H --> J[synthetic/sandbox验证与owner验收]
 I --> J
 J --> K[限界内失败/重试与逐跳证据]
```

```mermaid
flowchart LR
 U[Approved caller and analysis purpose] --> Q[Row/column/document rights gate]
 Q --> D[Minimal permitted context from governed Gold]
 D --> P[Route candidates processors and retention contract]
 P --> M[Qualified model processing boundary]
 M --> R[Scoped analytical response]
 M --> H[Approved history/log/abuse retention]
 R --> C[Separately approved downstream consumer]
 C --> S[Consumer storage and access boundary]
 E[Effective config model version and owner evidence] --> P
 E --> H
 E --> S
 X[Unknown or outside scope stays HOLD] -.-> P
```

```mermaid
sequenceDiagram
 participant O as Data owner
 participant A as Analytical agent
 participant G as Boundary gate
 participant M as Qualified model
 participant C as Consumer
 O->>G: Approved purpose regions processors retention
 A->>A: Read only currently permitted minimal context
 A->>G: Effective model config and all declared candidates
 G-->>A: Qualified declared scope or explicit HOLD
 A->>M: Only separately authorized qualified request
 M-->>A: Scoped result plus available operational evidence
 A->>C: Only approved consumer contract
 Note over O,C: Illustrative workflow only; no data, cloud calls or settings changed
```

![经营Agent驻留：检索、推理、留存与消费分开](enterprise-data-ai-20261223/enterprise-data-ai-residency-inference-routing/architecture.zh-CN.svg)

**存储本地不等于推理本地；Geo不等于region；处理不落盘不等于下游不留存；地域允许不等于身份或业务用途获准。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用画像 | 地域控制分工 | 不能直接推导 | PoC/TCO重点 |
| --- | --- | --- | --- | --- |
| Fabric [P1][P2] | OneLake/Power BI经营Agent | provider/processing/history及consumer分别核 | 容量region或单开关不覆盖non-Fabric消费者 | 有效tenant/capacity配置、模型交付、历史/下游 |
| Databricks [P3][P4][P11] | UC/SQL/AI Functions与自定义模型 | workspace region、Designated Geo、country脚注 | AWS Geo不抄Azure；GPU自定义也非绝对单region | 服务/模型/默认/索引副本/容量与ops |
| Snowflake [P5] | Cortex和仓内经营数据 | 账户home/cloud/geography/global路由 | 新旧默认不同；transient不覆盖consumer存储 | 有效account参数、可用模型、下游/审阅 |
| GCP [P9][P10] | BigQuery remote模型与Gemini特性 | job/remote model位置与助手jurisdiction分开 | 全文未核；job/dataset不能证明全部推理范围 | 具体API/endpoint/model/版本与当前配置 |
| AWS Bedrock [P6–P8] | Lakehouse上下文加获准profile | geographic/global candidates、IAM/SCP与特定retention | 源region不是处理region；无普遍零留存承诺 | profile目的地、日志、model/account retention与消费 |

比较可交付的逐跳边界和责任，不给一个平台盖“天然合规/必然越区”标签，也不拿global路由成本覆盖政策缺口。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月；N千次同scope分析调用，先满足相同地域/processor/留存/质量/身份/SLO。A合格本地路线，B获准跨区路线；不是vendor价格或真实路由开销。

`A = 2500 + volume × 18; B = 5500 + volume × 12`

| 千次同scope调用/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 3,400 | 6,100 |
| 500 | 11,500 | 11,500 |
| 2,000 | 38,500 | 29,500 |

合成合格实施预算交点: **500** thousand matched-scope requests/month. 500千次/月仅为预算线交点；不合格地域方案不进入成本比较，不能由此推出延迟或容量优势。

离线声明标签/时长核对不连接云、不验证真实inventory；无客户数据、推理/路由测量、配置/SCP调整、价格/P95或合规认证。Google仅官方索引证据，缺口明确。


## 🛠️ 售前与生产落地 Checklist

- [ ] Owner分别批准用途/数据范围/地域/processor/留存
- [ ] source/retrieval/inference/history/log/consumer逐跳清单
- [ ] 核有效配置而非文档默认或存储region
- [ ] 全部candidate destinations与model/version均符合
- [ ] Geo/country/region及AWS/Azure产品范围不混
- [ ] 缺证据HOLD，不扩大权限/SCP或跨区兜底
- [ ] synthetic例子与真实路由观测/批准明确区分
- [ ] TCO只比较功能/质量/保护/SLO均合格路线

### 每日能力突破雷达（已核验与未核验分开）

当日复核到Fabric当前设置已明确Azure OpenAI与OpenAI-operated subprocessor和non-Fabric consumer的分离；Databricks 12月18日服务表对GPU serving/Unity Search等给出更细边界，不能只读generic compute说明。[P1–P4] Snowflake路由参数有cloud/geography/global与分账户默认，Bedrock geographic页还指向特定模型的destination retention。[P5–P8] 这是当前官方能力/边界复核，不声称均在今天发布。

### Sources / 来源

- **[P1] [Fabric Copilot and Agent tenant settings](https://learn.microsoft.com/en-us/fabric/admin/service-admin-portal-copilot)** — Current controls distinguish Azure OpenAI and OpenAI-operated subprocessors, cross-boundary processing and conversation storage. Non-Fabric consumers have separate terms/boundaries. Current documented history lifetime applies only to stated experiences; no tenant setting or customer data was accessed.; accessed 2026-12-23.
- **[P2] [OpenAI as a subprocessor in Fabric](https://learn.microsoft.com/en-us/fabric/fundamentals/copilot-openai-subprocessor)** — OpenAI-operated models are distinct from Microsoft-operated Azure OpenAI. Country/region commitments, government/sovereign availability and excluded attestations must be checked per actual offering. This is not a recommendation to enable the option or a general compliance judgment.; accessed 2026-12-23.
- **[P3] [Databricks Geos on AWS](https://docs.databricks.com/aws/en/resources/databricks-geos)** — Workspace regions and Designated-Service Geos differ. Cross-Geo defaults depend on location/compliance profile; do not assume opt-in everywhere. A Geo is not necessarily one country or one cloud region.; accessed 2026-12-23.
- **[P4] [Databricks Designated Services](https://docs.databricks.com/aws/en/resources/designated-services)** — Current service/model/country footnotes matter. Custom Model Serving GPU endpoints may run elsewhere in the same Geo under regional capacity shortage. Unity Search indexed-copy placement can differ from workspaces. No blanket same-region claim is made from the generic compute-plane description.; accessed 2026-12-23.
- **[P5] [Snowflake cross-region inference](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cross-region-inference)** — Routing choices include home-only, cloud/geography bounds and global. Effective defaults depend on account/organization history; account-level control is not a per-user/session override. The documented inference payload is transient, which is not a statement about every downstream consumer or log.; accessed 2026-12-23.
- **[P6] [Bedrock geographic cross-region inference](https://docs.aws.amazon.com/bedrock/latest/userguide/geographic-cross-region-inference.html)** — Profiles define source/candidate destination requirements and geography bounds. Source-region invocation does not imply source-only processing. Model-specific abuse-detection retention, where applicable, can be in the destination region. Existing SCP policy requirements need authorized review; no policies changed.; accessed 2026-12-23.
- **[P7] [Bedrock cross-region inference overview](https://docs.aws.amazon.com/bedrock/latest/userguide/cross-region-inference.html)** — Geographic/global profiles differ; inference profiles currently do not support Provisioned Throughput. CloudTrail additionalEventData.inferenceRegion identifies actual processing for logged requests, not approval of all future candidate regions. No calls, prices or throughput were measured.; accessed 2026-12-23.
- **[P8] [Bedrock model-specific abuse detection](https://docs.aws.amazon.com/bedrock/latest/userguide/abuse-detection.html)** — Retention/review exceptions and eligible ZDR controls are model/account specific; do not repeat a blanket no-prompt-storage claim. This study makes no change to safety/retention controls and uses no model traffic.; accessed 2026-12-23.
- **[P9] [BigQuery AI.GENERATE_TEXT](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/bigqueryml-syntax-ai-generate-text)** — Official indexed docs specify query/remote-model location constraints. Direct retrieval failed. Query location alone is not used as proof of all inference/history/consumer boundaries; no regional availability claim or cloud invocation.; accessed 2026-12-23.
- **[P10] [Where Gemini in BigQuery processes data](https://docs.cloud.google.com/bigquery/docs/gemini-locations)** — Official indexed docs describe feature-specific jurisdiction/global processing and dynamic endpoint routing by model/version. Direct full-page verification remains unavailable; keep assistant features distinct from SQL remote-model APIs and verify the actual feature's location contract before selection.; accessed 2026-12-23.
- **[P11] [Azure Databricks Geographies](https://learn.microsoft.com/en-us/azure/databricks/resources/databricks-geos)** — Azure-cloud scope is documented separately from AWS Databricks Geos. Do not copy the AWS country/Geo mapping to Azure without checking the Azure-specific service and geography documents.; accessed 2026-12-23.

> 驻留架构与离线synthetic核对；非云路由、客户政策或法律合规验证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
