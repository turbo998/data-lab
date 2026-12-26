# Property claims in take FAQ: extraction, complete evidence and claim approval are separate gates

> [中文](insurance-property-claims-intake-selection-faq.md) · [H5](enterprise-data-ai-20261226/insurance-property-claims-intake/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/insurance-property-claims-intake/cards.en.html)
> Property-claim in take/repair-estimate/commercial-document architecture only. No real customers/PHI, protected-content workaround s, liability/payment decisions or measured parser/cloud results. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Inventory evidence before buying a model**: forms, policies, estimates, photos and core claim facts have distinct owners/versions/rights.
- **OCR/layout and business fields differ**: qualify DI Layout/CU GA separately from agent ic/training/signature preview. [C1–C5]
- **Platform-native parsing reduces plumbing, not validation**: page indexes, HTML/VARIANT/JSON, NULL and partial errors differ. [C6][C7]
- **Processors and review eligibility matter**: Form Parser cannot be up-trained; A2I excludes new customers. [C8–C11]
- **Fields/citations are not approval**: gold facts and scoped RAG support reviewers; unknown/partial HOLD, confidence is not customer accuracy.

## 🎯 Customer and architect Q&A

### Q1: What must insurers scope before choosing a parser?

Limit non medical property in take and inventory forms/policies/endorsements/repair estimates/photos/core facts. Track claim/policy/document IDs, versions, selected pages, language/format/protection/current audience/retention. Define required evidence and review owners; commercial labels do not remove PII risk. OCR/layout, typed extraction, authoritative core facts and policy RAG are different. Missing approval or safely unreadable protection HOLD s, without unprotected substitutes.

### Q2: Does the unified DI/CU experience mean one API contract?

No. DI v4 GA Layout covers text/tables/selections/structure with format-dependent page equivalents and Office image limits. [C5] CU GA2025-11-01 differs from2026-06-01-preview agent ic/training features and production terms. [C1][C2] A sync200 MB/2000 pages and sync10 MB/first5 pages differ; successful requests do not prove complete evidence. [C4] Preserve documents/page manifests and qualify models/resources/regions/AI boundaries independently.

### Q3: Can confidence/grounding skip liability review?

No. Parser confidence is not customer-calibrated accuracy, signature authenticity or insurance liability. Grounding locates evidence, not its truth/current validity. All document field types can have confidence, but training excludes generated fields and labels do not repair OCR. Preview built analyzers omit runtime samples while design storage retains them. [C3] Cross-check IDs/dates/currency/amounts against core facts and versions; partial/conflict/unknown HOLD, payment approval separate.

### Q4: What differ in Databricks/Snowflake pages and partial output?

Databricks requires actual runtime/regions/serving terms, binary inputs and v2 VARIANT/HTML; page Range is1-based but original b box.page_id is0-based. [C6] Do not execute extracted HTML. Snowflake filters are0-based inclusive/exclusive and cannot combine with FL_FILTER_PAGES; source Page Count, processed counts and selected page arrays differ. [C7] JSON strings/NULL/error-detail objects and best-effort AGENT IC image schemas require per-field/page/error validation, not outer-success assumptions.

### Q5: What fit Google/AWS and human-loop paths?

Form Parser handles conventional KV Ps/simple tables/check boxes but cannot be up-trained; radio/blank/language/version/region scope differs. Custom Extractor is separate, with full-page fetch unverified here. [C8][C9] T extract Blocks/features/sync/a sync differ; signature locations are not authenticity and PDF/TIFF limits vary. [C10][C11] Human Loop Config relies on A2I with maintenance/new-customer restrictions. Build approved independent case review when ineligible, not repeated failures/account changes/old-sample assumptions.

### Q6: How build and price in take without claiming automatic settlement?

Controlled raw documents/core events → type/page/protection checks → native parser → typed fields/citations → silver quality/core joins → versioned gold → scoped questions/RAG → reviewed in take/missing evidence. Claim and payment authorities remain separate. Fabric Agent reads structured sources, not standalone PDF/DO CX/TXT. [C12] Approved synthetic/de identified labels test pages/versions/currency/partial/NULL/errors/roles/caches/citations; actual precision/recall/review rates/P95 need runs. Support A7800+60N/B16800+30N crosses at300 thousand maintenance units/25800 dollars, not API pages or claims benefits.

## 🧭 Architecture, decision tree and sequence

Raw protected evidence and core authority differ; parsing → typed fields/citations → silver quality/joins → gold → current-rights questions/RAG → reviewed in take. No automatic liability/payment.

```mermaid
flowchart TD
 A[Property intake] --> P[Purpose/protection/version/pages]
 P --> B{OCR/layout only?}
 B -->|Yes| L[Qualified parser contract]
 B -->|No| E[Typed custom extraction]
 L --> V[Schema/pages/errors/rights]
 E --> V
 V --> C{Required complete traceable evidence?}
 C -->|No| H[HOLD/review missing evidence]
 C -->|Yes| G[Gold/read-only RAG]
 G --> R[Reviewed intake,authority separate]
```

```mermaid
flowchart LR
 D[Approved raw docs] --> P[Type/page/protection]
 F[Core claim facts] --> S[Silver fields/keys]
 P --> A[Native parser]
 A --> S
 A --> E[Page/field errors]
 E --> H[HOLD]
 S --> G[Gold/citations]
 G --> Q[Read-only Agent/RAG]
 Q --> R[Reviewed intake]
 I[Current rights/retention] -.-> D
 I -.-> Q
 R --> N[No auto-claims/payments]
```

```mermaid
sequenceDiagram
 participant O as Evidence owner
 participant P as Parser pipeline
 participant C as Core facts
 participant R as Intake reviewer
 O-->>P: Approved versions/pages
 P-->>R: Fields/citations/errors
 C-->>R: Allowed core facts
 R->>R: Completeness/conflicts/rights
 R-->>O: Missing/HOLD orreviewed intake
 Note over O,R: Extraction isnot claim approval
```

![Property in take: extraction, completeness and approval](enterprise-data-ai-20261226/insurance-property-claims-intake/architecture.en.svg)

**Evidence, parsed fields, core facts, answers and liability/payment authority differ. Qualify pages/schema/errors/current rights.**

## 📊 Platform and architecture decision matrix

| Composition | Native | Output/limits | Rights/review | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric/Azure [C1–C5][C12] | DI/CU GA vs preview | Fields/grounding/pages differ | Current rights/structured Agent | Protection/pages/labels/API | Pages/tokens/BI/review |
| Databricks [C6] | Parse/Delta/UC | VARIANT/HTML/original IDs | Serving terms/tenants | Runtime/schema/errors | AI_FUNCTIONS/compute |
| Snowflake [C7] | OCR/layout/agent ic | JSON/NULL/partial schemas | Stages/roles/audience | Pages/required fields | Parse/AI/search |
| Google [C8][C9] | Form/custom separate | Simple table/KVP/blank | Processor/ACL/review | Custom full page pending | Pages/processor/slots |
| AWS [C10][C11] | T extract Blocks | Sync/a sync/features | IAM/A2I eligibility | Pages/protection/review | Feature pages/storage |

Not identical models/pages/schemas or claims-accuracy rankings. Low cost cannot override missing pages/rights/partial gates.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N thousand maintenance units. Custom A=7800+60N; integrated B=16800+30N. Cross at300,25800 each. Not API-page prices or claim savings.

`A = 7800 + volume × 60; B = 16800 + volume × 30`

| Thousand document-maintenance units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 10,800 | 18,300 |
| 300 | 25,800 | 25,800 |
| 600 | 43,800 | 34,800 |

Synthetic in take-support crossover: **300** thousand document-maintenance units. 300 is maintenance arithmetic, not page limits, approval or native prices.

No real customers/PHI/protected parsing or Agent runs. Customer labels/P95/legal scope/signature/liability/payment unverified.


## 🛠️ Presales and production checklist

- [ ] Scope property in take/purpose
- [ ] Raw protection/pages/versions
- [ ] Separate DI/CU API/GA/preview
- [ ] Validate indexes/count scope
- [ ] Fields/citations/errors completeness
- [ ] Confidence not label accuracy
- [ ] Core facts/roles/versions negative tests
- [ ] A2I eligibility independent
- [ ] Separate in take/liability/payment
- [ ] Quote pages/tokens/search/review/audits

### Daily capability radar (verified vs unverified)

Fresh December unified DI/CU, a sync2000/sync5, preview training; December 23 Databricks parsing, Snowflake partial schemas/AWS maintenance verified. [C1–C11] No December 26/27launch or parser benchmark.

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

> For property-in take/Data+AI/privacy/identity/SRE. Public/synthetic, no actual claims/payments/legal conclusions. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
