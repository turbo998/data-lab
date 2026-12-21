# 客服会话质量分析选型 FAQ：脱敏作业成功不等于可发布，原文、审阅文本与聚合指标分层

> [English](contact-center-transcript-release-gates-selection-faq.en.md) · [H5](enterprise-data-ai-20261221/contact-center-transcript-release-gates/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261221/contact-center-transcript-release-gates/cards.zh-CN.html)
> 合成客服架构与预算；无真实录音/会话、PII检测或员工评分，不对隐私法规作合规认证。 Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric + Azure Language**：微软数据/BI团队可把异步conversation PII作为独立处理步骤，批准后文本进Silver/Gold；不要把它当实时音频拦截或默认已支持全部语言。[Q1][Q2]
- **Databricks**：批量文本工程可在SQL中用ai_mask；v1与v2返回类型/成熟度不同，v2仍Beta且需opt-in。必须读response和error_message，不能只看query成功。[Q3][Q7]
- **Snowflake**：已有仓内文本可评估AI_REDACT及受控物化输出；English和国家PII范围、长度/错误/原始span暴露须专门验收。[Q4]
- **BigQuery + SDP / AWS**：GCP显式配置infoTypes与审阅；Comprehend PII仅English/Spanish，定位与异步redact不同。它们是配套处理服务，不是湖仓自动继承的匿名化能力。[Q5][Q6]
- **共同门禁**：产品问题与服务流程聚合，而非员工敏感画像或自动纪律决策。来源授权、language/model/policy、chunk完整性、失败隔离与复核同意共同控制发布，未检测到不是没有敏感信息。

## 🎯 客户与架构师 Q&A

### Q1: 客户希望从客服数据得到什么？

按产品/问题类型/地区/时间观察重复问题与服务流程阻塞，关联有权访问的订单状态，帮助改进产品与知识库。先限定用途、来源授权与保留期，最小化客户/员工可识别信息。这里不做个人敏感属性推断、员工排名、自动处罚或真实客户决定；原始录音/会话也不作为公共学习数据。

### Q2: 为什么要分原文区、审阅区和发布区？

Restricted Bronze保存必要来源与访问审计；处理任务生成候选文本、实体/错误和模型policy版本，失败/unsupported进入quarantine。受授权复核后的Silver只保留用途所需字段，Gold发布受控聚合。原文访问不因text masked而消失，raw spans、job errors、SQL previews和调试日志也不能复制到广泛权限区。

### Q3: Azure Conversation PII支持中文就代表GA生产门禁通过吗？

不能。最新conversation API/model当前是Preview，语言表区分feature与版本：新Preview列Mandarin/Cantonese，2024-11-01 GA只列English/French/German/Spanish。不能拿Text PII的大语言列表承诺conversation同范围。它是submit/poll/retrieve异步任务，post-call处理不能宣称在实时通话中阻断敏感音频。[Q1][Q2]

### Q4: ai_mask升级为什么可能破坏下游？

不指定version仍跑v1，返回STRING；v2需显式opt-in，返回VARIANT含response、metadata.version和error_message。一个row检测失败可能response=null而query继续；null/empty输入也可response/error都null。因此下游必须保留输入存在性、版本、错误与处理状态，不把null当无PII，不能取不到结果就回退raw文本。[Q3][Q7]

### Q5: Snowflake与GCP/AWS能否宣称同样识别所有PII？

不应。AI_REDACT最佳English、US及部分UK/CA类别且best-effort；SDP要明确infoTypes、阈值与custom pattern，内置检测不保证准确/合规；Comprehend PII当前English/Spanish，实时定位不等于同步输出redacted文档。国家格式、拼写错误、多轮上下文、混合语言与长度切分都要在批准的测试语料上评估。[Q4][Q5][Q6]

### Q6: 会话切成多个chunk后如何验收完整性？

保留conversation/turn/chunk ID、offset坐标体系、顺序、源版本、处理版本和数量。只有全部required chunks成功且同policy/model版本才进入复核；失败不能丢弃后声称完整，跨chunk姓名/指代与号码分段要专项测试。源文本变了则旧offset失效；替换后字符位置也可能改变，不把旧span直接用于新版本文本或音频。

### Q7: 如何评估质量而不编造准确率？

本轮只验证生成脚本、CSP、预算算术和浏览器布局，不调用模型、不报告PII召回或误报率。真正PoC需由数据owner批准的合成/授权测试集，分别标语言、国家类别、错误/空输入/超长/跨chunk与潜在漏检；输出分母、人工审阅结果、失败行比例及发布残余风险。检测confidence不是全篇无泄露概率。

### Q8: 怎样定价才不被每千字符/每token口径误导？

同会话数之外还要固定turn/长度分布、音频转写、chunk数、语言、重试、复核抽样与保留。A共享批处理适合稳定post-call；B独立发布协调适合多语言/多渠道/严格隔离。预算包含转写、识别/脱敏、存储、SQL/模型、quarantine重跑和人工复核。合成500千会话/月交点不是厂商计费价、实时SLA或准确率赢家。

## 🧭 架构、决策树与时序

Restricted原文与approved文本分区，异步脱敏返回状态/错误，完整性与复核gate之后才形成Gold服务指标与有权问数。

```mermaid
flowchart TD
 A[客服产品问题与流程分析] --> B[用途授权/语言/国家/保留scope]
 B --> C{既有数据与处理底座?}
 C -->|Fabric| F[Azure Language异步/Preview语言gate]
 C -->|Databricks| D[ai_mask v1/v2版本/row error]
 C -->|Snowflake| S[AI_REDACT类别/长度/错误gate]
 C -->|BigQuery| G[SDP infoTypes/阈值/自定义]
 C -->|AWS| W[Comprehend English-Spanish/异步redact]
 F --> V[全部chunk/状态/复核/发布scope]
 D --> V
 S --> V
 G --> V
 W --> V
 V --> H[Approved Gold聚合/有权BI]
```

```mermaid
flowchart LR
 E[授权会话/转写] --> B[Restricted Bronze原文版本]
 B --> P[PII处理 model/policy/lang]
 P --> C[候选文本/每chunk状态]
 C --> Q[失败/unsupported隔离]
 C --> H[有权完整性/质量复核]
 H --> S[Approved Silver最小文本]
 S --> G[Gold产品/流程聚合]
 G --> A[权限BI/只读问数]
 L[审计/保留/撤回版本] --> B
 L --> S
 L --> A
```

```mermaid
sequenceDiagram
 participant E as Restricted source
 participant P as PII job
 participant V as Release gate
 participant H as Reviewer
 participant G as Gold
 E->>P: 授权version/turns/lang/policy
 P-->>V: 每chunk response/error/model版本
 V->>V: 输入/完整性/unsupported/错误核验
 V-->>H: 候选文本与明确隔离项
 H-->>V: 批准scope或拒绝
 V->>G: 仅approved版本/最小字段
 Note over E,G: 不在失败时回退raw，不做员工自动评分
```

![客服分析：原文、脱敏状态、复核与聚合发布分离](enterprise-data-ai-20261221/contact-center-transcript-release-gates/architecture.zh-CN.svg)

**任务成功、零检测和masked文本不是匿名化或发布授权；失败/缺chunk/版本不符必须保留明确状态。**

## 📊 平台与架构选型矩阵

| 平台/配套服务 | 适用客户 | 语言/状态边界 | 工程运维责任 | TCO/验收 |
| --- | --- | --- | --- | --- |
| Fabric +Language [Q1][Q2] | 微软BI/post-call异步 | Conversation Preview/GA语言不同 | 原文隔离/job状态/复核/Gold | 转写/Language/capacity/人审 |
| Databricks [Q3][Q7] | SQL批量文本工程 | v1 STRING/Preview；v2 VARIANT/Beta | 版本/row errors/region/权限 | Compute/模型/chunk/重跑/复核 |
| Snowflake [Q4] | 仓内Cortex文本 | English最佳/国家类别/长度/best-effort | error/span/raw隔离/复核 | Warehouse/token/storage/review |
| BigQuery +SDP [Q5] | GCP可配置检测 | infoTypes/threshold非准确保证 | 检测模板/数据位置/Gold gate | 扫描/转换/query/复核 |
| AWS +Comprehend [Q6] | English/Spanish post-call | Locate实时 vs redact异步 | Jobs/offset/chunk/源权限 | 转写/PII/S3/SQL/复核 |

对比批准的相同语言/国家类别/长度/用途与处理版本，不把产品支持列表当准确率/匿名化证明。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A共享post-call批处理与B独立多语言发布协调，volume为千会话/月，长度/chunk/复核口径固定；非云报价或检测结果。

`A = 1800 + volume × 12; B = 4800 + volume × 6`

| 千会话/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 3,000 | 5,400 |
| 500 | 7,800 | 7,800 |
| 2,000 | 25,800 | 16,800 |

合成发布路径交点: **500** thousand conversations/month. 含错误隔离/重试/复核与保留；不是实时语音SLA或PII质量结论。

PoC目标非检测结果：同language/country/policy/model，空/缺/失败/超长/混合语言/跨chunk、撤回权限、完整性与有权发布复核。


## 🛠️ 售前与生产落地 Checklist

- [ ] 限定业务用途/授权/保留与数据owner
- [ ] 原文、候选、approved/Gold权限分层
- [ ] 按feature/API/model核验语言成熟度
- [ ] 保留response/error/input存在性/版本
- [ ] 每conversation/turn/chunk数量与顺序可对账
- [ ] 失败隔离，不回退raw，不把null当无PII
- [ ] 类别/阈值/漏检风险经授权评估与复核
- [ ] 撤回/删除/索引/导出同步且不做员工自动评分

### 每日能力突破雷达（已核验与未核验分开）

当班核验近期变化：12-15 ai_mask v2 Beta显式opt-in与VARIANT/error合同，v1仍默认；Azure12-16更新的PII文档把conversation API/model Preview和feature-specific语言范围分开。Snowflake最佳English/US部分UKCA，Comprehend仅EN/ES。没有本日新发布或实测检测质量宣称。[Q1][Q2][Q3][Q4][Q6][Q7]

### Sources / 来源

- **[Q1] [Azure conversation PII overview](https://learn.microsoft.com/en-us/azure/ai-services/language-service/personally-identifiable-information/conversation-pii-overview)** — Async conversation jobs; API2026-11-15-preview/model2026-04-15-preview terms. Not an inline voice interception service.; accessed 2026-12-22.
- **[Q2] [Azure PII language/version support](https://learn.microsoft.com/en-us/azure/ai-services/language-service/personally-identifiable-information/language-support)** — Text/conversation/document support differ. New conversation Preview includes Mandarin/Cantonese;2024-11-01 GA lists English/French/German/Spanish.; accessed 2026-12-22.
- **[Q3] [Databricks ai_mask](https://learn.microsoft.com/en-us/azure/databricks/sql/language-manual/functions/ai_mask)** — v1 default STRING/Public Preview; opt-in v2 VARIANT/Beta returns response/version/error_message. Null/empty inputs and failed rows aren't clean text.; accessed 2026-12-22.
- **[Q4] [Snowflake AI_REDACT](https://docs.snowflake.com/en/sql-reference/functions/ai_redact)** — Best-effort; works best English, US/some UK/CA PII. Detect spans contain raw text. Limits and per-row error handling need explicit review.; accessed 2026-12-22.
- **[Q5] [Google Sensitive Data Protection concepts](https://docs.cloud.google.com/sensitive-data-protection/docs/concepts-de-identification)** — Explicit infoTypes/custom detectors/thresholds; detectors not perfectly accurate or regulatory guarantee. Inspection quotes can contain sensitive text.; accessed 2026-12-22.
- **[Q6] [Amazon Comprehend PII](https://docs.aws.amazon.com/comprehend/latest/dg/how-pii.html)** — English/Spanish; real-time locate versus asynchronous redaction. Source offsets/entity confidence don't prove every sensitive value was detected.; accessed 2026-12-22.
- **[Q7] [Databricks December release notes](https://learn.microsoft.com/en-us/azure/databricks/release-notes/product/2026/december)** — Dec15 ai_mask v2 Beta opt-in, v1 remains default. Regional/processing/compliance gates remain product specific, not tenant-enabled evidence.; accessed 2026-12-22.

> 企业产品/服务流程分析设计；不收集真实录音或PII，不做员工敏感推断/自动纪律决定，也不声称合规或匿名化认证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
