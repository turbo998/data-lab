# 财产保险报案资料选型 FAQ：字段提取、证据齐备与理赔批准是三道门

> [English](insurance-property-claims-intake-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/insurance-property-claims-intake/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/insurance-property-claims-intake/cards.zh-CN.html)
> 仅研究财产保险报案/维修估价/商业附件的Data+AI受理架构；不用真实客户/PHI，不核定责任、赔款或欺诈，不解除文档保护，不宣称解析准确率或云P95。 Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先固定资料清单与原始证据，不先选最强模型**：报案单、保单、维修估价、图片和核心理赔事实各有owner、版本、当前读权与缺项状态。
- **布局/OCR与业务字段不同**：已有Microsoft团队先用DI Layout或CU GA按需求选；agentic、训练优化、签名等Preview另审，统一Studio不统一API合同。[C1–C5]
- **Databricks与Snowflake可减少平台内资料加工管线**：page范围/索引、输出HTML/JSON/VARIANT、NULL/partial/error不同，不能套一份通用解析器合同。[C6][C7]
- **Google/AWS按具体processor/API取舍**：FormParser不能uptrain；Textract A2I新客受限，不从HumanLoopConfig字段推通用可用人审服务。[C8–C11]
- **合格字段与引用不等理赔批准**：structuredgold提供事实，混合RAG解释获准文档，人审核资料与责任；confidence不等客户正确率，unknown/partialHOLD。

## 🎯 客户与架构师 Q&A

### Q1: 保险公司报案资料杂乱，先解决哪一层才能选平台？

限定非医疗财产保险受理purpose，分报案单、保单/批单、维修估价、附件/图片和核心claims事实。记录claim/policy/documentID、原始版本、页范围、语言/格式、保护状态、当前audience与保留。先定义必需资料/字段、来源和复核职责，保留raw证据，不让“商业文件”标签省掉PII分类。OCR/layout给文本和结构，fieldextraction给typed字段，核心理赔库给权威状态，policyRAG给当前允许解释，三者不可互相替代。没有批准范围或protected文件无法安全处理时HOLD，不造未保护副本。

### Q2: Document Intelligence和Content Understanding统一了，选一个API是否就够？

统一的是产品体验，不是每个API能力、计费或生产资格。DI v4GA Layout适合text/table/selection/structure；Office页等价与嵌入图像限制要按格式核。[C5] CU2025-11-01 GA支持schema-basedextract/classify/generate；2026-06-01-preview增加agentic等，preview不带生产SLA推荐。[C1][C2] Async200MB/2000页与sync10MB/first5页不同，不能从一次成功推全部资料页已处理。[C4] 保留originaldocument与页选择manifest；模型supportedModels/resource/region和当前AI边界另审，不因为Studio按钮统一就改生产version。

### Q3: 有confidence/grounding，能否自动判资料可信、赔付责任或跳过人审？

不能。Confidence描述解析器对field结果的估计，不是经本客户labelset校准的正确概率、签名真实性或保险责任。Grounding给页/位置/span便于回核，不证明原文是真实或当前有效。CU当前GA/preview可为extract/classify/generate提供confidence，但training不支持generatefields，labeledsamples也不能修复OCR字母数字误识别。[C3] Preview把patterns蒸馏到builtanalyzer不要求runtime读样本，设计storage里的样本仍存在，不能等全副本清除。[C3] ClaimsID/日期/currency/金额要与核心事实、实际文档版次和缺项交叉验证，partial/conflict/unknownHOLD，赔款批准独立。

### Q4: Databricks与Snowflake的页码和partial结果有哪些容易踩坑？

Databricksai_parse_document要具体Runtime/region/Servingterms，binaryinput与v2VARIANT/HTMLtable；pageRange是1-based，但bbox.page_id是原文0-based，即选第5页返回page_id4。[C6] 不把表HTML原样执行在客户UI。Snowflakepage_filter是0-basedstart inclusive/end exclusive，不与FL_FILTER_PAGES混用；metadata.pageCount始终源总页数，processedPageCount/返回pages各有范围。[C7] 默认JSONstring/失败NULL与return_error_details对象不同；AGENTICimage schemabest-effort且可partialerror。外层成功不证明全部字段/图片/页完备，validation先核requiredschema、选页和每对象error，再交人审。

### Q5: Google/AWS适合什么资料，现有human-loop入口是否可直接用？

GoogleFormParser适合规范formKVP、简单table和checkbox，无训练且不能uptrain；radio/未填写KVP和语言/region/版本限制需核，复杂表/特定字段评估独立CustomExtractor。[C8][C9] 本轮CustomExtractorfullpage失败仅search证据，不声称客户效果。TextractAnalyzeDocument返回FORMS/TABLES/QUERIES/SIGNATURES/LAYOUTBlocks，签名location不认证签字有效；syncPDF/TIFF1页与async3000页合同不同。[C10][C11] HumanLoopConfig依赖A2I，当前maintenance/newcustomer限制必须核；新客应设计独立获准case-review流程，不能反复重试该字段、改账户或拿旧示例当可用资格。

### Q6: 端到端如何搭、PoC与TCO怎样避免把提取当理赔自动化？

受控rawdocs/claims事件→文档类型/页/语言/保护预检→nativeparser→typedfields及原文引用→silver质量/核心claim关联→versionedgoldfacts→只读问数+文档RAG→人审受理case/缺项；权威claims审批与支付旁路独立。FabricAgent不直接读PDF/DOCX/TXT，结构化表与检索tool不同。[C12] PoC用获准synthetic/脱敏labelset核missingpage/version、日期币种/金额、signaturelocation、partial/NULL/error/currentrole/cache与retrieval引用；测fieldprecision/recall、humanreview率和整链P95，不从vendorconfidence代实测。合成支持A7800+60N/B16800+30N在N300千资料维护处各25800，不是每页API价、赔款节省或生产throughput。

## 🧭 架构、决策树与时序

文档原证据/保护与claims权威事实分层，parser→typedfields+引用→silver质量/关联→gold→当前允许的只读问数/混合RAG→人审受理；保险责任/支付authority独立。

```mermaid
flowchart TD
 A[财产保险资料受理] --> P[Purpose/保护/doc版本/页范围]
 P --> B{只需OCR/layout?}
 B -->|是| L[具体DI/Form/Textract/parse合同]
 B -->|否| E[Typedcustom/CU/AIextract合同]
 L --> V[Schema/pages/errors/currentrights核]
 E --> V
 V --> C{必需资料字段齐且可回原文?}
 C -->|否| H[HOLD/人审补资料]
 C -->|是| G[Goldfacts/只读RAG问数]
 G --> R[人审受理；责任支付独立]
```

```mermaid
flowchart LR
 D[获准原始docs] --> P[类型/页/保护预检]
 F[Coreclaims facts] --> S[Silver typedfields/keys]
 P --> A[Nativeparser]
 A --> S
 A --> E[Perpage/field errors]
 E --> H[HOLD]
 S --> G[Versionedgold/citations]
 G --> Q[ReadonlyAgent+documentRAG]
 Q --> R[人审受理case]
 I[Currentrights/retention] -.-> D
 I -.-> Q
 R --> N[Noautomaticclaim/payment]
```

```mermaid
sequenceDiagram
 participant O as Evidenceowner
 participant P as Parserpipeline
 participant C as Corefacts
 participant R as Intakereviewer
 O-->>P: Approveddoc/version/pages
 P-->>R: Requiredfields/citations/errors
 C-->>R: Allowedclaim/policyfacts
 R->>R: Completeness/conflict/currentrights
 R-->>O: Missing/unknown/HOLD orreviewedintake
 Note over O,R: Extractionisnotclaimsapproval
```

![财产理赔资料：提取、完整性与批准分开](enterprise-data-ai-20261226/insurance-property-claims-intake/architecture.zh-CN.svg)

**原始证据、解析结果、corefacts、问数/RAG与保险责任/支付不同。页/字段/partial/当前权限逐段验收。**

## 📊 平台与架构选型矩阵

| 组合 | Native能力 | 输出/局限 | 权限/人审 | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric+Azure [C1–C5][C12] | DI Layout/CU GA/preview | Typedfields/grounding/pages不同 | Currentrights/structuredAgent | 保护/页/label/region/API | Pages/tokens/BI/storage/人审 |
| Databricks [C6] | Parse+Delta/UC | VARIANT/HTML/原pageIDs | Servingterms/currenttenant | Runtime/output/error/labels | AI_FUNCTIONS/compute/review |
| Snowflake [C7] | OCR/LAYOUT/AGENTIC | JSON/null/partial/schema不同 | Stage/role/currentaudience | 选页/requiredfield/errors | Parse/AI/search/storage |
| Google [C8][C9] | FormParser/Custom不同 | Simpletable/KVP/blank限制 | Processor/currentACL/人审 | Customfullpage待核 | Pages/processor/slots/review |
| AWS [C10][C11] | TextractBlocks/API | Sync/async/feature不同 | IAM/A2Inewcustomer限制 | Pages/protection/loop资格 | Featurepages/storage/case |

五平台不是同模型/同页/同schema或理赔准确率榜；parse与claimsfacts/责任批准分开，低费用不能覆盖缺页/权限/partial门禁。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月：N千资料维护单位；定制A=7800+60N、整合B=16800+30N，N300时各25800。不是API每页价、准确率、赔款或自动化收益。

`A = 7800 + volume × 60; B = 16800 + volume × 30`

| 千资料维护单位N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 10,800 | 18,300 |
| 300 | 25,800 | 25,800 |
| 600 | 43,800 | 34,800 |

合成资料维护交点: **300** thousand document-maintenance units. 300只为维护预算，不是页限、claims自动批准或nativeprice阈值。

未处理真实customer/PHI/protected内容或运行parser/Agent；客户labelaccuracy/完整P95/合法scope、签名/责任/赔款均未认证。


## 🛠️ 售前与生产落地 Checklist

- [ ] 限定财产保险purpose及数据范围
- [ ] Rawdocs/保护/页/version清单
- [ ] DI/CU API与GA/Preview分开
- [ ] 页选择index与metadata范围验证
- [ ] Typedfields/sourcecitations/error完整核
- [ ] Confidence不代客户校准正确率
- [ ] Coreclaim/currentrole/版本冲突负测
- [ ] A2Iexisting/newcustomer资格另核
- [ ] 人审受理与责任/支付authority分开
- [ ] 补pages/tokens/检索/存储/人工/审计/双跑

### 每日能力突破雷达（已核验与未核验分开）

重新核验12月DI/CU统一体验、CUasync2000页/sync5页及preview训练边界；Databricks12月23parse与SnowflakeAGENTICpartialschema、AWSA2Imaintenance当前核。[C1–C11] 不称12月26/27新launch或解析benchmark。

### Sources / 来源

- **[C1] [Content Understanding overview/API matrix](https://learn.microsoft.com/en-us/azure/ai-services/content-understanding/overview)** — Fresh December14 overview: unified DI/CU experience, production2025-11-01 GA vs2026-06-01-preview agentic/training capabilities; schema extract/classify/generate and grounding are different from claims approval.; accessed 2026-12-27.
- **[C2] [Content Understanding release notes](https://learn.microsoft.com/en-us/azure/ai-services/content-understanding/whats-new)** — Fresh December4 notes: December unified experience/new regions; October async2000pages, sync5pages, preview training warnings; July typed normalization returns no separate raw value. Not a verified December26/27launch.; accessed 2026-12-27.
- **[C3] [Analyzer confidence and training](https://learn.microsoft.com/en-us/azure/ai-services/content-understanding/document/analyzer-improvement)** — Fresh page: confidence/grounding all document field types GA/preview, training not generate fields, labels do not repair OCR, preview built analyzer excludes runtime labeled docs but design storage retains. Not calibrated business truth.; accessed 2026-12-27.
- **[C4] [Content Understanding limits](https://learn.microsoft.com/en-us/azure/ai-services/content-understanding/service-limits)** — Fresh December23: async200MB/2000pages vs sync10MB/first5pages and page-equivalent billing by format; scope/model/region/customerquota independent, no application P95 measured.; accessed 2026-12-27.
- **[C5] [Document Intelligence Layout](https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/prebuilt/layout?view=doc-intel-4.0.0)** — Freshv4GA layout supports text/tables/selection/structure;Office page-equivalent rules differ,embedded/linked images unsupported forlistedOffice layoutinputs. No protected-content workaround.; accessed 2026-12-27.
- **[C6] [Databricks ai_parse_document](https://learn.microsoft.com/en-us/azure/databricks/sql/language-manual/functions/ai_parse_document)** — Fresh December23:Runtime17.3+,regional/serving terms,version2VARIANT/HTMLtables,binaryinput,1-indexedpageRange but0-indexedoriginalpage_id,limits500pages/100MB. No real extraction or accuracy.; accessed 2026-12-27.
- **[C7] [Snowflake AI_PARSE_DOCUMENT](https://docs.snowflake.com/en/sql-reference/functions/ai_parse_document)** — Fresh:OCRdefault/LAYOUT/AGENTIC,0-indexstart inclusive/end exclusivepagefilters;PageCountsource total notselectedpages;stringJSON/defaultNULL vsreturnerrordetails;AGENTIC best-effortschema/partialimageerrors need validation.; accessed 2026-12-27.
- **[C8] [Google Form Parser](https://docs.cloud.google.com/document-ai/docs/form-parser)** — Freshfullfetch succeeded:pretrained notuptrainable,simpletables/KVP/checkbox/text,genericentities;radio/unfilled KVP limitations andregion/version/language scope. Customextractor isseparate.; accessed 2026-12-27.
- **[C9] [Google custom extractor](https://docs.cloud.google.com/document-ai/docs/ce-mechanisms?hl=en)** — Freshofficialsearch:foundationzero-shot vs trainedcustomdifferent,field/overallprecision-recall/F1 evaluation. Fullpage transportfailed,notcustomprocessor PoC.; accessed 2026-12-27.
- **[C10] [Textract AnalyzeDocument](https://docs.aws.amazon.com/textract/latest/APIReference/API_AnalyzeDocument.html)** — FreshFORMS/TABLES/QUERIES/SIGNATURES/LAYOUT blocks;syncvsasync,HumanLoopConfig usesA2I inmaintenance sinceJuly2026,no newcustomers. Signaturelocationnotauthenticity/business approval.; accessed 2026-12-27.
- **[C11] [Textract limits](https://docs.aws.amazon.com/textract/latest/dg/limits-document.html)** — Freshsync10MB/onepagePDF-TIFF vsasync500MB/3000pages,languagesvarybyoperation,Englishhandwriting,protectedPDF unsupported;notautomaticdocument unlocking.; accessed 2026-12-27.
- **[C12] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Freshread-only selectedstructuredtables/semantics,currentuser,notdirectPDFDOCXTXT ingestion;region/English/outputlimits. Separate evidenceRAG andclaimsdecision authority.; accessed 2026-12-27.

> 面向财产保险受理、DataAI、privacy/identity与SRE负责人；公开来源、合成维护预算，无真实理赔/支付或法律结论。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
