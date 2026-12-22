# Insurance document-to-SQL FAQ: why is a parsed PDF table not yet a trustworthy claims aggregate?

> [中文](insurance-document-to-sql-evidence-contract-selection-faq.md) · [H5](enterprise-data-ai-20261222/insurance-document-to-sql-evidence-contract/workbench.en.html) · [7-Card](enterprise-data-ai-20261222/insurance-document-to-sql-evidence-contract/cards.en.html)
> Synthetic document architecture only; no customer/medical/financial files, uploads, OCR calls, claims decisions or payments. Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Separate parsing, fact validation, business aggregation and claims decisions**: HTML/JSON does not certify amounts, units, grain, coverage or eligibility.
- **Choose A for qualified general parsing plus review** on stable formats; choose B for domain extraction/evidence gates when complex continuations/templates justify ownership. Match field/coverage/protection contracts first.
- **Page references are not interchangeable**: Databricks input pageRange is one-based, output page_id zero-based; Snowflake original indexes/pageCount/processedPageCount have different meanings. [P2][P3]
- **A successful query can contain failed parses**: Snowflake can return row nulls or partial-image errors; Databricks has page error_status. Missing values cannot become zero. [P2][P3]
- **Restore business grain before aggregation**: repeated headers, subtotals, merged cells, captions/footnotes and units are not independent claim lines.
- **SQL and RAG share approved evidence revisions, not unlimited rights**: preserve provenance and current source/field access; neither parsing nor retrieval authorizes claims or payment.

## 🎯 Customer and architect Q&A

### Q1: Why can complete OCR text still produce a wrong aggregate?

Text, layout and business facts are separate. Currency/scales can sit in titles or footnotes; repeated headers and subtotals can coexist with line items; blanks/unread fields are not zero. Azure v4 table/figure bounds exclude captions and footnotes. [P1] Publish Gold with approved document revision/business-line keys/typed fields/units/validation state and original evidence. Treating whole Markdown as a fact table can duplicate values or lose context. No claims eligibility/payment decision is made here.

### Q2: How should page identity and coverage be normalized?

Record provider/API/output schema, source revision, requested page set, native page IDs, explicit mapping and errors. Printed page labels are not array indexes. Databricks pageRange is one-based inclusive while output page_id is zero-based; bbox uses rendered-image pixels, not original PDF coordinates. [P2] Snowflake preserves original zero-based indexes; pageCount is source total and processedPageCount processed/billed scope, neither identifies selected pages. [P3] Azure Office page units differ from PDF pages; free-tier/selected results do not prove whole-document coverage. [P1] Budgets compare matched PDFs only; no adapters or services were run.

### Q3: What do success, JSON and extraction confidence fail to prove?

Batch success does not prove each row/page/image succeeded; JSON does not prove required business schema or amounts; element confidence is not claims truth or final-answer confidence. Snowflake failures can return null rows while queries complete; detailed error objects and AGENTIC partial-image markers need inspection, and expected visual schemas are not guaranteed. [P3][P6] Databricks has per-page error_status and element confidence with evolving schema. [P2] Keep unknown/partial scope explicit rather than zero-fill money, discard failed pages or report successful rows as complete.

### Q4: How can continuations, merged cells and RAG chunks avoid duplicate facts?

Preserve page/table/cell/title/footnote relationships, then apply reviewed continuation/header/subtotal/line-item rules. Google's official layout documentation warns multi-page PDF tables may split; context-aware chunks are not unique business-record keys. [P4] Textract CHILD/MERGED_CELL/title/footer/summary structures are related representations, not additive monetary facts. [P5] Databricks v2 and Azure v4 can represent tables as HTML, not simple pipe-Markdown. [P1][P2] RAG supplies evidence, while SQL aggregates only validated grain rather than repeated numbers in chunks.

### Q5: How should originals, fields and answers be governed together?

Bronze preserves approved originals/revisions and parse responses; Silver keeps schema/parser revisions, native page mappings, field provenance/units/corrections and quality state; Gold publishes owner-approved business scope. Current callers must separately qualify source-document and structured-field access. A privileged parser does not grant every analyst full text. Review purpose/minimization/region/retention/deletion for personal/medical/claims data; none was used. Keep inaccessible/protected input intact and use authorized owner workflows, not unlocking or creating unprotected substitutes for a parser.

### Q6: When are native functions versus external Document AI appropriate?

Fabric/OneLake can integrate qualified Azure Document Intelligence before governed semantics, with separate service identity/data flow rather than automatic source-right inheritance. [P1] Databricks fits UC/batch parsing plus validation; Snowflake stage/Cortex/SQL offers distinct OCR/LAYOUT/AGENTIC modes; GCP can connect Document AI layouts to BigQuery/retrieval, though current processor regions were not verified; Textract blocks still need normalized business fields. [P2–P6] Qualify formats/languages/pages/schema/errors/region/protection/review before assuming native or agentic is more accurate, compliant or movement-free.

### Q7: How should TCO include rework rather than only low page prices?

For N thousand matched qualified PDF pages/month, synthetic A general parsing with review = 800 + 55N and B domain extraction/gates with review = 4300 + 20N intersect at 100 thousand pages. These are implementation assumptions, not vendor page/token/image prices. Hold fields, continuation handling, evidence, missing/correction semantics, protection and review SLO constant; do not mix Office page units. Include generation/parsing, retries/manual exceptions, originals/images, checks, indexing, permissions, review, reprocessing and schema migration. Authorized synthetic/sandbox PoCs cover page mapping, repeated headers/subtotals, unit footnotes, missing/image errors, version changes and rights. No OCR accuracy, labor replacement, payout benefit or P95 was measured.

## 🧭 Architecture, decision tree and sequence

Parse approved revisions into candidates with native page/region/error evidence; validate grain, typed units, coverage and owner acceptance before Gold. SQL/RAG bind approved evidence revisions and current rights, with separate claims/payment authority.

```mermaid
flowchart TD
 A[Insurance back-office analytics] --> B[Approve purpose data protection and region]
 B --> C[Fix PDF page set fields units evidence and errors]
 C --> D{General parser plus review meets contract?}
 D -->|Yes| E[Qualified general parsing and versioned review]
 D -->|No| F[Domain extraction/evidence gates and acceptance]
 E --> G[Validate native page mapping grain units and coverage]
 F --> G
 G --> H{Errors unknowns rights and semantics qualified?}
 H -->|No| I[Explicit review/partial scope; no zero fill]
 H -->|Yes| J[Publish approved Gold and evidence revision]
 J --> K[Current-rights SQL analytics and RAG citations]
 K --> L[Separate claims/payment approval]
```

```mermaid
flowchart LR
 D[Approved document revision] --> B[Protected Bronze originals and parse response]
 B --> P[Qualified layout/parser and native page evidence]
 P --> S[Silver typed candidates and explicit errors]
 S --> V[Grain units field coverage owner validation]
 V --> G[Approved Gold business semantics]
 V --> E[Approved evidence index and page mapping]
 G --> Q[Permitted structured SQL analysis]
 E --> R[Permitted retrieval and citations]
 Q --> A[Revision-bound scoped answer]
 R --> A
 I[Current caller source and field rights] --> Q
 I --> R
 A --> X[Separate claims/payment approval boundary]
```

```mermaid
sequenceDiagram
 participant O as Data owner
 participant P as Qualified parser
 participant V as Validation gate
 participant A as Analytical answer
 O->>P: Approved revision and requested page set
 P-->>V: Native elements/pages/errors and schema version
 V->>V: Validate mapping grain units fields and coverage
 V-->>O: Unresolved states and candidate facts
 O->>V: Approve qualified Gold and evidence revision
 A->>V: Current caller rights and semantic scope
 V-->>A: Only permitted facts and source evidence
 Note over O,A: No customer files, uploads, parsing calls or claims/payment decisions
```

![Insurance documents: structure and evidence enter together](enterprise-data-ai-20261222/insurance-document-to-sql-evidence-contract/architecture.en.svg)

**Parsed content is not verified truth; chunks/blocks are not business keys; page counts are not page sets; confidence authorizes no claim and SQL/RAG grants no unlimited source access.**

## 📊 Platform and architecture decision matrix

| Platform | Good fit | Structure/evidence | Required boundary | TCO/PoC focus |
| --- | --- | --- | --- | --- |
| Fabric + Azure DI [P1] | OneLake/Gold plus dedicated parsing | v4 pages/cells/spans/HTML tables | Separate identity/protection; units/footnotes/continuations | PDF scope/parsing+review/evidence/rights/schema |
| Databricks [P2] | UC/batch parsing and validation | v2 elements/HTML/bbox/confidence/errors | One-based input vs zero-based output; runtime/schema | Page mapping/regions/versions/errors/images/rework |
| Snowflake [P3][P6] | Stage/Cortex with SQL business fields | OCR/LAYOUT/AGENTIC and original indexes | Null/partial images; best-effort visual schema | Modes/selected scope/exceptions/validation |
| GCP [P4] | Document AI to BigQuery/retrieval | Context-aware structures/chunks | Continuation can split; chunk is not unique fact | Processor/region qualification/table grain/review |
| AWS Textract [P5] | Blocks to governed lakehouse model | TABLE/CELL/MERGED/title/footer/summary | Related blocks are not duplicate money; confidence not truth | Async scope/relationships/typed grain/exceptions |

Compare verifiable documents-to-facts, not incomparable page/token rates or parsing as claims/privacy certification.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month; N thousand matched qualified PDF pages with identical fields/continuations/evidence/missing/protection/review SLO. A general parsing/review; B domain extraction/gates/review. Not vendor rates or OCR results.

`A = 800 + volume × 55; B = 4300 + volume × 20`

| Thousand qualified PDF pages/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 1,350 | 4,500 |
| 100 | 6,300 | 6,300 |
| 1,000 | 55,800 | 24,300 |

Synthetic document implementation crossover: **100** thousand matched qualified PDF pages/month. 100 thousand pages is only a budget intersection, not OCR accuracy, guaranteed billable pages or claims automation.

No real insurance/personal/medical documents, uploads, extraction, models or claims/payment decisions. No OCR accuracy, completeness, labor replacement, benefits or P95. Google evidence is official-indexed only.


## 🛠️ Presales and production checklist

- [ ] Approve purpose/data/region/protection/retention
- [ ] Record API/schema and requested page set
- [ ] Map native bases/coordinates/printed page labels explicitly
- [ ] Keep row/page/image errors and unknowns, not zero fill
- [ ] Resolve continuations/headers/merged/subtotals/unit footnotes
- [ ] Owner validates business keys/types/currency/units
- [ ] Bind Gold/RAG to evidence revision and current rights
- [ ] Separate parsing, analytics, claims and payments

### Daily capability radar (verified vs unverified)

Current Snowflake AGENTIC adds visual structure but expected schemas are not guaranteed and partial-image errors can coexist with results. [P3][P6] Databricks v2 HTML/elements/bbox/schema evolution and Azure v4 HTML/caption-footnote boundaries also require adapter acceptance updates. [P1][P2] No model was invoked.

### Sources / 来源

- **[P1] [Azure Document Intelligence v4 layout](https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/prebuilt/layout?view=doc-intel-4.0.0)** — v4.0 GA extracts structural content, cells and provenance; Markdown tables can be HTML. Page units differ by format, free-tier/selected pages can limit scope, multi-page tables need qualified postprocessing, and table/figure bounds exclude captions/footnotes. No documents submitted.; accessed 2026-12-23.
- **[P2] [Databricks ai_parse_document](https://docs.databricks.com/aws/en/sql/language-manual/functions/ai_parse_document)** — Version 2.0 output has elements, HTML tables, rendered-page-relative bbox/page_id, per-element confidence and page-specific error_status. Input pageRange is 1-indexed inclusive while output page IDs are 0-based. Runtime/region/serverless/schema requirements apply; no parsing executed.; accessed 2026-12-23.
- **[P3] [Snowflake AI_PARSE_DOCUMENT reference](https://docs.snowflake.com/en/sql-reference/functions/ai_parse_document)** — OCR/LAYOUT/AGENTIC differ. Page selection uses original zero-based indexes; source pageCount is not processedPageCount or selected-page identity. Defaults can return row NULL while the query completes; error-detail objects and image-level partial errors need inspection. AGENTIC schemas are best effort, not guaranteed.; accessed 2026-12-23.
- **[P4] [Google Document AI Gemini layout parser](https://docs.cloud.google.com/document-ai/docs/layout-parse-chunk)** — Official indexed documentation describes structure/context-aware chunks and warns multi-page PDF tables may be split. Direct retrieval failed, so processor-version/region/quotas were not verified and no accuracy claim or cloud invocation is made.; accessed 2026-12-23.
- **[P5] [Amazon Textract table blocks](https://docs.aws.amazon.com/textract/latest/dg/how-it-works-tables.html)** — TABLE/CELL/MERGED_CELL/title/footer/summary structures are related blocks, not independent business facts to add together. Geometry/row/column/roles and extraction confidence do not certify amounts or claims eligibility. No documents or asynchronous jobs used.; accessed 2026-12-23.
- **[P6] [Snowflake document parsing guide](https://docs.snowflake.com/en/user-guide/snowflake-cortex/parse-document)** — Agentic visual understanding is a current separate processing mode, not the OCR/LAYOUT contract. Best-effort structured visual fields and partial-image error markers require application validation. No product example accuracy or timing is adopted.; accessed 2026-12-23.

> Document architecture/synthetic budgets; no customer data, OCR evaluation or claims/payment execution. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
