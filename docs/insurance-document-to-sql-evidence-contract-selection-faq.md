# 保险单据入湖选型 FAQ：PDF解析成表格，为什么还不能直接让Data Agent汇总理赔金额？

> [English](insurance-document-to-sql-evidence-contract-selection-faq.en.md) · [H5](enterprise-data-ai-20261222/insurance-document-to-sql-evidence-contract/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261222/insurance-document-to-sql-evidence-contract/cards.zh-CN.html)
> 保险后台文档到SQL/RAG架构与合成预算；无真实保单/客户/医疗/财务文档、OCR请求、理赔判断、上传或付款。 Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **解析、字段核验、经营汇总、理赔决策分层**：HTML/JSON看起来像表，不等于金额、币种、行粒度、覆盖范围与业务资格已正确。
- **选A合格通用解析加受控核验**：格式稳定、所需字段/错误负担可控；选B增加领域抽取与证据闸门**：跨页/多模板/更正复杂且能维护schema/审阅。两者必须先满足相同字段/覆盖/保护合同。
- **页码不是可互换字符串**：Databricks输入pageRange从1计、输出page_id从0计；Snowflake原始page index与pageCount/processedPageCount各有含义。[P2][P3]
- **成功查询不保证完整解析**：Snowflake某行默认返回NULL不阻止整批完成，AGENTIC某图失败可仍有文档结果；Databricks也有逐页error_status，缺失不能变0。[P2][P3]
- **表格结构必须还原业务粒度**：跨页重复表头、subtotal、merged cell、caption/footnote和金额单位独立核，不能把每个chunk或每个block都当一条理赔明细。
- **SQL与RAG共用获准证据版本，不共用无限权限**：Gold字段连回获准文档revision/页/区域/核验记录；源文档和结构表当前权限分别执行，解析或检索都不批准赔付。

## 🎯 客户与架构师 Q&A

### Q1: 为什么OCR文本齐全，也可能汇总出错误金额？

文本识别、layout结构与业务事实是不同层。币种/千元单位可能在表题或脚注，跨页表头重复、subtotal和明细可能同时存在，空白/未读到也不是金额0。Azure v4表/图bounding region只覆盖核心内容，不含caption/footnote；不能只裁核心表就断言单位完整。[P1] Gold应以明确的单据revision/业务明细键/字段类型/单位与核验状态发布，保留原始提取证据；LLM直接把Markdown整段当事实表，可能重复计量或丢失上下文。此处不做实际理赔资格或支付判断。

### Q2: 如何跨五平台统一页码与完整性，而不丢失原生含义？

先记录provider/API/output-schema版本、完整源revision、请求页集合、原生页ID、标准化映射与结果/错误，别把印刷页号直接当数组下标。Databricks pageRange是1-based inclusive，输出page_id为0-based、bbox相对渲染页图而非原PDF尺寸。[P2] Snowflake选中页保留原始0-based index，pageCount仍是源总页数，processedPageCount为处理/计费页数，二者都不能独自识别到底选了哪些页。[P3] Azure Office等格式的page unit与PDF物理页不同，free tier或显式选页也不是全篇覆盖证明。[P1] 本轮只比较PDF同scope预算，未写provider adapter或调用服务。

### Q3: 批处理成功、返回JSON和较高confidence，分别不能证明什么？

批处理状态不保证每行/每页/每图成功；JSON形状不保证业务schema/金额正确；元素confidence不是理赔事实或最终SQL答案的可信概率。Snowflake默认失败行可为NULL而查询继续，return_error_details可返回明确错误；AGENTIC可有图级error marker且其他结果仍可用，预期schema也不强保证。[P3][P6] Databricks保留逐页error_status与元素confidence，模型/输出schema可演进，应按所需字段验证。[P2] 上游未知/部分失败应进入显式待审范围，不通过COALESCE金额为0、丢错误页或只保留成功行制造完整报表。

### Q4: 跨页表、merged cells和RAG chunks怎样避免重复事实？

保留页面/表/单元格/标题/脚注关系，再按经过审阅的业务规则合并续表、剔除重复表头并区分subtotal/total与明细。Google官方layout parser说明跨多页PDF表可能被拆成两表，context-aware chunk不是唯一业务记录键。[P4] Textract TABLE的CHILD/MERGED_CELL/title/footer与summary是有关联的结构，不能把它们全展开后都加进金额。[P5] Databricks v2与Azure v4可用HTML表达表格，不能继续假设每个表都是简单pipe-Markdown。[P1][P2] RAG引用给解释证据，SQL聚合只用已核粒度字段，不对chunks中的重复数字盲求和。

### Q5: 原始文档、结构字段与自然语言回答怎么共同治理？

Bronze保留获准原件/不可变revision及提取响应；Silver保留schema/解析版本、原生页映射、字段来源/单位/更正与质量状态；Gold只发布owner验收的经营范围。回答可引用当前调用者获准查看的页/字段，结构表与原件权限分别核，不能因为解析账号读过原件就给所有问数者开放全文。对个人/医疗/理赔资料先核目的、最小化、地域、保留/删除与审批；本轮没有使用此类真实资料。受保护或不可访问输入保持原保护并交owner走获准流程，不去锁、转存未保护副本或上传到公共服务迁就解析器。

### Q6: 平台应该选内建解析还是外接专用Document AI？

Fabric/OneLake可接合格Azure Document Intelligence，再由湖仓治理/semantic模型服务问数；这是独立服务与身份/数据流，不自动继承原文档权限。[P1] Databricks偏向UC/批处理内的ai_parse_document及另行核验；Snowflake偏向stage/Cortex解析与SQL治理，OCR/LAYOUT/AGENTIC按目标区分；GCP可由Document AI布局输出进入BigQuery与检索，但本轮未核当前处理器区域；AWS Textract返回blocks后仍需合格normalization与湖仓业务字段。[P2–P6] 选项先满足文件/语言/页范围、schema、错误、区域/保护与审阅合同，不凭“原生/agentic”推断更准确、更合规或无搬运成本。

### Q7: TCO与PoC怎样固定输入，避免按页便宜却返工更多？

N千个同scope合格PDF页/月，固定所需字段、跨页续表、证据定位、缺失/更正、保护和人工核验SLO；合成A通用解析加核验=800+55N、B领域抽取/闸门加核验=4300+20N，在100千页/月相交。它是实施预算而非供应商按页/token/图像报价；Office page unit或不同范围不能混入。计解析/生成、重试/人工例外、图像/原件保留、结构化校验、索引、权限、审阅、重处理与schema迁移。获准合成/沙箱PoC覆盖选页/错页映射、跨页表头、subtotal、单位脚注、缺字段/图错误、版本变更与用户权限；没有实际OCR就不报告准确率/人工替代率/赔付收益或P95。

## 🧭 架构、决策树与时序

获准文档revision先解析为带页/区域/错误的候选结构，经过粒度/字段/单位/覆盖与owner核验后发布Gold；RAG引用与SQL经营指标共同绑定证据版本和当前权限，理赔/付款另有业务批准。

```mermaid
flowchart TD
 A[保险后台文档经营分析] --> B[批准用途/资料范围/保护/地域]
 B --> C[固定PDF页集合/字段/单位/证据与错误合同]
 C --> D{合格通用解析加核验能满足?}
 D -->|是| E[通用解析及版本化人工/规则核验]
 D -->|否| F[领域抽取/附加证据闸门并验收]
 E --> G[原生页映射/跨页粒度/字段与覆盖校验]
 F --> G
 G --> H{错误/未知/权限和业务语义均合格?}
 H -->|否| I[显式待审/部分范围; 不补零]
 H -->|是| J[发布获准Gold与证据版本]
 J --> K[当前权限下SQL经营问数和RAG引用]
 K --> L[理赔/付款保持独立批准]
```

```mermaid
flowchart LR
 D[Approved source document revision] --> B[Protected Bronze originals and parse response]
 B --> P[Qualified layout/parser and native page evidence]
 P --> S[Silver typed candidates and explicit errors]
 S --> V[Grain units field coverage and owner validation]
 V --> G[Approved Gold business semantics]
 V --> E[Approved evidence index and page mapping]
 G --> Q[Permitted structured SQL analysis]
 E --> R[Permitted retrieval and source citations]
 Q --> A[Version-bound answer with scope limits]
 R --> A
 I[Current caller rights source and field policies] --> Q
 I --> R
 A --> X[Separate claims/payment approval boundary]
```

```mermaid
sequenceDiagram
 participant O as Data owner
 participant P as Qualified parser
 participant V as Validation gate
 participant A as Analytical answer
 O->>P: Approved revision and requested page scope
 P-->>V: Native elements/pages/errors and schema version
 V->>V: Normalize page mapping; validate grain units fields coverage
 V-->>O: Explicit unresolved states and candidate facts
 O->>V: Approve qualified Gold and evidence revision
 A->>V: Current caller rights and approved semantic scope
 V-->>A: Permitted typed facts plus source evidence
 Note over O,A: No customer documents, uploads, extraction calls or claims/payment decisions
```

![保险文档到问数：结构与证据一起入湖](enterprise-data-ai-20261222/insurance-document-to-sql-evidence-contract/architecture.zh-CN.svg)

**解析结果不是核验事实；chunk/block不是业务明细键；页数不是页集合；confidence不批准理赔，SQL/RAG不获得原件无限权限。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用画像 | 结构/证据能力 | 不可省的边界 | TCO/PoC重点 |
| --- | --- | --- | --- | --- |
| Fabric + Azure DI [P1] | OneLake/Gold加专用解析 | v4 layout页/单元格/spans/HTML表 | 外接身份/保护；页单位/脚注/跨页/缺失另核 | PDF scope/解析+审阅/证据/权限/schema |
| Databricks [P2] | UC/批处理内解析与核验 | v2元素/HTML/bbox/confidence/error_status | 输入1-based与输出0-based不同；schema/runtime有约束 | 页映射/区域/版本/错误/图存储/重处理 |
| Snowflake [P3][P6] | stage/Cortex与SQL业务字段 | OCR/LAYOUT/AGENTIC及原页index/错误 | NULL/图级partial；best-effort schema非强保证 | 所需模式/选页/processed scope/例外/核验 |
| GCP [P4] | Document AI布局到BigQuery/检索 | 上下文/结构chunk与表元素 | 跨页表可能拆分；chunk不等于业务唯一行 | 处理器/区域另核；续表/结构/权限/审阅 |
| AWS Textract [P5] | blocks到合格湖仓模型 | TABLE/CELL/MERGED/标题/脚注/summary | 关系块不是多份金额；confidence不是业务真值 | 异步范围/块关系/字段粒度/人工例外 |

比较可核验的文档到业务事实链路，不比较不同page/token单位的裸价，也不把解析能力当理赔批准或隐私认证。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月；N千个同scope合格PDF页，固定字段/续表/证据/缺失/保护和核验SLO。A通用解析加核验，B领域抽取/闸门加核验；非厂商费率，非实际OCR结果。

`A = 800 + volume × 55; B = 4300 + volume × 20`

| 千个合格PDF页/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 1,350 | 4,500 |
| 100 | 6,300 | 6,300 |
| 1,000 | 55,800 | 24,300 |

合成文档处理实施预算交点: **100** thousand matched qualified PDF pages/month. 100千页/月仅为预算线交点，不是OCR准确率、计费页保证或理赔自动化阈值。

未使用真实保险/个人/医疗资料、上传/解析文件、部署模型或作理赔/支付判断；无OCR准确率、字段完整率、人工替代率、业务收益或P95。Google范围仅官方索引核对。


## 🛠️ 售前与生产落地 Checklist

- [ ] 目的/资料/地域/保护与保留范围获准
- [ ] API/schema版本与请求页集合记录完整
- [ ] 原生页基数/坐标/打印页号显式映射
- [ ] 逐行/页/图错误与未知不转0或丢弃
- [ ] 续表/表头/merged/subtotal/单位脚注还原
- [ ] 业务明细键/字段类型/币种单位由owner核验
- [ ] Gold/RAG共同绑定证据revision与当前权限
- [ ] 解析、分析、理赔决定与付款授权分层

### 每日能力突破雷达（已核验与未核验分开）

当前Snowflake AI_PARSE_DOCUMENT新增/提供AGENTIC视觉结构能力，但官方明确预期schema不保证、可返回图级partial错误，不能沿用“JSON就可靠”的假设。[P3][P6] Databricks v2 HTML表/元素bbox与schema演进、Azure v4 HTML表及caption/footnote边界都要求更新适配和验收。[P1][P2] 未调用任何模型。

### Sources / 来源

- **[P1] [Azure Document Intelligence v4 layout](https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/prebuilt/layout?view=doc-intel-4.0.0)** — v4.0 GA extracts structural content, cells and provenance; Markdown tables can be HTML. Page units differ by format, free-tier/selected pages can limit scope, multi-page tables need qualified postprocessing, and table/figure bounds exclude captions/footnotes. No documents submitted.; accessed 2026-12-23.
- **[P2] [Databricks ai_parse_document](https://docs.databricks.com/aws/en/sql/language-manual/functions/ai_parse_document)** — Version 2.0 output has elements, HTML tables, rendered-page-relative bbox/page_id, per-element confidence and page-specific error_status. Input pageRange is 1-indexed inclusive while output page IDs are 0-based. Runtime/region/serverless/schema requirements apply; no parsing executed.; accessed 2026-12-23.
- **[P3] [Snowflake AI_PARSE_DOCUMENT reference](https://docs.snowflake.com/en/sql-reference/functions/ai_parse_document)** — OCR/LAYOUT/AGENTIC differ. Page selection uses original zero-based indexes; source pageCount is not processedPageCount or selected-page identity. Defaults can return row NULL while the query completes; error-detail objects and image-level partial errors need inspection. AGENTIC schemas are best effort, not guaranteed.; accessed 2026-12-23.
- **[P4] [Google Document AI Gemini layout parser](https://docs.cloud.google.com/document-ai/docs/layout-parse-chunk)** — Official indexed documentation describes structure/context-aware chunks and warns multi-page PDF tables may be split. Direct retrieval failed, so processor-version/region/quotas were not verified and no accuracy claim or cloud invocation is made.; accessed 2026-12-23.
- **[P5] [Amazon Textract table blocks](https://docs.aws.amazon.com/textract/latest/dg/how-it-works-tables.html)** — TABLE/CELL/MERGED_CELL/title/footer/summary structures are related blocks, not independent business facts to add together. Geometry/row/column/roles and extraction confidence do not certify amounts or claims eligibility. No documents or asynchronous jobs used.; accessed 2026-12-23.
- **[P6] [Snowflake document parsing guide](https://docs.snowflake.com/en/user-guide/snowflake-cortex/parse-document)** — Agentic visual understanding is a current separate processing mode, not the OCR/LAYOUT contract. Best-effort structured visual fields and partial-image error markers require application validation. No product example accuracy or timing is adopted.; accessed 2026-12-23.

> 保险文档分析架构与合成预算；不含真实资料、OCR评测、理赔决定或付款执行。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
