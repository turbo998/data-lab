# Pharma commercial review FAQ: ERP facts, OCR fields and contract RAG are not payment/compliance decisions

> [中文](pharma-commercial-document-review-selection-faq.md) · [H5](enterprise-data-ai-20261225/pharma-commercial-document-review/workbench.en.html) · [7-Card](enterprise-data-ai-20261225/pharma-commercial-document-review/cards.en.html)
> Commercial distribution/expense Data+AI reference and synthetic support. No patient/clinical/PHI data, real documents or medical/legal decisions. No OCR accuracy, anonymity or compliance certified. Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Freeze vendor/channel/product/invoice/payment/expense periods and contract versions**: ERP, extraction and explanation are separate evidence;confidence/citations do not prove authenticity, payability or purpose.
- **Commercial data can still contain PII**: minimize fields/audiences, source/output access, retention/regions and review;no PHI does not make contacts/banking/documents public.
- **Choose specific parsing/question models across five stacks**: formats, versions/regions, page coverage, scores/citations/errors differ, not universal brand GA. [P1–P6]
- **Align structured questions and document RAG independently**: Fabric cannot directly read PDF/non-English;Genie files need Agent mode/whole managed volumes;Cortex contexts differ. [P8–P10]
- **Payment, expense and legal conclusions require separate review**: U.S.HIPAA/BAA/component labels do not certify the commercial application. [P7]

## 🎯 Customer and architect Q&A

### Q1: Where should AI-assisted distributor invoice/payment/expense review start?

Define ERP invoice/payment/expense keys, grain, currency/taxes, periods and versions, then link document origin/pages/signed-contract versions. Extracted amount_due does not determine approved payable and RAG does not prove performance/authenticity/purpose. Retain differences/unknowns across facts, fields, source pages, rules and reviewer decisions. Missing/conflicting evidence HOLDs. No clinical data, automatic payments or promotional approval.

### Q2: Why don't Azure invoice GA,27 languages or F0 validate complete invoices?

Specific invoice models support PDFs/images;Read/Layout Office support differs.4.0/3.1GA and retiring2.1/3.0 need version review. [P1] F0 processes first two pages, not whole documents;27 OCR languages do not confer Fabric non-English support. [P8] Reconcile IDs/pages/currency/units/ERP facts. Preserve protected/encrypted content;do not remove protection or create unprotected substitutes for convenient PoCs. Use authorized processable routes.

### Q3: How should Databricks/Genie parsing and question permissions be separated?

ai_parse_document requires runtime/serverless/region/serving terms, binary content/schema/page range qualification.Partial ranges aren't complete files. [P2] Generated descriptions/extractions can err;retain source/page/version/review. Security perimeter isn't legal certification or no processing. Genie files require Agent mode, entire managed volume, READ VOLUME/Geo/entitlements, not selected files or generic Chat. [P9] Current ERP/document audiences/tool/model versions differ from GA or low latency.

### Q4: What do Snowflake scores, citations and successful SQL establish?

Scores/citations default false, citations require cross-region inference. Restricted schema/string scalar requires audited amount/quantity parsing. [P3] List/table scores are aggregate, not per cell;high table confidence doesn't certify every invoice. Cross-region per-document errors can coexist with successful processing of others. Roles/USEAI FUNCTIONS/stages and Agent contexts differ. [P4][P10] These support extraction, not authenticity, payment, anonymity or legal approval.

### Q5: How do Google Document AI and Textract fit five-platform architectures?

Google search confirms classification/extraction/enrichment/procurement paths, but full processor/version/region/pricing was not obtained. [P5] Textract Core sync/async expense analysis returns taxonomy/labels/values/pages/geometry/confidence/OTHER, not interchangeable invoice/payment/tax/contact evidence. [P6] Choose data/reader location, then authorized raw, silver typed ERP reconciliation, gold metrics, structured questions and scoped RAG. Test whole pages, permissions/language/fees, not vendor sample scores as research accuracy.

### Q6: Can pharma rely on HIPAA/BAA/redaction for automatic compliance?

HIPAA is a U.S.covered-entity/business-associate/PHI framework, not every commercial-document qualification.There is no HHS-approved business-associate certification standard;BAA supports obligations, not whole-app certification. [P7] Excluding PHI still leaves PII/bank/tax/contracts needing purpose/minimization/RLS/masking/regions/retention/output review.Redaction/encryption/citations don't independently prove anonymity/authenticity/lawful use. PoC missing pages/versions/currency/ERP conflicts/identity/errors/human approval;payment/legal decisions stay separate.TCO includes parse/storage/query/AI/RAG/audits/review/migration;200-thousand-document crossover is synthetic.

## 🧭 Architecture, decision tree and sequence

Approved ERP and documents are separate branches. Parsing retains typed fields/pages/versions/errors,then silver reconciliation/gold and current-audience questions/RAG.Payment/legal decisions remain independent.

```mermaid
flowchart TD
 A[Pharma commercial review] --> B[Freeze purpose minimumdata audience NoPHI]
 B --> S[ERP facts/doc versions/pages/currency]
 S --> P[Parser format/version/regions/protection/coverage]
 P --> C{Fields/ERP/pages/errors known andaligned?}
 C -->|No| H[HOLD;no guesses/protection removal]
 C -->|Yes| G[Typed reconciliation/gold]
 G --> D[Independent contractRAG andquery alignment]
 D --> R[Current read/coverage/version explanation]
 R --> X[Separate payment/expense/legal review]
```

```mermaid
flowchart LR
 E[Approved ERP facts] --> S[Typed silver reconciliation]
 D[Authorized invoices/contracts] --> P[Parser pages/versions/errors]
 P --> S
 S --> G[Approved gold]
 G --> Q[Structured questions]
 D --> R[Scoped contract RAG]
 Q --> V[Current audience/coverage/version]
 R --> V
 V --> H[Independent review]
 I[Purpose PII protection regions retention] -.-> P
 I -.-> V
```

```mermaid
sequenceDiagram
 participant B as Commercial reviewer
 participant E as ERP service
 participant P as Parser
 participant G as Reconciler
 participant A as Agent/RAG reader
 B->>E: Approved period/vendor/invoice
 B->>P: Authorized processable route/pages
 E-->>G: Versioned facts
 P-->>G: Fields/pages/errors/coverage
 G-->>A: Approved evidence orHOLD
 A-->>B: Explanation;not payment/legal approval
 Note over B,A: Protected data stays protected;confidence isn't authenticity/clinical authority
```

![Pharma commerce: ERP/OCR/contracts→reconciliation→review](enterprise-data-ai-20261225/pharma-commercial-document-review/architecture.en.svg)

**ERP, extraction, contracts, audiences and payment/expense/legal authority differ.No real documents/PHI/native model tests.**

## 📊 Platform and architecture decision matrix

| Stack | Customer/source | Parsing/formats | Identity/version/coverage | Qualification | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric+Azure [P1][P8] | M365/ERP commercial | InvoicePDF/images vsRead/Layout | Read/PII/pages/Agent noPDF | 4/3.1GA;retiringold;F0two pages | Parse/storage/query/BI/AI/review |
| Databricks [P2][P9] | UC+commercial docs | Binary/schema/pages/region | UC/wholevolume/Agentmode | Runtime/env/model terms/Geo | Functions/parse/index/query/audits |
| Snowflake [P3][P4][P10] | SQL metrics/docs | String/scores/citations/errors | Roles/stages/tool/partial | Crossregion/aggregate scores | Parse/AI/search/query/regions |
| Google [P5] | DocumentAI/BigQuery | Processor paths search-only | Typed/ERP/Agent scope | Full versions/regions pending | Parse/query/storage/RAG/support |
| AWS [P6] | Textract/lakehouse/Quick | Expense taxonomy/pages/confidence | Source/output/IAM/ERP | Sync/async/OTHER/limits | Parse/lake/query/AI/review |

Not OCR accuracy, medical/legal qualification or automated-payment rankings. Specific models/versions/audiences need tests.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month:N thousand commercial documents.Custom parsing support A=6000+90N;integrated reconciliation support B=18000+30N.Not OCR/model/human/legal quotes.

`A = 6000 + volume × 90; B = 18000 + volume × 30`

| Thousand monthly documents N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 40 | 9,600 | 19,200 |
| 200 | 24,000 | 24,000 |
| 400 | 42,000 | 30,000 |

Synthetic support crossover: **200** thousand monthly commercial documents. 200 is maintenance arithmetic, not accuracy, compliance, staffing or real prices.

No real documents/PHI/OCR/RAG/Agents or authenticity/legal/payment tests.No native confidence/accuracy/P95.


## 🛠️ Presales and production checklist

- [ ] Define commercial purpose/noPHI boundary
- [ ] Minimize PII/bank/contracts/currentaudience
- [ ] Fix ERP keys/period/currency/rules
- [ ] Preserve documentauthorization/protection/pages
- [ ] Qualify parserformat/version/region/terms
- [ ] Do not zero-fill errors/partial coverage
- [ ] Confidence/citations aren't paymentproof
- [ ] Type amounts/taxes/reconcile evidence
- [ ] Test current reads/outputs/regions/retention
- [ ] Independent payment/legal approval/fullquotes

### Daily capability radar (verified vs unverified)

Databricks December 23 qualifies parser/runtime/pages/schema;Snowflake current scores/citations/crossregion/errors differ. [P2][P3] Azure versions/HIPAA scope verified. [P1][P7] No December 25/26launch or measured OCR/compliance breakthrough.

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

> For pharma commerce, Data+AI, finance, identity/privacy/legal owners.Public/synthetic reference, no clinical/legal/payment qualification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
