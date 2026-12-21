# 企业合同文档入湖与RAG选型 FAQ：OCR文本不是合同事实，页码、版本、脚注与处理缺口先对账

> [English](contract-document-page-evidence-ingestion-selection-faq.en.md) · [H5](enterprise-data-ai-20261221/contract-document-page-evidence-ingestion/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261221/contract-document-page-evidence-ingestion/cards.zh-CN.html)
> 合成合同入湖架构与页覆盖demo；无真实合同、OCR调用、受保护文件转换、签名验证或法律效力判断。 Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric + Azure Document Intelligence**：适合微软数据/文档团队，先解析layout再把批准文本/结构落Silver；不同格式页单位与embedded image能力不同，不把所有Office文件当PDF同效果。[D1]
- **Databricks**：ai_parse_document适合湖仓内批量管线，固定输出schema、读elements/error_status并规范selector与output页码，generated figure description不当原文。[D2]
- **Snowflake**：AI_PARSE_DOCUMENT有OCR/LAYOUT/AGENTIC多模式；当前AGENTIC视觉结果schema是best-effort，必须验字段/partial errors，不能用function成功声称全部图表/条款都已正确抽取。[D3]
- **GCP / AWS**：Document AI按processor/version/mode核验语言/限制；Textract async从Start到Get分页收全结果，不能把job notification或首个result page当整份文档。[D4][D5]
- **共同门禁**：来源授权、doc revision/有效期、物理页/坐标/范围、表格脚注与缺页状态跟随chunk/索引/引用；合同适用与批准状态由权威系统/有权reviewer核定，不由OCR/相似度/签名框决定。[D6]

## 🎯 客户与架构师 Q&A

### Q1: 客户做合同问答最容易在哪一步出错？

把旧版本、选定几页或丢掉脚注的抽取文本当作当前完整合同。先区分document ID、revision、amendment关系、适用对象/有效期和批准状态；解析结果只陈述原文候选。索引和答案引用要能回到同一版本的原页，结构化金额/日期由受治理schema与SQL验证，不能从摘要猜缺失条件。

### Q2: 端到端怎么从文档进入Data+AI架构？

受保护的Bronze保存经授权原件/版本与访问范围；parser返回内容、页坐标、模型/schema版本和错误；Silver规范page/element/表格/脚注并复核完整性；approved chunks进入检索索引，Gold保存可核验字段与关系；问数同时用SQL与有权文档引用。更新/撤回同步到chunk、缓存、index与导出，失败明确隔离，不静默用旧摘要补齐。

### Q3: 为什么同样一页，跨平台页码和成本会对不上？

Databricks pageRange是1-based，但output page IDs是0-based；Snowflake过滤与returned index是原始0-based，source pageCount与实际processedPageCount不同。Azure Office页单位还可能按字符/worksheet/slide计，而不是打印页，embedded images也有边界。统一物理PDF页与provider原坐标，并保存选择范围，不用filtered数组位置当原始页号。[D1][D2][D3]

### Q4: 表格与图表抽取为何不能只取纯文本？

价格/服务条款可能依赖merged header、单位、跨页续表、caption和footnote。Azure/Databricks新schema中的HTML table需要保留结构与来源；Databricks figure description、SnowflakeAGENTIC视觉summary是模型生成内容，不是逐字原文。后者schema不保证强制符合且可能有图像级partial error，不能把缺失字段/估计图表值当0或精确合同金额。[D1][D2][D3]

### Q5: Google OCR语言多、AWS发现签名，是否就能直接批准合同？

不能。GCP不同processor/version的语言、region和release channel不同，广泛OCR支持不能借给GenAI custom extraction。Textract signature detection只表示某页有疑似签名位置/置信度，不证明谁签、是否有权或合同已生效。Protected/locked inputs应停在授权owner流程，不为送入服务而绕过保护或制造未保护副本。[D1][D4][D6]

### Q6: 本地页覆盖demo测到了什么？

三页合成source应有0/1/2，实际返回0/2且1失败；page-coverage.json明确blocked、缺index1、full_document_coverage=false。参考测试还验证仅选定一页完整不能称全合同完整、页码rebasing/duplicate/extra不能混淆。命令：node --test docs\enterprise-data-ai-20261221\document-page-coverage.test.cjs。没有OCR模型或真实文档，所以不报告抽取准确率。

### Q7: 异步处理与TCO怎么验收？

Textract Start只给JobId，完成后Get可能分页；默认结果暂存不能当长期档案，按批准策略保存完整output/source关联。GCP同步/异步、processor版本与长度限制分别核验。按同物理PDF页、版式/语言/图表、错误重试、复核、chunk/index更新量比较成本；合成A共享layout管线与B独立证据协调在350千页/月相交，不是vendor报价或合同处理成功率。[D4][D5]

## 🧭 架构、决策树与时序

授权原件/版本进入Bronze，parser候选经page/element/error完整性复核形成Silver，再发布有权chunk索引与Gold字段；答案引用回原版本页。

```mermaid
flowchart TD
 A[合同文档知识与字段问答] --> B[来源授权/revision/页范围/ACL]
 B --> C{既有文档与数据生态?}
 C -->|Fabric| F[Document Intelligence layout/格式边界]
 C -->|Databricks| D[Parse schema/elements/page/error]
 C -->|Snowflake| S[OCR-LAYOUT-AGENTIC/partial schema]
 C -->|GCP| G[Processor/version/language/mode]
 C -->|AWS| W[Textract async/Get完整分页]
 F --> V[原页/脚注/缺口/版本/有权review]
 D --> V
 S --> V
 G --> V
 W --> V
 V --> H[Approved Gold/检索引用 与权威合同状态]
```

```mermaid
flowchart LR
 E[Authorized source/revision] --> B[Restricted Bronze原件]
 B --> P[Parser/model/schema/task scope]
 P --> C[候选pages/elements/tables/errors]
 C --> Q[失败/缺页/unsupported隔离]
 C --> S[Silver原页坐标/脚注/关系]
 S --> H[有权完整性与字段review]
 H --> G[Gold typed fields/SQL]
 H --> I[ACL/versioned chunks/index]
 G --> A[有权答案/原文引用]
 I --> A
 U[撤回/更新/保留] --> G
 U --> I
```

```mermaid
sequenceDiagram
 participant E as Source
 participant P as Parser
 participant V as Coverage review
 participant I as Gold/index
 participant A as Answer
 E->>P: Authorized revision/selected pages
 P-->>V: Original page indexes/schema/errors/elements
 V->>V: Expected/returned/failed/extra页对账
 V->>I: 仅approved scope与source坐标/ACL
 A->>I: Caller scope/versioned query
 I-->>A: 字段/原页引用/明确缺口
 Note over E,A: 选页完整不等于全合同完整或法律有效
```

![合同入湖：文档版本、页证据、解析状态与批准发布分离](enterprise-data-ai-20261221/contract-document-page-evidence-ingestion/architecture.zh-CN.svg)

**OCR成功、图表summary或检测到签名都不证明合同完整/适用/有法律效力；页范围和版本不得丢失。**

## 📊 平台与架构选型矩阵

| 平台/配套服务 | 适用客户 | 格式/输出边界 | 工程运维责任 | TCO/验收 |
| --- | --- | --- | --- | --- |
| Fabric +DI [D1] | 微软文档/BI团队 | 格式页单位/Office images/HTML表不同 | 任务/版本/完整性/Silver/ACL | Parse页/管线/存储/index/复核 |
| Databricks [D2] | 湖仓批量文档工程 | 1-based selector/0-based output；VARIANT/errors | Schema迁移/坐标/figure原文区分 | AI_FUNCTIONS/compute/images/复核 |
| Snowflake [D3] | 仓内stage/Cortex | JSON string/detail object；AGENTIC best-effort | Page counts/index/partial errors/字段校验 | Warehouse/parse/pages/images/review |
| GCP Document AI [D4] | GCP文档处理团队 | Processor/version/mode/language差异 | 版本pin/region/异步/字段与页证据 | Processor/存储/pipeline/复核 |
| AWS Textract [D5][D6] | S3异步文档队列 | JobId/SUCCEEDED非结果收全；signature非效力 | Get分页/输出保留/blocks/ACL | Parse/S3/SNS-SQS/重试/review |

按同授权物理PDF页和输出证据合同对比；不把Office计费页、检索chunk数或单次JobId当等价工作量。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A共享layout管线与B独立证据协调，volume为千物理PDF页/月，同版式/语言/复核/保留范围。不是云价目或真实合同效果。

`A = 1500 + volume × 18; B = 5000 + volume × 8`

| 千PDF页/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 2,400 | 5,400 |
| 350 | 7,800 | 7,800 |
| 1,200 | 23,100 | 14,600 |

合成文档证据路径交点: **350** thousand physical PDF pages/month. 含parser/重试/完整性/存储/index/复核；不推导模型精度或法律审核效率。

PoC目标非OCR结果：版本/页选择/缺页/partial error、跨页表与脚注、单位/日期、坐标规范、protected输入边界、ACL撤回与完整异步结果。


## 🛠️ 售前与生产落地 Checklist

- [ ] 授权原件/doc revision/amendment/有效状态明确
- [ ] 不绕过锁定/保护，不复制未保护替代品
- [ ] 固定parser/API/schema/model与processor版本
- [ ] 保存原始page ID/坐标/选择范围/总页与处理页
- [ ] 预期/返回/失败/多余页及全部Get分页对账
- [ ] 结构化表格/脚注与生成summary分开
- [ ] Unknown/partial不补零；有权字段/完整性复核
- [ ] ACL/撤回版本同步Gold/chunks/index/cache/导出

### 每日能力突破雷达（已核验与未核验分开）

当班核验当前能力：Databricks2.0 schema含elements/error_status及页选择与坐标边界，其schema迁移日期为2025-09-22，不冒称新发布；Snowflake当前AGENTIC解析视觉内容但字段schema不强制保证；Azure v4 GA与GCP各processor版本/语言不同。每日追踪不等于每日都有已证实launch。[D1][D2][D3][D4]

### Sources / 来源

- **[D1] [Azure Document Intelligence layout](https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/prebuilt/layout?view=doc-intel-4.0.0)** — v4 GA layout: file-type page units/embedded-image limits, HTML tables and caption/footnote scope. Protected inputs require an authorized source process, not bypass.; accessed 2026-12-22.
- **[D2] [Databricks ai_parse_document](https://learn.microsoft.com/en-us/azure/databricks/sql/language-manual/functions/ai_parse_document)** — Versioned VARIANT/elements/error_status;1-based pageRange versus0-based original page IDs, HTML tables, rendered-image coordinates and generated figure descriptions.; accessed 2026-12-22.
- **[D3] [Snowflake AI_PARSE_DOCUMENT](https://docs.snowflake.com/en/sql-reference/functions/ai_parse_document)** — OCR/LAYOUT/AGENTIC, JSON-string/default versus detailed error object; original zero-based indexes, total versus processed page counts. AGENTIC visual schemas best-effort, not enforced.; accessed 2026-12-22.
- **[D4] [Google Document AI processors](https://docs.cloud.google.com/document-ai/docs/processors-list)** — OCR/layout/custom extraction/version release channels/languages/regions differ. Broad OCR language support does not transfer to generative custom extraction.; accessed 2026-12-22.
- **[D5] [Textract asynchronous operations](https://docs.aws.amazon.com/textract/latest/dg/api-async.html)** — Start/notification/Get workflow; result pagination, default temporary result retention and configurable output. Job success isn't full retrieval or permanent source evidence.; accessed 2026-12-22.
- **[D6] [Textract signature detection](https://docs.aws.amazon.com/textract/latest/APIReference/API_SignatureDetection.html)** — Location/confidence for detected signature region, not signer identity, authorization or legal validity.; accessed 2026-12-22.

> 企业合同入湖与检索证据设计；仅本地合成page-index检查，不解析真实合同，不判断签名/法律效力或绕过文档保护。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
