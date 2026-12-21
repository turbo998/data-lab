# Contract ingestion FAQ: OCR text is not contract truth; reconcile pages, versions, footnotes and processing gaps first

> [中文](contract-document-page-evidence-ingestion-selection-faq.md) · [H5](enterprise-data-ai-20261221/contract-document-page-evidence-ingestion/workbench.en.html) · [7-Card](enterprise-data-ai-20261221/contract-document-page-evidence-ingestion/cards.en.html)
> Synthetic ingestion design/page-coverage demo; no actual contracts, OCR calls, protected-file conversion, signature verification or legal conclusions. Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric +Azure DI** fits Microsoft document teams with layout-to-approved-silver flows, but format/page units/images differ.[D1]
- **Databricks** fits lakehouse pipelines with pinned schema/elements/errors and normalized page coordinates; generated descriptions aren't source text.[D2]
- **Snowflake** supports OCR/LAYOUT/AGENTIC; visual schemas are best-effort, not guaranteed complete clause/chart extraction.[D3]
- **GCP /AWS** require processor/version/mode checks or complete async Start/Get pagination, not job status as full evidence.[D4][D5]
- **Shared gate**: authorization/revisions/validity/page coordinates/tables/footnotes/errors travel with chunks/indexes/citations. Authoritative systems/reviewers, not OCR/signature boxes, decide applicability.[D6]

## 🎯 Customer and architect Q&A

### Q1: Where do contract-answering systems go wrong first?

Old revisions, selected pages or footnote-free text get treated as the current complete agreement. Track document/revision/amendments/parties/validity/approval. Extraction produces candidates; citations must return to the same original version/page. Validate typed amounts/dates through governed schemas/SQL, never infer missing conditions from summaries.

### Q2: What is the end-to-end architecture?

Restricted bronze retains authorized originals/versions/access scopes. Parsers return content/coordinates/model-schema/errors. Silver reconciles pages/elements/tables/footnotes; reviewed chunks enter retrieval and Gold stores typed fields. Answers combine SQL and authorized citations. Updates/withdrawals propagate through chunks/indexes/caches/exports; failures don't silently fall back to old summaries.

### Q3: Why don't provider pages line up?

Databricks pageRange is1-based but output IDs0-based. Snowflake filters/output use original0-based indexes; source pageCount differs from processedPageCount. Azure Office page units can be character/worksheet/slide-based and embedded-image support differs. Preserve physical PDF and original-provider coordinates/ranges, not filtered-array positions.[D1][D2][D3]

### Q4: Why retain table/chart structure?

Terms depend on merged headers/units/continuations/captions/footnotes. Azure/Databricks HTML tables need source structure. Databricks figure descriptions and Snowflake AGENTIC summaries are generated, not verbatim. AGENTIC schemas aren't enforced and visuals can partially fail; missing fields/estimated chart values aren't zero or exact contract amounts.[D1][D2][D3]

### Q5: Does broad OCR or a detected signature approve an agreement?

No. Google processor/version language/region/release channels differ; broad OCR language support doesn't transfer to generative extraction. Textract detects signature regions/confidence, not signer identity/authority/legal validity. Protected inputs remain with authorized owners; don't bypass protection or create unprotected substitutes for service ingestion.[D1][D4][D6]

### Q6: What does the local page demo prove?

A synthetic3-page source expects0/1/2 but returns0/2 with1 failed. Sealed page-coverage.json is blocked, missing1 and not full-document coverage. Tests also prevent subsets, rebased indexes, duplicates or extra pages becoming whole-contract claims. Run node --test docs\enterprise-data-ai-20261221\document-page-coverage.test.cjs. No OCR model/documents were processed, so no extraction accuracy is reported.

### Q7: How validate async processing and TCO?

Textract Start gives aJobId; successful Get results can paginate and temporary storage isn't permanent evidence. Preserve complete authorized output/source links. Google online/batch and processor versions have distinct limits. Match physical PDF pages/layout/language/figures/retries/review/index updates. Synthetic shared-layout versus dedicated-evidence paths cross350-thousand pages/month, not rates or contract outcomes.[D4][D5]

## 🧭 Architecture, decision tree and sequence

Authorized versioned originals feed parsers; page/element/error review creates silver, approved indexes and typed Gold. Answers cite the same original version/page.

```mermaid
flowchart TD
 A[Contract knowledge and typed fields] --> B[Authorization/revision/pages/ACL]
 B --> C{Document/data estate?}
 C -->|Fabric| F[DI layout/format gates]
 C -->|Databricks| D[Schema/elements/pages/errors]
 C -->|Snowflake| S[OCR-LAYOUT-AGENTIC/partial results]
 C -->|GCP| G[Processor/version/language/mode]
 C -->|AWS| W[Textract async/full Get pagination]
 F --> V[Original pages/footnotes/gaps/review]
 D --> V
 S --> V
 G --> V
 W --> V
 V --> H[Approved Gold/citations/authoritative state]
```

```mermaid
flowchart LR
 E[Authorized source/revision] --> B[Restricted originals]
 B --> P[Parser/model/schema/task scope]
 P --> C[Candidate pages/elements/tables/errors]
 C --> Q[Quarantine gaps/errors/unsupported]
 C --> S[Silver original coordinates/footnotes]
 S --> H[Authorized completeness/field review]
 H --> G[Typed Gold/SQL]
 H --> I[ACL/versioned chunks/index]
 G --> A[Authorized answers/original citations]
 I --> A
 U[Withdrawal/update/retention] --> G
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
 P-->>V: Original indexes/schema/errors/elements
 V->>V: Expected/returned/failed/extra checks
 V->>I: Approved scope/coordinates/ACL only
 A->>I: Caller/versioned query
 I-->>A: Fields/original citations/explicit gaps
 Note over E,A: Selected-page completeness isn't whole-contract validity
```

![Contract ingestion separates versions, page evidence, parse states and approval](enterprise-data-ai-20261221/contract-document-page-evidence-ingestion/architecture.en.svg)

**OCR success, summaries and signature detection prove neither completeness nor validity; retain page scope and versions.**

## 📊 Platform and architecture decision matrix

| Platform/service | Buyer | Format/output limits | Engineering responsibility | TCO/acceptance |
| --- | --- | --- | --- | --- |
| Fabric +DI [D1] | Microsoft docs/BI | Format units/images/HTML tables differ | Jobs/versions/completeness/silver/ACL | Pages/pipeline/storage/index/review |
| Databricks [D2] | Batch lakehouse parsing | 1-based selector/0-based output/VARIANT | Schema migration/coordinates/figure provenance | AI_FUNCTIONS/compute/images/review |
| Snowflake [D3] | Warehouse stage/Cortex | String/detail object/AGENTIC best-effort | Counts/indexes/partial errors/field checks | Warehouse/parse/pages/images/review |
| GCP Document AI [D4] | GCP document teams | Processor/version/mode/language differ | Pinning/regions/async/page evidence | Processor/storage/pipelines/review |
| AWS Textract [D5][D6] | S3 async document queues | Job success isn't full results/signature validity | Get pagination/output retention/blocks/ACL | Parse/S3/SNS-SQS/retries/review |

Match authorized physical PDF pages and evidence contracts, not Office billing pages/chunks/JobIDs as equivalent workloads.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A shared layout pipeline versus B dedicated evidence coordination; thousand physical PDF pages/month, same layouts/languages/review/retention, not rates.

`A = 1500 + volume × 18; B = 5000 + volume × 8`

| Thousand PDF pages/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 2,400 | 5,400 |
| 350 | 7,800 | 7,800 |
| 1,200 | 23,100 | 14,600 |

Synthetic document-evidence crossover: **350** thousand physical PDF pages/month. Parser/retries/completeness/storage/index/review included, not extraction accuracy or legal-review productivity.

PoC targets, not OCR results: revisions/subsets/missing/partial errors, cross-page tables/footnotes/units/dates/coordinates/protected-input boundaries/withdrawals/full async results.


## 🛠️ Presales and production checklist

- [ ] Authorize originals/revisions/amendments/validity
- [ ] Never bypass locks or create unprotected substitutes
- [ ] Pin parser/API/schema/model/processor versions
- [ ] Keep original coordinates/ranges/total and processed counts
- [ ] Reconcile expected/returned/failed/extra and all Get pages
- [ ] Separate table/footnote facts from generated summaries
- [ ] Never zero-fill partials; authorized field/completeness review
- [ ] Propagate ACL/withdrawals through Gold/index/cache/exports

### Daily capability radar (verified vs unverified)

Verified current capabilities: Databricks schema2.0 elements/errors/page coordinates, with its documented2025-09-22 migration not a new launch; Snowflake AGENTIC visual results have unenforced schemas; Azurev4GA and Google processor/language stages differ. Daily tracking does not imply a verified daily launch.[D1][D2][D3][D4]

### Sources / 来源

- **[D1] [Azure Document Intelligence layout](https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/prebuilt/layout?view=doc-intel-4.0.0)** — v4 GA layout: file-type page units/embedded-image limits, HTML tables and caption/footnote scope. Protected inputs require an authorized source process, not bypass.; accessed 2026-12-22.
- **[D2] [Databricks ai_parse_document](https://learn.microsoft.com/en-us/azure/databricks/sql/language-manual/functions/ai_parse_document)** — Versioned VARIANT/elements/error_status;1-based pageRange versus0-based original page IDs, HTML tables, rendered-image coordinates and generated figure descriptions.; accessed 2026-12-22.
- **[D3] [Snowflake AI_PARSE_DOCUMENT](https://docs.snowflake.com/en/sql-reference/functions/ai_parse_document)** — OCR/LAYOUT/AGENTIC, JSON-string/default versus detailed error object; original zero-based indexes, total versus processed page counts. AGENTIC visual schemas best-effort, not enforced.; accessed 2026-12-22.
- **[D4] [Google Document AI processors](https://docs.cloud.google.com/document-ai/docs/processors-list)** — OCR/layout/custom extraction/version release channels/languages/regions differ. Broad OCR language support does not transfer to generative custom extraction.; accessed 2026-12-22.
- **[D5] [Textract asynchronous operations](https://docs.aws.amazon.com/textract/latest/dg/api-async.html)** — Start/notification/Get workflow; result pagination, default temporary result retention and configurable output. Job success isn't full retrieval or permanent source evidence.; accessed 2026-12-22.
- **[D6] [Textract signature detection](https://docs.aws.amazon.com/textract/latest/APIReference/API_SignatureDetection.html)** — Location/confidence for detected signature region, not signer identity, authorization or legal validity.; accessed 2026-12-22.

> Enterprise document-evidence design; only local synthetic page-index checks, no actual contract parsing, signature/legal decisions or protection bypass. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
