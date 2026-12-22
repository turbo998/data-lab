# Insurance document FAQ: why do extracted amounts 800, 80 and 880 not authorize a 1760 payout?

> [中文](insurance-document-table-evidence-selection-faq.md) · [H5](enterprise-data-ai-20261222/insurance-document-table-evidence/workbench.en.html) · [7-Card](enterprise-data-ai-20261222/insurance-document-table-evidence/cards.en.html)
> Synthetic property-claim repair invoice/budgets; no real policies or personal data, parsing, inference, claims decisions or payments. Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Preserve row roles**: synthetic repair 800 USD plus tax 80 equals total 880. Total is not a third expense; summing all rows yields an incorrect 1760.
- **Choose A for stable reusable documents**: structured/custom extraction and deterministic checks with higher setup ownership. Choose B for lower-volume diverse layouts with evidenced human review.
- **Retain structure and original evidence**: headers, merged cells, currency/scale, source regions, row kinds and parser revisions form the evidence contract.
- **Outputs differ**: Azure cells/spans, Databricks HTML elements, Snowflake mode/shape, Google layout trees/chunks and Textract block relations need native adapters. [P1–P6]
- **Confidence is not payout probability**: extraction, coverage/liability and payment require separate gates; scores are not automatically calibrated across providers.
- **Synthetic crossover is 100 thousand pages/month**: A6000+20N and B2000+60N model setup/review assumptions, not API prices or accuracy.

## 🎯 Customer and architect Q&A

### Q1: Why can recognized table values still double-count money?

OCR finds characters and layout describes positions; business logic must distinguish expenses, subtotals, tax, totals, credits and units. Repair 800, tax 80 and total 880 sum to1760 if every row is treated as an expense. Preserve headers, row kinds and currency/scale before reconciliation. A document total is neither covered liability nor payment approval.

### Q2: Can everything simply become text chunks for RAG?

Policy explanation can use authorized cited retrieval, while amounts/dates/quantities become typed Silver candidates. Cross-page headers, merged cells, negatives, totals and scale can disappear when flattened. Bind candidates to document/page/region/table/cell/parser revisions and uncertainty. Never invent coordinates or currency. Treat parser HTML/Markdown as untrusted data rather than executable content.

### Q3: How interpret Azure and Databricks fields?

Azure layout v4 supplies structure/geometric/span evidence; custom neural v4 has separate table/row/cell confidence and cross-page capabilities, not universal layout scores. [P1][P2] Databricks schema 2.0 tables are HTML and bbox pixels refer to rendered page images, not original file dimensions; handle page error_status and pin schema/runtime/region. VARIANT output does not certify every field or page. [P3]

### Q4: Which Snowflake, Google and AWS differences matter?

Snowflake OCR/LAYOUT/AGENTIC and default JSON-string/NULL versus error-details objects differ; AGENTIC schemas are best-effort with partial visual failures. [P4] Google layout trees/contextual chunks preserve hierarchy, but processor/channel/residency differ: specific 1.6 Preview versions warn of global routing, not all processors. [P5] Textract CELL/MERGED_CELL/title/footer/summary relations need interpretation to avoid repeated merged/total amounts. [P6]

### Q5: Can high confidence authorize automated claims?

Not by itself. Separately validate extraction, totals/currency, document/claim revisions, policy/liability, duplicates, current rights and owner approval. Provider/field scores are not a common calibrated payout probability. If protected documents cannot be safely read under authorization, keep them intact in the source rather than creating an unprotected indexing copy. This study provides no approval threshold or real-user decision.

### Q6: How build an honest end-to-end PoC?

Register approved original versions and access. Native parsing produces Bronze candidates/errors; Silver types fields, row roles, units and source evidence before deterministic reconciliation. Gold supports authorized review alongside separately scoped policy RAG; business systems approve actions. Use matched approved corpus/language/layout/quality/page scope and test fields, table structure, citations and human correction. Vendor examples are not independently reproduced accuracy.

### Q7: Why is per-page price not full TCO?

Synthetic A targets stable structured setup and B diverse layout/review. At 10, 100 and 500 thousand pages/month, A/B costs are $6200/$2600, $8000/$8000 and $16000/$32000. These are not provider quotes. Include original/derived-image retention, reprocessing, version regressions, human review, permissions/residency, retrieval/Q&A, audit and exit. Layout churn and review cost change the crossover; no matched executions means no accuracy or savings winner.

## 🧭 Architecture, decision tree and sequence

Separate protected originals from candidate extraction. Silver validates structure/types/money, Gold supports review, and authoritative systems separately approve claims/payments.

```mermaid
flowchart TD
 A[Insurance business documents] --> B{Authorized safe processing?}
 B -->|No| C[Stop; retain protections]
 B -->|Yes| D{Stable reusable formats?}
 D -->|Yes| E[A Structured/custom extraction/regressions]
 D -->|No| F[B Layout and evidenced review]
 E --> G[Keep pages/headers/row roles/units/errors]
 F --> G
 G --> H[Silver reconciliation/human review]
 H --> I[Separate owner claims/payment decision]
```

```mermaid
flowchart LR
 D[Approved protected originals] --> R[Version/access registry]
 R --> P[Native parser/version]
 P --> B[Bronze elements/structure/errors]
 B --> S[Silver types/row roles/source evidence]
 S --> V[Deterministic money/unit checks]
 V --> G[Review-ready candidates]
 C[Scoped policy retrieval] --> A[Authorized reviewer/Agent]
 G --> A
 A --> O[Separate owner approval]
 O --> T[Claims/payment system]
```

```mermaid
sequenceDiagram
 participant D as Approved document
 participant P as Parser
 participant V as Silver verifier
 participant H as Reviewer
 participant B as Business system
 D->>P: Authorized version/page scope
 P-->>V: Elements/structure/errors/provenance
 V->>V: Classify rows and reconcile totals
 V-->>H: Cited candidates/uncertainty
 H->>B: Separately authorized reviewed action
 Note over P,B: Parse confidence is not liability/payment authority
```

![Insurance invoices: parser evidence, validation and approval](enterprise-data-ai-20261222/insurance-document-table-evidence/architecture.en.svg)

**Successful parsing, geometry, confidence or valid JSON does not establish amounts, liability, document authenticity, authorization or payout approval.**

## 📊 Platform and architecture decision matrix

| Platform/parser layer | Customer fit | Output/evidence boundary | Engineering/governance | Performance/TCO |
| --- | --- | --- | --- | --- |
| Fabric + Azure DI [P1][P2] | Azure/Fabric/stable documents | Layout versus custom-neural score scope | Protected originals/cells/spans/units/Gold candidates | Parsing bills separate from Fabric; review/reprocessing/regressions |
| Databricks [P3] | UC documents/engineering | HTML/VARIANT/rendered pixels/page errors | Runtime/region/image-element mapping/Silver rules | AI_FUNCTIONS/compute/storage/review; matched corpus |
| Snowflake [P4] | Stages/Cortex/warehouse | Mode/shape differ; AGENTIC best-effort | Types/missing/partial visuals/evidence/current rights | Parsing/warehouse/history/review; no schema guarantee |
| GCP Document AI [P5] | Google/BigQuery/RAG | Processor/channel/region/context differ | Pin versions/layout trees/residency/candidate checks | Pages/async/images/index/review; P95 pending |
| AWS Textract [P6] | AWS storage/workflows | CELL/MERGED_CELL/summary not flat rows | Block/geometry/unit mapping/errors/business rules | Pages/workflows/storage/review/audit; matched scope |

Document-parsing layers integrated with platforms, not a claim that Fabric includes all parsing charges or native outputs/scores are interchangeable.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: A stable structured setup, B diverse layout/review; N=thousand pages. Assumed engineering/review costs are not API rates; residency/storage/images/audit need scoped quotes.

`A = 6000 + volume × 20; B = 2000 + volume × 60`

| Thousand approved pages/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 6,200 | 2,600 |
| 100 | 8,000 | 8,000 |
| 500 | 16,000 | 32,000 |

Synthetic steady-state crossover: **100** thousand approved document pages/month. N100 is only this budget intersection, not a page limit, accuracy guarantee or automated-claims threshold.

800+80=880 is synthetic invoice semantics; no OCR/parser/model ran. No measured field accuracy, citation localization, score calibration or cloud P95.


## 🛠️ Presales and production checklist

- [ ] Authorize originals and preserve protections/revisions
- [ ] Pin parser/API/schema/processor/region
- [ ] Keep page/coordinate units and table relations
- [ ] Distinguish expenses/subtotals/tax/totals/credits/scales
- [ ] Expose errors/unknowns/partial pages, not fabricated zeros
- [ ] Never treat confidence as calibrated payout probability
- [ ] Test matched structure/money/citations/human correction
- [ ] Keep candidate Gold separate from approval

### Daily capability radar (verified vs unverified)

Current checks: Snowflake documents AGENTIC visuals and best-effort schemas/partial results. Google's processor table lists a November 2026 stable 3.5 version and separate Preview global-routing warnings. Databricks schema 2.0 uses HTML tables and rendered-pixel geometry. Interface/governance changes to validate, not measured extraction accuracy. [P3–P5]

### Sources / 来源

- **[P1] [Azure Document Intelligence layout v4](https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/prebuilt/layout?view=doc-intel-4.0.0)** — Layout v4 GA extracts text/structure/tables with native page/cell/span geometry. File types, page units, selected-page scope and API output require explicit versioning.; accessed 2026-12-23.
- **[P2] [Document Intelligence custom neural v4](https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/train/custom-neural?view=doc-intel-4.0.0)** — Custom neural2024-11-30 GA supports table/row/cell confidence and cross-page tabular fields; do not generalize those custom-model confidence fields to every layout result.; accessed 2026-12-23.
- **[P3] [Databricks ai_parse_document](https://docs.databricks.com/aws/en/sql/language-manual/functions/ai_parse_document)** — Runtime17.3+, selected regions and serverless environment requirements. Schema2.0 tables are HTML; element bbox uses rendered-page pixels and error_status can carry page errors.; accessed 2026-12-23.
- **[P4] [Snowflake AI_PARSE_DOCUMENT](https://docs.snowflake.com/en/sql-reference/functions/ai_parse_document)** — OCR/LAYOUT/AGENTIC modes differ. Default JSON-string/NULL and return_error_details object shapes differ. AGENTIC schemas are best-effort, not guaranteed; partial image results require validation.; accessed 2026-12-23.
- **[P5] [Google Document AI Gemini layout parser](https://docs.cloud.google.com/document-ai/docs/layout-parse-chunk)** — DocumentLayout/contextual chunks and processor versions/channels differ. Current table lists a November2026 stable3.5 model; specific1.6 Preview versions explicitly warn of global routing, not all processors.; accessed 2026-12-23.
- **[P6] [Amazon Textract table blocks](https://docs.aws.amazon.com/textract/latest/dg/how-it-works-tables.html)** — TABLE/CELL/MERGED_CELL/title/footer/summary relationships must be interpreted, not flattened into repeated amounts. Geometry and confidence are extraction evidence, not claim approval.; accessed 2026-12-23.

> Insurance commercial-document architecture and budgets; no real files, model benchmark, personal scoring, claims approval or payment. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
