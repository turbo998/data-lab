# Financial analytics FAQ: why is displaying euros as dollars not a currency conversion?

> [中文](finance-fx-rate-grain-reporting-policy-selection-faq.md) · [H5](enterprise-data-ai-20261222/finance-fx-rate-grain-reporting-policy/workbench.en.html) · [7-Card](enterprise-data-ai-20261222/finance-fx-rate-grain-reporting-policy/cards.en.html)
> Synthetic FX, amounts and budgets; not market quotes, accounting advice, regulatory reporting, ledger posting or a cloud/model benchmark. Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Define amount units and policy first**: original currency, reporting currency and constant-currency analysis are distinct metrics with Finance-approved dates, direction, revisions and rounding grain.
- **Choose A for flexible occasional exploration**: governed query-time rate matching/conversion. Choose B for reviewed closes or repeated use: materialized converted facts with rate/policy revisions.
- **Formatting is not conversion**: Power BI dynamic formats, Looker value_format_name and QuickSight currency display configure presentation; values still need expressions and rates. [P1][P5][P6]
- **Match before aggregating**: synthetic EUR100 at 1.10 plus EUR100 at 1.20 gives USD230; assigning 1.20 to both gives 240. Finance, not an agent, selects the applicable policy.
- **Missing rates are neither one nor zero**: duplicates, wrong direction and unknown targets require explicit issues, not dropped rows and a plausible total.
- **Five platforms provide execution/governance**, not automatic authoritative rates or financial signoff.

## 🎯 Customer and architect Q&A

### Q1: Why does a dollar sign not prove conversion?

Display formats and numeric expressions are separate. Microsoft's example creates Exchange Rate and Converted Sales Amount before applying dynamic formatting; FORMAT returns text, while dynamic formats preserve numeric types. [P1] Looker explicitly says value_format_name does not change database values. QuickSight's cited API configures symbols/scales/decimals/separators. [P5][P6] An answer needs target units, policy, dates and revision, not a new prefix on EUR100. This does not claim that these products cannot implement conversion.

### Q2: Should conversion happen in semantics or be materialized?

A suits approved targets/policies that change often, occasional exploration and teams managing semantic models. Every execution must preserve qualified joins, grain and permissions. B suits fixed publication policies, cross-tool reuse and reviewed close versions; retain original/converted amounts, rate keys, policy revisions and recomputation generations. Both need authoritative facts, approved rates and reconciliation. Materialization is not Finance signoff, and query-time semantics is not inherently unreproducible.

### Q3: How do daily, closing, average and constant-currency policies enter the model?

Explicitly model rate type, quote direction, effective dates/periods, entity, target and approved revision; fiscal periods differ from calendar labels. Our two synthetic EUR100 facts produce USD230 with assigned 1.10/1.20 rates or 240 when both use 1.20. That demonstrates policy sensitivity, not which rate every jurisdiction requires for revenue or balances. Constant-currency analysis needs a separate named metric and frozen base-period rule, not presentation as actual booked amounts. Finance/compliance professionals approve applicable policies; this study is not accounting advice.

### Q4: Why can totals differ despite two displayed decimals?

Rounding stage is part of the contract. Two synthetic one-minor-unit facts at 1.5 round individually half-away-from-zero to 2+2=4 target minor units; converting their combined two units rounds to 3. Both arithmetic paths are reproducible but cannot be mixed without policy. Looker's display rounding after measure aggregation is not approved line-level financial rounding. [P5] Our local exercise deliberately supports equal two-decimal minor scales, four-place scaled forward quotes and per-line rounding only, not arbitrary currency scales, triangulation or production accounting precision.

### Q5: How should missing, reversed, duplicate rates and refunds behave?

Retain unpriced rows/reasons and block a complete total, never silently assume one/zero or drop rows through an inner join. Duplicate keys remain ambiguous even when amounts match; never silently invert quote direction; preserve refunds. translateAssignedRates performs integer arithmetic on explicitly assigned keys. It does not interpret dates inside keys, verify market providers/approvals or decide policy legality. Production must separately validate dates, approved revisions, precision and fiscal calendars; this is not an accounting or FX service.

### Q6: What do the agent and five platforms own?

Agents select governed metrics rather than invent implicit FX assumptions. Power BI calculation items can use ISSELECTEDMEASURE to scope transformations, avoiding headcounts/ratios. [P2] Databricks metric views centralize measures/dimensions/joins and documented parameters/materialization; Snowflake separates facts/metrics/dimensions. Neither supplies authoritative rates by implication. [P3][P4] BigQuery+Looker separates SQL values from formatting, as AWS transformation/SQL layers do from QuickSight display. [P5][P6] Unverified native FX or agent details remain unverified, not equivalent or nonexistent.

### Q7: How should TCO and acceptance be compared?

Match facts, approved policies, freshness, recomputation/close versions and query mix. N million conversion rows/month gives synthetic A=1500+30N and B=7500+10N, crossing at 300, not an SKU quote or capacity threshold. Include rate-feed licensing/ingestion, model development, queries, materialization/storage/refresh, corrections, permissions, reconciliation and review operations. Test missing/multiple targets, gaps, ambiguous/reversed rates, signed facts, rounding, fiscal boundaries, policy changes, snapshot reproduction and agent units. Unit tests/sealed summary.json prove assigned local arithmetic only, not five-cloud execution or Finance approval.

## 🧭 Architecture, decision tree and sequence

Match original facts with approved rate type/date/direction/revision. Query-time and materialized paths share a contract, formatting is last, and agents expose policy and watermarks.

```mermaid
flowchart TD
 A[Multi-currency financial analytics] --> B[Finance approves units dates direction rounding revision]
 B --> C{Flexible occasional governed exploration?}
 C -->|Yes| D[Query-time conversion at approved grain]
 C -->|Fixed publications or frequent reuse| E[Materialized facts with rate/policy revision]
 D --> F[Validate unique rate coverage and numeric types]
 E --> G[Validate refresh corrections snapshot reproduction]
 F --> H{Missing ambiguous or unknown target?}
 G --> H
 H -->|Yes| I[Block complete total and retain reasons]
 H -->|No| J[Publish qualified metric with units/policy/revision]
 J --> K[Apply display format last; separate Finance approval]
```

```mermaid
flowchart LR
 L[Original-currency ledger facts] --> V[Policy and rate coverage checks]
 R[Approved FX date/direction/revision] --> V
 P[Finance policy calendar and rounding] --> V
 V --> S[Governed query-time semantic conversion]
 V --> M[Versioned materialized converted facts]
 S --> N[Numeric amount unit policy and watermark]
 M --> N
 N --> F[Display format only]
 F --> A[Authorized BI/Data Agent]
 V --> X[Missing/ambiguous rates block total]
 A --> O[Separate review and posting authority]
```

```mermaid
sequenceDiagram
 participant U as Finance analyst
 participant A as Governed analytical agent
 participant M as Metric product
 participant R as Rate policy service
 U->>A: Revenue in target currency and policy period
 A->>M: Approved metric with explicit target/revision
 M->>R: Match date/type/direction/approved revision
 alt Missing or ambiguous quote
 R-->>M: Explicit coverage issue
 M-->>A: No complete total; preserve affected rows
 else Qualified quote set
 R-->>M: Exactly matched quotes and policy evidence
 M->>M: Convert at approved grain and round by policy
 M-->>A: Numeric result plus unit/revision/watermark
 end
 A-->>U: Bounded answer; display format after calculation
 Note over A,R: Design only, not financial approval or a production FX service
```

![Financial FX: values, policies, revisions and formatting](enterprise-data-ai-20261222/finance-fx-rate-grain-reporting-policy/architecture.en.svg)

**Symbols are not rates; complete arithmetic is not accounting approval; assigned keys do not validate dates/policies; unknowns never become zero.**

## 📊 Platform and architecture decision matrix

| Platform path | Customer fit | Metric/conversion boundary | Engineering/governance | TCO/acceptance |
| --- | --- | --- | --- | --- |
| Fabric/Power BI [P1][P2] | Existing semantic models and financial BI | Numeric measures versus dynamic formats; scoped calculation items | Rate/date/direction/policy/context; no missing-rate default | Model/capacity/feed/corrections/reconciliation; latency unmeasured |
| Databricks [P3] | Lakehouse metrics across consumers | Metric-view measures/joins; parameters/materialization qualified | Rate keys/dimensions/revisions; check feature/runtime status | Pipelines/SQL/storage/governance; rate source separate |
| Snowflake [P4] | Warehouse semantics with Cortex consumers | Facts/metrics/dimensions do not supply FX policy | Expressions/rate joins/grants/publication revisions | Warehouse/storage/recomputation/reviews; no inferred native FX |
| BigQuery+Looker [P5] | SQL converted facts with LookML governance | value_format_name is display-only, not value conversion | SQL grain and display-versus-policy rounding | Scans/materialization/BI development/feeds/corrections |
| AWS+QuickSight [P6] | AWS data layers and business reporting | Currency display API sets symbols/scales/decimals | Converted facts/calculations independent of display | SQL/refresh/storage/BI/reconciliation; unknown features unverified |

Compare execution/governance responsibilities, not implicit authoritative rates, accounting compliance or automatic Finance signoff.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month; N million matched conversion rows at fixed query mix/policy/recomputation/freshness. A query-time semantics; B materialized publication. Rate licensing, refresh and reviews need actual quotes.

`A = 1500 + volume × 30; B = 7500 + volume × 10`

| Million eligible conversion rows/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 30 | 2,400 | 7,800 |
| 300 | 10,500 | 10,500 |
| 1,500 | 46,500 | 22,500 |

Synthetic processing-budget intersection: **300** million matched conversion rows/month. 300 million rows/month is an assumed budget intersection, not DAX/SQL throughput, platform limits or accounting-policy quality.

Sealed synthetic 23000/24000 target-minor totals and 4/3 rounding cases; no real FX, finance systems, accounting-policy approval, cloud execution or model benchmark.


## 🛠️ Presales and production checklist

- [ ] Finance defines original/reporting/constant-currency metrics
- [ ] Fix quote direction/type/period/calendar/approved revision
- [ ] Convert at approved grain with explicit rounding
- [ ] Preserve missing/duplicate/direction errors and block full totals
- [ ] Reproduce negative facts/refunds and policy revisions
- [ ] Keep amounts numeric; formatting does not convert
- [ ] Scope semantic transformations to monetary measures with consistent access
- [ ] Test target selection/periods/corrections/recomputation/signoff boundaries

### Daily capability radar (verified vs unverified)

Current Databricks docs redirect metric views into Unity Catalog semantics with parameters, materialization and agent metadata, while relationship/user-join pages retain separate Beta labels. Snowflake documents distinct facts/metrics/dimensions and Cortex consumers. These interfaces improve metric governance but do not establish automatic FX feeds/accounting approval. This is current-document verification, not a claimed FX launch today. [P3][P4]

### Sources / 来源

- **[P1] [Power BI dynamic format strings and separate conversion measures](https://learn.microsoft.com/en-us/power-bi/create-reports/desktop-dynamic-format-strings)** — Formatting preserves numeric measure type; the example separately creates exchange-rate and converted-amount measures. Sample yearly averages/defaults are not a universal accounting policy.; accessed 2026-12-23.
- **[P2] [ISSELECTEDMEASURE for calculation-item scope](https://learn.microsoft.com/en-us/dax/isselectedmeasure-function-dax)** — Calculation items can check explicit measure membership. It is not a general RLS policy or automatically approved currency-conversion rule.; accessed 2026-12-23.
- **[P3] [Unity Catalog metric views](https://docs.databricks.com/aws/en/uc-semantics/metric-views)** — Current docs centralize measures, dimensions, joins, parameters and materialization, with separate agent metadata. Relationship/user-join features have their own Beta labels; no automatic FX-rate service is established here.; accessed 2026-12-23.
- **[P4] [Snowflake semantic views](https://docs.snowflake.com/en/user-guide/views-semantic/overview)** — Facts, metrics, dimensions and relationships define business meaning; Cortex integrations consume definitions. Semantic metadata is not an authoritative FX feed or accounting approval.; accessed 2026-12-23.
- **[P5] [Looker value_format_name](https://docs.cloud.google.com/looker/docs/reference/param-field-value-format-name)** — Explicitly display-only; does not change database values. Default number rounding on measures occurs after aggregation, which is not the same as a chosen line-level financial rounding policy.; accessed 2026-12-23.
- **[P6] [QuickSight currency display format API](https://docs.aws.amazon.com/quicksight/latest/APIReference/API_CurrencyDisplayFormatConfiguration.html)** — Symbol, scale, separators and decimal-place settings describe display configuration. This API is not evidence that an FX provider, date-selection rule or converted financial fact has been supplied.; accessed 2026-12-23.

> Financial metric architecture and synthetic arithmetic only; not accounting/investment advice, market quotes, an FX service or ledger system. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
