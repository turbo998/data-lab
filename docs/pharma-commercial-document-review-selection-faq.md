# 医药商业单据审核选型 FAQ：ERP事实、OCR字段与合同RAG不能自动变成付款或合规结论

> [English](pharma-commercial-document-review-selection-faq.en.md) · [H5](enterprise-data-ai-20261225/pharma-commercial-document-review/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261225/pharma-commercial-document-review/cards.zh-CN.html)
> 医药经销/商业费用Data+AI参考与合成维护预算；排除患者/诊疗/PHI，不处理真实单据或做医疗/法律决定，不认证OCR准确率、匿名化或合规。 Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先固定经销商/渠道/商品/发票/回款/费用期间与合同版本**：ERP账与扫描件字段、合同解释是独立证据，OCR高score或存在citation不证明真实性/应付金额/用途获准。
- **Commercial data也可能有PII**：最小字段/受众、源与输出当前权限、保留/地域、异常复核分别设计；不因无PHI就把全部联系人/银行/票据开放。
- **Azure、Databricks、Snowflake、Google与AWS按具体解析/问数模型选**：输入格式、version/region、page completeness、scores/citations与nativeerror不同，不从品牌GA推一切可用。[P1–P6]
- **结构化问数与文档RAG分支对齐**：FabricDataAgent不直接读PDF或支持非英语；Genievolume要Agentmode和wholemanagedvolume；Cortex每toolcontext单独核。[P8–P10]
- **付款、促销费用批准与监管/法律判断独立人审**：HIPAA是U.S./适用实体PHI框架，BAA/组件标签不认证整个商业应用。[P7] 不让AI自动改ERP或触达个人。

## 🎯 客户与架构师 Q&A

### Q1: 经销商发票/回款与推广费用需要AI审核，先从哪种证据开始？

先确定sourceERP发票/收款/费用记录的业务键、粒度、币种/税、期间与版本，再把文档来源/页范围/签署合同版本关联起来。OCR识别amount_due不等应付账已经确定，合同RAG也不能证明履约/真实性或费用用途。保留结构化事实、提取字段、原页引用、规则/人工结论的差异与unknown，缺页/歧义/冲突HOLD。只用于获准商业复核，不引入患者/诊疗数据，不直接付款或自动审批促销费用。

### Q2: 为什么Azureinvoice4.0GA、27语言或F0试用仍不证明整张票据可用？

Specificinvoice模型支持PDF/images，Read/Layout的Office支持不是同一prebuiltinvoice能力；4.0/3.1GA与旧2.1/3.0retiring需按version核。[P1] F0只处理最初2页，不能把结果当整个多页invoice；解析27语言不等FabricDataAgent支持中文。[P8] 输出字段/lineitems要按invoiceID、pagecoverage、currency/units与ERP事实核。受保护/加密文件应保持原保护，不为方便PoC解除保护或复制成未保护副本；只选择获准可处理路由。

### Q3: Databricks/Genie文档链路怎样防止混淆解析与问数权限？

ai_parse_document有DBR17.3+、serverlessenv3+、region/servingmodelterms、binaryinput/schema2.0和pageRange等资格；部分pageRange结果不等完整文件。[P2] Parsing/AIgeneratedfigure说明可能出错，保存source/page/version与复核记录，不因数据在securityperimeter就认定法律合规或无处理。Genievolumeanalysis只在Agentmode，需wholemanagedvolume、READVOLUME和geo/entitlements，不可默认只挂某文件或所有Chat都读文件。[P9] Currentdoc/ERP受众与工具/模型版本分别核，不能拿nativeGA或低lag代准确性。

### Q4: SnowflakeAI_EXTRACTscore/citation/SQL成功说明什么、不说明什么？

默认scores/citations均false，citation要crossregioninference；schema仅支持特定形状，scalarstring意味着金额/数量还需审计型解析而非直接当number。[P3] List/table给aggregateScore而非每cell，不能把table高score推成每行发票可信。Crossregion模式unsupported/corrupt/超限document可能返回error但其他docs继续，wholeSQLsuccess不证明全部处理。Cortex roles/USE AI FUNCTIONS、source/stage权限与AgentAnalyst/Search/customcontext不同。[P4][P10] 这些是提取依据，不是真实性、付款、匿名化或法务批准。

### Q5: GoogleDocumentAI与AWSAnalyzeExpense怎么在五平台架构中比较？

Google官方搜索仅验证文档classification/extraction/enrichment与invoice/procurement路径，完整processor/version/region价本班未取得，不能宣称已做customerPoC。[P5] TextractCore AnalyzeExpense/async返回标准Type、Label/Value、page/geometry/confidence与OTHER，发票/付款/Tax/contact字段之间不能混合代价。[P6] 选择数据已有落点与source/receiver身份，再设计raw授权、silvertypedfields/ERP对账、gold商业指标、结构化Agent与documentRAG。每种extractor的wholepage与权限/语言/费用分别核，不沿用某产品native示例score作本研究accuracy。

### Q6: “医疗/医药”客户能否靠HIPAA/BAA或redaction函数自动合规？

HIPAA是U.S.适用实体/businessassociate与PHI法律框架，不是所有商业单据的通用资格；没有HHS认可的businessassociate认证标准，BAA支持义务而非认证整个应用。[P7] 本文排除PHI/临床，但商业票据仍有PII/银行/税/合同信息，须按purpose/minimumaudience/RLS/fieldmask/retention/region与输出披露设计。Redaction/加密/citation不独立证明匿名化、真实性或合法用途。PoC核missingpage/wrongversion/currency、ERP冲突、当前identity、error/partial和人工批准；付款/费用/法律结论独立。成本含parse/retention/query/AI/RAG/治理审计/复核/迁移，A/B200千份只是维护假设。

## 🧭 架构、决策树与时序

获准ERP商业事实与票据/合同分支独立；解析形成typedfields及page/版本/完整性，silver对账，gold指标与RAG解释服务当前受众。付款/费用/法律复核另有授权。

```mermaid
flowchart TD
 A[医药商业单据与费用复核] --> B[冻结purpose/minimumdata/audience NoPHI]
 B --> S[ERP事实/doc版本/页范围/currency]
 S --> P[核parser格式/version/region/保护与完整性]
 P --> C{Fields/ERP/page/errors已知且一致?}
 C -->|否| H[HOLD;不猜金额不解除保护]
 C -->|是| G[Silvertyped对账/gold指标]
 G --> D[合同RAG与结构化query独立对齐]
 D --> R[Currentread/coverage/version解释]
 R --> X[付款/费用/法律决定独立人审]
```

```mermaid
flowchart LR
 E[Approved ERPcommercial facts] --> S[Silvertyped reconciliation]
 D[Authorized invoices/contracts] --> P[Parser/page/version/errors]
 P --> S
 S --> G[Approved gold metrics]
 G --> Q[Structured questions]
 D --> R[Scoped contract RAG]
 Q --> V[Current audience/coverage/version]
 R --> V
 V --> H[Independent payment/legal review]
 I[Purpose PII protections region retention] -.-> P
 I -.-> V
```

```mermaid
sequenceDiagram
 participant B as Commercial reviewer
 participant E as ERP service
 participant P as Document parser
 participant G as Reconciliation service
 participant A as Agent/RAG reader
 B->>E: Approved period/vendor/invoice request
 B->>P: Authorized processable route with protections intact
 E-->>G: Versioned structured facts
 P-->>G: Fields/page/error/coverage
 G-->>A: Approved metrics/provenance orHOLD
 A-->>B: Scoped explanation;not payment/legal approval
 Note over B,A: Protected content stays protected;OCRconfidence is not authenticity or clinical authority
```

![医药商业：ERP/OCR/合同→对账→受审解释](enterprise-data-ai-20261225/pharma-commercial-document-review/architecture.zh-CN.svg)

**ERP事实、解析字段、合同解释、source/output受众与付款/费用/法务权分开；本研究无原单据/PHI或native模型测试。**

## 📊 平台与架构选型矩阵

| 平台路径 | 客户/源 | 解析/格式 | 身份/版本/覆盖 | 生产资格 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric+Azure [P1][P8] | M365/ERP商业分析 | InvoicePDF/images；Read/Layout不同 | SourceRead/PII/page/version；Agent无directPDF | 4/3.1GA、旧版retiring；F0两页非全集 | Parse/storage/query/BI/AI/审计复核 |
| Databricks [P2][P9] | UC数据+商业文档 | Binary/schema/pageRange/region | CurrentUC/wholevolume/Agentmode | DBR17.3/env3/modelterms/geo | AIfunctions/parse/index/query/治理 |
| Snowflake [P3][P4][P10] | SQL商业指标/文档 | Stringscalar/score/citation/error | Roles/stages/toolcontext/partialcoverage | Citationcrossregion、aggregate非cellscore | Parse/AI/search/query/region/审计 |
| Google [P5] | DocumentAI+BigQuery | Processor/invoicepath搜索证据 | Source/typed/ERP/Agent范围另核 | Fullversion/region/privacy待PoC | Parse/query/storage/RAG/支持 |
| AWS [P6] | Textract+lakehouse/Quick | ExpenseType/value/page/confidence | Currentsource/output/IAM/ERP对账 | Sync/async/OTHER/page/limits核 | Parse/lake/query/AI/审计复核 |

不是五平台OCR accuracy、医疗法律资格或付款自动化排名。每个模型/format/version与source/output权限须独立验证。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：N每月千份商业单据；分散解析维护A=6000+90N，整合解析/对账维护B=18000+30N。只是工程维护假设，非OCR/model/人工/法律费用报价。

`A = 6000 + volume × 90; B = 18000 + volume × 30`

| 千份月度单据N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 40 | 9,600 | 19,200 |
| 200 | 24,000 | 24,000 |
| 400 | 42,000 | 30,000 |

合成维护交点: **200** thousand monthly commercial documents. 200只是维护算术；不是accuracy、合规、审单人数或真实价格阈值。

未读取真实单据/PHI、运行OCR/RAG/Agent或验证authenticity/法律/付款；没有nativeconfidence/accuracy/P95数据。


## 🛠️ 售前与生产落地 Checklist

- [ ] 商业purpose与NoPHI边界明确
- [ ] PII/银行/合同字段最小化与当前audience
- [ ] ERPkey/period/currency/规则版本固定
- [ ] Doc授权/保护/pagecoverage/来源保留
- [ ] Parserformat/version/region/licensing核
- [ ] Unknown/error/partial不补0/不当完整
- [ ] Scores/citations不认证真实性/付款
- [ ] Typedamount/Tax与ERP、合同分支对账
- [ ] CurrentRLS/docread/输出披露与retention验收
- [ ] 付款/费用/法务独立批准且补完整报价

### 每日能力突破雷达（已核验与未核验分开）

本班Databricks12月23说明parser/runtime/page/schema资格；Snowflake当前score/citation默认、crossregion与perdocerror合同已核。[P2][P3] Azureinvoice4.0/3.1GA与旧版retiring、HIPAAscope当前文档已核。[P1][P7] 无12月25/26launch或本研究OCR/合规突破。

### Sources / 来源

- **[P1] [Document Intelligence invoice model](https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/prebuilt/invoice?view=doc-intel-4.0.0)** — Fetched:4.0/3.1GA,older2.1/3.0retiring;invoice modelPDF/images differ fromRead/Layout Office support;F0onlyfirst2pages,27invoice languages notConversationalAgent support. No real documents processed.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P2] [Databricks document parsing](https://docs.databricks.com/aws/en/sql/language-manual/functions/ai_parse_document)** — Fetched December23:DBR17.3+,regional/serving terms,serverlessenv3+,binary documentcontent/schema2.0/pageRange;metadata retained. Parsing isn't invoice authenticity or legal review.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P3] [Snowflake AI extraction](https://docs.snowflake.com/en/sql-reference/functions/ai_extract)** — Fetched:string/file extraction,response schemas/string scalar,defaultscores/citationsfalse,aggregate table/list scores not percell;citations requirecrossregioninference. Per-document errors cancontinue withcrossregion mode;statement success isn't completeness.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P4] [Cortex AI Functions](https://docs.snowflake.com/en/user-guide/snowflake-cortex/aisql)** — Fetched:parse/extract/redact/AIfunctions andUSE_AI_FUNCTIONS plusdatabase-role requirements;batchfunction versusRESTinteractive differs. No redaction/anonymity/application certification inferred.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P5] [Google Document AI](https://docs.cloud.google.com/document-ai/docs)** — Current officialsearch:document classification/extraction/enrichment;invoice codelab/procurement examples. FullGoogleretrieval unavailable;processor/version/region/pricing nottested.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P6] [Textract Core expenses](https://docs.aws.amazon.com/textract/latest/dg/invoices-receipts.html)** — Fetched:AnalyzeExpense/asyncExpense extraction,standardfieldtaxonomy/OTHER,page/geometry/confidence;contact/amountfields not same as authentic invoice/payment approval. Native sample scores not used as our results.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P7] [HIPAA and HITECH scope](https://learn.microsoft.com/en-us/compliance/regulatory/offering-hipaa-hitech)** — Fetched:U.S.healthcare laws/coveredentities/businessassociates andPHI scope;BAA supports obligations,no HHSapprovedbusinessassociate certificationstandard. Customer application compliance remainscustomer/legal responsibility.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P8] [Fabric Data Agent limitations](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Fetched:GA structured read-only sources,not directPDF/DOCX/TXT/non-English;Read/source/capacityregions,template/ontology stages separate. OCR language support doesn't transfer to DataAgent.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P9] [Genie managed volume analysis](https://docs.databricks.com/aws/en/genie-agents/volumes)** — Fetched:Agent mode/entire managed volume/READVOLUME/region/crossGeo,not genericChat orselectedfiles;source/output audiences require review.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P10] [Cortex Agent tool contexts](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents)** — Fetched:Analyst semanticSQL/Search/customtools have distinct contexts;citations/accuracy notguaranteed,externalMCP/web tools leave publicinternet. No actualAgent run executed.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> 面向医药商业/经销、Data/AI、财务、identity/隐私与法务负责人；公开参考/合成预算，不认证临床、法律或付款资格。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
