# Financial Data+AI input FAQ: the same 1,234 can mean 1234 or 1.234

> [中文](finance-number-presentation-selection-faq.md) · [H5](enterprise-data-ai-20261223/finance-number-presentation/workbench.en.html) · [7-Card](enterprise-data-ai-20261223/finance-number-presentation/cards.en.html)
> Public official sources, hand-authored presentation strings and synthetic budgets. Narrow grammar/declared-scale normalization only; no native parser/model, actual report, currency/context/target-fit or posting validation. Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Retain raw text and presentation contracts**: number convention, report scale, currency and source revision accompany strings. Do not remove punctuation before asking what it meant.
- **Choose A, explicit profiles inside existing ETL**, for a few stable feeds. Culture, fmt, scale, grammar and CSV deserialization differ across platforms. [N1–N7]
- **Choose B, a shared versioned candidate layer**, for multiple feeds/consumers/revisions. Normalize syntax and declared scale, then independently review financial context; parsing is not report certification.
- **Synthetic counterexample**: raw 1,234 with declared USD becomes 1234 under en-US and 1.234 under de-DE. Missing convention stays unknown; currency does not determine presentation.
- **Success can change fractional value**: Snowflake TRY_TO_DECIMAL defaults to scale 0. [N4] A NULL conversion failure must not silently become zero; the worksheet distinguishes a dash marker from known 0.

## 🎯 Customer and architect Q&A

### Q1: Why structure numbers when financial RAG can read a revenue quote?

The same text can use different grouping/decimal conventions, while a header may say USD in thousands or millions. Retrieval proves text occurrence, not convention, scale, currency, period or metric context. Retain source text/header/revision/evidence, generate silver candidates and release reviewed gold facts shared by Text-to-SQL and RAG. A model must not guess locale from language impressions or repair failures to zero.

### Q2: Why specify Power Query culture and output types despite automatic detection?

Defaults can help but cross-region feeds must not depend on an operator's machine/project locale. Number.FromText exposes culture, and Dataflow Gen 2 uses Power Query; pin and version the profile. [N1][N7] Decimal Number is binary floating-point while Fixed Decimal has another precision/scale contract. [N2] Validate lakehouse/SQL/API target types separately instead of promising arbitrary native conversions are lossless.

### Q3: Are the four other platforms' TRY/parse functions interchangeable?

No. Databricks try_to_number uses fmt to define DECIMAL(p,s) and returns NULL on mismatch. [N3] Snowflake format/precision/scale are separate; default scale 0 turns the documented 345.123 example into 345 unless scale is explicitly chosen. [N4] BigQuery PARSE_NUMERIC grammar and rounding differ from this demo's strict grouping; official search excerpts, not native execution, were checked. [N5] Athena CSV separator/quote/escape and deserialization are another contract; invalid-to-NULL can conceal quality issues. [N6]

### Q4: Exactly what does the local worksheet support or hold?

Only declared en-US/de-DE narrow grammar: leading minus, up to30 integer/six fractional digits, valid three-digit groups; units/thousands/millions scale; declared USD/EUR. Parentheses, currency symbols, exponents, whitespace and other conventions are held, not guessed. Missing metadata/value or dash is not zero. Exact integer coefficients produce decimal strings without JavaScript floating-point. This is neither a complete national-locale parser nor source/target-type certification.

### Q5: What remains after presentation normalization?

Review metric meaning, period/instant-duration, consolidation scope, currency, report scale, revision/approval and target precision. No FX, GAAP judgment, posting or investment advice is provided. A normalized 1234.56 under one contract is not permission to add it to another source. Return original/normalized value, units, currency, period and citations. Agents query released facts rather than reinterpreting PDF numbers independently.

### Q6: When is a shared service proportionate, and what should PoC measure?

Use reviewed ETL profiles with retained raw/error data for a few stable feeds. Evaluate a shared candidate layer for recurring multi-team/multi-format revisions. Test identical strings under different conventions, absent metadata, default scale, precision, zero/missing, multipliers and invalid grouping, then verify selected native results/errors separately. Synthetic A=1800+6N and B=7800+2N intersect at 1500 report-check batches, not quotes, throughput or approval to build a service.

## 🧭 Architecture, decision tree and sequence

Bronze preserves presentation strings, headers and evidence. A control plane versions convention/scale/type profiles. Silver emits exact candidates or explicit holds; independent context review precedes gold facts shared by SQL and document explanation.

```mermaid
flowchart TD
 A[Report/CSV/PDF numeric input] --> B{Convention scale and currency known?}
 B -->|No| C[needs_review; retain raw/unknown]
 B -->|Yes| D{Few stable feeds?}
 D -->|Yes| E[Reviewed ETL culture/fmt/type profile]
 D -->|Many versions/consumers| F[Shared versioned candidate layer]
 E --> G[Check errors precision and target fit]
 F --> G
 G --> H[Independent context and publication review]
 H --> I[Gold facts for SQL and RAG; no automatic posting]
```

```mermaid
flowchart LR
 D[Authorized report and CSV/PDF source] --> B[Bronze raw strings headers and citations]
 C[Control plane: convention scale currency and parser version] --> S[Silver exact candidate or explicit review]
 B --> S
 S --> T[Native target precision/type checks]
 T --> R[Independent metric period currency and revision review]
 R --> G[Gold approved structured fact]
 G --> Q[Text-to-SQL or semantic metric]
 G --> A[RAG explanation with source and units]
 U[Raw evidence] --> A
```

```mermaid
sequenceDiagram
 participant D as Source report
 participant P as Preparation pipeline
 participant R as Fact reviewer
 participant A as Data agent
 D->>P: Raw string plus header/source metadata
 P->>P: Pin convention, scale, currency and parser profile
 P-->>R: Exact candidate or explicit missing/grammar/type hold
 R->>R: Verify metric period scope revision and target fit
 R-->>A: Approved fact and evidence, not a raw parse shortcut
 Note over D,A: No real report, native parser, FX or posting is executed here
```

![Financial input: presentation, candidates and approved facts differ](enterprise-data-ai-20261223/finance-number-presentation/architecture.en.svg)

**Retrieved text, native parse success or normalized syntax alone certifies neither currency/context/target fit nor financial truth, and grants no posting authority.**

## 📊 Platform and architecture decision matrix

| Platform/path | Customer fit | Format/type boundary | Operations/ecosystem | Cost/PoC to validate |
| --- | --- | --- | --- | --- |
| Fabric Dataflow Gen 2 / Power Query [N1][N2][N7] | Existing Power Query preparation teams | Explicit culture; Number differs from Fixed Decimal | Profile/CI-CD and target SQL type checked separately | Capacity/conversion/review; no native precision certificate |
| Databricks [N3] | Delta/SQL preparation | fmt defines presentation and p/s | Retain raw/fmt revision and NULL reasons | SQL/jobs/replay/governance; TRY is not truth |
| Snowflake [N4] | Warehouse/Cortex financial facts | Default scale 0; format/precision/scale separate | Choose fraction policy and review rounding/errors | Warehouse/refresh/rebuild and financial review |
| Google BigQuery [N5] | BigQuery structured report facts | Parser grammar differs from source convention | Raw/precision/rounding/error evidence | Scans/slots/conversion/review; search-excerpt scope |
| AWS S3 + Athena [N6] | CSV lakehouse/on-demand queries | SerDe separators/quotes/deserialization differ | Invalid-to-NULL must stay visible; not unconditional zero | Read/convert/source repair/review; not all AWS engines |

Grammar, NULL behavior, precision and defaults differ. The narrow local grammar is not these APIs and no successful parse certifies a financial report.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N report-check batches. A feed-specific reviewed ETL profiles 1800+6N; B shared candidates 7800+2N. Engineering/governance only, not service prices, financial benefit or measured acceleration; native compute/storage/repair/review are incomplete.

`A = 1800 + volume × 6; B = 7800 + volume × 2`

| Report-check batches/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 2,100 | 7,900 |
| 1,500 | 10,800 | 10,800 |
| 5,000 | 31,800 | 17,800 |

Synthetic engineering-budget crossover: **1,500** report-check batches/month. 1500 equates assumptions only; it cannot justify unsupported formats, reduced precision or skipped financial review.

financial-number.cjs checks two declared narrow grammars and scale, returning exact decimal strings. No native parser/model, source-currency/context, FX or target-fit validation is performed. Local success never promotes context/target-fit/posting flags to true.


## 🛠️ Presales and production checklist

- [ ] Retain original text, headers, citations and source revision
- [ ] Do not infer convention from currency or model impressions
- [ ] Declare convention, report scale and currency
- [ ] Pin native fmt/culture, precision/scale and target schema
- [ ] Distinguish errors/missing/unknown/zero without unconditional COALESCE0
- [ ] Use suitable exact-decimal or string API contracts
- [ ] Version amendments and review period/metric/scope separately
- [ ] PoC native errors, precision and real P95 independently
- [ ] Share approved facts across SQL/RAG; no automatic posting

### Daily capability radar (verified vs unverified)

Current Dataflow Gen 2 documentation confirms default CI/CD/Git for new items, useful for profile versioning; this is behavior since April 2026, not a same-day launch. [N7] Dec 23 Zerobus persistent-stream Beta was verified, but delivery semantics do not validate number presentation or financial context. [N8] Native defaults/error contracts are tracked without inventing a new precision/performance breakthrough.

### Sources / 来源

- **[N1] [Power Query Number.FromText](https://learn.microsoft.com/en-us/powerquery-m/number-fromtext)** — Official page fetched. Optional culture controls text interpretation; conversion is not verification of the report's currency, unit or financial context.; accessed 2026-12-24.
- **[N2] [Power Query data types](https://learn.microsoft.com/en-us/power-query/data-types)** — Official page fetched. Locale affects conversion; Decimal Number is binary floating-point, while fixed decimal has a different precision/scale contract.; accessed 2026-12-24.
- **[N3] [Databricks try_to_number](https://docs.databricks.com/aws/en/sql/language-manual/functions/try_to_number)** — Official page fetched. Literal fmt defines expected presentation and returned DECIMAL precision/scale; mismatches return NULL. Not a generic culture-inference API.; accessed 2026-12-24.
- **[N4] [Snowflake TRY_TO_DECIMAL](https://docs.snowflake.com/en/sql-reference/functions/try_to_decimal)** — Official page fetched. Default scale is0; conversion failures or NULL input return NULL. Explicit format, precision and scale are separate choices.; accessed 2026-12-24.
- **[N5] [BigQuery conversion functions / PARSE_NUMERIC](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/conversion_functions)** — Official search excerpts verified; direct fetch failed. PARSE_NUMERIC documents permissive grouping/sign rules and fractional rounding. Native acceptance does not prove a source-format contract.; accessed 2026-12-24.
- **[N6] [Athena Open CSV SerDe](https://docs.aws.amazon.com/athena/latest/ug/csv-serde.html)** — Official page fetched. Separator/quote/escape and numeric conversion differ. AWS warns invalid-to-NULL can conceal schema/data issues; a generic NULL-to-zero workaround is not financial evidence.; accessed 2026-12-24.
- **[N7] [Fabric Dataflow Gen2 overview](https://learn.microsoft.com/en-us/fabric/data-factory/dataflows-gen2-overview)** — Official page fetched. Dataflow Gen2 uses Power Query; current page says new items use CI/CD/Git integration by default from April2026. This is not a new Dec23 release claim.; accessed 2026-12-24.
- **[N8] [Databricks December2026 releases](https://docs.databricks.com/aws/en/release-notes/product/2026/december)** — Official page fetched. Dec23 Zerobus persistent streams Beta is a scoped delivery capability, not a financial presentation/semantic validation guarantee.; accessed 2026-12-24.

> Financial Data+AI preparation/presentation reference design. Synthetic strings; AI-assisted synthesis requiring finance/data-owner review, not accounting/investment advice or actual report/target-fit certification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
