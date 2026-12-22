# 保险单据 Data+AI 选型 FAQ：表格识别成功，为什么 800、80、880 不能直接相加赔付？

> [English](insurance-document-table-evidence-selection-faq.en.md) · [H5](enterprise-data-ai-20261222/insurance-document-table-evidence/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261222/insurance-document-table-evidence/cards.zh-CN.html)
> 合成财产险维修票据与预算；无真实保单/个人资料，不解析客户文件、不测模型、不执行理赔或付款。 Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先保业务行类型**：合成票据维修费800 USD、税80、含税总额880；总额不是第三笔费用，三行相加1760会重复计价。
- **选A：稳定、高复用票据**，评估结构化/定制抽取、字段合同与确定性校验，承担较高配置维护成本；选B：低量、多格式材料，评估layout解析加证据化人工复核。
- **结构与原页证据一起保留**：表头、合并单元格、单位/倍率、币种、原页/区域、row kind与parser版本组成证据包；纯文本chunk不自动保留这些关系。
- **五平台解析输出不一样**：Azure native cells/spans、Databricks HTML elements、Snowflake不同mode/返回shape、Google布局树/chunks、Textract块关系需分别适配。[P1–P6]
- **confidence不是赔付概率**：不同模型/字段层级的提取分数不能直接横比或套一个通用自动批准阈值；抽取、保单适用、责任认定与付款是不同门禁。
- **合成预算交点10万页/月**：A=6000+20N，B=2000+60N，N千页/月。只有这组配置/复核假设相交，不是厂商价格或准确率结论。

## 🎯 客户与架构师 Q&A

### Q1: OCR和表格都返回了，为什么金额还可能重复？

文字识别只说明读到了字符，表格结构说明相对位置；业务还要识别费用行、小计、税、总计、退款和单位。合成维修费800、税80、总额880相加为1760，但总额880已包含前两项。保留原页表头、行类型与币种/倍率，先按业务合同对账；文档金额不等于保险责任内赔付金额，更不等于付款批准。

### Q2: 可以只把票据切成文本chunk送给RAG吗？

解释条款可走带权限和引用的文档检索，但金额/日期/数量应进入有类型的Silver候选字段。跨页表头、合并单元格、括号负数、重复总计、currency/scale容易在扁平文本中丢失。每个字段关联原文件版本、原页/坐标语义、原表/单元格、提取版本和不确定状态；不要凭空补出坐标、币种或缺失值。原生HTML/Markdown作为不可信数据处理，不直接执行其中脚本。

### Q3: Azure与Databricks的原生字段要怎样读？

Azure layout v4提供结构/表格与几何、span等证据；custom neural v4的table/row/cell confidence与跨页表是另一明确scope，不能说所有layout结果都有相同置信度。[P1][P2] Databricks ai_parse_document schema2.0的table内容为HTML，bbox是相对渲染页图的像素而非原始文件尺寸；还要处理error_status。锁定输出schema、运行环境/region与原图映射，不因为函数返回VARIANT就假定全部页、字段都已正确抽出。[P3]

### Q4: Snowflake、Google与AWS哪些差异影响选型？

Snowflake OCR/LAYOUT/AGENTIC不是同一输出；默认返回JSON字符串、失败NULL与return_error_details对象需要不同读取，AGENTIC生成schema是best-effort且可能有部分视觉错误。[P4] Google布局树/上下文chunk可以携带祖先标题，但processor版本、Stable/RC与数据驻留另验；某些1.6 Preview明确可能全球路由，不能仅凭US/EU入口就推断所有处理都留在当地。[P5] Textract需遍历CELL、MERGED_CELL、title/footer/summary关系，避免把合并/总计重复展开；JSON块存在不是金额校验通过。[P6]

### Q5: 识别分数高时，能自动理赔吗？

不能仅凭提取confidence。先分别校验字段识别、金额/税/币种一致性、单据/索赔版本、保单和责任规则、重复申请、当前权限及人工批准职责。各厂商/模型/字段分数定义不同，不是跨平台校准的赔付概率。保护文件若不能在授权条件下安全读取，应留在原系统并停止该路径，不为索引制作无保护副本。本轮不提供自动批准阈值、准确率或真实用户决策。

### Q6: 端到端架构与公平PoC怎么搭？

获准原件进入受控存储和版本登记，native parser输出作为Bronze候选证据；Silver把字段类型、行种类、单位/币种、原页引用与错误/未知统一，再做确定性对账。Gold只发布可供复核的候选事实，结构化问数与保单RAG分别授权；最终理赔服务独立执行。PoC用同一获准语料、语言、格式、质量、页选择和金额合同，测字段/表结构/证据定位及人工修正，不把厂商示例当独立accuracy对测。

### Q7: TCO为何不能只比每页解析单价？

A面向稳定票据的结构化配置/维护，B面向可变材料的layout+复核；N千页/月。合成10千页A6200/B2600，100千页各8000，500千页A16000/B32000，均非厂商报价。真实TCO含原件/衍生图保留、重处理、模型/API版本回归、人工复核、权限/驻留、检索/问数、审计和退出。提高复核成本或格式变化可改变交点；没有同语料实测，就不宣布某平台更准或更省。

## 🧭 架构、决策树与时序

获准原件与提取证据分离，parser输出先作为候选数据；Silver验证表结构、类型与金额，Gold服务复核，原生业务系统独立批准理赔/付款。

```mermaid
flowchart TD
 A[保险商业票据处理] --> B{原件可授权安全处理?}
 B -->|否| C[停止; 保持原件保护]
 B -->|是| D{格式稳定且高复用?}
 D -->|是| E[A 结构化/定制抽取与字段回归]
 D -->|否| F[B Layout加证据化复核]
 E --> G[保留原页/表头/行类型/单位与错误]
 F --> G
 G --> H[Silver对账与人工复核]
 H --> I[独立业务owner决定理赔/付款]
```

```mermaid
flowchart LR
 D[Approved protected originals] --> R[Version and access registry]
 R --> P[Native parser/version]
 P --> B[Bronze layout/elements/errors]
 B --> S[Silver typed fields/row kinds/source evidence]
 S --> V[Deterministic amount/unit reconciliation]
 V --> G[Review-ready Gold candidates]
 C[Policy documents and scoped retrieval] --> A[Authorized reviewer/Agent]
 G --> A
 A --> O[Separate owner approval]
 O --> T[Claims/payment system]
```

```mermaid
sequenceDiagram
 participant D as Approved document
 participant P as Parser
 participant V as Silver verifier
 participant H as Claims reviewer
 participant B as Business system
 D->>P: Authorized version and page scope
 P-->>V: Native elements/structure/errors/provenance
 V->>V: Classify rows; check types currency totals
 V-->>H: Candidates with citations and explicit uncertainty
 H->>B: Separately authorized reviewed action
 Note over P,B: Parse confidence is not liability or payment authority
```

![保险票据：解析证据、结构化校验与业务批准](enterprise-data-ai-20261222/insurance-document-table-evidence/architecture.zh-CN.svg)

**解析完成、坐标存在、confidence高或表格JSON合法，都不证明金额、承保责任、真实单据、权限或理赔批准正确。**

## 📊 平台与架构选型矩阵

| 平台与解析层 | 适用画像 | 输出/证据边界 | 工程与治理 | 性能/TCO待验 |
| --- | --- | --- | --- | --- |
| Fabric + Azure DI [P1][P2] | Azure/Fabric与稳定商业票据 | layout与custom-neural字段/score scope不同 | 原件保护、cells/spans/单位与OneLake候选事实 | 解析计费另于Fabric；人工/重处理/版本回归 |
| Databricks [P3] | UC文档与数据工程管线 | schema2.0 HTML/VARIANT、渲染像素bbox和页错误 | runtime/region、原图/元素映射与Silver规则 | AI_FUNCTIONS+compute/storage/review；同语料测 |
| Snowflake [P4] | 已有stage/Cortex/warehouse | mode/返回shape不同，AGENTIC best-effort | 类型/缺失/部分视觉结果、证据与当前权限 | 解析/warehouse/保留/复核；非schema自动保证 |
| GCP Document AI [P5] | Google文档与BigQuery/RAG生态 | processor/channel/region与chunk上下文分开 | 版本锁定、布局树、驻留与候选表校验 | 处理页/异步/衍生图/索引/人工；P95待测 |
| AWS Textract [P6] | AWS存储/流程与结构化票据 | CELL/MERGED_CELL/summary非扁平行 | 块关系、几何/单位映射、错误与业务规则 | pages/工作流/存储/人工/审计；同scope测 |

这里比较文档解析层接入数据平台的架构，不是声称Fabric原生包含全部解析计费，或五种输出/置信度可直接互换。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：A稳定票据结构化配置，B多格式layout+复核；N千页/月。固定与单位预算包含计划内工程/复核假设，不是API单价；真实驻留/存储/衍生图/审计另quote。

`A = 6000 + volume × 20; B = 2000 + volume × 60`

| 千页获准商业单据/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 6,200 | 2,600 |
| 100 | 8,000 | 8,000 |
| 500 | 16,000 | 32,000 |

合成稳态预算交点: **100** thousand approved document pages/month. 100千页/月只是预算假设交点，不是模型页数限制、准确率保证或可自动理赔规模。

800+80=880为合成票据语义例子，未执行OCR/解析器或模型。无实测字段正确率、证据定位率、置信度校准或云端P95。


## 🛠️ 售前与生产落地 Checklist

- [ ] 原件处理有授权且保留保护/版本
- [ ] parser/API/schema/processor版本与region固定
- [ ] 原页/区域坐标单位与元素/表格关系可追溯
- [ ] 区分费用/小计/税/总额/退款和单位倍率
- [ ] 错误/未知/部分页不静默补值或当零
- [ ] confidence不当跨厂商赔付概率
- [ ] 同语料测试结构/金额/引用与人工修正
- [ ] Gold只作候选事实，业务批准独立

### 每日能力突破雷达（已核验与未核验分开）

当前官方能力追踪：Snowflake已记录AGENTIC视觉输出并明确best-effort schema/部分结果处理；Google当前版本表列出2026年11月Stable3.5并单独标明部分Preview的全球路由；Databricksschema2.0表格为HTML且有原图像素坐标语义。它们是待PoC的接口/治理变化，不是本轮识别accuracy结论。[P3–P5]

### Sources / 来源

- **[P1] [Azure Document Intelligence layout v4](https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/prebuilt/layout?view=doc-intel-4.0.0)** — Layout v4 GA extracts text/structure/tables with native page/cell/span geometry. File types, page units, selected-page scope and API output require explicit versioning.; accessed 2026-12-23.
- **[P2] [Document Intelligence custom neural v4](https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/train/custom-neural?view=doc-intel-4.0.0)** — Custom neural2024-11-30 GA supports table/row/cell confidence and cross-page tabular fields; do not generalize those custom-model confidence fields to every layout result.; accessed 2026-12-23.
- **[P3] [Databricks ai_parse_document](https://docs.databricks.com/aws/en/sql/language-manual/functions/ai_parse_document)** — Runtime17.3+, selected regions and serverless environment requirements. Schema2.0 tables are HTML; element bbox uses rendered-page pixels and error_status can carry page errors.; accessed 2026-12-23.
- **[P4] [Snowflake AI_PARSE_DOCUMENT](https://docs.snowflake.com/en/sql-reference/functions/ai_parse_document)** — OCR/LAYOUT/AGENTIC modes differ. Default JSON-string/NULL and return_error_details object shapes differ. AGENTIC schemas are best-effort, not guaranteed; partial image results require validation.; accessed 2026-12-23.
- **[P5] [Google Document AI Gemini layout parser](https://docs.cloud.google.com/document-ai/docs/layout-parse-chunk)** — DocumentLayout/contextual chunks and processor versions/channels differ. Current table lists a November2026 stable3.5 model; specific1.6 Preview versions explicitly warn of global routing, not all processors.; accessed 2026-12-23.
- **[P6] [Amazon Textract table blocks](https://docs.aws.amazon.com/textract/latest/dg/how-it-works-tables.html)** — TABLE/CELL/MERGED_CELL/title/footer/summary relationships must be interpreted, not flattened into repeated amounts. Geometry and confidence are extraction evidence, not claim approval.; accessed 2026-12-23.

> 保险商业单据Data+AI架构与假设预算；无真实文档、模型benchmark、个人风险评分、理赔批准或付款。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
