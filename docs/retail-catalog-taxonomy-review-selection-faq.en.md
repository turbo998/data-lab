# Retail catalog extraction FAQ: 750 mL is not 1500 mL, and valid structure is not approval to publish

> [中文](retail-catalog-taxonomy-review-selection-faq.md) · [H5](enterprise-data-ai-20261223/retail-catalog-taxonomy-review/workbench.en.html) · [7-Card](enterprise-data-ai-20261223/retail-catalog-taxonomy-review/cards.en.html)
> Public official sources, hand-authored synthetic products/candidates and synthetic budgets. No extractor model, cloud API or PIM was called; no model ranking, accuracy or publication approval. Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Choose A, batch processing in your existing lakehouse**, when supplier files already land there and merchandisers own a review queue. Fabric, Databricks, Snowflake or BigQuery can generate candidates, not overwrite approved master data. [S1–S4]
- **Choose B, a governed extraction service**, for multiple channels sharing contracts, independent versions, replay and queues. Bedrock is one possible model path; orchestration, adapters, costs and PIM approval remain application responsibilities. [S5]
- **Fix the product grain first**: two 750 mL bottles still have 750 mL net content per bottle. Pack total is a separate derived field.
- **Version three contracts separately**: source revision, output schema and catalog taxonomy. A changed category enumeration needs reviewed mapping, not just another prompt.
- **Human review follows structure and evidence checks**: a quote occurring in a source does not prove that it describes the current SKU, package or field. Self-reported model confidence is not approval.
- **Local examples** normalize 0.75 L and 750 mL to 750 mL. Missing content remains null. The module always returns publication_authorized=false.

## 🎯 Customer and architect Q&A

### Q1: Why add a candidate layer when the retailer already has a PIM?

The PIM records approved product facts; it is not a model experimentation area. Keep supplier text, images and tables as bronze originals. Silver stores candidate values, evidence, source revision, model/prompt/configuration versions and errors. Only a reviewed gold revision reaches search, shopping assistants and BI. Missing attributes, failed extraction and unmapped categories must remain visible rather than becoming zero, empty strings or a default category.

### Q2: Can the three extract functions share an interchangeable JSON adapter?

No. Fabric pandas ai.extract returns a DataFrame; ExtractLabel exposes types, properties and max_items, with null for missing matches and optional raw response information. [S1] Databricks v2.1 wraps scalar values in Field objects and separates optional citations/confidence from error_message/metadata. Do not treat a Field object as a scalar product attribute. [S2] Snowflake AI_EXTRACT returns response/error and optional citations/scoring; its current schema scalar type is string, so business numeric parsing and units remain explicit. [S3] Normalize each actual product/API envelope into your own candidate contract.

### Q3: How do BigQuery and AWS Lakehouse fit without inventing a five-cloud score?

BigQuery AI.GENERATE_TABLE can return typed columns through output_schema; check per-row status and preserve NULL for missing attributes. This round verified official search excerpts, but direct document fetch failed, so no additional limits or maturity claims are inferred. [S4][S7] AWS Lakehouse organizes S3/catalog analytics; it is not an extraction model. An application can orchestrate Bedrock structured outputs and persist candidates in governed tables/queues. Verify the selected model/API schema subset, stop reason and complete response. Neither path grants PIM write authority. [S5] Compare responsibilities and migration work, not fictional equivalent compute or model superiority.

### Q4: How should multilingual units and single-item versus pack content be handled?

Retain the original language and literal value. Use a reviewed unit map: this demo only recognizes mL, ml, 毫升, L and 升; it does not guess oz, ML or g. Convert 750 mL and 0.75 L exactly, but never multiply per-bottle content by a pack count unless calculating a separately named pack total. Conflicting old/new packaging, net versus gross weight and translation ambiguity require human reading. This demo verifies only literal evidence and declared versions; even a quote from an old package remains a review candidate, not semantic certification.

### Q5: Who owns taxonomy and schema changes?

Merchandise governance owns stable category IDs and effective taxonomy versions; application owners maintain output schema/migration contracts; suppliers own source revisions. New, split or merged categories and required-field changes need explicit mappings, held records, replay and rollback plans. Hold an old-taxonomy candidate rather than silently rewriting it because display names look similar. Ontologies or semantic models may consume approved categories; they do not replace catalog-maintenance approval.

### Q6: Why not publish after valid JSON, a matching quote and high confidence?

JSON schema establishes shape; a literal quote establishes text occurrence; confidence describes model certainty. None proves supplier truth, correct variant/context or reviewer authority. A Snowflake table/list score is not a calibrated correctness probability for every cell. [S3] Independently check SKU/source revision, approved units, category rules, conflicting evidence and current reviewer access. The offline module does not run models or verify supplier identity/full semantics, and every result keeps publication_authorized=false.

### Q7: What should the PoC measure beyond a convincing demo?

Use the same authorized, de-identified SKU set across languages, missing fields, conflicting packages, variants, long text, type errors and taxonomy changes. Human-label each field and its supporting evidence. Measure field correctness, missing-value recall, reviewer time, retries and end-to-end P95 separately; schema success is not extraction accuracy. Those model experiments were not run here. TCO includes model/page/token usage, lakehouse compute, networking, retention, adapters, manual review, replay and operations. Use synthetic budgets to find sensitivities, then obtain comparable region/model quotes.

## 🧭 Architecture, decision tree and sequence

Bronze retains supplier revisions; silver candidates retain source/schema/taxonomy versions and field evidence. After human review, a separate PIM write service publishes approved gold snapshots for search, assistants and BI.

```mermaid
flowchart TD
 A[Supplier descriptions and specifications] --> B{Already in lakehouse; batch suitable?}
 B -->|Yes| C[Native extraction plus specific adapter]
 B -->|No or shared service needed| D[Independent queue and extractor service]
 C --> E[Source/schema/taxonomy versions; units and evidence]
 D --> E
 E --> F{Missing; conflicting; new category?}
 F -->|Yes| G[Correction or mapping queue]
 F -->|No| H[Human merchandise review]
 G --> H
 H --> I[Separate approved PIM commit; publish approved snapshot]
```

```mermaid
flowchart LR
 S[Supplier source; immutable revision] --> B[Bronze originals]
 B --> A[Fabric / Databricks / Snowflake / BigQuery extractor]
 B --> W[S3 catalog + Bedrock application path]
 A --> V[Silver: native-envelope adapter and typed candidate]
 W --> V
 C[Control plane: taxonomy/schema/prompt/model versions] -.-> V
 V --> R[Evidence unit conflict checks and review queue]
 R --> H[Authorized merchandise reviewer]
 H --> P[Separate PIM commit service]
 P --> G[Gold approved product snapshot]
 G --> D[Search; shopping assistant; BI]
 P --> L[Decision audit and downstream refresh]
```

```mermaid
sequenceDiagram
 participant S as Supplier feed
 participant B as Candidate backend
 participant X as Selected extractor
 participant H as Merchandise reviewer
 participant P as PIM write service
 S->>B: Source revision and SKU
 B->>X: Versioned schema and approved source text
 X-->>B: Native response or explicit error
 B->>B: Adapt envelope; preserve null; check units and evidence
 B-->>H: Candidate, source context and hold reasons
 H->>P: Separate reviewed change request
 P->>P: Recheck permission, source revision and optimistic concurrency
 P-->>B: Approved product revision or explicit conflict
 Note over B,P: Offline worksheet has no PIM endpoint or approval authority
```

![Retail catalog: separate extraction candidates from approved facts](enterprise-data-ai-20261223/retail-catalog-taxonomy-review/architecture.en.svg)

**Valid candidate JSON, matching quotes or high model confidence do not prove product truth. Local checks never authorize publication or PIM changes.**

## 📊 Platform and architecture decision matrix

| Platform/path | Customer fit | Schema/evidence boundary | Operations/ecosystem | Latency/concurrency/TCO to validate |
| --- | --- | --- | --- | --- |
| Microsoft Fabric [S1] | BI/data engineering with supplier files in OneLake | ExtractLabel types/raw_col still need a candidate contract | Reuse lakehouse orchestration; separate PIM approval | Region/model/compute/review; batch completion and queue P95 |
| Databricks [S2][S6] | Delta pipelines and engineering/ML collaboration | Adapt v2.1 Field.value/citations/errors explicitly | Pin function version; retain config and replay lineage | SQL/Serving/retries/operations; not a Genie benchmark |
| Snowflake [S3] | SQL-led teams with catalog/supplier tables | Current schema scalar is string; explicit parsing | Separate response/error and optional scores/citations | Extraction/warehouse/review; list score is not field quality |
| Google BigQuery [S4][S7] | BigQuery tables and Gemini integration | output_schema and per-row status; preserve NULL | Retain input IDs; build candidate-to-PIM application | Model/query/connection/review; direct fetch incomplete |
| AWS Lakehouse + Bedrock [S5] | S3/catalog and application orchestration teams | Selected model/API schema subset and stop reasons | Compose queue, adapter, audit and approval services | Model/orchestration/storage/network/review; not one SKU |

This compares integration work and data location, not model quality. Open files help move originals/candidates, but function signatures, citation coordinates, model IDs, category maps and PIM approval still require migration work.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: A existing-lakehouse batch path, B shared extraction service. N is changed SKUs/month. A: fixed 800 plus processing 0.08/SKU; B: fixed 4000 plus processing 0.03/SKU. Both add the SAME assumed review cost:20% candidates ×2 min ×USD30/hour =0.20/SKU, giving total variable costs 0.28/0.23. Teaching budgets only, not quotes, quality differences or expected savings.

`A = 800 + volume × 0.28; B = 4000 + volume × 0.23`

| Changed SKUs/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 5,000 | 2,200 | 5,150 |
| 64,000 | 18,720 | 18,720 |
| 200,000 | 56,800 | 50,000 |

Synthetic steady-budget crossover: **64,000** changed SKUs/month. 64000 SKUs/month is only where these assumptions intersect, not a product quota, throughput knee or migration recommendation. Migration/dual run, tax, FX, growth and differing failure rates are excluded.

retail-catalog-taxonomy-review.fixtures.json contains hand-authored descriptions and candidates, not model output. catalog-review.cjs checks fixed fields, declared versions, literal quotes and a narrow unit map. An old-package quote can pass literal checks; human context review remains mandatory. No cloud latency, token usage or extraction accuracy.


## 🛠️ Presales and production checklist

- [ ] Verify source processing rights and retain revisions
- [ ] Fix SKU variant and per-item/pack field grain
- [ ] Persist source/schema/taxonomy versions separately
- [ ] Preserve evidence, errors and null; do not default to zero
- [ ] Adapt actual Field/response/status envelopes
- [ ] Review units; hold ambiguity and new categories
- [ ] Separate human approval and PIM commit; recheck concurrent revision
- [ ] Refresh search/assistants/BI from approved snapshots with rollback
- [ ] Measure labeled field quality and reviewer time, not just JSON shape

### Daily capability radar (verified vs unverified)

Recent capabilities verified this shift: Databricks ai_extract updated December 2 describes v2.1 Fields, optional citations/confidence and null-input caveats; BigQuery's December 10 tutorial uses typed output_schema. [S2][S7] Fabric and Snowflake were checked; Snowflake citations require approved cross-region inference, while Bedrock Anthropic structured outputs are incompatible with citations. [S1][S3][S5] No independently confirmed December 23 launch was found; access/update dates are not release dates.

### Sources / 来源

- **[S1] [Fabric pandas ai.extract and ExtractLabel](https://learn.microsoft.com/en-us/fabric/data-science/ai-functions/pandas/extract)** — Official page fetched. ExtractLabel exposes type, properties, max_items and raw_col; missing matches return null. Check the exact pandas/PySpark path and selected runtime.; accessed 2026-12-24.
- **[S2] [Databricks ai_extract](https://docs.databricks.com/aws/en/sql/language-manual/functions/ai_extract)** — Official page fetched; updated Dec 2, 2026. Version 2.1 returns leaf Field objects, optional citation IDs/confidence, and a response/error_message envelope; null input has VARIANT-null caveats.; accessed 2026-12-24.
- **[S3] [Snowflake AI_EXTRACT](https://docs.snowflake.com/en/sql-reference/functions/ai_extract)** — Official page independently rechecked at integration. Current schema scalar is string; response/error and optional citations/scoring differ. Citations require enabled, approved cross-region inference. Table/list scores are not field truth.; accessed 2026-12-24.
- **[S4] [BigQuery AI.GENERATE_TABLE](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/bigqueryml-syntax-generate-table)** — Official search excerpts verified; direct fetch unavailable. output_schema determines typed columns; missing values can be NULL; status is row-level and empty on success. No end-to-end availability claim.; accessed 2026-12-24.
- **[S5] [Amazon Bedrock structured outputs](https://docs.aws.amazon.com/bedrock/latest/userguide/structured-output.html)** — Official page independently rechecked at integration. Supported schema/model/API must be checked; truncation can yield incomplete JSON. Anthropic citations are incompatible with this structured-output mode. Shape is not semantic truth or PIM approval.; accessed 2026-12-24.
- **[S6] [Databricks structured outputs](https://docs.databricks.com/aws/en/machine-learning/model-serving/structured-outputs)** — Official page fetched. Supported schema/model/API combinations differ; generic response_format, extraction v2.1 Field envelopes, and product approval are distinct contracts.; accessed 2026-12-24.
- **[S7] [BigQuery structured extraction tutorial](https://docs.cloud.google.com/bigquery/docs/generate-table)** — Official search excerpts verified; updated Dec 10, 2026. Uses AI.GENERATE_TABLE for typed attributes from text. Update date is not a same-day release announcement.; accessed 2026-12-24.

> Catalog candidate governance reference design; AI-assisted synthesis requiring merchandise/application/platform review. No customer data, internal slides, live model calls or production approval. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
